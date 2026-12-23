"""Build one portable, self-contained journal. Only referenced JPEGs are embedded."""
import argparse
import base64
import json
from collections import Counter
from pathlib import Path
from insights import analyze
from editions import normalize, publication_story, choose_rows, add_insights, edition


def validate_story(story, mode):
    def text(value):
        return isinstance(value, str) and bool(value.strip())

    def ids(values):
        return isinstance(values, list) and all(type(n) is int and n > 0 for n in values)

    def page_data(page):
        return isinstance(page, dict) and text(page.get('title')) and text(page.get('note'))

    if not isinstance(story, dict):
        raise ValueError('Story must be a JSON object.')
    if story.get('mode', mode) != mode:
        raise ValueError('This story belongs to another report mode.')
    groups = story.get('groups')
    if not isinstance(groups, list) or not 1 <= len(groups) <= 7 or any(
            not isinstance(g, dict) or not text(g.get('name')) or
            not ids(g.get('ids')) or not g['ids'] for g in groups):
        raise ValueError('Choose 1–7 named, non-empty themes with positive integer IDs.')
    if len({g['name'] for g in groups}) != len(groups):
        raise ValueError('Theme names must be unique.')
    chapters = story.get('chapters')
    if not isinstance(chapters, list) or not page_data(story.get('overview')):
        raise ValueError('Story needs a chapters array and an overview with title and note.')
    for page in (story.get('cover'), *chapters, story.get('closing')):
        if not page_data(page) or not isinstance(page.get('photos'), list) or not 1 <= len(page['photos']) <= 3:
            raise ValueError('Each page needs a title, note and 1–3 photos.')
        for photo in page['photos']:
            if not isinstance(photo, dict) or not ids([photo.get('n')]) or not text(photo.get('caption')):
                raise ValueError('Each photo needs a positive integer n and a caption.')
    persona = story.get('persona')
    if persona is not None and (not isinstance(persona, dict) or not text(persona.get('name')) or
                                not text(persona.get('note')) or not ids(persona.get('ids')) or
                                not 1 <= len(persona['ids']) <= 3):
        raise ValueError('The portrait needs a name, note and 1–3 positive integer IDs.')


def build(snapshot, story, directory):
    normalize(snapshot)
    rows = snapshot['items']
    if not rows:
        raise ValueError('No readable posts in this period. Supply a local export or choose another year.')
    mode = snapshot.get('mode', 'favorites')
    validate_story(story, mode)
    if any(type(row.get('n')) is not int or row['n'] < 1 for row in rows):
        raise ValueError('Each item needs a unique positive integer n.')
    lookup = {row['n']: row for row in rows}
    if len(lookup) != len(rows):
        raise ValueError('Each item needs a unique positive integer n.')
    total = snapshot.get('idCount', len(rows))
    author_ids = {row['by'] if row.get('by') is not None else row.get('author') for row in rows} - {None, ''}
    likes = [row.get('liked') for row in rows if type(row.get('liked')) is bool]
    stats = dict(total=total, count=len(rows), authors=len(author_ids), liked=sum(likes), known=len(likes))
    group_ids = [n for group in story['groups'] for n in group['ids']]
    if Counter(group_ids) != Counter(lookup.keys()):
        raise ValueError('Assign each readable item to exactly one group.')
    pages = [story['cover'], *story['chapters'], story['closing']]
    photos = [photo for page in pages for photo in page['photos']]
    selected = {photo['n'] for photo in photos}
    if not selected <= lookup.keys():
        raise ValueError('Check the photo references and captions.')
    groups, insights = analyze(lookup, story, directory)
    if snapshot.get('mode') == 'creator':
        insights['creator'] = None
    publication = publication_story(lookup if mode == 'creator' else {})
    choose_rows(lookup, selected, publication)
    if insights['creator']:
        selected.update(insights['creator']['ids'])
    for group in groups:
        selected.update(group['ids'][:3])
    for color in insights['palette']:
        selected.update(color['ids'][:3])
    if len(rows) <= 36:
        selected.update(lookup)
    if insights['persona']:
        persona = insights['persona']
        if not set(persona['ids']) <= lookup.keys():
            raise ValueError('The portrait needs a name, note and 1–3 real item references.')
        selected.update(persona['ids'])
    images = {}
    for n in sorted(selected):
        row = lookup[n]
        file = directory / 'covers' / f'{n:02}.jpg'
        image = ''
        if file.is_file():
            raw = file.read_bytes()
            if raw.startswith(b'\xff\xd8'):
                image = 'data:image/jpeg;base64,' + base64.b64encode(raw).decode('ascii')
        images[n] = dict(by=row.get('by'), author=row.get('author'), title=row.get('title') or '', liked=row.get('liked'), src=image)
    for group in groups:
        group['ids'] = [n for n in group['ids'] if n in selected]
    for color in insights['palette']:
        color['ids'] = [n for n in color['ids'] if n in selected]
    data = dict(year=snapshot.get('year', snapshot['date'][:4]), end=snapshot['date'][:10],
                stats=stats, publication=publication, photos=images, groups=groups, insights=insights, owner=story.get('owner',''),
                cover=story['cover'], chapters=story['chapters'], closing=story['closing'],
                overview=story['overview'], language=story.get('language','zh'))
    return add_insights(data, snapshot, lookup, story['groups'])


