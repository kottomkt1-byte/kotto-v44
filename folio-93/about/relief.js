// Page-anchored ink. The first sheet is continuous across the photograph
// and the client section. Only About has a second sheet below #principles.
export function cursorInk(reduced) {
  const $ = (selector) => document.querySelector(selector);
  const photo = $(".paper>img"),
    hero = $(".opening"),
    sheet = $(".sheet"),
    contact = $("#contact");
  const upper = $(".sheet>.capillary"),
    lower = $(".base-ink");
  const fibre = new Image(),
    plaster = new Image();
  const grainX = new Int8Array(1672 * 941),
    grainY = new Int8Array(1672 * 941);
  const original = new Uint8Array(1672 * 941),
    spectrum = new Uint32Array(65536);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  let seed = 47927;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  const grid = new Float32Array(256 * 256);
  for (let i = 0; i < grid.length; i++) grid[i] = random();
  function silk(x, y) {
    let a = Math.floor(x),
      b = Math.floor(y);
    const u = smooth(x - a),
      v = smooth(y - b);
    a &= 255;
    b &= 255;
    let j = b << 8,
      k = ((b + 1) & 255) << 8,
      c = (a + 1) & 255;
    return (grid[j + a] * (1 - u) + grid[j + c] * u) * (1 - v) + (grid[k + a] * (1 - u) + grid[k + c] * u) * v;
  }
  // The boundary of the ivory relief, measured in the original picture.
  const rim = [
    [0, 1106],
    [12, 1062],
    [41, 1025],
    [101, 965],
    [166, 908],
    [216, 881],
    [250, 814],
    [283, 777],
    [340, 743],
    [383, 721],
    [465, 703],
    [513, 687],
    [557, 662],
    [600, 642],
    [689, 639],
    [745, 618],
    [803, 596],
    [871, 560],
    [941, 529],
  ];
  function edge(y) {
    let i = 1;
    while (i < rim.length - 1 && y > rim[i][0]) i++;
    const [a, b] = rim[i - 1],
      [c, d] = rim[i];
    return b + (d - b) * clamp((y - a) / (c - a));
  }
  function prepare() {
    const W = 1672,
      H = 941;
    const aux = document.createElement("canvas");
    aux.width = W;
    aux.height = H;
    const c = aux.getContext("2d", { willReadFrequently: true });
    c.drawImage(fibre, 500, 0);
    const absorption = c.getImageData(0, 0, W, H).data;
    c.drawImage(photo, 0, 0);
    const src = c.getImageData(0, 0, W, H).data;
    // Block the polished acetate, rivets, bevels, and temples. Transmit a trace of blue through the clear lenses.
    c.fillStyle = "white";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#000";
    const contour = new Path2D(
      "M715 482Q713 488 729 522C779 523 773 524 804 573Q826 611 839 618Q829 644 856 639C907 684 1020 655 1081 614Q1141 571 1131 449Q1129 429 1117 421Q1100 403 1118 395Q1176 360 1200 363Q1216 364 1214 387C1243 458 1311 518 1406 498Q1519 476 1560 421Q1598 375 1577 263Q1563 211 1601 192L1590 148Q1584 145 1572 148C1420 173 1274 210 1219 274Q1211 281 1198 306L1054 353C957 332 824 414 715 482Z",
    );
    c.fill(contour);
    c.lineWidth = 20;
    c.strokeStyle = "white";
    c.stroke(contour);
    c.fillStyle = "#353535";
    c.fill(
      new Path2D(
        "M807 484C816 444 956 373 1029 381C1080 386 1101 431 1101 502C1102 568 1066 614 984 634Q887 667 837 579Q804 521 807 484Z M1229 344C1227 265 1351 221 1439 202C1507 187 1537 229 1552 308C1574 427 1465 463 1390 477Q1289 500 1229 344Z",
      ),
    );
    const shield = c.getImageData(0, 0, W, H).data;
    const offsets = [16, -16, 16 * W, -16 * W, 40, -40, 40 * W, -40 * W];
    // Derive absorption from the paper grain, neighboring fold shadows and specular highlights.
    // A light wash can cross the flat paper, while most of the pigment collects in the flutes.
    for (let y = 0, i = 0; y < H; y++) {
      const lip = edge(y);
      for (let x = 0; x < W; x++, i++) {
        const j = 4 * i,
          l = src[j + 1],
          shielding = shield[j];
        const u = x * 0.8 - y * 0.6,
          v = x * 0.6 + y * 0.8;
        const f = silk(u / 44 + 19, v / 26 + 71),
          g = silk(u / 69, v / 36),
          h = silk(x / 13 + 8, y / 11 + 41),
          q = silk(x / 5 + 17, y / 6);
        const grain = random(),
          dx = 13 * f + 7 * g + 5 * h + 2.6 * q + 2.1 * grain;
        const dy = 12 * g - 8 * f - 4 * h + 2.5 * q + 2.1 * random();
        grainX[i] = Math.round(dx);
        grainY[i] = Math.round(dy);
        if (!shielding || l < 68) continue;
        let local = 0,
          protect = 1;
        if (x > 10 && x < W - 11 && y > 10 && y < H - 11) {
          for (let k = 0; k < 8; k++) {
            const b = src[j + 1 + offsets[k]];
            local += b < 68 ? 0 : b - l;
          }
          if (y > 130 && y < 682 && x > 690 && x < 1620) {
            let dark = 0;
            for (let d = -4; d <= 4; d += 8) {
              const a = d * 4,
                b = a * W;
              dark +=
                (src[j + 1 + a] < 65) +
                (src[j + 1 + b] < 65) +
                (src[j + 1 + b + a] < 65) +
                (src[j + 1 + b - a] < 65);
            }
            if (dark >= 5) protect = 0;
            else if (dark === 4) protect = 0.53;
          }
        }
        const relief = clamp(0.47 + local * 0.0037 + (210 - l) * 0.006);
        const crest = 0.99 - 0.903 * smooth((l - 202) / 48);
        const carved = (0.28 + (0.81 * absorption[j]) / 255) * crest * (0.27 + 1.13 * clamp(0.19 + relief * 0.89));
        const flat = 0.077 + 0.042 * relief;
        const mix = smooth((x - lip + grain * 3 + f * 4 + 7) / 17);
        const strength = (flat + (carved - flat) * mix) * (0.97 + 0.15 * grain + 0.13 * h + 0.097 * q + 0.062 * f);
        const reserve = 1 - 0.84 * smooth((x - 1240) / 150) * (1 - smooth((y - 58) / 95));
        const ink = clamp(((strength * reserve * shielding) / 255) * smooth((l - 67) / 68) * protect);
        original[i] = Math.round(ink * 255);
      }
    }
    // Optical density lookup for a transparent indigo wash, composed by multiplication.
    for (let a = 0; a < 256; a++)
      for (let i = 0; i < 256; i++) {
        const d = (i * a) / 65025;
        const r = Math.round(5 + 250 * Math.exp(-4.24 * d));
        const g = Math.round(22 + 233 * Math.exp(-2.23 * d));
        const b = Math.round(56 + 199 * Math.exp(-0.37 * d - 0.93 * d * d));
        spectrum[256 * a + i] = 0xff000000 | (b << 16) | (g << 8) | r;
      }
  }
  // Reserve the letterforms, with a soft falloff so text never clips the brush.
  function textWash(area, bounds, G, R) {
    const width = bounds.width,
      height = bounds.height;
    const a = document.createElement("canvas");
    a.width = G;
    a.height = R;
    const c = a.getContext("2d", { willReadFrequently: true });
    const range = document.createRange();
    const walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    c.fillStyle = "#fff";
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim() || n.parentElement.closest("style,script,svg,dialog")) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.bottom < bounds.top || r.top > bounds.bottom || !r.width) continue;
        c.fillRect(
          ((r.left - bounds.left) * G) / width - 2,
          ((r.top - bounds.top) * R) / height - 2,
          (r.width * G) / width + 4,
          (r.height * R) / height + 4,
        );
      }
    }
    const dest = document.createElement("canvas");
    dest.width = G;
    dest.height = R;
    const blur = dest.getContext("2d", { willReadFrequently: true });
    blur.filter = "blur(3px)";
    blur.drawImage(a, 0, 0);
    return blur.getImageData(0, 0, G, R).data;
  }
  function makeSurface(layer, art, compact) {
    const first = layer === upper;
    const rect = layer.getBoundingClientRect(),
      w = rect.width,
      h = rect.height;
    const scale = Math.min(1672 / art.width, 2.1, 4096 / h, Math.sqrt(3750000 / (w * h)));
    const W = (layer.width = Math.round(w * scale)),
      H = (layer.height = Math.ceil(h * scale));
    const unit = ((W / w) * art.width) / 1672;
    const cell = 4,
      G = Math.ceil(W / cell),
      R = Math.ceil(H / cell),
      N = G * R;
    const ctx = layer.getContext("2d", { alpha: false, willReadFrequently: true });
    const amount = new Uint8Array(N),
      peak = new Float32Array(N),
      onset = new Float64Array(N);
    const stain = new Float32Array(N),
      printed = new Float64Array(N);
    const tx = new Float32Array(N),
      ty = new Float32Array(N),
      paper = new Float32Array(N),
      porosity = new Float32Array(N);
    const sample = new Uint32Array(W * H),
      density = new Uint8Array(W * H);
    let ticket = 0;
    // Sample the exact two CSS crops of the relief at the current screen size.
    ctx.fillStyle = "#f8f7f5";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.scale(W / w, H / h);
    const aspect = plaster.width / plaster.height;
    if (first) {
      const css = getComputedStyle(sheet, "::before");
      const height = parseFloat(css.height),
        top = parseFloat(css.top);
      // Contact uses one full-bleed sheet. Match its CSS cover crop even when width sets the scale.
      const coverSheet = css.backgroundSize === "cover";
      const width = coverSheet ? Math.max(w, height * aspect) : compact ? height * aspect : w;
      if (compact && !coverSheet) ctx.drawImage(plaster, 0, 0, w * 2.85, (w * 2.85) / aspect);
      ctx.drawImage(plaster, (w - width) * 0.57, top, width, coverSheet ? width / aspect : height);
    } else {
      const width = compact ? Math.max(w, 760) : w;
      ctx.drawImage(plaster, (w - width) * 0.67, h - width / aspect, width, width / aspect);
    }
    ctx.restore();
    const rgba = ctx.getImageData(0, 0, W, H),
      src = rgba.data,
      pixels = new Uint32Array(src.buffer);
    const wash = textWash(first ? sheet : document.body, rect, G, R);
    const x0 = ((art.left - rect.left) * W) / w,
      y0 = ((art.top - rect.top) * H) / h;
    const inv = 1 / unit;
    // Feather on the same diagonal as the photograph. The ink itself does not
    // fade out at the seam. Its absorption changes from the photo to the plaster.
    const tilt = Math.tan((19 * Math.PI) / 180);
    function cover(x, y) {
      if (!first || x < 0 || x >= 1672 || y < 0 || y >= 941) return 0;
      const d = (tilt * x + y) / (tilt * 1672 + 941);
      if (!lower) {
        // The smaller photograph on Contact fades into the paper on all four sides.
        return smooth(y / 133) * smooth((941 - y) / 225) * smooth(x / 502) * smooth((1672 - x) / 86);
      }
      return (compact ? smooth(y / 130) : 1) * (1 - smooth((y - 706) / 232)) * (1 - smooth((d - 0.732) / 0.116));
    }
    const pick = (x, y) => src[4 * (Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) + 1];
    for (let j = 0, k = 0; j < R; j++) {
      const y = j * cell + 2,
        Y = (y - y0) * inv,
        lip = edge(Y);
      for (let i = 0; i < G; i++, k++) {
        const x = i * cell + 2,
          X = (x - x0) * inv,
          m = cover(X, Y);
        let angle = -0.93 + 0.45 * smooth((Y - 230) / 640) + 0.41 * smooth((X - 1230) / 485);
        angle -= 0.71 * (1 - smooth((X - lip) / 145));
        angle += 0.33 * smooth((Y - 690) / 242) * smooth((X - 1110) / 379);
        // Sample the local direction of parallel folds. Use the overall sweep
        // of the relief where the surface is too smooth to have a clear edge.
        let xx = 0,
          yy = 0,
          xy = 0;
        if (m < 1)
          for (let b = y - 8; b <= y + 8; b += 4)
            for (let a = x - 8; a <= x + 8; a += 4) {
              const gx = pick(a + 3, b) - pick(a - 3, b),
                gy = pick(a, b + 3) - pick(a, b - 3);
              xx += gx * gx;
              yy += gy * gy;
              xy += gx * gy;
            }
        const detail = smooth((xx + yy - 90) / 1200);
        const groove = Math.max(-1.15, Math.min(0.4, 0.5 * Math.atan2(-2 * xy, yy - xx)));
        const base = first ? -0.67 + (0.46 * x) / W : -0.39 + (0.35 * x) / W;
        angle = m * angle + (1 - m) * (base + detail * (groove - base));
        angle += 0.17 * silk(X / 105, Y / 141) + 0.082 * silk(X / 47, Y / 41);
        tx[k] = Math.cos(angle);
        ty[k] = Math.sin(angle);
        paper[k] = m * smooth((X - lip + 35) / 110) + (1 - m) * (0.46 + 0.51 * detail);
        porosity[k] =
          1 + 0.14 * silk(X / 87, Y / 59) + 0.1 * silk(X / 40 + 70, Y / 23 + 21) + 0.05 * silk(X / 17, Y / 14);
      }
    }
    for (let y = 0, i = 0; y < H; y++) {
      const Y = (y - y0) * inv,
        grainRow = (((Math.floor(Y) % 941) + 941) % 941) * 1672;
      const row = (y >> 2) * G;
      for (let x = 0; x < W; x++, i++) {
        const X = (x - x0) * inv,
          n = grainRow + (((Math.floor(X) % 1672) + 1672) % 1672);
        const dx = grainX[n],
          dy = grainY[n],
          m = cover(X, Y);
        sample[i] =
          Math.max(0, Math.min(G - 1, ((x + dx * unit) / cell) | 0)) +
          G * Math.max(0, Math.min(R - 1, ((y + dy * unit) / cell) | 0));
        let ink = original[n] * m;
        if (m < 1) {
          const l = src[4 * i + 1];
          const relief =
            x >= 6 && x < W - 6 && y >= 6 && y < H - 6
              ? (src[4 * (i - 6) + 1] +
                  src[4 * (i + 6) + 1] +
                  src[4 * (i - 6 * W) + 1] +
                  src[4 * (i + 6 * W) + 1]) *
                  0.25 -
                l
              : 0;
          const carved = 0.099 + 0.395 * smooth((247 - l) / 32) + 0.0095 * relief;
          const fibre = 0.96 + 0.14 * random() + 0.018 * dx + 0.008 * dy;
          ink += (1 - m) * 255 * clamp(Math.max(0.046, carved) * fibre);
        }
        const reserve = wash[4 * (row + (x >> 2)) + 3] / 255;
        const beneathType = (0.85 * ink) / (1 + ink / 51);
        density[i] = Math.round(ink + (beneathType - ink) * reserve);
      }
    }
    pixels.fill(0xffffffff);
    ctx.putImageData(rgba, 0, 0);
    // Lay down a continuous wet line. The elapsed time needed to reach another pore
    // increases with squared distance. Flow is faster along a groove than across it.
    function wet(x, y, now, width) {
      const X = x / cell,
        Y = y / cell,
        centre = Math.min(N - 1, Math.max(0, (Y | 0) * G + (X | 0)));
      const s = paper[centre],
        size = width * unit * (1 + 0.1 * silk(x / 84 / unit, y / 75 / unit));
      const longitudinal = ((89 + 135 * s) * size) / cell,
        transverse = ((62 + 27 * s) * size) / cell;
      const len = 1 / (longitudinal * longitudinal),
        cross = 1 / (transverse * transverse);
      const left = Math.max(0, Math.floor(X - longitudinal)),
        right = Math.min(G - 1, Math.ceil(X + longitudinal));
      const top = Math.max(0, Math.floor(Y - longitudinal)),
        bottom = Math.min(R - 1, Math.ceil(Y + longitudinal));
      for (let j = top; j <= bottom; j++) {
        const dy = j + 0.5 - Y;
        for (let i = left, k = j * G + i; i <= right; i++, k++) {
          const dx = i + 0.5 - X;
          const ax = 0.53 * tx[centre] + 0.47 * tx[k],
            ay = 0.53 * ty[centre] + 0.47 * ty[k];
          const along = dx * ax + dy * ay,
            across = dy * ax - dx * ay;
          const d = (along * along * len + across * across * cross) * porosity[k];
          if (d >= 1) continue;
          const dose = 1 - smooth((d - 0.014) / 0.986);
          const start = now + Math.max(0, d - 0.018) * 543;
          if (!peak[k]) {
            onset[k] = start;
            peak[k] = dose;
          } else {
            onset[k] = Math.min(onset[k], start);
            peak[k] = Math.max(peak[k], dose);
          }
        }
      }
    }
    function tick(now) {
      ticket = 0;
      if (reduced() || document.hidden) {
        erase();
        return;
      }
      let next = false,
        x1 = G,
        x2 = -1,
        y1 = R,
        y2 = -1;
      for (let k = 0; k < N; k++) {
        if (!peak[k] && !stain[k]) continue;
        // Keep the earlier dry print while the new edge is still wet.
        let dry = 0,
          wet = 0;
        if (stain[k]) {
          const elapsed = now - printed[k];
          if (elapsed >= 3400) stain[k] = 0;
          else dry = stain[k] * (1 - smooth((elapsed - 405) / 2995));
        }
        if (peak[k]) {
          const age = now - onset[k];
          if (age >= 220) {
            const faded = peak[k] * (1 - smooth((age - 625) / 2995));
            if (faded >= dry) {
              stain[k] = peak[k];
              printed[k] = onset[k] + 220;
              dry = faded;
            }
            peak[k] = 0;
          } else if (age > 0) {
            const bloom = 0.43 * smooth(age / 49) + 0.57 * smooth(age / 220);
            const rim = 0.14 * Math.max(0, 1 - Math.abs(age - 125) / 78);
            wet = peak[k] * (bloom + rim);
          }
        }
        const a = Math.min(255, Math.round(255 * Math.max(dry, wet)));
        if (peak[k] || stain[k]) next = true;
        if (a !== amount[k]) {
          const x = k % G,
            y = (k / G) | 0;
          if (x < x1) x1 = x;
          if (x > x2) x2 = x;
          if (y < y1) y1 = y;
          if (y > y2) y2 = y;
          amount[k] = a;
        }
      }
      if (x2 >= x1) {
        const left = Math.max(0, x1 * cell - 34),
          right = Math.min(W, x2 * cell + 38);
        const top = Math.max(0, y1 * cell - 34),
          bottom = Math.min(H, y2 * cell + 38);
        for (let y = top; y < bottom; y++) {
          const stop = y * W + right;
          for (let i = y * W + left; i < stop; i++) pixels[i] = spectrum[(amount[sample[i]] << 8) + density[i]];
        }
        ctx.putImageData(rgba, 0, 0, left, top, right - left, bottom - top);
        layer.style.opacity = 1;
      }
      if (next) ticket = requestAnimationFrame(tick);
      else erase();
    }
    function erase() {
      cancelAnimationFrame(ticket);
      ticket = 0;
      peak.fill(0);
      stain.fill(0);
      amount.fill(0);
      layer.style.opacity = 0;
    }
    let previous = null;
    function draw(e) {
      const box = layer.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width,
        y = ((e.clientY - box.top) * H) / box.height;
      const now = performance.now();
      const prev = previous && previous.id === e.pointerId && now - previous.at < 180 ? previous : null;
      const dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
      if (prev && dist < 1.1 * unit) return;
      const width = e.pointerType === "touch" ? 1.14 : 1.05 - 0.2 * smooth(dist / (55 * unit));
      if (prev && dist < 800 * unit) {
        const count = Math.max(1, Math.ceil(dist / (12 * unit)));
        for (let j = 1; j <= count; j++)
          wet(prev.x + ((x - prev.x) * j) / count, prev.y + ((y - prev.y) * j) / count, now, width);
      } else wet(x, y, now, width);
      previous = { x, y, at: now, id: e.pointerId };
      if (!ticket) ticket = requestAnimationFrame(tick);
    }
    function end() {
      previous = null;
    }
    function reset() {
      end();
      erase();
      pixels.fill(0xffffffff);
      ctx.putImageData(rgba, 0, 0);
    }
    return { draw, end, reset };
  }
  let topInk,
    bottomInk,
    lastEvent = null,
    ready = false,
    key = "",
    timer = 0;
  const compact = matchMedia("(max-aspect-ratio:5/4),(max-width:760px)");
  function end() {
    topInk?.end();
    bottomInk?.end();
    lastEvent = null;
  }
  function reset() {
    topInk?.reset();
    bottomInk?.reset();
    lastEvent = null;
  }
  function layout() {
    if (!ready || reduced()) return;
    const art = photo.getBoundingClientRect(),
      bounds = sheet.getBoundingClientRect();
    const base = lower ? document.body.getBoundingClientRect().bottom - contact.getBoundingClientRect().top : 0;
    const geometry = [
      bounds.width,
      bounds.height,
      base,
      art.left,
      art.top - bounds.top,
      art.width,
      compact.matches,
    ].join(",");
    if (!art.width || geometry === key) return;
    if (lower) lower.style.height = base + "px";
    topInk?.reset();
    bottomInk?.reset();
    topInk = makeSurface(upper, art, compact.matches);
    if (lower) bottomInk = makeSurface(lower, art, compact.matches);
    key = geometry;
    hero.dataset.ink = "ready";
    if (lastEvent) {
      const e = lastEvent;
      lastEvent = null;
      trace(e);
    }
  }
  function relayout() {
    clearTimeout(timer);
    timer = setTimeout(layout, 130);
  }
  function trace(e) {
    if (!e.isPrimary || reduced() || document.hidden || document.querySelector("dialog[open]")) return;
    if (!topInk) {
      lastEvent = e;
      return;
    }
    const y = e.clientY,
      rect = upper.getBoundingClientRect();
    if (y >= rect.top && y < rect.bottom) {
      bottomInk?.end();
      topInk.draw(e);
    } else if (lower && y >= lower.getBoundingClientRect().top) {
      topInk.end();
      bottomInk.draw(e);
    } else end();
  }
  let clientX = -1,
    clientY = -1;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse" && e.clientX === clientX && e.clientY === clientY) return;
      clientX = e.clientX;
      clientY = e.clientY;
      trace(e);
    },
    { passive: true },
  );
  document.addEventListener("pointerdown", trace, { passive: true });
  for (const type of ["pointerleave", "pointercancel", "pointerup"])
    document.addEventListener(type, end, { passive: true });
  window.addEventListener(
    "scroll",
    () => {
      lastEvent = null;
    },
    { passive: true },
  );
  window.addEventListener("blur", end);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  });
  window.addEventListener("resize", relayout, { passive: true });
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(relayout);
    for (const node of [sheet, photo, contact, $("footer")]) if (node) observer.observe(node);
  }
  fibre.src = new URL("./absorption.webp", import.meta.url).href;
  plaster.src = new URL("./relief.webp", import.meta.url).href;
  Promise.all([photo.decode(), fibre.decode(), plaster.decode(), document.fonts.ready])
    .then(() => {
      prepare();
      ready = true;
      layout();
    })
    .catch((e) => {
      upper.hidden = true;
      if (lower) lower.hidden = true;
      console.warn(e);
    });
  return () => {
    if (reduced()) reset();
    else layout();
  };
}
