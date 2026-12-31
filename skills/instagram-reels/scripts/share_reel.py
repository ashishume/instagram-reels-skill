"""Put a finished reel in the shared Google Drive folder, so the Mac, the PC and the phone all have it.

  share_reel.py add <slug>                       copy the video, cover and captions to Reels/Ready to post/<name>
                                                 (output/<slug>-v2.mp4 goes into the same folder)
  share_reel.py status <name> [instagram|youtube]  before any upload: is it there, and is it posted already
  share_reel.py done <name> instagram|youtube    note where it was posted; after both, its files are deleted and
                                                 only the links stay, in Reels/Posted
  share_reel.py list                             what is waiting and what is posted
  share_reel.py where [PATH]                     show the shared folder, or choose it on this computer

add options:  --video PATH    another file than output/<slug>.mp4 (the folder is named after the file)
              --caption PATH  another caption file than script/SCRIPT.md or script/CAPTION*.md
              --cover PATH    another cover than covers/output/cover-<name>.jpg or output/cover-<name>.jpg
              --music TEXT    the song and artist, written to music.txt; its volume is 30% unless you give another
              --no-video      only the cover, texts and record: to save space, or when the video isn't here
done options: --link URL, --date 2026-12-29 (default: today)

It uses the "Reels" folder in the My Drive of the axpolabs Google account, and finds it by itself, also with several
accounts on one computer. If more than one account has a "Reels" folder, choose once with "where".
Deleted files stay in Google Drive's trash for 30 days. It never posts anything, and it needs nothing but Python.
"""
import argparse
import datetime
import hashlib
import os
import re
import shutil
import string
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from post_reel import REELS, find_caption, folder  # noqa: E402

CHOSEN = Path.home() / '.reels-folder'          # this computer's choice, never in the repo
NAME = 'Reels'                                # the folder in the My Drive of the axpolabs account
OLD = 'reels-video'                           # used until 2026-12-29, in another account
READY, POSTED = 'Ready to post', 'Posted'
PLACES = ('instagram', 'youtube')


def drives():
    """Every Google Drive 'My Drive' folder on this computer."""
    if sys.platform == 'win32':
        found = [Path(f'{d}:/My Drive') for d in string.ascii_uppercase] + [Path.home() / 'My Drive']
    else:
        found = [*(Path.home() / 'Library/CloudStorage').glob('GoogleDrive-*/My Drive'), Path.home() / 'My Drive']
    return [p for p in found if p.is_dir()]


def shared():
    if os.environ.get('REELS_FOLDER'):
        return Path(os.environ['REELS_FOLDER'])
    if CHOSEN.exists():
        path = Path(CHOSEN.read_text(encoding='utf-8').strip())
        if path.name == OLD:
            sys.exit(f'{path} is the old folder. Choose the new one with: share_reel.py where PATH/{NAME}')
        if not path.parent.is_dir():
            sys.exit(f'{path.parent} is not there. Is Google Drive running and signed in?')
        return path
    found = drives()
    if not found:
        sys.exit('Google Drive was not found. Install Google Drive for desktop and sign in, '
                 'or choose a folder with: share_reel.py where PATH')
    ready = [p / NAME for p in found if (p / NAME).is_dir()]
    if not ready:         # never make the folder here: in the wrong account it would split the record in two
        sys.exit(f'No "{NAME}" folder in the Google Drives on this computer. Sign in to the axpolabs account '
                 'in Google Drive for desktop. Found only:\n' + '\n'.join(f'  {p}' for p in found))
    if len(ready) > 1:
        sys.exit(f'Several "{NAME}" folders were found. Choose one with: share_reel.py where PATH\n'
                 + '\n'.join(f'  {p}' for p in ready))
    return ready[0]


def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while block := f.read(1 << 20):
            h.update(block)
    return h.hexdigest()


def copy(src, dst):
    if dst.exists() and dst.stat().st_size == src.stat().st_size and digest(src) == digest(dst):
        return 'already there'
    shutil.copy2(src, dst)
    if digest(src) != digest(dst):
        sys.exit(f'{dst} is not the same as {src}. Try again.')
    return 'copied'


def youtube_text(files):
    """Title on the first line, then the description. They are under one YouTube heading, or have a heading each."""
    if len(files) != 1 or not files[0].exists():
        return None
    lines, inside = [], False
    for line in files[0].read_text(encoding='utf-8').splitlines():
        if re.match(r'#{1,6}\s', line):
            inside = 'youtube' in line.lower()
            own = re.search(r'youtube (title|description)$', line.strip(), re.I)
            if own:
                lines.append(own[1].capitalize() + ':')
        elif inside and not line.startswith('```'):
            lines.append(re.sub(r'^>\s?', '', line).rstrip().replace('**', ''))
    text = '\n'.join(lines)
    title = re.search(r'^Title:?\s*(\S.*)$', text, re.M)
    about = re.search(r'^Description:?\s*(.+?)(?=^Cover idea|^Posted on YouTube|\Z)', text, re.M | re.S)
    return f'{title[1].strip()}\n\n{about[1].strip()}' if title and about else None


def posted_on(at):
    """{'youtube': '2026-12-29 https://…'} for a reel's folder."""
    record = at / 'posted.txt'
    lines = record.read_text(encoding='utf-8').splitlines() if record.exists() else []
    return {x.split()[0]: x.partition(' ')[2] for x in lines if x.strip()}


def home(root, name):
    """The reel's folder, wherever it is now."""
    return next((root / box / name for box in (READY, POSTED) if (root / box / name).is_dir()), None)


