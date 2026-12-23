import datetime as dt
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from build import build, report, STYLES
from editions import edition


def snapshot(dates, **overrides):
    return dict({'mode': 'creator', 'year': 2025, 'date': '2025-12-31', 'sample': True,
                 'items': [dict(n=n, title=f'Work {n}', **fields)
                           for n, fields in enumerate(dates, 1)]}, **overrides)


def story(n):
    page = dict(title='Demo', note='A note', photos=[dict(n=1, caption='One')])
    return dict(groups=[dict(name='Demo', ids=list(range(1, n + 1)))],
                cover=page, chapters=[], overview=dict(title='Topics', note='One theme'), closing=page)


class BuildTests(unittest.TestCase):
    def build(self, data):
        with tempfile.TemporaryDirectory() as directory:
            return build(data, story(len(data['items'])), Path(directory))

    def test_large_snapshot_gap_uses_unembedded_dates_and_keeps_real_endpoints(self):
        days = [dt.date(2025, 1, i) for i in range(1, 21)] + [dt.date(2025, 3, i) for i in range(1, 21)]
        payload = self.build(snapshot([dict(published=d.isoformat()) for d in days], idCount=48))
        self.assertNotIn(19, payload['photos'])
        self.assertEqual(payload['publication']['gap'], (40, 20, 21))
        self.assertEqual(payload['historyScope'], 'readable')
        self.assertEqual(payload['stats']['unreadable'], 8)
        gap = next(p for p in edition(payload, 'liquid')['stories'] if p['title'] == '两次发布之间')
        self.assertIn('40 条有确切日期', gap['note'])
        self.assertIn('40 天', gap['note'])
        self.assertEqual([p['n'] for p in gap['photos']], [20, 21])
        self.assertTrue(all(n in payload['photos'] for n in (20, 21)))

    def test_exact_dates_same_day_and_timezone(self):
        payload = self.build(snapshot([dict(published='2025-01-01T18:00:00Z'), dict(published='2025-01-02')]))
        self.assertEqual(payload['publication']['gap'], (0, 1, 2))
        self.assertEqual(payload['photos'][1]['published'], '2025-01-02')

    def test_verified_months_keep_record_and_readable_counts_separate(self):
        payload = self.build(snapshot([dict(month=1), dict(month=2)], idCount=5,
                                      monthlyCounts=[1, 4] + [0] * 10))
        self.assertEqual(payload['historyScope'], 'verified')
        self.assertEqual((payload['history'][1]['count'], payload['history'][1]['readable']), (4, 1))
        self.assertEqual(payload['stats']['dateKnown'], 0)
        self.assertIsNone(payload['publication']['gap'])
        note = edition(payload, 'liquid')['stories'][0]['note']
        self.assertIn('核对的 ID 中', note)
        self.assertIn('4 条，其中 1 条可读', note)

    def test_partial_months_do_not_turn_unknown_into_zero(self):
        payload = self.build(snapshot([dict(month=1), {}]))
        self.assertEqual(payload['history'], [])
        self.assertIsNone(payload['historyScope'])
        self.assertEqual(payload['stats']['monthKnown'], 1)
        self.assertIsNone(payload['stats']['publishedMonths'])

    def test_one_favorite_no_metrics_or_dates_all_styles(self):
        payload = self.build(snapshot([dict(liked=True)], mode='favorites'))
        self.assertEqual(payload['stats']['liked'], 1)
        self.assertEqual(payload['metrics'], {})
        for style in STYLES:
            with self.subTest(style=style):
                self.assertIn('application/json', report(payload, style))

    def test_invalid_snapshot_fields(self):
        for data, field in [(snapshot([]), 'No readable'), (snapshot([{}], idCount=True), 'idCount'),
                            (snapshot([{}], idCount=-1), 'idCount'), (snapshot([{}], idCount='1'), 'idCount'),
                            (snapshot([{}], monthlyCounts=4), 'Monthly counts'),
                            (snapshot([dict(month=1)], monthlyCounts=[0] * 12), 'Monthly counts'),
                            (snapshot([dict(published=3)]), 'published'), (snapshot([dict(month=True)], mode='favorites'), 'month'),
                            (snapshot([dict(views=False)]), 'views'), (snapshot([{}], date=None), 'date'),
                            (snapshot([{}], items=[dict(n=1), dict(n=1)]), 'unique')]:
            with self.subTest(field=field), self.assertRaisesRegex(ValueError, field):
                self.build(data)

    def test_story_mode_and_invalid_references(self):
        data = snapshot([{}])
        for change, error in [(dict(mode='favorites'), 'another report mode'),
                              (dict(groups=[dict(name='Demo', ids=[True])]), 'positive integer IDs'),
                              (dict(groups=[dict(name='Demo', ids=[2])]), 'exactly one group')]:
            with self.subTest(change=change), tempfile.TemporaryDirectory() as directory:
                with self.assertRaisesRegex(ValueError, error):
                    build(data, story(1) | change, Path(directory))

    def test_build_cli_validates_without_traceback(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            bad = path / 'bad.json'
            bad.write_text('{', encoding='utf-8')
            output = path / 'report.html'
            result = subprocess.run([sys.executable, '-B', str(ROOT / 'scripts/build.py'), str(bad),
                                     str(bad), str(output)], capture_output=True, text=True)
            self.assertEqual(result.returncode, 2)
            self.assertIn('Cannot read JSON', result.stderr)
            self.assertNotIn('Traceback', result.stderr)
            self.assertFalse(output.exists())

    def test_sample_galleries_build_all_styles(self):
        for mode, name in [('favorites', 'example'), ('creator', 'creator')]:
            with self.subTest(mode=mode), tempfile.TemporaryDirectory() as directory:
                sample = ROOT / 'references' / name
                output = Path(directory) / 'index.html'
                result = subprocess.run([sys.executable, '-B', str(ROOT / 'scripts/build.py'),
                                         str(sample / 'snapshot.json'), str(sample / 'story.json'), str(output),
                                         '--style', 'all', '--mode', mode], capture_output=True, text=True)
                self.assertEqual(result.returncode, 0, result.stderr)
                pages = sorted(output.parent.glob('[0-9]*.html'))
                self.assertEqual(len(pages), 10)
                gallery = output.read_text(encoding='utf8')
                for page in pages:
                    self.assertIn(page.name, gallery)
                    html = page.read_text(encoding='utf8')
                    data = json.loads(re.search(r'<script type="application/json" id="data">\s*(.*?)\s*</script>', html, re.S)[1])
                    self.assertEqual(data['mode'], mode)
                    self.assertIs(data['sample'], True)
                    self.assertIn('monthKnown', data['stats'])
                    self.assertNotIn('/*JOURNAL_DATA*/', html)
                    self.assertNotRegex(html, r'<script[^>]+src=')
                    for section in [data['cover'], *data['chapters'], data['closing']]:
                        for photo in section['photos']:
                            self.assertIn(str(photo['n']), data['photos'])


if __name__ == '__main__':
    unittest.main()
