"""Editorial choices for each report, using only the current snapshot."""
from collections import Counter
import datetime as dt


METRICS = ('views', 'likes', 'comments', 'saves', 'shares')
NAMES = {
    'film': ('这一年，按下收藏的瞬间', '这一年，我拍下的第一帧', 'A year in frames', 'My year behind the lens'),
    'liquid': ('我把好奇心交给了几月', '我在什么时候按下发布', 'A clock of curiosity', 'When I hit publish'),
    'bubbles': ('兴趣之间的化学反应', '我的选题实验室', 'Curiosity blends', 'My topic lab'),
    'journal': ('藏在纸页里的心事', '镜头之外的手记', 'Notes to myself', 'Behind my shots'),
    'vinyl': ('如果收藏夹是一张唱片', '我的年度双面专辑', 'My mixtape', 'My double album'),
    'galaxy': ('遇见过的创作者', '我的系列宇宙', 'My creator orbit', 'My series universe'),
    'type': ('藏在标题里的词', '我用什么词开场', 'Words I saved', 'My opening lines'),
    'receipt': ('热闹与冷门之间', '每条作品的回响', 'Hidden gems & hits', 'My response receipt'),
    'tides': ('我的四季潮汐', '四季里的创作潮汐', 'Seasonal tides', 'A year of making'),
    'dome': ('我的私人放映厅', '我的年度作品展', 'My screening room', 'My retrospective')
}


def normalize(snapshot):
    if not isinstance(snapshot, dict):
        raise ValueError('Snapshot must be a JSON object.')
    rows = snapshot.get('items')
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise ValueError('items must be an array of objects.')
    total = snapshot.get('idCount', len(rows))
    if type(total) is not int or total < len(rows):
        raise ValueError('idCount must be an integer at least as large as the readable item count.')
    if 'sample' in snapshot and type(snapshot['sample']) is not bool:
        raise ValueError('sample must be a boolean.')
    mode = snapshot.get('mode', 'favorites')
    if mode not in ('favorites', 'creator'):
        raise ValueError('mode must be creator or favorites')
    try:
        end = dt.date.fromisoformat(snapshot.get('date', '')[:10])
    except (TypeError, ValueError):
        raise ValueError('Snapshot date must start with an ISO date (YYYY-MM-DD).') from None
    year = snapshot.get('year', end.year)
    if type(year) is str and len(year) == 4 and year.isascii() and year.isdigit():
        year = int(year)
    if type(year) is not int:
        raise ValueError('year must be a four-digit year.')
    if end.year != year:
        raise ValueError('The report end date must be in the selected year.')
    zone = dt.timezone(dt.timedelta(hours=8))
    for row in rows:
        for field in ('author', 'title'):
            if row.get(field) is not None and not isinstance(row[field], str):
                raise ValueError(f'{field} must be a string or null.')
        if row.get('by') is not None and type(row['by']) not in (str, int):
            raise ValueError('by must be a string, integer or null.')
        if row.get('month') is not None and (type(row['month']) is not int or not 1 <= row['month'] <= end.month):
            raise ValueError('Invalid event month.')
        if mode == 'creator':
            row.pop('liked', None)
            row['author'] = row.get('author') or snapshot.get('owner')
            if row.get('published') not in (None, ''):
                try:
                    stamp = dt.datetime.fromisoformat(row['published'].replace('Z', '+00:00'))
                    local = stamp.astimezone(zone) if stamp.tzinfo else stamp
                except (AttributeError, ValueError, OverflowError):
                    raise ValueError('published must be an ISO date or timestamp.') from None
                if local.year != year or local.date() > end:
                    raise ValueError('Publication outside the report period.')
                if row.get('month') not in (None,local.month):
                    raise ValueError('Month does not match published date.')
                row['month'] = local.month
                row['published'] = local.date().isoformat()
        for key in METRICS:
            value = row.get(key)
            if value is not None and (type(value) is not int or value<0):
                raise ValueError(f'Invalid {key}. Use a non-negative integer or null.')
    counts = snapshot.get('monthlyCounts')
    if counts is not None:
        observed = Counter(r.get('month') for r in snapshot['items'])
        if (not isinstance(counts, list) or len(counts) != end.month or any(type(x) is not int or x<observed[m] for m,x in enumerate(counts,1))
                or sum(counts)!=total or observed[None]):
            raise ValueError('Monthly counts do not reconcile with the report.')


