"""Top 10 Google searches trending now in the USA, Canada and India, with the news behind each one.

  python trends.py                      three lists of 10, for the past 24 hours, every category
  python trends.py --hours 4 --top 25   another period (4, 24, 48 or 168 hours) or length
  python trends.py --merge IN1+IN2+IN5 US4+US5    after a longer list: join searches about one story,
                                        renumber, and show 10 per country (needs no internet)
  python trends.py --skip sports        leave categories out (repeatable: --skip sports entertainment)
  python trends.py --pick IN3           everything known about one number from the last list

Needs only Python. It reads the page https://trends.google.com/trending as a visitor, no account or key.
The lists are saved in reels/trends/output/latest.json, so a pick like IN3 keeps its meaning.
If Google changes the page, it falls back to Google's RSS feed, which is shorter and has rough numbers."""
import argparse, datetime, json, re, sys, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / 'reels/trends/output/latest.json'
PLACES = {'US': 'USA', 'CA': 'Canada', 'IN': 'India'}
CATS = {1: 'autos', 2: 'beauty', 3: 'business', 4: 'entertainment', 5: 'food', 6: 'games', 7: 'health', 8: 'hobbies', 9: 'jobs-education', 10: 'law-government',
        11: 'other', 13: 'pets', 14: 'politics', 15: 'science', 16: 'shopping', 17: 'sports', 18: 'technology', 19: 'travel', 20: 'climate'}
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36', 'Accept-Language': 'en-US,en'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: return r.read().decode('utf-8', 'replace')


def from_page(geo, hours):
    """The page carries its whole table: [title, _, geo, [start], [end], _, searches, _, growth %, related searches, categories, ...]"""
    t = get(f'https://trends.google.com/trending?geo={geo}&hl=en-US&hours={hours}')
    for m in re.finditer(r"AF_initDataCallback\(\{key: 'ds:\d+'.*?data:(.*?), sideChannel: \{\}\}\);", t, re.S):
        d = json.loads(m[1])
        if len(d) > 1 and isinstance(d[1], list) and d[1] and isinstance(d[1][0], list):
            return [dict(title=x[0], searches=x[6] or 0, growth=x[8], started=x[3][0], active=not x[4], related=[q for q in (x[9] or []) if q != x[0]],
                         categories=[CATS.get(c, str(c)) for c in x[10] or []]) for x in d[1]]
    raise ValueError('the Trending page no longer has its table where this script looks')


def from_feed(geo):
    ns = '{https://trends.google.com/trending/rss}'; r = []
    for i in ET.fromstring(get(f'https://trends.google.com/trending/rss?geo={geo}').encode()).iter('item'):
        when = datetime.datetime.strptime(i.findtext('pubDate'), '%a, %d %b %Y %H:%M:%S %z')
        r.append(dict(title=i.findtext('title'), searches=int(re.sub(r'\D', '', i.findtext(ns + 'approx_traffic') or '0') or 0), growth=None, started=int(when.timestamp()), active=True, related=[], categories=[]))
    return r


def news(q, geo):
    try:
        x = ET.fromstring(get(f'https://news.google.com/rss/search?q={urllib.parse.quote(q + " when:3d")}&hl=en-{geo}&gl={geo}&ceid={geo}:en').encode())
        return [dict(title=(i.findtext('title') or '').rsplit(' - ', 1)[0], source=i.findtext('source'), link=i.findtext('link'), date=i.findtext('pubDate')) for i in list(x.iter('item'))[:4]]
    except Exception: return []      # a list without headlines is still useful


