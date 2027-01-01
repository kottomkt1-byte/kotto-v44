"""Prepare the smooth Visit master once before rendering all viewport sizes.

python3 tools/prepare_visit.py /tmp/visit-master     # numpy, opencv-python-headless, zstandard
VISIT_MASTER=/tmp/visit-master node tools/render_visit.cjs

The lossless master is scratch space only. No optical flow runs on the phone.
"""
import json
import sys
from pathlib import Path

import cv2 as cv
import numpy as np
import zstandard as zstd

ROOT = Path(__file__).resolve().parents[1] / 'folio-93/optics/02c'
# Use the runtime's exposure counts and original camera cuts.
PLAN = (ROOT / 'step22-11/visit.js').read_text().split('const exposures=', 1)[1]
STEPS = json.JSONDecoder().raw_decode(PLAN)[0]
SIZE = (2240, 960)
SMALL = (1120, 480)


def read_source():
    text = (ROOT / 'step22-9/compositor.js').read_text()
    source = json.JSONDecoder().raw_decode(text.split('const source=', 1)[1])[0]
    packs = [(ROOT / 'visit-20-12-6' / (s + '.bin')).read_bytes() for s in source['groups']]

    def unpack(record):
        group, start, length = record[:3]
        return cv.imdecode(np.frombuffer(packs[group], np.uint8, length, start), -1)

    video = cv.VideoCapture(str(ROOT / 'visit/visit-w.mp4'))
    if video.get(cv.CAP_PROP_FPS) != 24 or video.get(cv.CAP_PROP_FRAME_COUNT) != 384:
        raise ValueError('Incorrect Visit source')
    try:
        for n in range(384):
            ok, rgb = video.read()
            if not ok:
                raise ValueError('Missing frame ' + str(n))
            if str(n) in source['rgb']:
                rgb = unpack(source['rgb'][str(n)])
            pic = cv.cvtColor(rgb, cv.COLOR_BGR2RGBA)
            # Carry a separate matte, never the actual lettering, through
            # the same motion field as the person it belongs to.
            pic[:, :, 3] = 0
            matte = source['masks'].get(str(n))
            if matte:
                x, y = matte[3:]
                a = unpack(matte)[:, :, 3]
                pic[y:y+a.shape[0], x:x+a.shape[1], 3] = a
            gray = cv.resize(cv.cvtColor(pic, cv.COLOR_RGBA2GRAY), SMALL, interpolation=cv.INTER_AREA)
            yield pic, gray, matte is not None
    finally:
        video.release()


def align_edits(source, flow, pixels):
    """Match the two nearly still joins before doing any frame interpolation.

    The customer and counter shots both switch takes mid-expression. Track
    motion *within* the incoming take, never between two different faces.
    Use the last clean outgoing exposure as the reference through the hold.
    Return to the new take during the smile/pan and the downward glance.
    """
    # First incoming frame, last hold, end of transition, camera step in px.
    joins = {96: (99, 108, .7, 0), 312: (316, 325, 0, -.8)}
    anchor = None
    previous = None
    for n, (pic, gray, matte) in enumerate(source):
        if n in joins:
            hold, finish, dx, dy = joins[n]
            transform = np.float32([[1, 0, dx], [0, 1, dy]])
            anchor = cv.warpAffine(previous, transform, SIZE, borderMode=cv.BORDER_REPLICATE)
            reference = gray
        if anchor is not None and n < finish:
            if n in joins:
                aligned = anchor
            else:
                motion = flow.calc(gray, reference, None)
                aligned = cv.remap(anchor, pixels + 2*cv.resize(motion, SIZE), None,
                                   cv.INTER_LINEAR, borderMode=cv.BORDER_REPLICATE)
            t = max(0., (n - hold)/(finish - hold))
            t = t*t*(3 - 2*t)
            # Preserve the moving silhouette, which is stored in the alpha plane.
            alpha = pic[:, :, 3].copy()
            pic = cv.addWeighted(aligned, 1-t, pic, t, 0)
            pic[:, :, 3] = alpha
            gray = cv.resize(cv.cvtColor(pic, cv.COLOR_RGBA2GRAY), SMALL, interpolation=cv.INTER_AREA)
        else:
            anchor = None
        previous = pic
        yield pic, gray, matte


def motion_pair(left, right, steps, flow, grid, pixels):
    if steps == 1:
        return
    forward = flow.calc(left[1], right[1], None)
    backward = flow.calc(right[1], left[1], None)

    def warp(pic, delta):
        coords = cv.resize(delta, SIZE) * 2 + pixels
        return cv.remap(pic, coords, None, cv.INTER_LINEAR, borderMode=cv.BORDER_REPLICATE)

    for i in range(1, steps):
        t = i / steps
        # Inverse motion from the intermediate instant to each endpoint.
        # Correct the estimate at the source location to keep sharp edges
        # registered during the zoom from the optician to the handset.
        v = cv.addWeighted(forward, 1-t, backward, -t, 0)
        a = cv.remap(forward, grid-t*v, None, cv.INTER_LINEAR, borderMode=cv.BORDER_REPLICATE)
        b = cv.remap(backward, grid+(1-t)*v, None, cv.INTER_LINEAR, borderMode=cv.BORDER_REPLICATE)
        v = cv.addWeighted(a, 1-t, b, -t, 0)
        yield t, cv.addWeighted(warp(left[0], -t*v), 1-t, warp(right[0], (1-t)*v), t, 0)


def main(dest):
    dest.mkdir(parents=True, exist_ok=True)
    cv.setNumThreads(3)
    grid, pixels = [np.indices((h, w), dtype=np.float32)[::-1].transpose(1, 2, 0).copy()
                    for w, h in [SMALL, SIZE]]
    flow = cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
    source = align_edits(read_source(), flow, pixels)
    left = next(source)
    positions, masks, sizes = [], [], []
    # Store adjacent RGBA differences losslessly, including the matte.
    # A raw master for the fine scrub would require over 45 GB.
    previous = np.zeros_like(left[0])
    compressor = zstd.ZstdCompressor(level=1)
    with (dest / 'master.delta.zst').open('wb') as stream:
        def emit(n, pic, matte):
            nonlocal previous
            if matte:
                masks.append(len(positions))
            positions.append(round(n, 6))
            if not matte:
                pic = pic.copy()
                pic[:, :, 3] = 255
            packet = compressor.compress(np.subtract(pic, previous))
            sizes.append(len(packet))
            stream.write(packet)
            previous = pic

        for n, right in enumerate(source):
            steps = next(count for end, count in STEPS if n < end)
            if n in (47, 288) and steps != 1:
                raise ValueError('Never interpolate across an edit')
            emit(n, left[0], left[2])
            for t, pic in motion_pair(left, right, steps, flow, grid, pixels):
                emit(n+t, pic, left[2] or right[2])
            left = right
            if n % 10 == 0:
                print(n, len(positions), stream.tell(), flush=True)
        emit(383, left[0], False)
    if not set(range(384)).issubset(positions):
        raise ValueError('Source frame missing')
    (dest / 'times.json').write_text(json.dumps(dict(positions=positions, masks=masks, sizes=sizes)))
    print('Master exposures', len(positions))


if __name__ == '__main__':
    main(Path(sys.argv[1]))
