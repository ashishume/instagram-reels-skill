"""Get a finished reel ready to post, and remember what has been posted. It never posts anything itself.

  post_reel.py list                      every video in the output folders, and whether it is posted
  post_reel.py check <slug>              check the file against Instagram's limits and print the caption
  post_reel.py log <name> <media_id>     write the post down in reels/posted.json; name is the video
                                         file without .mp4, so each part of a story has its own record

check options: --video PATH   another file than output/<slug>.mp4
               --caption PATH another caption file than script/SCRIPT.md or script/CAPTION*.md
               --json         machine-readable output

If the file's index is at the end, check writes a fixed copy to output/upload/ (nothing is re-encoded).
Needs PyAV, which is in ComfyUI's venv: E:/AI/ComfyUI/venv/Scripts/python.exe
"""
import argparse
import datetime
import json
import re
import struct
import sys
from pathlib import Path

REELS = Path(__file__).resolve().parents[3] / 'reels'
POSTED = REELS / 'posted.json'


def videos(name='*'):
    """Finished videos. A reel is in reels/<slug>, or in its series' folder: reels/<series>/<slug> or reels/<series>/part-<n>-<slug>."""
    return sorted(v for d in ('*', '*/*') for v in REELS.glob(f'{d}/output/{name}.mp4'))


def folder(slug):
    return next((d for d in [REELS / slug, *sorted(REELS.glob(f'*/{slug}')), *sorted(REELS.glob(f'*/part-[0-9]*-{slug}'))] if (d / 'script').is_dir()), REELS / slug)

# Instagram's reel limits, and Windsor's 300 MB per upload (checked 2026-12-24)
MAX_MB, MIN_S, MAX_S, MAX_MBPS = 300, 3, 15 * 60, 25
MAX_CAPTION, MAX_TAGS = 2200, 30


def posted():
    return json.loads(POSTED.read_text(encoding='utf-8')) if POSTED.exists() else {}


def live(name):
    """Posts of this video that were not deleted again (mark those with "deleted": true in posted.json)."""
    return [p for p in posted().get(name, []) if not p.get('deleted')]


def index_first(path):
    """True when the moov atom comes before the video data, as Instagram asks."""
    with open(path, 'rb') as f:
        while len(head := f.read(8)) == 8:
            size, kind = struct.unpack('>I4s', head)
            if kind in (b'moov', b'mdat'):
                return kind == b'moov'
            used = 8
            if size == 1:
                size, used = struct.unpack('>Q', f.read(8))[0], 16
            if size < used:
                break
            f.seek(size - used, 1)
    return False


def move_index(src, dst):
    import av
    dst.parent.mkdir(parents=True, exist_ok=True)
    with av.open(str(src)) as i, av.open(str(dst), 'w', options={'movflags': '+faststart'}) as o:
        streams = {s.index: o.add_stream_from_template(s) for s in i.streams if s.type in ('video', 'audio')}
        for p in i.demux(*[i.streams[n] for n in streams]):
            if p.dts is not None:
                p.stream = streams[p.stream.index]
                o.mux(p)


def inspect(path):
    """Facts about the video, what stops it from being posted, and what is only worth knowing."""
    import av
    stop, note = [], []
    mb = path.stat().st_size / 1e6
    with av.open(str(path)) as c:
        if not c.streams.video:
            return {}, ['the file has no picture'], []
        v, a = c.streams.video[0], next(iter(c.streams.audio), None)
        vc = v.codec_context
        secs = c.duration / 1e6
        fps = float(v.average_rate or 0)
        info = {'size_mb': round(mb, 1), 'seconds': round(secs, 1), 'width': vc.width, 'height': vc.height,
                'fps': round(fps, 2), 'picture': vc.name, 'pixels': vc.pix_fmt,
                'sound': a.codec_context.name if a else None, 'mbps': round(mb * 8 / secs, 1)}
        if a and a.codec_context.sample_rate > 48000:
            stop.append(f'sound is {a.codec_context.sample_rate} Hz, the limit is 48000')
    if path.suffix.lower() not in ('.mp4', '.mov'):
        stop.append('the file must be MP4 or MOV')
    if mb > MAX_MB:
        stop.append(f'{mb:.0f} MB, the limit is {MAX_MB}')
    if not MIN_S <= secs <= MAX_S:
        stop.append(f'{secs:.1f} s long, it must be {MIN_S} s to {MAX_S // 60} min')
    if info['mbps'] > MAX_MBPS:
        stop.append(f"{info['mbps']} Mbps, the limit is {MAX_MBPS}")
    if not 23 <= fps <= 60.01:
        stop.append(f'{fps:.2f} fps, it must be 23 to 60')
    if info['picture'] not in ('h264', 'hevc') or '420' not in (info['pixels'] or ''):
        stop.append(f"picture is {info['picture']} {info['pixels']}, it must be H.264 or HEVC in 4:2:0")
    if info['width'] > 1920:
        stop.append(f"{info['width']} px wide, the limit is 1920")
    if info['sound'] not in ('aac', None):
        stop.append(f"sound is {info['sound']}, it must be AAC")
    if info['sound'] is None:
        note.append('there is no sound')
    if abs(info['width'] / info['height'] - 9 / 16) > 0.01:
        note.append(f"{info['width']}x{info['height']} is not 9:16")
    if secs > 180:
        note.append('longer than 3 minutes')
    return info, stop, note