def country(geo, hours, top, skip):
    try: rows, src = from_page(geo, hours), 'page'
    except Exception as e: print(f'{PLACES[geo]}: {e}. Using the short feed.', file=sys.stderr); rows, src = from_feed(geo), 'feed'
    keep = []
    for r in sorted(rows, key=lambda r: -r['searches']):
        if r['categories'] and set(r['categories']) <= set(skip): continue
        keep.append(r)
        if len(keep) == top: break
    with ThreadPoolExecutor(5) as ex:
        for k, (r, nw) in enumerate(zip(keep, ex.map(lambda r: news(r['title'], geo), keep)), 1): r.update(id=f'{geo}{k}', news=nw)
    return dict(source=src, found=len(rows), trends=keep)


def short(n): return f'{n / 1e6:g}M+' if n >= 1e6 else f'{n / 1e3:g}K+' if n >= 1e3 else f'{n}+'


def more(r): return f" (+{len(r['also'])} similar)" if r.get('also') else ''


def show(d):
    now = datetime.datetime.now().timestamp()
    for geo, c in d['places'].items():
        print(f"\n## {PLACES[geo]}: top {len(c['trends'])} of {c['found']}, past {d['hours']} h" + (' (short feed, rough numbers)' if c['source'] == 'feed' else ''))
        print('| # | Trend | Searches | Growth | Started | Category | In the news |\n|---|---|---|---|---|---|---|')
        for r in c['trends']:
            head = r['news'][0]['title'].replace('|', '/') if r['news'] else '(no headline found)'
            print(f"| {r['id']} | {r['title']}{more(r)} | {short(r['searches'])} | {str(r['growth']) + '%' if r['growth'] else '-'} | {max(0, now - r['started']) / 3600:.0f} h ago | {', '.join(r['categories']) or '-'} | {head} |")
    print(f"\nTaken {d['taken']} from https://trends.google.com/trending")


def merge(groups, top):
    """Join the trends in each group under its first one, renumber and keep the biggest `top` per country."""
    d = json.loads(OUT.read_text(encoding='utf-8')); all_ = {r['id']: r for c in d['places'].values() for r in c['trends']}
    for g in groups:
        ids = g.upper().split('+')
        if bad := [i for i in ids if i not in all_]: raise SystemExit(f'not in the last list: {bad}')
        if len({i[:2] for i in ids}) > 1: raise SystemExit(f'{g}: join only within one country')
        all_[ids[0]].setdefault('also', []).extend(t for i in ids[1:] for t in [all_[i]['title'], *all_[i].get('also', [])])
        for i in ids[1:]: del all_[i]
    for geo, c in d['places'].items():
        c['trends'] = [r for r in c['trends'] if all_.get(r['id']) is r][:top]
        for k, r in enumerate(c['trends'], 1): r['id'] = f'{geo}{k}'
    OUT.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8'); show(d)


def main():
    sys.stdout.reconfigure(encoding='utf-8'); sys.stderr.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(); ap.add_argument('--hours', type=int, default=24, choices=[4, 24, 48, 168]); ap.add_argument('--top', type=int, default=10)
    ap.add_argument('--skip', nargs='*', default=[], choices=sorted(CATS.values())); ap.add_argument('--places', nargs='*', default=list(PLACES), choices=list(PLACES)); ap.add_argument('--pick'); ap.add_argument('--merge', nargs='*')
    a = ap.parse_args()
    if a.pick:
        d = json.loads(OUT.read_text(encoding='utf-8')); hit = [r for c in d['places'].values() for r in c['trends'] if r['id'] == a.pick.upper()]
        if not hit: raise SystemExit(f"{a.pick} is not in the last list (taken {d['taken']})")
        print('taken', d['taken']); print(json.dumps(hit[0], ensure_ascii=False, indent=1)); return
    if a.merge is not None: return merge(a.merge, a.top)
    with ThreadPoolExecutor(3) as ex: got = list(ex.map(lambda g: country(g, a.hours, a.top, a.skip), a.places))
    d = dict(taken=datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), hours=a.hours, places=dict(zip(a.places, got)))
    OUT.parent.mkdir(parents=True, exist_ok=True); OUT.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8'); show(d)


if __name__ == '__main__': main()