def add(a):
    video = Path(a.video).resolve() if a.video else folder(a.slug) / 'output' / f'{a.slug}.mp4'
    if not video.exists() and not a.no_video:
        others = sorted((folder(a.slug) / 'output').glob('*.mp4'))
        sys.exit(f'No video at {video}.' + (' Pass --video with one of:\n' if others else '')
                 + '\n'.join(f'  {o}' for o in others))
    name, root = video.stem, shared()
    covers = [Path(a.cover)] if a.cover else [REELS / 'covers/output' / f'cover-{name}.jpg',
                                              folder(a.slug) / 'output' / f'cover-{name}.jpg',
                                              video.parent / f'cover-{name}.jpg']
    cover = next((c for c in covers if c.exists()), None)
    files, caption = find_caption(a.slug, a.caption)
    if a.cover and not cover:
        sys.exit(f'No cover at {a.cover}')
    if a.music and '%' not in a.music:
        a.music += ', volume 30%'
    texts = {'instagram.txt': caption, 'youtube.txt': youtube_text(files), 'music.txt': a.music}

    to = home(root, name) or root / READY / name
    to.mkdir(parents=True, exist_ok=True)
    print(to)
    if not a.no_video:
        size, free = video.stat().st_size, shutil.disk_usage(root).free
        if not (to / video.name).exists() and size > free:
            sys.exit(f'Not enough space: the video is {size / 1e6:.0f} MB and {free / 1e6:.0f} MB is free')
        print(f'  {video.name}: {copy(video, to / video.name)}, {size / 1e6:.0f} MB')
        for more in sorted(video.parent.glob(f'{name}-v[0-9].mp4')):      # a second version goes next to the first
            print(f'  {more.name}: {copy(more, to / more.name)}, {more.stat().st_size / 1e6:.0f} MB')
    if cover:
        print(f'  cover.jpg: {copy(cover, to / "cover.jpg")}')
    for file, text in texts.items():
        if text:
            (to / file).write_text(text.strip() + '\n', encoding='utf-8', newline='\n')
            print(f'  {file}: written')
    missing = [n for n, there in [('cover', cover), ('Instagram caption', caption),
                                  ('YouTube text', texts['youtube.txt']),
                                  ('song (--music)', a.music or (to / 'music.txt').exists())] if not there]
    if missing:
        print('  MISSING:', ', '.join(missing))


def done(a):
    root = shared()
    at = home(root, a.name)
    if not at:
        sys.exit(f'No reel called {a.name} in {root}. Put it there first: share_reel.py add')
    on = {**posted_on(at), a.place: f'{a.date or datetime.date.today()} {a.link or ""}'.strip()}
    (at / 'posted.txt').write_text(''.join(f'{k} {v}\n' for k, v in on.items()), encoding='utf-8', newline='\n')
    if at.parent.name == READY and all(p in on for p in PLACES):
        (root / POSTED).mkdir(exist_ok=True)
        at = at.rename(root / POSTED / a.name)
        for f in at.iterdir():
            if f.is_file() and f.name not in ('posted.txt', 'note.txt', 'desktop.ini'):
                f.unlink()
        print('On both, so its files were deleted from the shared folder. Only the links stay.')
    print(at, *(f'  {k} {v}' for k, v in on.items()), sep='\n')


def status(a):
    """Exit code 0: go ahead. 1: it is already posted there. 2: it is not in the shared folder."""
    root = shared()
    at = home(root, a.name)
    if not at:
        near = [d.name for box in (READY, POSTED) for d in (root / box).glob('*') if d.is_dir()]
        print(f'NOT THERE: no reel called {a.name} in {root}', 'It has: ' + (', '.join(sorted(near)) or 'nothing yet'),
              sep='\n')
        return 2
    on = posted_on(at)
    print(at, *(f'  {f.name}' for f in sorted(at.iterdir()) if f.name[0] != '.' and f.name != 'desktop.ini'), sep='\n')
    note = at / 'note.txt'
    if note.exists():
        print('  NOTE, read before posting: ' + note.read_text(encoding='utf-8').strip().replace('\n', '\n    '))
    for p in PLACES:
        print(f'  {p}: ' + (f'ALREADY POSTED {on[p]}' if p in on else 'not posted'))
    return 1 if a.place in on or (not a.place and on) else 0


def show(_):
    root = shared()
    print(root)
    for box in (READY, POSTED):
        print(box)
        for d in sorted(p for p in (root / box).glob('*') if p.is_dir()):
            on = posted_on(d)
            print(f'  {d.name:28}', 'on ' + ' and '.join(on) if on else 'not posted yet')


def where(a):
    if a.path:
        path = Path(a.path).expanduser().resolve()
        if not path.parent.is_dir():
            sys.exit(f'{path.parent} does not exist')
        CHOSEN.write_text(str(path), encoding='utf-8')
    print(shared())


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest='cmd', required=True)
    c = s.add_parser('add')
    c.add_argument('slug')
    for option in ('--video', '--caption', '--cover', '--music'):
        c.add_argument(option)
    c.add_argument('--no-video', action='store_true')
    c.set_defaults(run=add)
    c = s.add_parser('done')
    c.add_argument('name')
    c.add_argument('place', choices=PLACES)
    c.add_argument('--link')
    c.add_argument('--date')
    c.set_defaults(run=done)
    c = s.add_parser('status')
    c.add_argument('name')
    c.add_argument('place', choices=PLACES, nargs='?')
    c.set_defaults(run=status)
    s.add_parser('list').set_defaults(run=show)
    c = s.add_parser('where')
    c.add_argument('path', nargs='?')
    c.set_defaults(run=where)
    a = p.parse_args()
    sys.exit(a.run(a))