def publication_story(lookup):
    """Calculate from all dated rows before choosing the embedded subset."""
    dated = sorted((dt.date.fromisoformat(row['published']), n)
                   for n, row in lookup.items() if row.get('published'))
    pairs = [(b_date.toordinal() - a_date.toordinal(), a, b)
             for (a_date, a), (b_date, b) in zip(dated, dated[1:])]
    return dict(known=len(dated), endpoints=[dated[0][1], dated[-1][1]] if dated else [],
                gap=max(pairs, key=lambda pair: pair[0]) if pairs else None)


def choose_rows(lookup, selected, publication):
    # Retain the actual leaders even in large snapshots where only a subset has images.
    for key in METRICS:
        ranked = sorted((n for n,r in lookup.items() if r.get(key) is not None),key=lambda n:lookup[n][key])
        selected.update(ranked[:2]+ranked[-3:])
    for month in range(1,13):
        ids = [n for n,r in lookup.items() if r.get('month')==month]
        selected.update(ids[:2])
    selected.update(publication['endpoints'])
    if publication['gap']:
        selected.update(publication['gap'][1:])


def add_insights(data,snapshot,lookup,groups):
    creator = snapshot.get('mode')=='creator'
    data.update(mode='creator' if creator else 'favorites', sample=bool(snapshot.get('sample')))
    if creator:
        data['insights']['creator']=None
        data['stats']['authors']=0
    tags={n:g['name'] for g in groups for n in g['ids']}
    for n,photo in data['photos'].items():
        row=lookup[n]
        photo.update(topic=tags[n],month=row.get('month'),published=row.get('published') if creator else None)
        photo.update({key:row[key] for key in METRICS if row.get(key) is not None})
    history=[]
    monthly=snapshot.get('monthlyCounts')
    month_known = sum(row.get('month') is not None for row in lookup.values())
    data['historyScope'] = ('verified' if monthly is not None else
                            'readable' if month_known == len(lookup) else None)
    if data['historyScope']:
        for m in range(1,int(data['end'][5:7])+1):
            batch=[n for n,r in lookup.items() if r.get('month')==m]
            history.append(dict(month=m,count=monthly[m-1] if monthly else len(batch),readable=len(batch),
                                tags=Counter(tags[n] for n in batch),ids=[n for n in batch if n in data['photos']]))
    data['history']=history
    data['topicSaves']={}
    for group in groups:
        numbers=[lookup[n].get('saves') for n in group['ids']]
        if all(n is not None for n in numbers):
            data['topicSaves'][group['name']]=sum(numbers)
    data['metrics']={}
    for key in METRICS:
        known=[r[key] for r in lookup.values() if r.get(key) is not None]
        if known:
            data['metrics'][key]=dict(known=len(known),total=sum(known))
    data['stats']['publishedMonths']=sum(m['count']>0 for m in history) if history else None
    data['stats'].update(topics=len(groups), unreadable=data['stats']['total']-len(lookup),
                         monthKnown=month_known, dateKnown=data['publication']['known'])
    return data


