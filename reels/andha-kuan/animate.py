"""Andha Kuan: animate still frames into a reel (1080x1920, 60 fps), reusable for every scene and part.

Each shot is a still from frames/ brought to life in code:
  camera   push / pan / tilt / roll with easing, 2.5D depth (near ground moves more than the far sky)
  sway     branches and leaves moving in the wind (top of frame)
  breathe  slow rise and fall for a character's chest
  rain     falling streaks in two layers (or falling inward, for looking down the well)
  fog      mist drifting along the ground
  lights   flickering diya / window glow
  flashes  lightning; shakes on sound hits
  look     cold grade, vignette, film grain, bold white subtitles that pop in
  keys     multi-step camera moves: [[t, {zoom, x, y, roll}], ...] (t from the shot start)
  handheld nervous hand-held drift; blur [from, to] for focus pulls; ripple for dreamy memory flashes
  drops    small objects falling or rolling in screen space (a pebble down the well, a marble)
  motes    floating dust / falling grit; lights can travel along a path (a diya carried down a lane)
  pulses   heartbeat zoom punches; shakes add a colour split; 'whip' transition; 'clean' shots skip the grade (end card)
  smoke    smoke / incense rising in a column (drawn over the painting, nothing in it is warped)
  flames   live flickering fire tongues anchored to a spot in the painting (a havan, a torch)
  oldfilm  faded sepia memory: brightness flicker, scratches and dust specks

Usage: python animate.py scenes/part1.json --from 0 --to 17.6 --out output/scene1-test.mp4
Needs numpy, opencv-python-headless, pillow and ffmpeg.
"""
import argparse, json, math, subprocess as sp
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

P = Path(__file__).resolve().parent
W, H, FPS = 1080, 1920, 60
FONT = '/System/Library/Fonts/Supplemental/Impact.ttf'
U, V = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
DU, DV = U - W/2, V - H/2

def ease(p): return p*p*(3-2*p)
def lerp(a, b, p): return a + (b-a)*p

def depth_map(kind):
    if kind == 'ground':     # bottom of frame is near, sky is far
        return np.clip((V/H - .3)/.7, 0, 1)**1.3
    if kind == 'radial':     # looking down a hole: rim near, centre far
        return np.clip(np.hypot(DU, DV)/(H*.55), 0, 1)
    return np.zeros_like(U)

class Rain:
    def __init__(s, seed, mode='fall', density=1.0, angle=8):
        r = np.random.default_rng(seed); s.mode, s.ang = mode, math.radians(angle)
        n1, n2 = int(260*density), int(70*density)
        s.layers = [  # x, y, speed px/s, length, brightness
            (r.uniform(0, W, n1), r.uniform(0, H, n1), r.uniform(1300, 1700, n1), r.uniform(18, 40, n1), .22),
            (r.uniform(0, W, n2), r.uniform(0, H, n2), r.uniform(2400, 3200, n2), r.uniform(60, 120, n2), .38)]
        s.r = r
    def draw(s, t):
        img = np.zeros((H, W), np.float32)
        for x0, y0, sp_, ln, b in s.layers:
            if s.mode == 'fall':
                dy = sp_*math.cos(s.ang); dx = sp_*math.sin(s.ang)
                y = (y0 + dy*t) % (H+200) - 100; x = (x0 + dx*t) % (W+200) - 100
                for xi, yi, li in zip(x, y, ln):
                    cv2.line(img, (int(xi), int(yi)), (int(xi - li*math.sin(s.ang)), int(yi - li*math.cos(s.ang))), b, 1, cv2.LINE_AA)
            else:   # 'inward': drops seen from above, streaking toward the centre and shrinking
                a = x0/W*2*math.pi; ph = ((y0/H) + t*sp_/2600) % 1
                rad = (1-ph)*H*.62
                cx, cy = W/2 + rad*np.cos(a), H/2 + rad*np.sin(a)
                for xi, yi, ai, li, pi in zip(cx, cy, a, ln, ph):
                    l = li*(1-pi)*.8
                    cv2.line(img, (int(xi), int(yi)), (int(xi + l*math.cos(ai)), int(yi + l*math.sin(ai))), b*(1-pi*.7), 1, cv2.LINE_AA)
        return cv2.GaussianBlur(img, (3, 3), 0)

