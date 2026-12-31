"""Maintain V44 head metadata. Default is a read-only preview consistency check."""
import argparse
from html import escape, unescape
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'folio-93'
PREVIEW = 'https://kottomkt1-byte.github.io/kotto-v44/folio-93/'
BRAND = '고또마케팅'
START, END = '<!-- KOTTO search -->', '<!-- /KOTTO search -->'
# Service order follows services.html. Reuse the site's own artwork.
PAGES = {
    'index': ('홈', 'swell-327.webp'),
    'about': ('고또마케팅 소개', 'about/cover.webp'),
    'services': ('하는 일', 'installation.webp'),
    'service-blog': ('브랜드 블로그 대행', 'noon/preview.webp'),
    'service-hpblog': ('홈페이지형 블로그 제작', 'hpblog/window-s.webp'),
    'service-website': ('안경원 홈페이지 제작', 'optics/02c/cover.jpg'),
    'service-model-images': ('안경테·선글라스 모델 이미지 제작', 'lookbook/frames/thumbs/tf1380-01a-women-02.webp'),
    'service-instagram': ('인스타그램 마케팅', 'amber.webp'),
    'service-cafe': ('카페 바이럴 마케팅', 'thread.webp'),
    'service-place': ('플레이스 관리', 'place.webp'),
    'service-daangn': ('당근 마케팅', 'basin.webp'),
    'location': ('찾아오시는 길', 'about/cover.webp'),
    'contact': ('광고 문의', 'about/cover.webp'),
}


def page_url(base, key):
    return base if key == 'index' else base + key + '.html'


def graph(base, key, title, description, image):
    url = page_url(base, key)
    label = PAGES[key][0]
    org = {'@id': base + '#organization'}
    site = {'@id': base + '#website'}
    company = {**org, '@type': 'Organization', 'name': BRAND, 'url': base}
    if key == 'about':
        company.update(legalName='세모기획', email='communication@kotto.kr', address={
            '@type': 'PostalAddress', 'addressCountry': 'KR', 'addressRegion': '경기도',
            'addressLocality': '남양주시', 'streetAddress': '순화궁로 249 파라곤스퀘어 M동 1528호'})
    website = {**site, '@type': 'WebSite', 'name': BRAND, 'url': base,
               'publisher': org, 'inLanguage': 'ko-KR'}
    kind = {'about': 'AboutPage', 'contact': 'ContactPage', 'services': 'CollectionPage'}
    page = {'@type': kind.get(key, 'WebPage'), '@id': url + '#page', 'url': url,
            'name': title, 'description': description, 'inLanguage': 'ko-KR',
            'isPartOf': site, 'publisher': org}
    nodes = [company, website, page]
    if key.startswith('service-'):
        page['mainEntity'] = {'@id': url + '#service'}
        nodes.append({'@type': 'Service', **page['mainEntity'], 'name': label,
                      'description': description, 'url': url, 'provider': org, 'image': image})
    elif key == 'services':
        keys = [k for k in PAGES if k.startswith('service-')]
        page['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': PAGES[k][0], 'url': page_url(base, k)}
            for i, k in enumerate(keys, 1)]}
    else:
        page['about'] = org
    if key != 'index':
        trail = ['index', 'services', key] if key.startswith('service-') else ['index', key]
        page['breadcrumb'] = {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': PAGES[k][0], 'item': page_url(base, k)}
            for i, k in enumerate(trail, 1)]}
    return {'@context': 'https://schema.org', '@graph': nodes}


def block(base, key, title, description, *, preview, redirect=False):
    url = page_url(base, key)
    image_path = PAGES[key][1]
    if not (SITE / image_path).is_file():
        raise ValueError('Missing share image: ' + image_path)
    image = base + image_path
    lines = [START]
    if preview:
        lines.append('<meta name="robots" content="noindex">')
    else:
        lines.append(f'<link rel="canonical" href="{escape(url)}">')
    og = {'type': 'website', 'locale': 'ko_KR', 'site_name': BRAND,
          'title': title, 'description': description, 'url': url, 'image': image}
    if key == 'service-website':
        og['description'] = '안경원 홈페이지를 제작하려면, 먼저 안경을 알아야 합니다.'
        og['image:alt'] = '고또 02-C 안경의 티타늄 경첩과 스모크 아세테이트 림'
    lines.extend(f'<meta property="og:{k}" content="{escape(v)}">' for k, v in og.items())
    lines.append('<meta name="twitter:card" content="summary_large_image">')
    if not redirect:
        data = graph(base, key, title, description, image)
        payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
        lines.append(f'<script type="application/ld+json">{payload}</script>')
    return '\n'.join([*lines, END])