ASSETS = Path(__file__).resolve().parents[1] / 'assets'
STYLES = {
    'film': ('时光胶卷', 'Film reel'), 'liquid': ('液态时钟', 'Liquid time'),
    'bubbles': ('兴趣气泡', 'Bubble atlas'), 'journal': ('关注手账', 'Polaroid diary'),
    'vinyl': ('午夜唱片', 'Midnight vinyl'), 'galaxy': ('博主星系', 'Creator galaxy'),
    'type': ('字浪冲击', 'Type rush'), 'receipt': ('年度小票', 'The receipt'),
    'tides': ('山海回声', 'Tidal echoes'), 'dome': ('记忆穹顶', 'Memory dome')
}


def style_key(value):
    value = str(value).strip().lower()
    for i, (key, names) in enumerate(STYLES.items(), 1):
        if value in (key, str(i), f'{i:02}', names[0], names[1].lower()):
            return key
    if value == 'all':
        return value
    raise ValueError('Unknown style. Choose 01–10, all, or ' + ', '.join(STYLES))


def asset(name):
    return (ASSETS / name).read_text(encoding='utf-8-sig')


def encode(name):
    return base64.b64encode((ASSETS / name).read_bytes()).decode('ascii')


def report(data, key):
    language = int(data['language'] == 'en')
    if key == 'journal':
        html = asset('journal.html')
    else:
        html = asset('report.html')
        for marker, source in [('THEME_CSS', f'themes/{key}.css'), ('DRAW', 'draw.js'),
                               ('THEME_JS', f'themes/{key}.js'), ('READER', 'reader.js')]:
            html = html.replace(f'/*{marker}*/', asset(source))
        html = html.replace('%%POSTER%%', encode('fonts/barlow-condensed.woff2'))
        html = html.replace('%%WIDE%%', encode('fonts/archivo-black.woff2'))
        licenses = '\n'.join(asset('fonts/' + name + '-LICENSE.txt') for name in ('archivo-black', 'barlow-condensed'))
        html = html.replace('</head>', '<!--' + licenses.replace('--','—') + '-->\n</head>')
    html = html.replace('</style>', asset('experience.css') + asset('editions.css') + '\n</style>', 1)
    html = html.replace('<script type="application/json" id="data">', '<script>\n' + asset('editions.js') + '\n' + asset('experience.js') + '\n</script>\n<script type="application/json" id="data">')
    plan = edition(data,key)
    content = dict(data, style=key, styleName=STYLES[key][language])
    content.pop('topicSaves')
    content.pop('publication')
    content['cover']=plan['cover']
    content['chapters']=plan['stories']
    payload = json.dumps(content, ensure_ascii=False).replace('<', r'\u003c')
    return html.replace('/*JOURNAL_DATA*/', payload)


def write(path, html):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix('.html.tmp')
    temporary.write_text(html, encoding='utf8')
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description='Build an offline Douyin favorites or creator report')
    parser.add_argument('snapshot', type=Path)
    parser.add_argument('story', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--mode', choices=['creator','favorites'], help='Require a matching snapshot type')
    parser.add_argument('--style', help='01–10, name, slug, or all (writes an index and ten sibling HTML files)')
    parser.add_argument('--previews', type=Path, help='Optional generated JPEG thumbnails named by style slug, for --style all')
    args = parser.parse_args()
    if args.output.suffix.lower() != '.html':
        raise SystemExit('Use an .html output file.')
    try:
        inputs = []
        for path in (args.snapshot, args.story):
            try:
                inputs.append(json.loads(path.read_text(encoding='utf-8-sig')))
            except (OSError, ValueError) as exc:
                raise ValueError(f'Cannot read JSON from {path}: {exc}') from None
        snapshot, story = inputs
        if args.mode and isinstance(snapshot, dict) and snapshot.get('mode', 'favorites') != args.mode:
            raise ValueError('Snapshot mode mismatch. Choose the matching dataset.')
        data = build(snapshot, story, args.snapshot.parent)
        key = style_key(args.style or story.get('style', 'journal'))
    except (ValueError, OSError) as exc:
        parser.exit(2, f'Cannot build report: {exc}\n')
    if key == 'all':
        reports = []
        sample_dir = 'creator/previews' if data['mode']=='creator' else 'previews'
        previews = args.previews or ASSETS.parent / 'references' / sample_dir
        if any(not (previews / f'{name}.jpg').is_file() for name in STYLES):
            raise SystemExit('Missing one or more style thumbnails.')
        for i, (name, titles) in enumerate(STYLES.items(), 1):
            filename = f'{i:02}-{name}.html'
            if filename.lower() == args.output.name.lower():
                raise SystemExit('Choose a unique index filename such as index.html.')
            write(args.output.parent / filename, report(data, name))
            image = (previews / f'{name}.jpg').read_bytes()
            preview = 'data:image/jpeg;base64,' + base64.b64encode(image).decode('ascii')
            reports.append(dict(file=filename, focus=edition(data,name)['cover']['title'].replace('\n',''), title=titles[int(data['language']=='en')],
                                preview=preview, sample=args.previews is None))
        gallery = asset('gallery.html')
        payload = json.dumps(dict(styles=reports, language=data['language'],mode=data['mode'],sample=data['sample']),ensure_ascii=False)
        write(args.output, gallery.replace('/*STYLES*/', payload.replace('<', r'\u003c')))
    else:
        write(args.output,report(data,key))
    print('Style:',key,'Stories:',len(story['chapters']),'Photos:',sum(bool(v['src']) for v in data['photos'].values()),data['stats'])


if __name__ == '__main__':
    main()
