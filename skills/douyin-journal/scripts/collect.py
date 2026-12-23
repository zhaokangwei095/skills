"""Read a local Douyin Open CLI collection and save a small offline snapshot."""
import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


CLI_TIMEOUT = 60


def as_object(value):
    return value if isinstance(value, dict) else {}


def integer(value):
    """Accept JSON integers and decimal strings, but not booleans or floats."""
    if type(value) is int:
        return value
    if isinstance(value, str) and re.fullmatch(r'-?[0-9]+', value):
        try:
            return int(value)
        except ValueError:  # Python may cap the length of integer strings.
            pass
    return None


def diagnostic(value):
    # Only show structured identifiers, not raw response text, stdout or stderr.
    if isinstance(value, str) and re.fullmatch(r'[A-Za-z0-9_.:-]{1,100}', value):
        return value
    return None


def failure_context(reply):
    business = as_object(reply.get('data'))
    error = as_object(reply.get('error'))
    details = as_object(error.get('details'))
    parts = []
    code = integer(business.get('err_no'))
    if code not in (None, 0):
        parts.append(f'err_no={code}')
    for source in (details, business, as_object(business.get('data')), reply):
        log_id = diagnostic(source.get('log_id')) or diagnostic(source.get('LogID'))
        if log_id:
            parts.append(f'LogID={log_id}')
            break
    for field in ('reason', 'stage', 'phase', 'elapsed_ms', 'timeout_ms', 'response_received'):
        value = details.get(field)
        if type(value) in (int, bool) or diagnostic(value):
            parts.append(f'{field}={value}')
    return f' ({", ".join(parts)})' if parts else ''


def bad_response(command, issue):
    raise SystemExit(f'{command}: {issue}. Check the douyin-open-cli version and response schema.')


def read_cli(cli, *args):
    command = f'douyin-open-cli {" ".join(args[:2])}'
    try:
        proc = subprocess.run([cli, *args], capture_output=True, timeout=CLI_TIMEOUT)
    except subprocess.TimeoutExpired:
        raise SystemExit(f'{command} did not finish within {CLI_TIMEOUT} seconds. '
                         'Check the connection and retry.') from None
    except OSError as exc:
        raise SystemExit(f'Cannot run {command}: {exc.strerror or str(exc)}. '
                         'Check that --cli points to an executable file.') from None
    try:
        reply = json.loads(proc.stdout)
    except (ValueError, RecursionError):
        bad_response(command, f'no usable JSON from the CLI (exit status {proc.returncode})')
    if not isinstance(reply, dict) or type(reply.get('ok')) is not bool:
        bad_response(command, 'expected a CLI response object with boolean ok')
    if proc.returncode or not reply['ok']:
        reason = diagnostic(as_object(reply.get('error')).get('code'))
        detail = failure_context(reply)
        status = f' ({reason})' if reason else f' (exit status {proc.returncode})' if proc.returncode else ''
        if reason == 'AUTH_REQUIRED':
            action = 'Sign in with douyin-open-cli auth login, then retry.'
        elif reason == 'AUTH_REFRESH_FAILED':
            action = 'Authorization renewal failed. Check local authorization with douyin-open-cli auth status.'
        elif reason in ('REQUEST_TIMEOUT', 'REQUEST_CANCELED', 'NETWORK_ERROR'):
            action = 'Check the connection and retry the query.'
        else:
            action = 'Check the CLI version, connection and granted permissions.'
        raise SystemExit(f'{command} failed{status}{detail}. {action}')
    data = reply.get('data')
    if not isinstance(data, dict):
        bad_response(command, 'expected a business response object in CLI data')
    return data


def fetch_covers(directory, jobs):
    try:
        from PIL import Image, ImageOps
        import io
    except ImportError:
        print('Install Pillow for covers, or supply numbered JPEGs in covers/.')
        return
    directory.mkdir(exist_ok=True)

    def download(job):
        n, urls = job
        for url in urls:
            if not url.startswith('https://'):
                continue
            try:
                with urllib.request.urlopen(url, timeout=12) as response:
                    raw = response.read(10_000_000)
                with Image.open(io.BytesIO(raw)) as original:
                    image = ImageOps.exif_transpose(original).convert('RGB')
                    image.thumbnail((750, 1050))
                    image.save(directory / f'{n:02}.jpg', quality=86)
                return
            except (ValueError, OSError, Image.DecompressionBombError):
                continue
        print(f'Cover unavailable for item {n}')

    with ThreadPoolExecutor(5) as pool:
        list(pool.map(download, jobs))


ZONE = dt.timezone(dt.timedelta(hours=8))
EPOCH = dt.datetime(1970, 1, 1, tzinfo=dt.timezone.utc)


def text(value):
    return value if isinstance(value, str) and value.strip() else None


