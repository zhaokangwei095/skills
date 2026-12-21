from colorsys import rgb_to_hsv
from statistics import mean


def palette(directory, numbers):
    """Pick a representative chromatic area per cover, then aggregate by hue."""
    try:
        from PIL import Image, ImageOps
    except ImportError:
        return []
    buckets = {}
    for n in numbers:
        file = directory / 'covers' / f'{n:02}.jpg'
        if not file.is_file():
            continue
        try:
            with Image.open(file) as im:
                tiny = ImageOps.fit(im.convert('RGB'), (48, 48))
                quantized = tiny.quantize(colors=10).convert('RGB')
        except (OSError, ValueError, Image.DecompressionBombError):
            continue
        def prominence(pair):
            size, color = pair
            _, saturation, value = rgb_to_hsv(*color)
            return size ** .62 * (.055 + saturation) * (.08 + value / 255)
        _, rgb = max(quantized.getcolors(), key=prominence)
        hue, saturation, brightness = rgb_to_hsv(*rgb)
        zone = 'gray' if saturation < .12 or brightness < 34 else int((hue * 12 + .5) % 12)
        buckets.setdefault(zone, []).append((rgb, n))
    result = []
    for group in sorted(buckets.values(), key=len, reverse=True):
        rgb = [round(mean(p)) for p in zip(*(color for color, _ in group))]
        result.append(dict(hex='#%02X%02X%02X' % tuple(rgb), count=len(group), ids=[n for _,n in group]))
    return result


def analyze(lookup, story, directory):
    groups = []
    for g in sorted(story['groups'], key=lambda g: len(g['ids']), reverse=True):
        likes = [lookup[n].get('liked') for n in g['ids']]
        groups.append(dict(name=g['name'], count=len(likes), liked=sum(v is True for v in likes),
                           known=sum(type(v) is bool for v in likes), ids=g['ids']))
    if len({g['name'].strip().casefold() for g in groups}) != len(groups):
        raise ValueError('Use distinct theme names.')
    # Only pose questions with a unique answer among the options presented.
    quiz = None
    if len(groups) >= 2:
        complete = [g for g in groups if g['known'] == g['count']]
        unanimous = [g for g in complete if g['liked'] == g['count']]
        if len(complete) >= 2 and len(unanimous) == 1:
            winner = unanimous[0]
            choices = [g for g in complete if g != winner][:3] + [winner]
            quiz = dict(kind='liked', answer=winner['name'], options=[g['name'] for g in groups if g in choices])
        elif groups[0]['count'] > groups[1]['count']:
            choices = groups[:4]
            quiz = dict(kind='most', answer=groups[0]['name'], options=[g['name'] for g in choices[1:]+choices[:1]])
    authors = {}
    for n, row in lookup.items():
        key = row.get('by') if row.get('by') is not None else row.get('author')
        if key is not None and key != '':
            authors.setdefault(key, []).append(n)
    frequent = sorted(authors.values(), key=len, reverse=True)
    spotlight = None
    if frequent and len(frequent[0]) > 1:
        same = frequent[0]
        name = next((lookup[n].get('author') for n in same if lookup[n].get('author')), None)
        if name:
            spotlight = dict(name=name, count=len(same), ids=same[:3])
    return groups, dict(quiz=quiz, creator=spotlight, palette=palette(directory,lookup),
                        persona=story.get('persona'), pledge=story.get('pledge',''))
