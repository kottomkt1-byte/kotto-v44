"""Build the website service page's local Wanted Sans subset with fonttools[woff]."""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


def main():
    root = Path(__file__).resolve().parents[1] / 'folio-93'
    assets = root / 'place' / 'assets'
    # Include generated captions, labels and CSS content as well as the HTML.
    pages = [root / name for name in ('service-website.html', 'service-website-22-9.html',
                                     'service-nav.css', 'service-nav.js')]
    optics = root / 'optics' / '02c'
    for directory in ('step22-8', 'step22-9', 'visit-20-11', 'visit-20-12-6',
                      'edition', 'press', 'mirrors', 'studio', 'scene16', 'paris',
                      'search', 'writing', 'paper', 'visit'):
        pages.extend(path for path in (optics / directory).iterdir() if path.suffix in ('.js', '.css'))
    codes = set(range(32, 256))
    for page in pages:
        codes.update(map(ord, page.read_text(encoding='utf-8')))

    font = TTFont(assets / 'WantedSansVariable.woff2', recalcTimestamp=False)
    options = subset.Options()
    options.layout_features = ['*']
    options.name_IDs = ['*']
    options.name_languages = ['*']
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    font.flavor = 'woff2'
    font.save(assets / 'wanted-website.woff2')


if __name__ == '__main__':
    main()