def identifier(value):
    if type(value) is int and value > 0:
        return str(value)
    return text(value)


def count(value):
    number = integer(value)
    return number if number is not None and number >= 0 else None


def boolean(value):
    return value if type(value) is bool else None


def fields(objects, *keys):
    for obj in objects:
        for key in keys:
            yield obj.get(key)


def first(objects, normalize, *keys):
    for raw in fields(objects, *keys):
        value = normalize(raw)
        if value is not None:
            return value
    return None


def object_fields(objects, *keys):
    return [value for value in fields(objects, *keys) if isinstance(value, dict)]


def publish_date(value):
    seconds = integer(value)
    if seconds is None or seconds <= 0:
        return None
    # Work timestamps may be expressed as seconds, milliseconds or microseconds.
    for _ in range(2):
        if seconds > 10**11:
            seconds //= 1000
    try:
        utc = EPOCH + dt.timedelta(seconds=seconds)
        return utc.astimezone(ZONE).isoformat()
    except (OverflowError, ValueError):
        return None


def author_name(sources, uid):
    if uid is None:
        return None
    for users in object_fields(sources, 'RelatedUserInfo'):
        for map_key, raw in users.items():
            user = as_object(raw)
            levels = [as_object(user.get('BaseInfo')), user]
            if (first(levels, identifier, 'OpenId', 'OpenUserId', 'open_id') or map_key) == uid:
                name = first(levels, text, 'Nickname', 'nickname')
                if name is not None:
                    return name
    return None


def cover_urls(sources):
    videos = object_fields(sources, 'VideoInfo', 'video', 'Video')
    urls = []
    for cover in fields([*videos, *sources], 'Cover', 'cover'):
        candidates = (fields([cover], 'UrlList', 'url_list', 'Url', 'url')
                      if isinstance(cover, dict) else [cover])
        for candidate in candidates:
            for url in candidate if isinstance(candidate, list) else [candidate]:
                if isinstance(url, str) and url.startswith('https://') and url not in urls:
                    urls.append(url)
    return urls


def unpack(entry, creator, authors, command='Douyin list'):
    if not isinstance(entry, dict):
        bad_response(command, 'expected a work entry object')
    outer = [*object_fields([entry], 'ItemInfo', 'AwemeInfo'), entry]
    bases = object_fields(outer, 'BaseInfo')
    sources = [*bases, *outer]
    key = first(sources, identifier, 'Id', 'AwemeId', 'ItemId', 'aweme_id', 'item_id', 'id')
    if key is None:
        bad_response(command, 'unrecognized or missing work ID')
    row = {'title': (first(sources, text, 'ItemTitle', 'Desc', 'Caption', 'desc', 'title') or '')[:200]}
    if creator:
        published = first(sources, publish_date, 'CreateTime', 'create_time', 'PublishTime')
        if published is not None:
            row['published'] = published
    else:
        uid = first(sources, identifier, 'OpenUserId', 'open_user_id')
        row['author'] = author_name([*outer, *bases], uid)
        row['by'] = authors.setdefault(uid, len(authors)+1) if uid else None
        statuses = object_fields([*outer, *bases], 'StatusInfo', 'Status', 'status')
        row['liked'] = first([*statuses, *sources], boolean, 'IsUserDigged', 'is_user_digged')
    stats = object_fields([*outer, *bases], 'StatisticsInfo', 'Statistics', 'statistics')
    for name, field in [('likes', 'Digg'), ('comments', 'Comment'), ('shares', 'Share'),
                        ('saves', 'Collect'), ('views', 'Play')]:
        value = first([*stats, *sources], count, field+'CountI64', field+'Count', field.lower()+'_count')
        if value is not None:
            row[name] = value
    return key, row, cover_urls([*outer, *bases])


def page_items(data, field, command):
    value = data.get(field)
    if value is None:
        return []  # The service can omit empty collections or encode them as null.
    if not isinstance(value, list):
        bad_response(command, f'expected {field} to be an array')
    return value


def timestamp(value, units):
    delta = value - EPOCH
    return (delta.days*86400 + delta.seconds)*units + delta.microseconds//(1_000_000//units)


