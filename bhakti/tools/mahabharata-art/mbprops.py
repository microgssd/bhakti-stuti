"""Extra props and settings for the Mahabharata."""
import math
import scenes as S
from lib import f

def arrow_bed(o, x, y, rng):
    for i in range(46):
        ax = x - 150 + i * 6.6 + rng.uniform(-2, 2)
        h = rng.uniform(60, 90)
        o.append(f'<line x1="{f(ax)}" y1="{f(y)}" x2="{f(ax+rng.uniform(-6,6))}" y2="{f(y-h)}" stroke="#5E3A1A" stroke-width="2"/><path d="M{f(ax-3)} {f(y-h)} l3 -8 l3 8z" fill="#E8E2D0"/>')
    o.append(f'<rect x="{x-170}" y="{y-4}" width="340" height="10" fill="#7A4A20"/>')

def dice_board(o, x, y):
    o.append(f'<path d="M{x-120} {y} l40 -40 h160 l40 40z" fill="url(#cloth-r)" stroke="url(#gold)" stroke-width="3"/>')
    for k in range(4):
        o.append(f'<path d="M{x-80+k*40} {y-40} l-16 40" stroke="#FFE38A" stroke-width="1.5"/>')
    o.append(f'<path d="M{x-100} {y-20} h200" stroke="#FFE38A" stroke-width="1.5"/>')
    for dx, dy in ((-30, -14), (10, -24), (40, -10)):
        o.append(f'<rect x="{x+dx}" y="{y+dy}" width="12" height="12" rx="2" fill="#FFF8EC" stroke="#3A2418"/><circle cx="{x+dx+4}" cy="{y+dy+4}" r="1.4" fill="#120A06"/><circle cx="{x+dx+8}" cy="{y+dy+8}" r="1.4" fill="#120A06"/>')

def fish_target(o, x):
    o.append(f'<line x1="{x}" y1="600" x2="{x}" y2="150" stroke="url(#goldh)" stroke-width="8"/><ellipse cx="{x}" cy="610" rx="90" ry="18" fill="url(#water)" stroke="url(#gold)" stroke-width="3"/>')
    o.append(f'<circle cx="{x}" cy="170" r="46" fill="none" stroke="url(#gold)" stroke-width="5"/>' + "".join(f'<line x1="{x}" y1="170" x2="{f(x+46*math.cos(k*.785))}" y2="{f(170+46*math.sin(k*.785))}" stroke="#E2A92B" stroke-width="2"/>' for k in range(8)))
    o.append(f'<path d="M{x-30} 112 q30 -24 56 0 l12 -10 v20 l-12 -10 q-26 24 -56 0z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.5"/><circle cx="{x-18}" cy="110" r="3" fill="#120A06"/>')

def dog(o, x, y=600, s=1.0):
    o.append(f'<g transform="translate({x} {y}) scale({s})"><path d="M-40 -20 q0 -26 30 -28 h36 q10 -24 26 -20 q10 6 6 18 l-10 4 q-2 26 -20 28 h-50 q-18 -2 -18 -2z" fill="#F2EADA" stroke="#8C7A62" stroke-width="1.5"/><path d="M-32 -8 v22 M-18 -6 v22 M14 -6 v22 M26 -8 v22" stroke="#F2EADA" stroke-width="7" stroke-linecap="round"/><path d="M-40 -24 q-18 -10 -14 -30" stroke="#F2EADA" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="34" cy="-36" r="2.4" fill="#120A06"/><path d="M28 -46 l6 -12 l4 12z" fill="#D8CCB4"/></g>')

def kapidhvaja(o, x, y=640, s=1.0, flip=False):
    """Arjuna's chariot with Hanuman flag and four white horses (horses to the right unless flipped)."""
    d = -1 if flip else 1
    o.append(f'<line x1="{x-100*d}" y1="{y-130}" x2="{x-100*d}" y2="{y-440}" stroke="url(#goldh)" stroke-width="6"/>')
    fx = x - 100 * d
    o.append(f'<path d="M{fx} {y-430} q{-60*d} -14 {-120*d} 6 q{30*d} 24 {10*d} 46 q{50*d} -14 {110*d} -6z" fill="#F08A24" stroke="#A9471A" stroke-width="2"/>')
    o.append(f'<g transform="translate({fx-55*d} {y-405}) scale({0.7*d} .7)" fill="#7A2E0E"><circle cx="0" cy="-14" r="9"/><path d="M-8 -6 q-12 10 -6 28 l8 -2 q-4 -12 6 -18z"/><path d="M4 -4 q16 4 24 -10 l4 4 q-8 18 -26 16z"/><path d="M-14 0 q-30 -6 -34 -30 q10 16 34 22z" fill="none" stroke="#7A2E0E" stroke-width="3"/></g>')
    for i, (hx, hy, sc, ph) in enumerate(((x + 330 * d, y - 90, .76, 1), (x + 400 * d, y - 72, .78, 0), (x + 300 * d, y - 50, .86, 0), (x + 380 * d, y - 30, .9, 1))):
        S.horse(o, hx, hy, sc, phase=ph, flip=flip, saddle=["#3B4F9A", "#2E6E4E", "#B3261E", "#7A2614"][i])
    S.chariot(o, x, y, 1, flip=flip)