def fog_tex(seed):
    r = np.random.default_rng(seed)
    n = cv2.resize(r.random((24, 30)).astype(np.float32), (W*2, H), interpolation=cv2.INTER_CUBIC)
    n = cv2.GaussianBlur(n, (0, 0), 60); n = (n-n.min())/(n.max()-n.min())
    return n

def smoke_tex(seed, blur=38):
    r = np.random.default_rng(seed)
    n = cv2.resize(r.random((60, 24)).astype(np.float32), (W, H*2), interpolation=cv2.INTER_CUBIC)
    n = cv2.GaussianBlur(n, (0, 0), blur); return (n-n.min())/(n.max()-n.min())

def text_img(txt, size=84, color=(255, 255, 255), maxw=940):
    f = ImageFont.truetype(FONT, size); words, lines, cur = txt.split(), [], ''
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    for w_ in words:
        tr = (cur+' '+w_).strip()
        if d0.textlength(tr, font=f) > maxw and cur: lines.append(cur); cur = w_
        else: cur = tr
    lines.append(cur)
    lh = int(size*1.12); im = Image.new('RGBA', (W, lh*len(lines)+30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, ln in enumerate(lines):
        d.text(((W-d.textlength(ln, font=f))/2, 10+i*lh), ln, font=f, fill=color, stroke_width=8, stroke_fill=(0, 0, 0))
    a = np.asarray(im).astype(np.float32)/255
    return a[..., [2, 1, 0]], a[..., 3:4]

def paste(frame, rgb, al, y, scale=1.0, alpha=1.0):
    if scale != 1.0:
        h, w = rgb.shape[:2]; nw, nh = int(w*scale), int(h*scale)
        rgb = cv2.resize(rgb, (nw, nh)); al = cv2.resize(al, (nw, nh))[..., None]
        x0 = (W-nw)//2; y = int(y - (nh-h)/2)
    else: x0 = 0
    h, w = rgb.shape[:2]; ya, yb = max(y, 0), min(y+h, H); xa, xb = max(x0, 0), min(x0+w, W)
    if ya >= yb: return
    r = rgb[ya-y:yb-y, xa-x0:xb-x0]; a = al[ya-y:yb-y, xa-x0:xb-x0]*alpha
    frame[ya:yb, xa:xb] = frame[ya:yb, xa:xb]*(1-a) + r*a

class Motes:
    """Dust or grit in screen space: speed > 0 falls, < 0 rises; drift sways sideways."""
    def __init__(s, seed, m):
        r = np.random.default_rng(seed); n = m.get('count', 80); s.m = m
        s.x, s.y = r.uniform(0, W, n), r.uniform(0, H, n)
        s.sp = r.uniform(.5, 1.5, n)*m.get('speed', 40); s.ph = r.uniform(0, 6.3, n)
        s.sz = r.uniform(1, m.get('size', 3), n); s.b = r.uniform(.3, 1, n)
    def draw(s, img, t):
        lay = np.zeros((H, W), np.float32); dr = s.m.get('drift', 20)
        y = (s.y + s.sp*t) % H; x = (s.x + dr*np.sin(t*.7 + s.ph)) % W
        for xi, yi, zi, bi in zip(x, y, s.sz, s.b): cv2.circle(lay, (int(xi), int(yi)), int(zi), float(bi), -1, cv2.LINE_AA)
        lay = cv2.GaussianBlur(lay, (0, 0), 1.2)[..., None]*s.m.get('amount', .5)
        return img + lay*np.array(s.m.get('color', [.8, .85, .9]), np.float32)

def draw_drop(img, dr, t):
    """A small round object moving from 'from' to 'to' (screen fractions) between t[0] and t[1], shrinking r0 -> r1.
    accel: falling (eases in); otherwise eases out (rolling to a stop). Drawn with a short motion trail."""
    a, b = dr['t']
    if not (a <= t <= b + .05): return img
    def pos(tt):
        q = np.clip((tt-a)/(b-a), 0, 1); q = q*q if dr.get('accel', True) else 1-(1-q)**2
        return (lerp(dr['from'][0], dr['to'][0], q)*W, lerp(dr['from'][1], dr['to'][1], q)*H, lerp(dr['r'][0], dr['r'][1], q))
    col = np.array(dr.get('color', [.55, .55, .58]), np.float32)
    lay = np.zeros((H, W), np.float32)
    for k in range(6):
        x, y, r = pos(t - k*.012)
        cv2.circle(lay, (int(x), int(y)), max(int(r), 1), 1.0 - k*.15, -1, cv2.LINE_AA)
    lay = cv2.GaussianBlur(lay, (0, 0), 1.0)[..., None]
    x, y, r = pos(t); hl = np.zeros((H, W), np.float32)
    cv2.circle(hl, (int(x - r*.3), int(y - r*.35)), max(int(r*.3), 1), 1.0, -1, cv2.LINE_AA)
    out = img*(1 - lay) + lay*col
    return out + cv2.GaussianBlur(hl, (0, 0), 1.0)[..., None]*.6

class Shot:
    def __init__(s, d, idx):
        s.d = d; s.t0, s.t1 = d['start'], d['end']
        src = cv2.imread(str(P/d['image']), cv2.IMREAD_COLOR).astype(np.float32)/255
        s.src = src; s.sh, s.sw = src.shape[:2]
        s.base = max(s.sh/H, s.sw/W)            # source px per output px, cover-fit
        s.D = depth_map(d.get('depth', 'ground'))
        rn = d.get('rain'); s.rain = Rain(100+idx, rn.get('mode', 'fall'), rn.get('density', 1), rn.get('angle', 8)) if rn else None
        s.fog = fog_tex(200+idx) if d.get('fog') else None
        s.motes = Motes(300+idx, d['motes']) if d.get('motes') else None
        s.smoke = smoke_tex(400+idx) if d.get('smoke') else None
        s.fl = smoke_tex(500+idx, 9) if d.get('flames') else None
    def cam(s, t):
        c = s.d.get('camera', {})
        if 'keys' in c:
            ks, lt = c['keys'], t - s.t0; full = {'zoom': 1.0, 'x': .5, 'y': .5, 'roll': 0.0}; vals = []
            for kt, kv in ks: full = {**full, **kv}; vals.append((kt, dict(full)))
            p_all = ease(np.clip(lt/max(s.t1-s.t0, 1e-3), 0, 1))
            if lt <= vals[0][0]: v = vals[0][1]
            elif lt >= vals[-1][0]: v = vals[-1][1]
            else:
                for (ta, va), (tb, vb) in zip(vals, vals[1:]):
                    if ta <= lt <= tb:
                        q = ease((lt-ta)/max(tb-ta, 1e-3)); v = {k: lerp(va[k], vb[k], q) for k in va}; break
            return v['zoom'], v['x'], v['y'], v['roll'], p_all
        a, b = c.get('from', {}), c.get('to', {})
        p = ease(np.clip((t-s.t0)/max(c.get('dur', s.t1-s.t0), 1e-3), 0, 1))
        g = lambda k, dv: lerp(a.get(k, dv), b.get(k, a.get(k, dv)), p)
        return g('zoom', 1.0), g('x', .5), g('y', .5), g('roll', 0.0), p
    def frame(s, t, shake=(0, 0)):
        z, cx, cy, roll, p = s.cam(t); d = s.d; lt = t - s.t0
        hh_ = d.get('handheld', 0)
        if hh_:
            roll += hh_*.035*(math.sin(lt*.9+.5) + .5*math.sin(lt*2.3))
            shake = (shake[0] + hh_*(math.sin(lt*1.3) + .6*math.sin(lt*2.9+1) + .3*math.sin(lt*6.1+2)),
                     shake[1] + hh_*(math.sin(lt*1.1+2) + .6*math.sin(lt*3.3) + .3*math.sin(lt*5.3+1)))
            z = max(z, 1.04 + hh_*.004)
        z = max(z, 1.0 if d.get('clean') else 1.04)   # small margin so drift/shake never shows an edge
        rr = abs(math.sin(math.radians(roll)))     # rotated view needs a bigger safe box
        hw = (W/2*(1-rr) + H/2*rr)*s.base/z + 12; hh = (H/2 + W/2*rr)*s.base/z + 12
        cx = min(max(cx*s.sw, hw), s.sw-hw)/s.sw if s.sw > 2*hw else .5
        cy = min(max(cy*s.sh, hh), s.sh-hh)/s.sh if s.sh > 2*hh else .5
        par = d.get('parallax', {}); dolly = par.get('dolly', .25); px, py = par.get('pan', [0, 0])
        zeff = z*(1 + dolly*p*s.D)
        ca, sa = math.cos(math.radians(roll)), math.sin(math.radians(roll))
        du, dv = DU*ca - DV*sa, DU*sa + DV*ca
        sx = cx*s.sw + du*s.base/zeff - s.D*px*(p-.5) + shake[0]
        sy = cy*s.sh + dv*s.base/zeff - s.D*py*(p-.5) + shake[1]
        for sw in d.get('sway', []):               # wind in the branches: strongest at top, fades by 'to'
            wgt = np.clip(1 - (V/H - sw.get('from', 0))/max(sw.get('to', .45)-sw.get('from', 0), 1e-3), 0, 1)
            wgt *= (V/H >= sw.get('from', 0))
            amp, fr = sw.get('amp', 6), sw.get('freq', .35)
            sx += amp*wgt*(np.sin(2*math.pi*fr*t + V*.012) + .4*np.sin(2*math.pi*fr*2.3*t + U*.02))
            sy += amp*.35*wgt*np.sin(2*math.pi*fr*1.7*t + U*.015)
        rp = d.get('ripple')
        if rp:
            sx += rp*np.sin(V*.018 + lt*2.1) + rp*.5*np.sin(V*.05 - lt*3.3)
            sy += rp*.6*np.sin(U*.02 + lt*1.7)
        br = d.get('breathe')
        if br:
            wgt = np.clip((V/H - br.get('from', .55))/.2, 0, 1)
            sy -= br.get('amp', 5)*wgt*math.sin(2*math.pi*lt/br.get('period', 3.4))
        img = cv2.remap(s.src, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        for L in d.get('lights', []):              # flickering diya/window, follows the camera
            Lx, Ly = L.get('x', .5), L.get('y', .5)
            if 'path' in L:                        # [[t, x, y], ...] the light travels (a carried diya)
                pt = np.array(L['path'], np.float32); Lx = float(np.interp(lt, pt[:, 0], pt[:, 1])); Ly = float(np.interp(lt, pt[:, 0], pt[:, 2]))
            lx = W/2 + (Lx*s.sw - cx*s.sw)*z/s.base; ly = H/2 + (Ly*s.sh - cy*s.sh)*z/s.base
            fl = .7 + .18*math.sin(lt*13.1) + .12*math.sin(lt*29.7+1) + .1*math.sin(lt*7.3+2)
            rad = L.get('radius', 120)*z
            g = np.exp(-((U-lx)**2 + (V-ly)**2)/(2*rad*rad))[..., None]
            img += g*L.get('strength', .35)*fl*np.array([.25, .6, 1.0], np.float32)
        if s.fog is not None:
            fo = d['fog']; off = int(lt*fo.get('speed', 40)) % W
            f = s.fog[:, off:off+W]; wgt = np.clip((V/H - fo.get('from', .45))/.3, 0, 1)
            m = (f*wgt*fo.get('amount', .22))[..., None]
            img = img + m*(np.array(fo.get('color', [.75, .7, .62]), np.float32) - img*.5)
        if s.smoke is not None:                    # rising smoke column, scrolls upward
            sm = d['smoke']; off = int(lt*sm.get('speed', 70)) % H
            f = s.smoke[H-off:2*H-off] if off else s.smoke[H:]
            wgt = np.exp(-((U/W - sm.get('x', .5))/sm.get('width', .35))**2)*np.clip((sm.get('base', 1.0) - V/H)/.25, 0, 1)
            m = (f*f*wgt*sm.get('amount', .3))[..., None]
            img = img + m*(np.array(sm.get('color', [.95, .55, .85]), np.float32) - img*.5)
        for F in d.get('flames', []):              # fire tongues: base at (x, y) in the painting, follows the camera
            bx = W/2 + (F['x']*s.sw - cx*s.sw)*z/s.base; by = H/2 + (F['y']*s.sh - cy*s.sh)*z/s.base
            fw = F.get('w', .3)*s.sw*z/s.base; fh = F.get('h', .25)*s.sh*z/s.base
            dy = (by - V)/fh; half = np.clip(1 - dy, 0, 1)**.6
            ins = np.clip(1 - np.abs(U - bx)/np.maximum(half*fw/2, 1), 0, 1)*(dy >= -.05)
            n = np.roll(s.fl, -int(lt*F.get('speed', 420)) % H, axis=0)[:H]
            fl = np.clip(ins*1.7 - np.clip(dy, 0, 1)*1.1 - (1 - n)*1.1, 0, 1)
            k = F.get('amount', .9)*(.85 + .15*math.sin(lt*17 + F['x']*9))
            img = img + k*(fl[..., None]*np.array([.12, .42, 1.0], np.float32) + (fl**2)[..., None]*np.array([.35, .55, .25], np.float32))
            g = np.exp(-((U-bx)**2 + (V-by+fh*.3)**2)/(2*(fw*1.2)**2))[..., None]   # glow on the surroundings
            img = img + g*k*.25*np.array([.2, .5, 1.0], np.float32)
        if s.rain is not None:
            r = s.rain.draw(t)[..., None]*np.array([1, .97, .9], np.float32)
            mx = d['rain'].get('mask_x')            # e.g. [0.75, 1]: rain only behind a window
            if mx: r *= np.clip((U/W - mx[0])/.03, 0, 1)[..., None]*(U/W <= mx[1])[..., None]
            img += r
        bl = d.get('blur')
        if bl:
            sg = lerp(bl[0], bl[1], ease(np.clip(lt/max(bl[2] if len(bl) > 2 else s.t1-s.t0, 1e-3), 0, 1)))
            if sg > .3: img = cv2.GaussianBlur(img, (0, 0), sg)
        if s.motes is not None: img = s.motes.draw(img, lt)
        for dr in d.get('drops', []): img = draw_drop(img, dr, t)
        if 'tint' in d: img = img*np.array(d['tint'], np.float32)
        if d.get('oldfilm'):                       # faded sepia memory with flicker, scratches and dust
            gray = img.mean(2, keepdims=True); img = img*.3 + gray*np.array([.6, .82, 1.06], np.float32)*.78
            fr = int(lt*24); r = np.random.default_rng(fr + 10**6)
            img = img*(1 + .035*math.sin(lt*31) + .025*r.standard_normal())
            for _ in range(r.integers(0, 3)):
                x = int(r.uniform(.05, .95)*W); cv2.line(img, (x, 0), (x + int(r.uniform(-20, 20)), H), (.9, .9, .85), 1, cv2.LINE_AA)
            for _ in range(r.integers(2, 9)):
                cv2.circle(img, (int(r.uniform(0, W)), int(r.uniform(0, H))), int(r.uniform(1, 4)), (.08, .08, .07), -1, cv2.LINE_AA)
        if d.get('firelight'):                     # whole frame breathing with fire/lamp light
            img = img*(1 + d['firelight']*(math.sin(lt*9.3) + .6*math.sin(lt*23.1+1) + .4*math.sin(lt*4.1+2))/2)
        fi, fo_ = d.get('fade', [0, 0])
        if fi: img = img*min(1, max(lt, 0)/fi)
        if fo_: img = img*min(1, max(s.t1-t, 0)/fo_)
        return img

def render(spec, t0, t1, out, audio):
    xf0 = spec.get('crossfade', .45)
    shots = [Shot(d, i) for i, d in enumerate(spec['shots']) if d['end'] + xf0 > t0 and d['start'] - xf0 < t1]
    subs = [(s_['start'], s_['end'], *text_img(s_['text'].upper(), size=s_.get('size', 84), color=tuple(s_.get('color', [255, 255, 255]))))
            for s_ in spec.get('subs', [])]
    heads = [(h['start'], h['end'], *text_img(h['text'].upper(), size=h.get('size', 64))) for h in spec.get('headlines', [])]
    vig = (1 - .62*np.clip(np.hypot(DU/(W*.62), DV/(H*.58))**2.2, 0, 1))[..., None].astype(np.float32)
    rng = np.random.default_rng(5); grain = [rng.normal(0, .035, (H//2, W//2)).astype(np.float32) for _ in range(8)]
    grain = [cv2.resize(g, (W, H))[..., None] for g in grain]
    grade = np.array(spec.get('grade', [1.08, .97, .9]), np.float32)   # BGR: cold blue night
    xf = spec.get('crossfade', .45)
    dur = t1 - t0; n = int(round(dur*FPS))
    enc = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                    '-ss', str(t0), '-t', str(dur), '-i', str(audio), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', str(out)], stdin=sp.PIPE)
    for i in range(n):
        t = t0 + i/FPS
        sh = [0.0, 0.0]
        for k in spec.get('shakes', []):
            dt = t - k['t']
            if 0 <= dt < k.get('dur', .6):
                e = k.get('amp', 14)*math.exp(-dt*7); sh[0] += e*math.sin(dt*71); sh[1] += e*math.cos(dt*53)
        cur = [s_ for s_ in shots if s_.t0 - xf/2 <= t < s_.t1 + xf/2] or [min(shots, key=lambda s_: abs(s_.t0-t))]
        if len(cur) == 1: img = cur[0].frame(t, sh)
        else:
            a, b = cur[0], cur[1]; w_ = np.clip((t - (b.t0 - xf/2))/xf, 0, 1)
            if b.d.get('transition') == 'cut':
                img = (a if t < b.t0 else b).frame(t, sh)
            elif b.d.get('transition') == 'whip':     # fast sideways whip pan with motion blur
                A, B = a.frame(t, sh), b.frame(t, sh); off = int(ease(w_)*W)
                img = np.concatenate([A[:, off:], B[:, :off]], 1) if off else A
                k = int(90*math.sin(math.pi*w_))
                if k > 2: img = cv2.blur(img, (k, 1))
            elif b.d.get('transition') == 'dip':
                img = (a.frame(t, sh) if w_ < .5 else b.frame(t, sh))*abs(1 - 2*w_)
            else: img = a.frame(t, sh)*(1-w_) + b.frame(t, sh)*w_
        for L in spec.get('lightning', []):
            dt = t - L['t']
            if 0 <= dt < .7:
                e = math.exp(-((dt-.03)/.04)**2) + .7*math.exp(-((dt-.2)/.06)**2) + .25*math.exp(-dt*5)*(dt > .2)
                e *= L.get('strength', .8); img = img*(1 + .9*e) + e*.18*np.array([1, .9, .75], np.float32)
        for pz in spec.get('pulses', []):       # heartbeat / hit zoom punch
            dt = t - pz['t']
            if 0 <= dt < pz.get('dur', .5):
                zz = 1 + pz.get('amt', .03)*math.exp(-dt*9)
                img = cv2.warpAffine(img, cv2.getRotationMatrix2D((W/2, H/2), 0, zz), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        ce = math.hypot(*sh)
        if ce > 3:                               # colour split on hard hits
            k = int(min(ce*.5, 12)); img = img.copy(); img[..., 2] = np.roll(img[..., 2], k, 1); img[..., 0] = np.roll(img[..., 0], -k, 1)
        clean = all(s_.d.get('clean') for s_ in cur)
        if not clean: img = img*grade; img = img*vig + grain[(i//2) % 8]
        fz = spec.get('fade_out')
        if fz: img = img*min(1, max(spec['end']-t, 0)/fz)
        for st, en, rgb, al in heads:
            if st <= t < en: paste(img, rgb, al, 150, alpha=min(1, (t-st)/.25, (en-t)/.25))
        for st, en, rgb, al in subs:
            if st <= t < en:
                k = min(1, (t-st)/.12); paste(img, rgb, al, int(H*.69), scale=1.18 - .18*k, alpha=min(k*1.5, 1, (en-t)/.08))
        enc.stdin.write((np.clip(img, 0, 1)*255).astype(np.uint8).tobytes())
    enc.stdin.close(); enc.wait()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('spec'); ap.add_argument('--from', dest='t0', type=float, default=0)
    ap.add_argument('--to', dest='t1', type=float); ap.add_argument('--out', required=True)
    ap.add_argument('--audio', default=None)
    a = ap.parse_args(); spec = json.load(open(P/a.spec))
    t1 = a.t1 if a.t1 is not None else spec.get('end', max(s['end'] for s in spec['shots']))
    render(spec, a.t0, t1, P/a.out, a.audio or str(P/spec.get('audio', 'output/andha-kuan-part1-v2.wav'))); print('wrote', a.out)