def query(cli, creator, begin, end, authors):
    units = 1000 if creator else 1_000_000
    lower, cursor = timestamp(begin, units), timestamp(end, units)
    if not 0 <= lower < cursor:
        raise SystemExit('Invalid query time range. Choose a year with an elapsed, supported date range.')
    ids, rows = set(), {}
    args = ('video', 'list') if creator else ('user', 'favorites')
    command = f'douyin-open-cli {" ".join(args)}'
    while True:
        result = read_cli(cli, *args, '--count', '30', '--min-time', str(lower), '--max-time', str(cursor))
        code = integer(result.get('err_no'))
        if code is None:
            bad_response(command, 'expected a numeric business err_no')
        if code != 0:
            detail = failure_context({'data': result})
            raise SystemExit(f'{command} reported a business failure{detail}. Check the granted permissions '
                             'and service status; retain the LogID for support if provided.')
        data = result.get('data')
        if not isinstance(data, dict) or type(data.get('HasMore')) is not bool:
            bad_response(command, 'expected a business data object with boolean HasMore')
        for raw in page_items(data, 'ItemIds', command):
            key = identifier(raw)
            if key is None:
                bad_response(command, 'ItemIds contains an invalid work ID')
            ids.add(key)
        for entry in page_items(data, 'AwemeList' if creator else 'Items', command):
            key, row, urls = unpack(entry, creator, authors, command)
            ids.add(key)
            rows[key] = (row, urls)
        if not data['HasMore']:
            return ids, rows
        following = integer(data.get('Cursor'))
        if following is None or not lower < following < cursor:
            raise SystemExit(f'{command}: invalid pagination cursor; expected an integer strictly between '
                             'the requested time bounds. Check the CLI version and retry. No snapshot was saved.')
        cursor = following


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument('--year', type=int, required=True)
    parser.add_argument('--dir', type=Path, required=True)
    parser.add_argument('--cli')
    parser.add_argument('--covers', type=int, default=60)
    parser.add_argument('--mode', choices=['favorites', 'creator'], default='favorites')
    parser.add_argument('--monthly', action='store_true', help='Check each month against the annual query')
    args = parser.parse_args(argv)
    if not 1971 <= args.year <= 9998:
        parser.error('--year must be between 1971 and 9998 (the API requires nonnegative Unix timestamps)')
    if args.covers < 0:
        parser.error('--covers must be nonnegative (use 0 to skip covers)')
    if args.cli == '':
        parser.error('--cli must specify a path to the Douyin Open CLI executable')
    start = dt.datetime(args.year, 1, 1, tzinfo=ZONE)
    end = min(dt.datetime.now(ZONE), start.replace(year=args.year+1))
    if end <= start:
        parser.error('the chosen --year has not started (UTC+8)')
    try:
        if args.dir.exists() and (not args.dir.is_dir() or any(args.dir.iterdir())):
            parser.error('--dir must specify a new or empty folder for this account and year')
        default = Path(os.getenv('LOCALAPPDATA', '.'))/'douyin-open-cli/bin/douyin-open-cli.exe'
        cli = Path(args.cli or shutil.which('douyin-open-cli') or default).absolute()
        if not cli.is_file():
            parser.error('pass --cli with a Douyin Open CLI executable path or supply a local snapshot')
    except (OSError, ValueError) as exc:
        parser.error(f'cannot access --dir or --cli: {exc}')
    creator = args.mode == 'creator'
    authors = {}
    # Business queries allow the official CLI to renew an expired authorization.
    ids, rows = query(cli, creator, start, end, authors)
    months = []
    if args.monthly and ids:
        seen = set()
        for m in range(1, 13):
            begin = start.replace(month=m)
            if begin >= end:
                break
            stop = min(end, start.replace(month=m+1) if m < 12 else end)
            keys, _ = query(cli, creator, begin, stop, authors)
            if seen & keys:
                raise SystemExit('Overlapping monthly IDs. Retry without --monthly.')
            seen.update(keys)
            months.append(len(keys))
            for key in keys & rows.keys():
                rows[key][0]['month'] = m
        if ids != seen:
            raise SystemExit('Month/year mismatch. Retry without --monthly.')
    records, jobs = [], []
    for n, (row, urls) in enumerate(rows.values(), 1):
        row['n'] = n
        records.append(row)
        if urls and len(jobs) < args.covers:
            jobs.append((n, urls))
    last = (end - dt.timedelta(microseconds=1)).date()
    snapshot = dict(mode=args.mode, year=args.year, date=str(last), idCount=len(ids), items=records)
    if months:
        snapshot['monthlyCounts'] = months
    try:
        encoded = json.dumps(snapshot, ensure_ascii=False, indent=2).encode('utf8')
    except UnicodeError:
        raise SystemExit('The CLI returned text that cannot be written as UTF-8. Check its response encoding.') from None
    try:
        args.dir.mkdir(parents=True, exist_ok=True)
        if jobs:
            fetch_covers(args.dir/'covers', jobs)
        (args.dir/'snapshot.json').write_bytes(encoded)
    except OSError as exc:
        raise SystemExit(f'Cannot write the snapshot to --dir: {exc}. Choose a writable folder and retry.') from None
    print(args.mode, len(ids), 'unique IDs,', len(records), 'readable posts, monthly:', months)


if __name__ == '__main__':
    main()