def snow(o, tod, rng):
    S.sky(o, tod, rng)
    for i, (x, h, w) in enumerate([(150, 360, 380), (480, 430, 460), (830, 380, 420), (1100, 320, 320)]):
        o.append(f'<path d="M{x-w/2} 540 L{x-w/6} {540-h*.7} L{x} {540-h} L{x+w/5} {540-h*.75} L{x+w/2} 540Z" fill="#8E9CB8"/>')
        o.append(f'<path d="M{x-w/6} {540-h*.7} L{x} {540-h} L{x+w/5} {540-h*.75} L{x+w/10} {540-h*.62} L{x} {540-h*.72} L{x-w/12} {540-h*.6}Z" fill="#F4F7FC"/>')
    o.append('<rect x="0" y="520" width="1200" height="180" fill="#E8EEF6"/>')
    for _ in range(50):
        o.append(f'<circle cx="{f(rng.uniform(20,1180))}" cy="{f(rng.uniform(30,650))}" r="{f(rng.uniform(1.5,3.5))}" fill="#FFFFFF" opacity=".85"/>')

def heaven(o, rng):
    o.append('<rect width="1200" height="700" fill="#FFE9B8"/><circle cx="600" cy="260" r="420" fill="url(#glow)"/>')
    for i in range(9):
        x = 60 + i * 140
        o.append(f'<rect x="{x}" y="180" width="70" height="300" fill="#F7D58A" stroke="#E2A92B" stroke-width="2"/><path d="M{x-8} 180 Q{x+35} 110 {x+78} 180Z" fill="url(#gold)"/>')
    for cx, cy, sc in ((150, 520, 1.3), (450, 560, 1.5), (780, 530, 1.4), (1060, 560, 1.3), (300, 300, .8), (900, 280, .9)):
        S.cloud(o, cx, cy, sc, "dawn")
    o.append('<rect x="0" y="560" width="1200" height="140" fill="#FBE3C6"/>')

def lac_fire(o, rng):
    S.hut(o, 640, 520, 1.6, "night")
    for i in range(7):
        fx = 470 + i * 56
        o.append(f'<path d="M{fx} 520 q-20 -80 8 -160 q4 50 18 60 q6 -60 28 -90 q-6 60 6 90 q14 -20 12 -50 q30 70 -8 150z" fill="url(#fire)"/>')
    o.append('<circle cx="640" cy="400" r="260" fill="url(#glow)" opacity=".8"/>')

def vishvarupa(o):
    o.append('<circle cx="600" cy="330" r="330" fill="url(#glow)"/>')
    for k in range(36):
        a = k * 10
        o.append(f'<path transform="translate(600 300) rotate({a})" d="M-6 -150 L0 -300 L6 -150Z" fill="#FFD15A" opacity=".8"/>')
    for k in range(16):
        a = math.radians(-160 + k * 21)
        x2, y2 = 600 + 210 * math.cos(a), 330 + 190 * math.sin(a)
        o.append(f'<path d="M600 330 Q{f((600+x2)/2)} {f((330+y2)/2-30)} {f(x2)} {f(y2)}" stroke="url(#sk-rama)" stroke-width="14" stroke-linecap="round" fill="none"/>')
        item = k % 4
        if item == 0:
            o.append(f'<circle cx="{f(x2)}" cy="{f(y2)}" r="12" fill="none" stroke="url(#gold)" stroke-width="4"/>')
        elif item == 1:
            o.append(f'<path d="M{f(x2-6)} {f(y2+4)} q4 -14 12 -12 q10 4 4 16 q-8 6 -16 -4z" fill="#FFF8EC" stroke="#B9A88C"/>')
        elif item == 2:
            o.append(f'<circle cx="{f(x2)}" cy="{f(y2)}" r="10" fill="url(#gold)"/>')
        else:
            o.append(f'<path d="M{f(x2)} {f(y2)} q-10 -6 -4 -18 q4 6 4 12 q0 -10 6 -16 q6 6 0 16z" fill="#F07AA0"/>')