def find_caption(slug, override=None):
    """The text under '## Instagram caption'. Returns (file, caption), or (files that could be meant, None)."""
    script = folder(slug) / 'script'
    files = [Path(override)] if override else sorted(script.glob('CAPTION*.md')) or [script / 'SCRIPT.md']
    if len(files) != 1 or not files[0].exists():
        return files, None
    lines, inside = [], False
    for line in files[0].read_text(encoding='utf-8').splitlines():
        if re.match(r'#{1,6}\s', line):            # a heading has a space, a hashtag does not
            if inside:
                break
            inside = bool(re.match(r'#+\s+Instagram caption', line, re.I))
        elif inside and not line.startswith('```'):
            lines.append(re.sub(r'^>\s?', '', line).rstrip())
    return files, '\n'.join(lines).strip() or None


def check(a):
    src = Path(a.video).resolve() if a.video else folder(a.slug) / 'output' / f'{a.slug}.mp4'
    if not src.exists():
        others = sorted((folder(a.slug) / 'output').glob('*.mp4'))
        sys.exit(f'No video at {src}.' + (' Pass --video with one of:\n' if others else ' Render it first.')
                 + '\n'.join(f'  {o.as_posix()}' for o in others))
    info, stop, note = inspect(src)
    video = src
    if not stop and not index_first(src):
        video = folder(a.slug) / 'output' / 'upload' / f'{src.stem}.mp4'
        move_index(src, video)
        note.append('the index was at the end, so this is a fixed copy')
    files, caption = find_caption(a.slug, a.caption)
    if caption is None:
        stop.append('no single "## Instagram caption" found, looked in: ' + ', '.join(f.name for f in files)
                    + '. Pass --caption')
    else:
        tags = len(re.findall(r'(?<!\w)#\w+', caption))
        if len(caption) > MAX_CAPTION:
            stop.append(f'caption has {len(caption)} characters, the limit is {MAX_CAPTION}')
        if tags > MAX_TAGS:
            stop.append(f'{tags} hashtags, the limit is {MAX_TAGS}')
    before = live(src.stem)
    if before:
        stop.append(f"already posted on {before[-1]['date']} ({before[-1]['media_id']}). "
                    'Post again only if the user says so')
    out = {'name': src.stem, 'ready': not stop, 'stop': stop, 'notes': note, 'video': video.as_posix(), **info,
           'caption_from': files[0].name if caption else None, 'caption': caption}
    if a.json:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    else:
        print('READY' if out['ready'] else 'NOT READY', '-', out['video'])
        if info:
            print('{width}x{height}, {fps} fps, {seconds} s, {size_mb} MB, {mbps} Mbps, {picture}/{sound}'.format(**info))
        for s in stop:
            print('  STOP:', s)
        for n in note:
            print('  note:', n)
        print(f"\nCaption ({out['caption_from']}):\n{caption}")
    return 0 if out['ready'] else 1


def log(a):
    if not videos(a.name):
        sys.exit(f'No finished video called {a.name}.mp4')
    if not re.fullmatch(r'\d+', a.media_id):
        sys.exit(f'{a.media_id} is not a media id: it should be the number that the post action returned')
    data = posted()
    data.setdefault(a.name, []).append({
        'date': datetime.datetime.now().isoformat(' ', 'minutes'), 'media_id': a.media_id,
        'link': a.link, 'trial': not a.public})
    POSTED.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('Saved in', POSTED.as_posix())


def show(_):
    for v in videos():
        print(f'{v.parts[-3]:18}{v.stem:28}',
              f"posted {live(v.stem)[-1]['date']}" if live(v.stem) else 'not in the post log')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest='cmd', required=True)
    s.add_parser('list').set_defaults(run=show)
    c = s.add_parser('check')
    c.add_argument('slug')
    c.add_argument('--video')
    c.add_argument('--caption')
    c.add_argument('--json', action='store_true')
    c.set_defaults(run=check)
    g = s.add_parser('log')
    g.add_argument('name')
    g.add_argument('media_id')
    g.add_argument('--link')
    g.add_argument('--public', action='store_true', help='it was a normal reel, not a trial reel')
    g.set_defaults(run=log)
    a = p.parse_args()
    sys.exit(a.run(a))
