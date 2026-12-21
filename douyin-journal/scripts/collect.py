"""Read a local Douyin Open CLI collection and save a small offline snapshot."""
import argparse
import datetime as dt
import json
import re
import os
import shutil
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


def read_cli(cli, *args):
    proc = subprocess.run([cli, *args], capture_output=True, timeout=60)
    try:
        reply = json.loads(proc.stdout)
    except ValueError:
        raise SystemExit('CLI returned no usable JSON. Check douyin-open-cli auth status.')
    if proc.returncode or not reply.get('ok'):
        reason = (reply.get('error') or {}).get('code')
        if reason == 'AUTH_REQUIRED':
            raise SystemExit('Sign in with douyin-open-cli auth login, then retry.')
        raise SystemExit(f'Douyin query failed ({reason}). Check the connection and permissions.')
    return reply['data']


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


def get(obj, *keys):
    for key in keys:
        value = obj.get(key)
        if value is not None and value != '':
            return value
    return None


def unpack(entry, creator, authors):
    info = entry.get('ItemInfo') or entry.get('AwemeInfo') or entry
    base = info.get('BaseInfo') or info
    key = get(base, 'Id','AwemeId','ItemId','aweme_id','item_id','id')
    if key is None:
        raise SystemExit('Unrecognized work ID. Check the CLI response schema.')
    row = {'title': str(get(base,'ItemTitle','Desc','Caption','desc','title') or '')[:200]}
    if creator:
        timestamp = get(base,'CreateTime','create_time','PublishTime')
        if timestamp and str(timestamp).isdigit():
            seconds = int(timestamp)
            while seconds > 10**11:
                seconds //= 1000
            if seconds:
                row['published'] = dt.datetime.fromtimestamp(seconds,ZONE).isoformat()
    else:
        uid = base.get('OpenUserId')
        users = [u.get('BaseInfo',{}) for u in (entry.get('RelatedUserInfo') or {}).values()]
        row['author'] = next((u.get('Nickname') for u in users if uid and u.get('OpenId') == uid), None)
        row['by'] = authors.setdefault(uid,len(authors)+1) if uid else None
        row['liked'] = (info.get('StatusInfo') or {}).get('IsUserDigged')
    stats = get(info,'StatisticsInfo','Statistics','statistics') or {}
    for name,field in [('likes','Digg'),('comments','Comment'),('shares','Share'),('saves','Collect'),('views','Play')]:
        value = get(stats,field+'CountI64',field+'Count',field.lower()+'_count')
        if value is not None and re.fullmatch('[0-9]+', str(value)):
            row[name]=int(value)
    video = get(info,'VideoInfo','video','Video') or {}
    cover = get(video,'Cover','cover') or get(info,'Cover','cover') or {}
    urls = get(cover,'UrlList','url_list') if isinstance(cover,dict) else [cover]
    return str(key),row,urls or []


def query(cli,creator,begin,end,authors):
    units = 1000 if creator else 1_000_000
    lower = int(begin.timestamp()*units)
    cursor = int(end.timestamp()*units)
    ids,rows = set(),{}
    command = ('video','list') if creator else ('user','favorites')
    while True:
        result=read_cli(cli,*command,'--count','30','--min-time',str(lower),'--max-time',str(cursor))
        data = result.get('data') or {}
        if result.get('err_no') != 0 or 'HasMore' not in data:
            raise SystemExit('Unexpected response. Check the CLI version or granted permissions.')
        ids.update(str(key) for key in data.get('ItemIds') or [])
        for entry in data.get('AwemeList' if creator else 'Items') or []:
            key,row,urls=unpack(entry,creator,authors)
            ids.add(key)
            rows[key]=(row,urls)
        if not data['HasMore']:
            return ids,rows
        following = int(data.get('Cursor') or 0)
        if not lower <= following < cursor:
            raise SystemExit('Invalid pagination cursor. No partial report was saved.')
        cursor=following


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--year',type=int,required=True)
    parser.add_argument('--dir',type=Path,required=True)
    parser.add_argument('--cli')
    parser.add_argument('--covers',type=int,default=60)
    parser.add_argument('--mode',choices=['favorites','creator'],default='favorites')
    parser.add_argument('--monthly',action='store_true',help='Check each month against the annual query')
    args=parser.parse_args()
    default=Path(os.getenv('LOCALAPPDATA','.'))/'douyin-open-cli/bin/douyin-open-cli.exe'
    cli=args.cli or shutil.which('douyin-open-cli') or default
    if not Path(cli).is_file():
        raise SystemExit('Pass --cli with a Douyin Open CLI path or supply a local snapshot.')
    start=dt.datetime(args.year,1,1,tzinfo=ZONE)
    end=min(dt.datetime.now(ZONE),start.replace(year=args.year+1))
    if end<=start:
        raise SystemExit('The chosen year has not started.')
    if args.dir.exists() and any(args.dir.iterdir()):
        raise SystemExit('Use a fresh folder for this account and year.')
    creator=args.mode=='creator'
    authors={}
    # Business queries allow the official CLI to renew an expired authorization.
    ids,rows=query(cli,creator,start,end,authors)
    months=[]
    if args.monthly and rows:
        seen=set()
        for m in range(1,13):
            begin=start.replace(month=m)
            if begin>=end:
                break
            stop=min(end,start.replace(month=m+1) if m<12 else end)
            keys,_=query(cli,creator,begin,stop,authors)
            if seen & keys:
                raise SystemExit('Overlapping monthly IDs. Retry without --monthly.')
            seen.update(keys)
            months.append(len(keys))
            for key in keys & rows.keys():
                rows[key][0]['month']=m
        if ids != seen:
            raise SystemExit('Month/year mismatch. Retry without --monthly.')
    records=[]
    jobs=[]
    for n,(row,urls) in enumerate(rows.values(),1):
        row['n']=n
        records.append(row)
        if urls and len(jobs)<args.covers:
            jobs.append((n,urls))
    last=(end-dt.timedelta(microseconds=1)).date()
    snapshot=dict(mode=args.mode,year=args.year,date=str(last),idCount=len(ids),items=records)
    if months:
        snapshot['monthlyCounts']=months
    args.dir.mkdir(parents=True,exist_ok=True)
    if jobs:
        fetch_covers(args.dir/'covers',jobs)
    (args.dir/'snapshot.json').write_text(json.dumps(snapshot,ensure_ascii=False,indent=2),encoding='utf8')
    print(args.mode,len(ids),'unique IDs,',len(records),'readable posts, monthly:',months)


if __name__=='__main__':
    main()