def edition(data, key):
    """Give the reader a different opening question, evidence and closing for each lens."""
    creator = data['mode']=='creator'
    en = data['language']=='en'
    def tr(zh,english):
        return english if en else zh
    def dual(saved,created):
        return created if creator else saved
    title=NAMES[key][int(creator)+2*int(en)]
    photos=data['photos']
    groups=data['groups']
    stats=data['stats']
    count=stats['count']
    history=data['history']
    verified = data['historyScope'] == 'verified'
    source=list(photos)
    dated=[n for n in source if photos[n].get('month')]
    dated.sort(key=lambda n:(photos[n]['month'],photos[n]['published'] or '',n))
    ranked=sorted([n for n in source if 'likes' in photos[n]],key=lambda n:photos[n]['likes'],reverse=True)
    first=groups[0]['name']
    second=groups[1]['name'] if len(groups)>1 else first
    def img(ids):
        return [dict(n=n,caption=(photos[n]['title'] or photos[n]['topic']).split('#')[0].strip()[:11] or photos[n]['topic']) for n in dict.fromkeys(ids)][:3]
    def page(head,body,ids):
        return dict(title=head,note=body,photos=img(ids))
    def by_role(role):
        return [ch for ch in data['chapters'] if ch.get('role')==role][:1]
    extra=[]
    if key=='film':
        order=dated or source
        selected=[order[0],order[len(order)//2],order[-1]]
        note=tr('把这一年剪成一卷短片。滑动胶片，让画面停在你还记得的地方。','Scrub through the frames and stop at one you remember.')
        for index,period in enumerate(([m for m in history if m['ids']][:1], [m for m in history if m['ids']][-1:])):
            if not period or (index and len([m for m in history if m['ids']])<2):continue
            m=period[0];phrase=tr('开场','Opening') if not index else tr('片尾','Final scene')
            extra.append(page(f"{phrase} · {m['month']:02}",tr(f"这个月有 {m['readable']} 条可读作品。镜头里有{'、'.join(m['tags'])}。",f"{m['readable']} readable posts this month. {', '.join(m['tags'])}."),m['ids']))
        if not extra:extra=[data['closing']]
    elif key=='liquid':
        selected=dated or source
        note=tr('把每个月拨到眼前，找出最密集的那一段。','Turn the dial to your busiest month.') if history else tr('拨动指针，回看每个主题留下的作品。','Explore the topics on your dial.')
        if history:
            peak=max(history,key=lambda m:m['count']);selected=peak['ids'] or selected
            if verified:
                peak_note = tr(f"核对的 ID 中，{peak['month']} 月有 {peak['count']} 条，其中 {peak['readable']} 条可读。",
                               f"Month {peak['month']} had {peak['count']} verified IDs, {peak['readable']} readable.")
            else:
                peak_note = tr(f"只统计可读样本：{peak['month']} 月有 {peak['count']} 条。",
                               f"Readable sample only: {peak['count']} posts in month {peak['month']}.")
            extra.append(page(tr('峰值落在这里','Peak volume'),peak_note,selected))
        extra+=by_role('surprise')
    elif key=='bubbles':
        selected=[g['ids'][0] for g in groups]
        note=tr(f"{len(groups)} 个主题，{count} 条作品。把「{first}」和另一个主题放在一起，会碰出什么？",f"{len(groups)} themes, {count} posts. What pairs with {first}?") if len(groups)>1 else tr('这一年，一个主题里的不同切面。','Different sides of one topic.')
        extra=by_role('surprise') or [data['overview'] | {'photos':img(selected)}]
    elif key=='journal':
        selected=[p['n'] for p in data['cover']['photos']];title=data['cover']['title'];note=data['cover']['note']
        extra=by_role('wish')+[ch for ch in data['chapters'] if not ch.get('role')]+[data['closing']]
    elif key=='vinyl':
        selected=[g['ids'][0] for g in groups[:3]]
        note=tr('第一面留给熟悉的旋律，翻到背面，听听另一种节奏。','Familiar themes on side A, a change of tempo on side B.')
        for side,g in [('A',groups[0]),('B',groups[-1])][:min(2,len(groups))]:
            extra.append(page(f"SIDE {side} · {g['name']}",tr(f"这面唱片收进了「{g['name']}」。这个主题有 {g['count']} 条记录，选一条做主打。",f"Pick the lead track from {g['count']} posts in {g['name']}."),g['ids']))
    elif key=='galaxy':
        selected=[g['ids'][0] for g in groups] if creator else source
        note=dual(tr(f"{count} 条作品来自 {stats['authors']} 位可识别的作者。沿着一颗星，找到和它相连的作品。",f"Explore {stats['authors']} creators behind {count} posts."),tr('每颗星代表一个系列。看看哪些题材长成了自己的小宇宙。','Find the connections between your series.'))
        extra=by_role('creator')
        if not extra and data['insights']['creator']:
            best=data['insights']['creator'];selected=best['ids'];extra=[page('@'+best['name'],tr(f"这位作者在收藏里出现了 {best['count']} 次。",f"{best['count']} posts from this creator."),selected)]
        if creator:extra=[page(first,tr(f"{groups[0]['count']} 条作品连成了一条线。下一集，还能拍什么？",'What could the next episode look like?'),groups[0]['ids'])]
    elif key=='type':
        selected=sorted(source,key=lambda n:len(photos[n]['title']),reverse=True)
        note=tr('有些词总是出现，有些句子只读一遍就记住了。挑一句，把它放大。','Find a recurring word or turn one line into a poster.')
        extra=[data['closing']]
    elif key=='receipt':
        selected=[ranked[0],ranked[-1]] if ranked else source
        note=dual(tr('看看哪些作品被很多人看好，哪些只被少数人发现。','Browse popular picks and hidden gems.'),tr('把作品的赞、评论、分享和收藏一项项对账。','Reconcile reactions, shares and saves across your posts.'))
        if ranked:
            for metric,label in [('likes',tr('点赞','Likes')),('saves',tr('收藏','Saves'))]:
                pool=[n for n in source if metric in photos[n]]
                if pool:
                    best=max(pool,key=lambda n:photos[n][metric]);number=photos[best][metric]
                    extra.append(page(label+tr('最高的作品',' leader'),tr(f'可比作品中最高为 {number:,} 次。数据为查询时的作品累计值。',f'{number:,} lifetime reactions at the time of the snapshot.'),[best]))
    elif key=='tides':
        selected=dated or source
        note=tr('让一年的画面随季节涨落。点开一季，看那几个月留下了什么。','Explore what each season brought.') if history else tr('从画面冷暖里找一条线索。','Trace the tones of your images.')
        extra=by_role('wish')
    else:
        selected=[g['ids'][-1] for g in groups];note=tr('如果只能留三张画面，你会把哪三张挂上墙？','Choose the three frames you want to put on the wall.')
        extra=[data['closing']]
    if not history and key=='liquid':
        title=tr('时间表盘里的主题','Themes on the dial')
    if key=='receipt' and not data['metrics']:
        note=tr('逐项对照主题，点击小票翻看对应作品。','Read the topic receipt and open a representative post.')
    if creator:
        publication = data['publication']
        ordered = publication['endpoints']
        totals=data['metrics']
        def ranked_page(metric, heading, measure):
            ids=sorted((n for n in photos if metric in photos[n]),key=lambda n:photos[n][metric],reverse=True)
            if not ids:
                return []
            best=ids[0]
            value=photos[best][metric]
            text=tr(f"{totals[metric]['known']} 条有数据的投稿里，最高累计{measure}为 {value:,}（查询时）。",f"The highest {metric} total among {totals[metric]['known']} eligible posts was {value:,} at the time of the snapshot.")
            return [page(heading,text,[best])]
        if key=='film' and len(ordered)>1:
            debut,end=ordered[0],ordered[-1]
            interval=(dt.date.fromisoformat(photos[end]['published'])-dt.date.fromisoformat(photos[debut]['published'])).days
            extra=[page(tr('第一格和最后一格','Opening and closing shots'),tr(f"有确切日期的投稿中，{photos[debut]['published']} 和 {photos[end]['published']} 相隔 {interval} 天。再看这两帧，哪里变了？",f"{interval} days between the first and last dated posts. What changed?"),[debut,end])]+extra
        if key=='liquid' and publication['gap']:
            gap,a,b=publication['gap']
            extra.append(page(tr('两次发布之间','Between releases'),tr(
                f"在快照中 {publication['known']} 条有确切日期的投稿里，最长间隔为 {gap} 天。",
                f"The widest gap among {publication['known']} precisely dated posts in the snapshot was {gap} days."),[a,b]))
        if key=='bubbles' and 'saves' in totals:
            comparable=[(value,name) for name,value in data['topicSaves'].items()]
            if comparable:
                volume,name=max(comparable,key=lambda part:part[0]);size=next(g['count'] for g in groups if g['name']==name);extra.append(page(tr('被带走的选题','Saved by viewers'),tr(f'在收藏数据完整的主题中，「{name}」的 {size} 条作品查询时累计被收藏 {volume:,} 次，按总次数居首。',f'{name} led the fully measured themes with {volume:,} lifetime saves across {size} posts.'),next(g['ids'] for g in groups if g['name']==name)))
        if key=='galaxy':extra+=ranked_page('comments',tr('最热闹的评论区','Most discussed'),'评论数')
        if key=='type':extra+=ranked_page('shares',tr('被转发最多的标题','Most shared headline'),'分享数')
        if key=='tides' and history:
            q=[sum(m['count'] for m in history[i:i+3]) for i in range(0,len(history),3)]
            winner=q.index(max(q)); pool=[n for n in dated if (photos[n]['month']-1)//3==winner]
            scope = tr('已核对 ID', 'verified IDs') if verified else tr('可读样本', 'readable posts')
            if pool:extra.append(page(tr(f'第 {winner+1} 季度的浪峰',f'Q{winner+1} crest'),tr(f'截至报告日，第 {winner+1} 季度有 {q[winner]} 条{scope}，与其他已统计季度相比达到峰值。',f'Q{winner+1} peaked at {q[winner]} {scope} by the cutoff.'),pool))
        if key=='dome':extra+=ranked_page('views',tr('观众停下来的地方','Your most viewed work'),'播放数')
    if not extra and key!='journal':
        extra=[page(first,tr(f'「{first}」有 {groups[0]["count"]} 条可读作品。',f'{groups[0]["count"]} posts in {first}.'),groups[0]['ids'])]
    cover=page(title,note,selected)
    if key=='journal':cover=data['cover']
    elif key=='film' and not history:
        cover['title']=tr('我的年度胶卷','My reel')
    elif key=='tides' and not history:
        cover['title']=tr('画面里的冷与暖','Warm and cool')
    return dict(cover=cover,stories=extra)