def generate(base, preview):
    documents = {}
    keys = list(PAGES) + (['redirect'] if preview else [])
    for key in keys:
        path = ROOT / 'index.html' if key == 'redirect' else SITE / (key + '.html')
        original = path.read_bytes().decode('utf-8')
        head, end, rest = original.partition('</head>')
        if not end or head.count(START) != 1 or head.count(END) != 1:
            raise ValueError(f'Check head markers in {path}')
        left, _, tail = head.partition(START)
        _, marker, right = tail.partition(END)
        if not marker or re.search(r'(<link[^>]+canonical|application/ld\+json|property="og:|name="robots")', left + right, re.I):
            raise ValueError(f'Conflicting metadata in {path}')
        if key == 'redirect':
            meta = block(base, 'index', *home, preview=True, redirect=True)
        else:
            title = re.findall(r'<title>([^<]+)</title>', left + right)
            desc = re.findall(r'<meta\s+name="description"\s+content="([^"]+)"', left + right)
            if len(title) != 1 or len(desc) != 1:
                raise ValueError(f'Expected one title and description in {path}')
            values = unescape(title[0]), unescape(desc[0])
            if key == 'index':
                home = values
            meta = block(base, key, *values, preview=preview)
        documents[path] = (left + meta + right + end + rest).encode('utf-8')
    return documents


def export(base, dest):
    # Isolated metadata rehearsal only. Never write public settings into the preview.
    url = urlsplit(base)
    if (url.scheme != 'https' or not url.hostname or url.username or url.password
            or url.query or url.fragment or not base.endswith('/')
            or url.hostname == urlsplit(PREVIEW).hostname or re.search(r'[\s<>"\\]', base)):
        raise ValueError('Use the final HTTPS directory URL with a trailing slash')
    dest = dest.resolve()
    if dest == ROOT or ROOT in dest.parents or dest.exists():
        raise ValueError('Use a new directory outside the repository')
    documents = generate(base, False)
    pages = dest / 'html'
    pages.mkdir(parents=True)
    sitemap = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for path, data in documents.items():
        (pages / path.name).write_bytes(data)
        ET.SubElement(ET.SubElement(sitemap, 'url'), 'loc').text = page_url(base, path.stem)
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(dest / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (dest / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n', encoding='utf-8')
    print('Review only: 13 HTML files, sitemap and example host robots.txt. No assets or deployment.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--write-preview', action='store_true')
    mode.add_argument('--release-base', help='Final public directory URL for a separate rehearsal')
    parser.add_argument('--out', type=Path)
    args = parser.parse_args()
    if bool(args.release_base) != bool(args.out):
        parser.error('Use --release-base and --out together')
    if args.release_base:
        export(args.release_base, args.out)
        return
    changed = []
    for path, data in generate(PREVIEW, True).items():
        if path.read_bytes() != data:
            changed.append(str(path.relative_to(ROOT)))
            if args.write_preview:
                path.write_bytes(data)
    if changed and not args.write_preview:
        raise SystemExit('Stale preview metadata: ' + ', '.join(changed))
    unchecked = [str(p.relative_to(ROOT)) for p in ROOT.rglob('*.html')
                 if not re.search(rb'<meta\s+name="robots"\s+content="noindex\b', p.read_bytes().split(b'</head>',1)[0], re.I)]
    if unchecked:
        raise SystemExit('Review preview indexing: ' + ', '.join(unchecked))
    print(f'Preview checked. {len(changed)} metadata blocks refreshed.')


if __name__ == '__main__':
    main()
