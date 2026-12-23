import contextlib
import datetime as dt
import importlib.util
import io
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


SPEC = importlib.util.spec_from_file_location(
    'journal_collect', Path(__file__).resolve().parents[1] / 'scripts' / 'collect.py')
collect = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(collect)
START = dt.datetime(2020, 1, 1, tzinfo=collect.ZONE)
END = START.replace(year=2021)


def reply(value, status=0):
    return subprocess.CompletedProcess([], status, json.dumps(value).encode(), b'private stderr')


def page(**fields):
    return reply({'ok': True, 'data': {'err_no': 0, 'data': {'HasMore': False, **fields}}})


class CollectTests(unittest.TestCase):
    def run_cli(self):
        return collect.read_cli('/mock/cli', 'video', 'list')

    def query(self, creator=False):
        return collect.query('/mock/cli', creator, START, END, {})

    @patch.object(collect.subprocess, 'run')
    def test_malformed_cli_envelopes(self, run):
        for value in (None, [], 42, 'not an object', {}, {'ok': 1}, {'ok': 'true'}):
            with self.subTest(value=value):
                run.return_value = reply(value)
                with self.assertRaisesRegex(SystemExit, 'boolean ok'):
                    self.run_cli()
        for value in (None, 42, [], 'business text'):
            with self.subTest(data=value):
                run.return_value = reply({'ok': True, 'data': value})
                with self.assertRaisesRegex(SystemExit, 'business response object'):
                    self.run_cli()
        for raw in (b'', b'not json', b'\xff\x00\x00'):
            with self.subTest(raw=raw):
                run.return_value = subprocess.CompletedProcess([], 3, raw, b'private stderr')
                with self.assertRaisesRegex(SystemExit, 'no usable JSON.*exit status 3'):
                    self.run_cli()

    @patch.object(collect.subprocess, 'run')
    def test_cli_errors_use_safe_structured_diagnostics(self, run):
        run.return_value = reply({'ok': False, 'error': {'code': 'AUTH_REQUIRED'}}, 1)
        with self.assertRaisesRegex(SystemExit, 'auth login'):
            self.run_cli()
        run.return_value = reply({'ok': False, 'error': {'code': 'AUTH_REFRESH_FAILED'}}, 1)
        with self.assertRaisesRegex(SystemExit, 'renewal failed.*auth status'):
            self.run_cli()
        run.return_value = reply({
            'ok': False,
            'error': {'code': 'REQUEST_TIMEOUT', 'details': {'phase': 'read_body', 'elapsed_ms': 2000}},
            'data': {'err_no': 95, 'LogID': 'support-95', 'err_msg': 'private body'},
        })
        with self.assertRaisesRegex(SystemExit, 'REQUEST_TIMEOUT.*err_no=95.*LogID=support-95.*phase=read_body') as ctx:
            self.run_cli()
        self.assertNotIn('private', str(ctx.exception))
        for error in ('bad error shape', [], True, None):
            with self.subTest(error=error):
                run.return_value = reply({'ok': True, 'error': error, 'data': {}}, 9)
                with self.assertRaisesRegex(SystemExit, 'exit status 9'):
                    self.run_cli()

    @patch.object(collect.subprocess, 'run')
    def test_subprocess_timeout_and_os_errors(self, run):
        run.side_effect = subprocess.TimeoutExpired('/mock/cli', 60, output=b'private reply')
        with self.assertRaisesRegex(SystemExit, 'video list.*60 seconds.*retry') as ctx:
            self.run_cli()
        self.assertNotIn('private', str(ctx.exception))
        self.assertEqual(run.call_args.kwargs, {'capture_output': True, 'timeout': 60})
        for exc in (FileNotFoundError(2, 'not found'), PermissionError(13, 'denied'), OSError('bad format')):
            with self.subTest(exc=exc):
                run.side_effect = exc
                with self.assertRaisesRegex(SystemExit, 'Cannot run.*--cli.*executable'):
                    self.run_cli()

    @patch.object(collect.subprocess, 'run')
    def test_business_envelope_is_validated(self, run):
        for code in (None, False, 0.0, [], 'not a number'):
            with self.subTest(code=code):
                run.return_value = reply({'ok': True, 'data': {'err_no': code}})
                with self.assertRaisesRegex(SystemExit, 'numeric business err_no'):
                    self.query()
        run.return_value = reply({'ok': True, 'data': {'err_no': '91', 'data': {'LogID': 'req-91'}}})
        with self.assertRaisesRegex(SystemExit, 'business failure.*err_no=91.*LogID=req-91'):
            self.query()
        for payload in (None, [], 0, {}, {'HasMore': 0}, {'HasMore': 'false'}):
            with self.subTest(payload=payload):
                run.return_value = reply({'ok': True, 'data': {'err_no': 0, 'data': payload}})
                with self.assertRaisesRegex(SystemExit, 'business data object with boolean HasMore'):
                    self.query()
        run.return_value = reply({'ok': True, 'data': {'err_no': '0', 'data': {'HasMore': False}}})
        self.assertEqual(self.query(), (set(), {}))

    @patch.object(collect.subprocess, 'run')
    def test_list_and_id_shape_validation(self, run):
        for fields, error in (
            ({'ItemIds': '1001'}, 'ItemIds.*array'),
            ({'Items': {}}, 'Items.*array'),
            ({'ItemIds': [True]}, 'invalid work ID'),
            ({'Items': [1]}, 'work entry object'),
            ({'Items': [{'ItemInfo': {'BaseInfo': {'Id': ['1001']}}}]}, 'missing work ID'),
        ):
            with self.subTest(fields=fields):
                run.return_value = page(**fields)
                with self.assertRaisesRegex(SystemExit, error):
                    self.query()
        run.return_value = page(ItemIds=None, Items=None)
        self.assertEqual(self.query(), (set(), {}))

    @patch.object(collect.subprocess, 'run')
    def test_favorites_pagination_and_nested_useful_fields(self, run):
        lower = int(START.timestamp()) * 1_000_000
        upper = int(END.timestamp()) * 1_000_000
        following = upper - 1_001
        run.side_effect = [
            page(HasMore=True, Cursor=str(following), ItemIds=[101, 102], Items=[{
                'ItemInfo': {
                    'BaseInfo': {'Id': [], 'ItemTitle': {}, 'OpenUserId': 'author-1'},
                    'ItemId': '101', 'Desc': '收藏标题',
                    'StatisticsInfo': {'DiggCountI64': False, 'DiggCount': '42', 'CommentCount': 0},
                    'StatusInfo': {'IsUserDigged': False},
                    'VideoInfo': {'Cover': {'UrlList': [2, 'http://insecure.test/cover', 'https://a.test/cover']}},
                    'RelatedUserInfo': {
                        'bad': 1, 'unrelated': {'BaseInfo': {'OpenId': 'other', 'Nickname': 'Wrong'}},
                        'author-1': {'BaseInfo': {'Nickname': []}, 'Nickname': 'Author'},
                    },
                },
                'Cover': {'UrlList': 'https://b.test/cover'},
            }]),
            page(Cursor={}, ItemIds=['101', '103'], Items=[{
                'ItemId': '103', 'OpenUserId': 'author-1', 'StatisticsInfo': [],
                'StatusInfo': {'IsUserDigged': 'false'}, 'RelatedUserInfo': [],
            }]),
        ]
        ids, rows = self.query()
        self.assertEqual(ids, {'101', '102', '103'})
        self.assertEqual(rows['101'], (
            {'title': '收藏标题', 'author': 'Author', 'by': 1, 'liked': False, 'likes': 42, 'comments': 0},
            ['https://a.test/cover', 'https://b.test/cover'],
        ))
        self.assertEqual(rows['103'], ({'title': '', 'author': None, 'by': 1, 'liked': None}, []))
        self.assertEqual(list(rows), ['101', '103'])
        calls = run.call_args_list
        for call, maximum in zip(calls, (upper, following)):
            self.assertEqual(call.args[0], ['/mock/cli', 'user', 'favorites', '--count', '30',
                                            '--min-time', str(lower), '--max-time', str(maximum)])

    @patch.object(collect.subprocess, 'run')
    def test_creator_mode_uses_milliseconds_and_recovers_fields(self, run):
        run.return_value = page(AwemeList=[{
            'ItemInfo': 'not an object',
            'AwemeInfo': {
                'BaseInfo': {'AwemeId': 1, 'CreateTime': '999999999999999999999999999999'},
                'CreateTime': '1577808000000', 'title': 'Example',
                'Statistics': {'PlayCount': '10', 'CollectCount': [], 'ShareCount': -1},
                'Cover': ['https://a.test/cover', None],
            },
        }])
        self.assertEqual(self.query(creator=True), ({'1'}, {'1': (
            {'title': 'Example', 'published': '2020-01-01T00:00:00+08:00', 'views': 10},
            ['https://a.test/cover'],
        )}))
        self.assertEqual(run.call_args.args[0], ['/mock/cli', 'video', 'list', '--count', '30',
                                                '--min-time', '1577808000000', '--max-time', '1609430400000'])

    @patch.object(collect.subprocess, 'run')
    def test_pagination_rejects_invalid_or_nonadvancing_cursors(self, run):
        lower = int(START.timestamp()) * 1_000_000
        upper = int(END.timestamp()) * 1_000_000
        for cursor in (None, True, {}, 'broken', float(upper - 1), lower - 1, lower, upper, upper + 1):
            with self.subTest(cursor=cursor):
                run.reset_mock()
                run.return_value = page(HasMore=True, Cursor=cursor)
                with self.assertRaisesRegex(SystemExit, 'invalid pagination cursor.*No snapshot was saved'):
                    self.query()
                run.assert_called_once()
        run.reset_mock()
        run.side_effect = [page(HasMore=True, Cursor=upper-1)] * 2
        with self.assertRaisesRegex(SystemExit, 'invalid pagination cursor'):
            self.query()
        self.assertEqual(run.call_count, 2)

    @patch.object(collect.subprocess, 'run')
    def test_main_rejects_bad_arguments_without_querying(self, run):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            cli = root / 'mock-cli'
            cli.touch()
            out = root / 'out'
            base = ['--year', '2020', '--dir', str(out), '--cli', str(cli)]
            for args, message in (
                (['--year', 'bad', '--dir', str(out)], 'invalid int value'),
                (base + ['--year', '0'], '--year must be between'),
                (base + ['--year', '9999'], '--year must be between'),
                (base + ['--year', '9998'], 'has not started'),
                (base + ['--covers', '-1'], '--covers must be nonnegative'),
                (base + ['--cli', ''], '--cli must specify'),
                (base + ['--cli', str(root / 'absent')], 'pass --cli'),
                (base + ['--dir', str(cli)], 'new or empty folder'),
                (base + ['--dir', str(root)], 'new or empty folder'),
            ):
                with self.subTest(args=args), contextlib.redirect_stderr(io.StringIO()) as err:
                    with self.assertRaises(SystemExit) as ctx:
                        collect.main(args)
                    self.assertEqual(ctx.exception.code, 2)
                    self.assertIn(message, err.getvalue())
            self.assertFalse(out.exists())
        run.assert_not_called()

    @patch.object(collect, 'fetch_covers')
    @patch.object(collect.subprocess, 'run')
    def test_main_keeps_filtered_id_count_and_monthly_check(self, run, fetch_covers):
        with tempfile.TemporaryDirectory() as temp, contextlib.redirect_stdout(io.StringIO()):
            root = Path(temp)
            cli = root / 'mock-cli'
            cli.touch()
            out = root / 'out'
            run.side_effect = [page(ItemIds=[101]), page(ItemIds=['101']), *([page()] * 11)]
            collect.main(['--year', '2020', '--dir', str(out), '--cli', str(cli), '--covers', '0', '--monthly'])
            snapshot = json.loads((out / 'snapshot.json').read_text(encoding='utf8'))
            self.assertEqual(snapshot, {'mode': 'favorites', 'year': 2020, 'date': '2020-12-31',
                                        'idCount': 1, 'items': [], 'monthlyCounts': [1] + [0]*11})
        self.assertEqual(run.call_count, 13)
        fetch_covers.assert_not_called()

    @patch.object(collect, 'fetch_covers')
    @patch.object(collect.subprocess, 'run')
    def test_main_leaves_no_output_on_bad_page(self, run, fetch_covers):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            cli = root / 'mock-cli'
            cli.touch()
            out = root / 'out'
            run.return_value = page(Items=[{'Id': '101', 'Cover': 'https://a.test/cover'}], HasMore=True)
            with self.assertRaisesRegex(SystemExit, 'invalid pagination cursor'):
                collect.main(['--year', '2020', '--dir', str(out), '--cli', str(cli)])
            self.assertFalse(out.exists())
        fetch_covers.assert_not_called()


if __name__ == '__main__':
    unittest.main()
