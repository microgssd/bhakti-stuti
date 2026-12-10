"""Backgrounds, props and the frame for Ramayana scenes (1200 x 700)."""
import math
from lib import f, TOD, sky_grad

GROUND_Y = 560  # where most figures stand

# ---------------------------------------------------------------- sky & far land
def sky(o, tod, rng, sun_x=None):
    p = TOD[tod]
    o.append(sky_grad("skyg", p["sky"]))
    o.append('<rect width="1200" height="700" fill="url(#skyg)"/>')
    if tod in ("night", "dusk", "dawn"):
        for _ in range(60 if tod == "night" else 25):
            x, y = rng.uniform(30, 1170), rng.uniform(25, 260 if tod == "night" else 140)
            o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rng.uniform(.6,1.8))}" fill="#FFF3D0" opacity="{f(rng.uniform(.4,.95))}"/>')
    sx = sun_x if sun_x is not None else rng.choice([240, 900, 980, 220])
    if p["sun"] == "moon":
        o.append(f'<circle cx="{sx}" cy="130" r="150" fill="url(#moonglow)"/><circle cx="{sx}" cy="130" r="46" fill="#F4F1E4"/><circle cx="{sx+14}" cy="120" r="8" fill="#DCD8C8"/><circle cx="{sx-12}" cy="142" r="6" fill="#DCD8C8"/><circle cx="{sx+6}" cy="150" r="4" fill="#DCD8C8"/>')
    elif p["sun"] == "low":
        sy = 360
        o.append(f'<circle cx="{sx}" cy="{sy}" r="230" fill="url(#glow)"/>')
        for i in range(40):
            a = i * math.pi * 2 / 40; r1 = 92; r2 = 136 if i % 2 == 0 else 114; w = .05
            pp = [(sx + r1*math.cos(a-w), sy + r1*math.sin(a-w)), (sx + r2*math.cos(a), sy + r2*math.sin(a)), (sx + r1*math.cos(a+w), sy + r1*math.sin(a+w))]
            o.append('<path d="M' + " L".join(f"{f(x)} {f(y)}" for x, y in pp) + f'Z" fill="{"#FFD15A" if i%2==0 else "#FFB43C"}" opacity=".9"/>')
        o.append(f'<circle cx="{sx}" cy="{sy}" r="90" fill="url(#sun)"/><circle cx="{sx}" cy="{sy}" r="74" fill="none" stroke="#FFF0B8" stroke-width="2" stroke-dasharray="3 6"/>')
    else:
        o.append(f'<circle cx="{sx}" cy="110" r="120" fill="url(#glow)" opacity=".7"/><circle cx="{sx}" cy="110" r="44" fill="url(#sun)"/>')
    # scalloped miniature clouds
    for cx, cy, sc in rng.sample([(170, 140, 1.0), (430, 90, .75), (700, 150, .6), (1060, 160, .95), (860, 80, .7), (560, 60, .55)], 3):
        cloud(o, cx, cy, sc, tod)
    # birds
    if tod != "night":
        for _ in range(rng.randint(2, 5)):
            x, y, s = rng.uniform(300, 1000), rng.uniform(60, 220), rng.uniform(.6, 1)
            o.append(f'<path d="M{f(x)} {f(y)} q{f(8*s)} {f(-8*s)} {f(16*s)} 0 q{f(8*s)} {f(-8*s)} {f(16*s)} 0" fill="none" stroke="#3A1E3A" stroke-width="2"/>')

def cloud(o, cx, cy, s, tod="day"):
    col, edge = {"day": ("#FFFFFF", "#9CC0DA"), "dawn": ("#F7D9E3", "#C77A9C"), "dusk": ("#F7D9E3", "#C77A9C"), "night": ("#3A3C70", "#6E70B0")}[tod]
    for dx, dy, r in [(-60, 8, 26), (-32, -8, 32), (0, -16, 38), (36, -6, 32), (64, 8, 24), (-80, 18, 16), (84, 18, 16)]:
        o.append(f'<circle cx="{f(cx+dx*s)}" cy="{f(cy+dy*s)}" r="{f(r*s)}" fill="{col}" stroke="{edge}" stroke-width="2"/>')
    o.append(f'<rect x="{f(cx-90*s)}" y="{f(cy+4*s)}" width="{f(180*s)}" height="{f(24*s)}" fill="{col}"/>')
    for dx in (-50, -10, 30):
        o.append(f'<path d="M{f(cx+dx*s)} {f(cy+12*s)} q{f(8*s)} {f(-10*s)} {f(16*s)} 0 q{f(-4*s)} {f(6*s)} {f(-8*s)} 2" fill="none" stroke="{edge}" stroke-width="1.6"/>')

def hills(o, tod, base=440):
    p = TOD[tod]
    o.append(f'<path d="M0 {base-20} Q120 {base-80} 240 {base-40} T480 {base-50} T760 {base-35} T1000 {base-60} T1200 {base-40} L1200 600 L0 600Z" fill="{p["far"]}" opacity=".6"/>')
    o.append(f'<path d="M0 {base+10} Q160 {base-30} 300 {base} T620 {base-10} T900 {base+5} T1200 {base-10} L1200 600 L0 600Z" fill="{p["near"]}" opacity=".75"/>')

def ground(o, tod, rng, top=470, kind="earth"):
    p = TOD[tod]
    o.append(f'<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p["ground"][0]}"/><stop offset="1" stop-color="{p["ground"][1]}"/></linearGradient>')
    o.append(f'<rect x="0" y="{top}" width="1200" height="{700-top}" fill="url(#gnd)"/>')
    for _ in range(40):
        x, y = rng.uniform(20, 1180), rng.uniform(top + 15, 690)
        o.append(f'<path d="M{f(x)} {f(y)} q6 -3 12 0" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/>')

def grass(o, rng, y0=640, y1=690, n=45, tod="day"):
    gc = "#2E4A2A" if tod == "night" else "#4E6B2A"
    for _ in range(n):
        x, y = rng.uniform(20, 1180), rng.uniform(y0, y1)
        o.append(f'<path d="M{f(x)} {f(y)} q-4 -14 -10 -20 M{f(x)} {f(y)} q0 -16 2 -24 M{f(x)} {f(y)} q6 -12 12 -16" fill="none" stroke="{gc}" stroke-width="2"/>')
    for _ in range(n // 3):
        x, y = rng.uniform(40, 1160), rng.uniform(y0 + 5, y1 - 5)
        c = rng.choice(["#F08A24", "#FFD15A", "#C4211A", "#F07AA0"])
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="4" fill="{c}"/><circle cx="{f(x)}" cy="{f(y)}" r="1.6" fill="#FFF3D0"/>')

# ---------------------------------------------------------------- trees
def tree(o, x, y, s=1.0, kind="mango", tod="day", rng=None):
    dark = tod == "night"
    trunk = "#3A2418" if dark else "#6A3F22"
    leaf = ["#1E3A2A", "#26483A", "#2E5644"] if dark else ["#2F6B34", "#3F8A44", "#5BA24E"]
    if kind == "palm":
        o.append(f'<path d="M{f(x)} {f(y)} q{f(-10*s)} {f(-120*s)} {f(14*s)} {f(-230*s)}" fill="none" stroke="{trunk}" stroke-width="{f(10*s)}"/>')
        for k in range(10):
            o.append(f'<path d="M{f(x)} {f(y-200*s)} q{f(8*s)} 0 0 {f(-6*s)}" stroke="{trunk}" stroke-width="2"/>' if False else "")
        tx, ty = x + 14 * s, y - 230 * s
        for a in range(0, 360, 36):
            r = math.radians(a)
            ex, ey = tx + 90 * s * math.cos(r), ty + 50 * s * math.sin(r) + 20 * s
            o.append(f'<path d="M{f(tx)} {f(ty)} Q{f((tx+ex)/2)} {f(min(ty,ey)-30*s)} {f(ex)} {f(ey)}" fill="none" stroke="{leaf[k%3] if False else leaf[a%3]}" stroke-width="{f(9*s)}" stroke-linecap="round"/>')
        for k in range(3):
            o.append(f'<circle cx="{f(tx-8*s+k*8*s)}" cy="{f(ty+10*s)}" r="{f(6*s)}" fill="#7A4A20"/>')
        return
    if kind == "banyan":
        o.append(f'<path d="M{f(x-30*s)} {f(y)} q{f(10*s)} {f(-100*s)} {f(-10*s)} {f(-170*s)} h{f(60*s)} q{f(-20*s)} {f(70*s)} {f(-10*s)} {f(170*s)}z" fill="{trunk}"/>')
        for k in range(7):
            xx = x + (-120 + k * 40) * s
            o.append(f'<line x1="{f(xx)}" y1="{f(y-160*s)}" x2="{f(xx+3)}" y2="{f(y)}" stroke="{trunk}" stroke-width="2" opacity=".8"/>')
        for dx, dy, r in [(-110, -190, 70), (-40, -240, 85), (50, -230, 80), (120, -180, 65), (0, -170, 90), (-150, -150, 45), (160, -140, 45)]:
            o.append(f'<circle cx="{f(x+dx*s)}" cy="{f(y+dy*s)}" r="{f(r*s)}" fill="{leaf[(dx//40)%3]}"/>')
        return
    if kind == "ashoka":
        o.append(f'<path d="M{f(x-14*s)} {f(y)} q{f(4*s)} {f(-80*s)} {f(-6*s)} {f(-160*s)} h{f(30*s)} q{f(-6*s)} {f(80*s)} {f(4*s)} {f(160*s)}z" fill="{trunk}"/>')
        for dx, dy, r in [(-60, -200, 60), (10, -250, 70), (70, -190, 58), (0, -170, 72), (-90, -150, 36), (100, -140, 36)]:
            o.append(f'<circle cx="{f(x+dx*s)}" cy="{f(y+dy*s)}" r="{f(r*s)}" fill="{leaf[(dx//30)%3]}"/>')
        if rng:
            for _ in range(36):
                a, rr = rng.uniform(0, 6.28), rng.uniform(10, 95)
                cx, cy = x + rr * math.cos(a) * s, y - 200 * s + rr * .7 * math.sin(a) * s
                o.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(4*s)}" fill="#E8402A"/><circle cx="{f(cx)}" cy="{f(cy)}" r="{f(1.6*s)}" fill="#FFD15A"/>')
        return
    # mango / generic
    o.append(f'<path d="M{f(x-14*s)} {f(y)} q{f(6*s)} {f(-70*s)} {f(-4*s)} {f(-130*s)} h{f(28*s)} q{f(-8*s)} {f(70*s)} {f(4*s)} {f(130*s)}z" fill="{trunk}"/>')
    o.append(f'<path d="M{f(x)} {f(y-110*s)} l{f(-40*s)} {f(-40*s)} M{f(x)} {f(y-110*s)} l{f(40*s)} {f(-46*s)}" stroke="{trunk}" stroke-width="{f(7*s)}"/>')
    for dx, dy, r in [(-60, -170, 52), (0, -210, 62), (60, -170, 52), (0, -150, 58), (-80, -130, 32), (80, -130, 32)]:
        o.append(f'<circle cx="{f(x+dx*s)}" cy="{f(y+dy*s)}" r="{f(r*s)}" fill="{leaf[abs(dx)//30%3]}"/>')
    if rng and kind == "mango" and not dark:
        for _ in range(10):
            a, rr = rng.uniform(0, 6.28), rng.uniform(10, 70)
            o.append(f'<ellipse cx="{f(x+rr*math.cos(a)*s)}" cy="{f(y-170*s+rr*.7*math.sin(a)*s)}" rx="{f(4*s)}" ry="{f(5.5*s)}" fill="#F2B90C"/>')

# ---------------------------------------------------------------- architecture
PALACES = [
    {"wall": "#5E1E10", "arch": "#F7C77A", "cur": "cloth-r", "rug": "cloth-r", "tile": "tiles"},
    {"wall": "#173F33", "arch": "#F4E2B0", "cur": "cloth-g", "rug": "cloth-g", "tile": "tiles"},
    {"wall": "#1C2A5A", "arch": "#F6DDB0", "cur": "cloth-b", "rug": "cloth-b", "tile": "tiles"},
    {"wall": "#7A3A58", "arch": "#FBE3C6", "cur": "cloth-p", "rug": "cloth-p", "tile": "tiles"},
    {"wall": "#4A2A14", "arch": "#F2D7A0", "cur": "cloth-o", "rug": "cloth-o", "tile": "tiles"},
]
def palace_interior(o, tod, rng, throne=True):
    night = tod == "night"
    pal = rng.choice(PALACES)
    wall = pal["wall"] if not night else "#2A1430"
    o.append(f'<rect width="1200" height="700" fill="{wall}"/>')
    # back arches with sky glimpses
    for i in range(5):
        x = 90 + i * 220
        o.append(f'<path d="M{x} 470 V200 Q{x+90} 90 {x+180} 200 V470Z" fill="{pal["arch"] if not night else "#1C1E4A"}"/>')
        if night:
            o.append(f'<circle cx="{x+120}" cy="190" r="3" fill="#FFF3D0"/><circle cx="{x+60}" cy="230" r="2" fill="#FFF3D0"/>')
        o.append(f'<path d="M{x} 470 V200 Q{x+90} 90 {x+180} 200 V470" fill="none" stroke="url(#gold)" stroke-width="8"/>')
        o.append(f'<path d="M{x+14} 470 V206 Q{x+90} 112 {x+166} 206 V470" fill="none" stroke="#C4211A" stroke-width="3"/>')
        # jali screen lower
        o.append(f'<rect x="{x+10}" y="380" width="160" height="90" fill="url(#lattice)" opacity=".9"/>')
    # pillars
    for i in range(6):
        x = 80 + i * 220
        o.append(f'<rect x="{x-14}" y="140" width="28" height="340" fill="url(#goldh)"/><rect x="{x-20}" y="130" width="40" height="16" fill="url(#gold)"/><rect x="{x-20}" y="468" width="40" height="14" fill="url(#gold)"/>')
        for yy in range(170, 470, 40):
            o.append(f'<rect x="{x-17}" y="{yy}" width="34" height="5" fill="#A9711A"/>')
    # top frieze & hanging lamps
    o.append('<rect x="0" y="100" width="1200" height="36" fill="url(#gold)"/>')
    for i in range(30):
        x = 20 + i * 40
        o.append(f'<path d="M{x} 136 q20 18 40 0" fill="#C4211A" stroke="#E2A92B" stroke-width="1.5"/>')
    for i in range(4):
        x = 190 + i * 270
        o.append(f'<line x1="{x}" y1="136" x2="{x}" y2="200" stroke="#E2A92B" stroke-width="2"/><path d="M{x-14} 200 h28 l-6 16 h-16z" fill="url(#gold)"/><path d="M{x} 196 q-6 -10 0 -18 q6 8 0 18z" fill="url(#fire)"/>')
        if night:
            o.append(f'<circle cx="{x}" cy="200" r="60" fill="url(#glow)" opacity=".6"/>')
    # curtains
    o.append(f'<path d="M0 0 H130 Q90 220 140 480 H0Z" fill="url(#{pal["cur"]})"/><path d="M1200 0 H1070 Q1110 220 1060 480 H1200Z" fill="url(#{pal["cur"]})"/>')
    o.append('<path d="M0 0 H130 Q90 220 140 480" fill="none" stroke="url(#gold)" stroke-width="6"/><path d="M1200 0 H1070 Q1110 220 1060 480" fill="none" stroke="url(#gold)" stroke-width="6"/>')
    o.append('<rect x="0" y="0" width="1200" height="22" fill="#3A1008"/>')
    # floor
    o.append('<rect x="0" y="478" width="1200" height="222" fill="url(#tiles)"/>')
    o.append('<rect x="0" y="478" width="1200" height="222" fill="#000" opacity="' + (".45" if night else ".08") + '"/>')
    o.append(f'<path d="M300 700 L470 520 H730 L900 700Z" fill="url(#{pal["rug"]})" opacity=".85"/><path d="M300 700 L470 520 H730 L900 700" fill="none" stroke="url(#gold)" stroke-width="4"/>')
    if rng.random() < .55:
        crowd(o, 150, 1050, 482, rng, 18, tod)
    if throne:
        throne_prop(o, 600, 520)

def throne_prop(o, x, y, padukas=False):
    o.append(f'<path d="M{x-90} {y} V{y-150} Q{x} {y-250} {x+90} {y-150} V{y}Z" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/>')
    o.append(f'<path d="M{x-70} {y} V{y-140} Q{x} {y-220} {x+70} {y-140} V{y}Z" fill="url(#cloth-r)"/>')
    for k in range(9):
        a = math.pi * (k / 8)
        o.append(f'<circle cx="{f(x-80*math.cos(a))}" cy="{f(y-150-70*math.sin(a))}" r="6" fill="#FFE38A" stroke="#C4211A" stroke-width="1.5"/>')
    o.append(f'<rect x="{x-100}" y="{y-40}" width="200" height="44" rx="6" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/><rect x="{x-80}" y="{y-34}" width="160" height="14" fill="#C4211A"/>')
    o.append(f'<path d="M{x-100} {y-40} q-14 -30 4 -50 q6 20 -4 50z M{x+100} {y-40} q14 -30 -4 -50 q-6 20 4 50z" fill="url(#gold)"/>')
    if padukas:
        o.append(f'<g transform="translate({x-22} {y-60})"><path d="M0 0 q-12 22 0 44 q12 -22 0 -44z" fill="url(#gold)" stroke="#8A5A10"/><path d="M40 0 q-12 22 0 44 q12 -22 0 -44z" fill="url(#gold)" stroke="#8A5A10"/><circle cx="0" cy="10" r="3" fill="#C4211A"/><circle cx="40" cy="10" r="3" fill="#C4211A"/></g>')
        o.append(f'<path d="M{x-30} {y-120} q30 -40 60 0" fill="none" stroke="#FFF3D0" stroke-width="3"/><line x1="{x}" y1="{y-150}" x2="{x}" y2="{y-122}" stroke="#E2A92B" stroke-width="2"/>')

def city(o, tod, rng, name="ayodhya"):
    sky(o, tod, rng)
    gold = name == "lanka"
    base = 470
    wallc = "#E9C27A" if gold else "#F2E2C4"
    shade = "#C8962E" if gold else "#D4BE96"
    if tod == "night":
        wallc, shade = ("#8A6A2E", "#5E4618") if gold else ("#6E6A8A", "#4A4666")
    # far towers
    for i in range(9):
        x = 40 + i * 135 + rng.uniform(-20, 20)
        h = rng.uniform(150, 260)
        w = rng.uniform(70, 110)
        o.append(f'<rect x="{f(x)}" y="{f(base-h)}" width="{f(w)}" height="{f(h)}" fill="{shade}"/>')
        o.append(f'<path d="M{f(x-6)} {f(base-h)} Q{f(x+w/2)} {f(base-h-w*.9)} {f(x+w+6)} {f(base-h)}Z" fill="{"url(#gold)" if gold or i%2 else "#E8E0CC"}" stroke="#A9711A" stroke-width="1.5"/>')
        o.append(f'<line x1="{f(x+w/2)}" y1="{f(base-h-w*.6)}" x2="{f(x+w/2)}" y2="{f(base-h-w*.6-30)}" stroke="#7A4A20" stroke-width="2"/><path d="M{f(x+w/2)} {f(base-h-w*.6-30)} l18 5 l-18 6z" fill="{rng.choice(["#C4211A","#F08A24","#E2A92B"])}"/>')
        for r in range(int(h // 40)):
            for cidx in range(int(w // 26)):
                wx, wy = x + 10 + cidx * 26, base - h + 20 + r * 40
                win = "#FFD15A" if tod in ("night", "dusk") else "#7A4A30"
                o.append(f'<path d="M{f(wx)} {f(wy+18)} v-10 q6 -10 12 0 v10z" fill="{win}"/>')
    # city wall with gate
    o.append(f'<rect x="0" y="{base-70}" width="1200" height="80" fill="{wallc}" stroke="{shade}" stroke-width="2"/>')
    for i in range(40):
        o.append(f'<rect x="{i*30+4}" y="{base-84}" width="20" height="16" fill="{wallc}" stroke="{shade}" stroke-width="1.5"/>')
    o.append(f'<path d="M540 {base+10} V{base-110} Q600 {base-190} 660 {base-110} V{base+10}Z" fill="{shade}" stroke="url(#gold)" stroke-width="5"/>')
    o.append(f'<path d="M560 {base+10} V{base-100} Q600 {base-160} 640 {base-100} V{base+10}Z" fill="#5E1E10"/>')
    o.append(f'<path d="M570 {base-60} h60 M570 {base-30} h60" stroke="url(#gold)" stroke-width="3"/>')
    for x in (520, 680):
        o.append(f'<rect x="{x-14}" y="{base-180}" width="28" height="190" fill="{wallc}" stroke="{shade}" stroke-width="2"/><path d="M{x-20} {base-180} Q{x} {base-230} {x+20} {base-180}Z" fill="url(#gold)"/>')
    # toran on gate
    for k in range(9):
        o.append(f'<circle cx="{560+k*10}" cy="{base-98+abs(4-k)*-1.5}" r="4" fill="{"#F08A24" if k%2 else "#3F7D3A"}"/>')

def hut(o, x, y, s=1.0, tod="day"):
    roof = "#B8935A" if tod != "night" else "#5A4A3A"
    o.append(f'<rect x="{f(x-80*s)}" y="{f(y-90*s)}" width="{f(160*s)}" height="{f(90*s)}" fill="#C8A06A" stroke="#7A4A20" stroke-width="2"/>')
    for k in range(9):
        o.append(f'<line x1="{f(x-80*s+k*20*s)}" y1="{f(y-90*s)}" x2="{f(x-80*s+k*20*s)}" y2="{f(y)}" stroke="#7A4A20" stroke-width="1.5" opacity=".6"/>')
    o.append(f'<path d="M{f(x-110*s)} {f(y-80*s)} L{f(x)} {f(y-170*s)} L{f(x+110*s)} {f(y-80*s)}Z" fill="{roof}" stroke="#6A4A20" stroke-width="2"/>')
    for k in range(12):
        o.append(f'<path d="M{f(x-100*s+k*18*s)} {f(y-82*s)} l{f(8*s)} {f(-20*s)}" stroke="#7A5A30" stroke-width="1.5"/>')
    o.append(f'<path d="M{f(x-22*s)} {f(y)} V{f(y-56*s)} Q{f(x)} {f(y-74*s)} {f(x+22*s)} {f(y-56*s)} V{f(y)}Z" fill="#3A2418"/>')

def fire_altar(o, x, y, s=1.0):
    o.append(f'<path d="M{f(x-50*s)} {f(y)} h{f(100*s)} l{f(-12*s)} {f(-30*s)} h{f(-76*s)}z" fill="#B8742F" stroke="#6A3F1F" stroke-width="2"/><path d="M{f(x-38*s)} {f(y-30*s)} h{f(76*s)} l{f(-8*s)} {f(-14*s)} h{f(-60*s)}z" fill="#C98B4E" stroke="#6A3F1F" stroke-width="2"/>')
    o.append(f'<circle cx="{f(x)}" cy="{f(y-70*s)}" r="{f(70*s)}" fill="url(#glow)"/>')
    o.append(f'<path d="M{f(x-30*s)} {f(y-44*s)} q-6 -40 20 -70 q-4 26 10 34 q4 -30 22 -46 q-6 30 8 40 q10 -10 8 -26 q16 30 -8 68z" fill="url(#fire)"/>')
    o.append(f'<path d="M{f(x-12*s)} {f(y-44*s)} q-2 -20 10 -36 q0 16 8 20 q6 -10 4 -20 q10 18 -4 36z" fill="#FFF3B0"/>')

def river(o, tod, rng, top=500, boat=False):
    o.append(f'<rect x="0" y="{top}" width="1200" height="{700-top}" fill="url(#water)"/>')
    if tod == "night":
        o.append(f'<rect x="0" y="{top}" width="1200" height="{700-top}" fill="#0B0E2A" opacity=".5"/>')
    for _ in range(40):
        x, y = rng.uniform(0, 1180), rng.uniform(top + 10, 690)
        o.append(f'<path d="M{f(x)} {f(y)} q10 -5 20 0 q10 5 20 0" fill="none" stroke="#DFF2FA" stroke-opacity=".55" stroke-width="2"/>')
    for _ in range(8):
        x, y = rng.uniform(40, 1160), rng.uniform(top + 30, 680)
        o.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="16" ry="5" fill="#3F7D3A"/><path d="M{f(x-6)} {f(y-2)} q6 -16 12 0z" fill="#F07AA0"/>')

def boat_prop(o, x, y, s=1.0):
    o.append(f'<path d="M{f(x-170*s)} {f(y-30*s)} Q{f(x)} {f(y+30*s)} {f(x+170*s)} {f(y-30*s)} L{f(x+140*s)} {f(y)} Q{f(x)} {f(y+40*s)} {f(x-140*s)} {f(y)}Z" fill="url(#wood)" stroke="#E2A92B" stroke-width="2"/>')
    o.append(f'<path d="M{f(x-170*s)} {f(y-30*s)} q-20 -20 -10 -40 M{f(x+170*s)} {f(y-30*s)} q20 -20 10 -40" stroke="#5E1E10" stroke-width="6" fill="none"/>')
    for k in range(7):
        o.append(f'<circle cx="{f(x-120*s+k*40*s)}" cy="{f(y-8*s+abs(3-k)*-2*s)}" r="3" fill="#FFE38A"/>')

def mountains(o, tod, rng, waterfall=False):
    p = TOD[tod]
    rock = ["#8A6A58", "#6E5446", "#5A4438"] if tod != "night" else ["#3A3450", "#2C2840", "#221E34"]
    for i, (x, h, w) in enumerate([(150, 330, 360), (480, 400, 420), (820, 340, 380), (1080, 300, 300)]):
        o.append(f'<path d="M{x-w/2} 520 L{x-w/6} {520-h*.7} L{x} {520-h} L{x+w/5} {520-h*.75} L{x+w/2} 520Z" fill="{rock[i%3]}"/>')
        o.append(f'<path d="M{x} {520-h} L{x+w/5} {520-h*.75} L{x+w/8} 520 L{x-w/10} {520-h*.6}Z" fill="#000" opacity=".15"/>')
        for _ in range(5):
            tx, ty = x + rng.uniform(-w / 3, w / 3), 520 - rng.uniform(40, h * .5)
            o.append(f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(rng.uniform(10,20))}" fill="{"#3F7D3A" if tod!="night" else "#1E3A2A"}"/>')
    if waterfall:
        o.append('<path d="M470 170 q14 120 -6 340 h40 q-14 -200 -10 -340z" fill="#CFEAF6" opacity=".85"/>')
        for k in range(6):
            o.append(f'<path d="M{474+k*5} 190 q4 140 -2 320" stroke="#FFFFFF" stroke-width="1.5" fill="none" opacity=".7"/>')

def sea(o, tod, rng, top=480):
    o.append(f'<rect x="0" y="{top}" width="1200" height="{700-top}" fill="url(#water)"/>')
    if tod == "night":
        o.append(f'<rect x="0" y="{top}" width="1200" height="{700-top}" fill="#0B0E2A" opacity=".5"/>')
    for r in range(8):
        y = top + 12 + r * 26
        for i in range(16):
            x = i * 80 + (r % 2) * 40 + rng.uniform(-8, 8)
            o.append(f'<path d="M{f(x)} {f(y)} q20 -16 40 0 q-10 -4 -14 4" fill="none" stroke="#E6F6FC" stroke-width="2" opacity=".7"/>')

def battlefield(o, tod, rng):
    sky(o, tod, rng)
    hills(o, tod, 450)
    ground(o, tod, rng, 470)
    # arrows in the sky
    for _ in range(26):
        x, y = rng.uniform(100, 1100), rng.uniform(120, 360)
        a = rng.uniform(-.4, .4)
        dx, dy = 40 * math.cos(a), 40 * math.sin(a)
        o.append(f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x+dx)}" y2="{f(y+dy)}" stroke="#3A2418" stroke-width="1.6"/><path d="M{f(x+dx)} {f(y+dy)} l-6 -3 l1 6z" fill="#3A2418"/>')
    # dust & broken things
    for _ in range(14):
        x, y, r = rng.uniform(100, 1100), rng.uniform(480, 560), rng.uniform(25, 60)
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#E9C391" opacity=".35"/>')
    for _ in range(rng.randint(0, 2)):
        ex = rng.choice([180, 1020, 300, 900])
        elephant(o, ex, 500, .55, flip=ex > 600)
    for _ in range(rng.randint(1, 3)):
        cx = rng.uniform(150, 1050)
        o.append(f'<g opacity=".85">'); chariot(o, cx, 500, .45, flip=rng.random() < .5, dark=rng.random() < .5); o.append('</g>')
    for _ in range(6):
        x, y = rng.uniform(80, 1120), rng.uniform(600, 680)
        o.append(f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x+40)}" y2="{f(y-14)}" stroke="#5E3A1A" stroke-width="3"/><circle cx="{f(x+60)}" cy="{f(y+4)}" r="12" fill="none" stroke="#5E3A1A" stroke-width="3"/>')

def army(o, x0, x1, base, cols, dark, rng, kind="human"):
    x = x0
    while x < x1:
        h = rng.uniform(30, 60)
        o.append(f'<line x1="{f(x)}" y1="{base}" x2="{f(x+rng.uniform(-3,3))}" y2="{f(base-h)}" stroke="{dark}" stroke-width="1.4"/><path d="M{f(x)} {f(base-h-6)} l2.5 7 h-5z" fill="{dark}"/>')
        x += rng.uniform(7, 12)
    if kind == "vanara":
        for i in range(int((x1 - x0) / 28)):
            vx = x0 + 10 + i * 28 + rng.uniform(-6, 6)
            o.append(f'<circle cx="{f(vx)}" cy="{f(base-30)}" r="9" fill="{dark}"/><path d="M{f(vx-10)} {f(base)} q10 -34 20 0z" fill="{dark}"/><path d="M{f(vx+8)} {f(base-8)} q22 -6 16 -30" fill="none" stroke="{dark}" stroke-width="3"/>')
    else:
        for i in range(int((x1 - x0) / 90)):
            ex, ey = x0 + 30 + i * 90 + rng.uniform(-10, 10), base
            o.append(f'<path d="M{f(ex-26)} {f(ey)} q0 -30 26 -32 q24 0 30 18 q8 4 6 22 l-4 0 q0 -10 -4 -12 l0 4 h-8 v-6 h-30 v6 h-8 v-6 q-6 0 -8 6z" fill="{dark}"/>')
            o.append(f'<path d="M{f(ex-14)} {f(ey-64)} q13 -14 26 0z" fill="{rng.choice(cols)}"/><line x1="{f(ex-1)}" y1="{f(ey-46)}" x2="{f(ex-1)}" y2="{f(ey-64)}" stroke="{dark}" stroke-width="1.5"/><rect x="{f(ex-14)}" y="{f(ey-46)}" width="26" height="14" fill="{dark}"/>')
    for i in range(int((x1 - x0) / 50)):
        bx, top = x0 + 15 + i * 50 + rng.uniform(-6, 6), base - rng.uniform(70, 95)
        o.append(f'<line x1="{f(bx)}" y1="{base}" x2="{f(bx)}" y2="{f(top)}" stroke="{dark}" stroke-width="1.8"/><path d="M{f(bx)} {f(top)} q12 4 26 0 q-6 7 0 14 q-14 4 -26 0z" fill="{rng.choice(cols)}"/>')
    o.append(f'<rect x="{x0}" y="{base}" width="{x1-x0}" height="8" fill="{dark}"/>')

# ---------------------------------------------------------------- special props
def golden_deer(o, x, y, s=1.0, flip=False):
    sc = f"{-s if flip else s} {s}"
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({sc})">')
    o.append('<path d="M-50 -60 q-4 -30 30 -34 q40 -2 54 4 q10 -26 22 -40 q10 -6 16 2 q4 10 -6 16 q-4 14 -14 22 q-4 30 -26 36 q-40 8 -70 0z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.5"/>')
    for k in range(10):
        o.append(f'<circle cx="{-36+k*7}" cy="{-74+(k%2)*6}" r="3" fill="#FFF6C8" stroke="#C4211A" stroke-width=".8"/>')
    o.append('<path d="M60 -128 l-6 -24 l8 8 l2 -14 l6 14 l6 -10 l-2 20 z M70 -124 l10 -20 l2 12 l8 -8 l-6 18z" fill="#8A5A10"/>')
    o.append('<circle cx="66" cy="-116" r="2.4" fill="#120A06"/>')
    for lx, a in ((-40, 8), (-24, -6), (14, 10), (30, -12)):
        o.append(f'<path d="M{lx} -40 l{a} 22 l{-a/2} 18" fill="none" stroke="#C98B2E" stroke-width="5" stroke-linecap="round"/>')
    o.append('<path d="M-52 -58 q-14 -8 -12 -22" stroke="#C98B2E" stroke-width="4" fill="none"/>')
    o.append('</g>')

def deer(o, x, y, s=.7, flip=False, col="#B8742F"):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(-s if flip else s)} {f(s)})"><path d="M-50 -60 q-4 -30 30 -34 q40 -2 54 4 q10 -26 22 -40 q10 -6 16 2 q4 10 -6 16 q-4 14 -14 22 q-4 30 -26 36 q-40 8 -70 0z" fill="{col}"/>'
             + "".join(f'<path d="M{lx} -40 l{a} 22 l{-a/2} 18" fill="none" stroke="{col}" stroke-width="5" stroke-linecap="round"/>' for lx, a in ((-40, 8), (-24, -6), (14, 10), (30, -12))) + '</g>')

def jatayu(o, x, y, s=1.0, wounded=False, flip=False):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(-s if flip else s)} {f(s)})">')
    wing = "M0 -40 q-120 -100 -220 -60 q60 0 90 30 q-70 -10 -110 20 q70 0 100 24 q-50 6 -70 30 q70 -10 120 0z"
    if wounded:
        wing = "M0 -20 q-100 20 -200 40 q60 -4 90 -14 q-60 20 -90 50 q60 -20 100 -24 q-40 20 -50 44 q60 -30 120 -44z"
    o.append(f'<path d="{wing}" fill="#6A4A2E" stroke="#3A2418" stroke-width="1.5"/>')
    for k in range(6):
        o.append(f'<path d="M{-30-k*28} -30 q-10 20 -30 30" stroke="#3A2418" stroke-width="1.5" fill="none" opacity=".6"/>')
    o.append('<ellipse cx="10" cy="-20" rx="60" ry="30" fill="#7A5A3A" stroke="#3A2418" stroke-width="1.5"/>')
    o.append('<path d="M50 -36 q20 -30 46 -30 q12 0 14 10 q-6 4 -14 4 q-10 10 -14 30z" fill="#E8E0CC" stroke="#6A5A40" stroke-width="1"/>')
    o.append('<path d="M108 -58 q14 4 16 16 q-8 -4 -18 -6z" fill="#F2B90C" stroke="#8A5A10" stroke-width="1"/><circle cx="96" cy="-60" r="2.6" fill="#120A06"/>')
    o.append('<path d="M60 -36 q10 2 16 10" stroke="url(#gold)" stroke-width="4" fill="none"/><circle cx="70" cy="-66" r="0"/>')
    o.append('<path d="M40 8 l6 24 l-8 4 M46 32 l8 4 M20 8 l2 26 l-8 4" stroke="#F2B90C" stroke-width="4" fill="none"/>')
    if wounded:
        o.append('<path d="M-10 -30 l6 10 l-8 4z M30 -10 l6 8" fill="#C4211A" stroke="#C4211A" stroke-width="2"/>')
    o.append('</g>')

def pushpaka(o, x, y, s=1.0):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})">')
    o.append('<path d="M-260 0 Q0 80 260 0 L220 40 Q0 110 -220 40Z" fill="url(#gold)" stroke="#8A5A10" stroke-width="3"/>')
    o.append('<path d="M-240 6 Q0 74 240 6" fill="none" stroke="#C4211A" stroke-width="6"/>')
    for k in range(12):
        o.append(f'<circle cx="{-220+k*40}" cy="{20+abs(5.5-k)*-3+18}" r="5" fill="#C4211A" stroke="#FFE38A" stroke-width="1.5"/>')
    o.append('<rect x="-200" y="-120" width="400" height="120" fill="url(#lattice)" opacity=".35"/>')
    for x in (-200, -100, 0, 100, 200):
        o.append(f'<rect x="{x-6}" y="-160" width="12" height="160" fill="url(#goldh)"/>')
    o.append('<path d="M-230 -150 Q0 -260 230 -150Z" fill="url(#gold)" stroke="#8A5A10" stroke-width="3"/><path d="M-180 -150 Q0 -230 180 -150" fill="none" stroke="#C4211A" stroke-width="4"/>')
    o.append('<path d="M-10 -228 q10 -30 20 0z" fill="url(#gold)"/><line x1="0" y1="-240" x2="0" y2="-270" stroke="#E2A92B" stroke-width="3"/><path d="M0 -270 l26 7 l-26 8z" fill="#E86A10"/>')
    for x in (-250, 250):
        o.append(f'<path d="M{x} 10 q{60 if x>0 else -60} -30 {80 if x>0 else -80} -90 q{-20 if x>0 else 20} 50 {-50 if x>0 else 50} 70" fill="#FFF3E0" stroke="#E2A92B" stroke-width="2"/>')
    o.append('</g>')

def shiva_bow(o, x, y, s=1.0, broken=False):
    if broken:
        o.append(f'<path d="M{f(x-260*s)} {f(y)} Q{f(x-160*s)} {f(y-120*s)} {f(x-20*s)} {f(y-150*s)}" fill="none" stroke="#3A2A50" stroke-width="{f(16*s)}" stroke-linecap="round"/><path d="M{f(x+20*s)} {f(y-150*s)} Q{f(x+160*s)} {f(y-120*s)} {f(x+260*s)} {f(y)}" fill="none" stroke="#3A2A50" stroke-width="{f(16*s)}" stroke-linecap="round"/>')
        o.append(f'<path d="M{f(x-20*s)} {f(y-150*s)} l10 -20 l10 20 l10 -16 l10 16" stroke="#FFE38A" stroke-width="3" fill="none"/><circle cx="{f(x)}" cy="{f(y-150*s)}" r="{f(60*s)}" fill="url(#glow)"/>')
        for k in range(10):
            a = k * .628
            o.append(f'<line x1="{f(x+30*math.cos(a))}" y1="{f(y-150*s+30*math.sin(a))}" x2="{f(x+70*math.cos(a))}" y2="{f(y-150*s+70*math.sin(a))}" stroke="#FFE38A" stroke-width="3"/>')
    else:
        o.append(f'<path d="M{f(x-260*s)} {f(y)} Q{f(x)} {f(y-220*s)} {f(x+260*s)} {f(y)}" fill="none" stroke="#3A2A50" stroke-width="{f(18*s)}" stroke-linecap="round"/><path d="M{f(x-260*s)} {f(y)} Q{f(x)} {f(y-220*s)} {f(x+260*s)} {f(y)}" fill="none" stroke="url(#gold)" stroke-width="{f(4*s)}" stroke-dasharray="10 14"/>')
    # carriage
    o.append(f'<rect x="{f(x-200*s)}" y="{f(y)}" width="{f(400*s)}" height="{f(26*s)}" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/>')
    for k in range(8):
        o.append(f'<circle cx="{f(x-175*s+k*50*s)}" cy="{f(y+36*s)}" r="{f(14*s)}" fill="#5E1E10" stroke="url(#gold)" stroke-width="3"/>')

def bridge(o, x0, x1, y, rng):
    for i in range(int((x1 - x0) / 26)):
        x = x0 + i * 26 + rng.uniform(-3, 3)
        o.append(f'<ellipse cx="{f(x)}" cy="{f(y+rng.uniform(-6,6))}" rx="16" ry="11" fill="{rng.choice(["#8A7A6A","#9C8C78","#7A6A5A"])}" stroke="#4A3E32" stroke-width="1.2"/><text x="{f(x-6)}" y="{f(y+4)}" font-size="9" fill="#C4211A" font-family="serif">राम</text>')
    for i in range(int((x1 - x0) / 34)):
        x = x0 + 14 + i * 34
        o.append(f'<ellipse cx="{f(x)}" cy="{f(y+16)}" rx="18" ry="10" fill="#6E5E4E" stroke="#3A3028" stroke-width="1"/>')

def pyre(o, x, y):
    for k in range(5):
        o.append(f'<rect x="{x-90+k*4}" y="{y-14-k*14}" width="{180-k*8}" height="12" fill="#7A4A20" stroke="#3A2418" stroke-width="1.5"/>')
    o.append(f'<circle cx="{x}" cy="{y-110}" r="110" fill="url(#glow)"/><path d="M{x-80} {y-70} q-10 -70 30 -110 q-4 40 14 50 q4 -60 36 -86 q-6 54 12 70 q16 -20 10 -46 q30 54 -12 122z" fill="url(#fire)"/>')

def chariot(o, x, y, s=1.0, flip=False, dark=False):
    sc = f"{-s if flip else s} {s}"
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({sc})">')
    body = "#2A1830" if dark else None
    o.append(f'<path d="M-120 -116 L120 -116 L104 -40 L-104 -40Z" fill="{body or "url(#lattice)"}" stroke="url(#gold)" stroke-width="3"/>')
    o.append('<rect x="-128" y="-124" width="256" height="12" fill="url(#gold)"/>')
    for px in (-110, 110):
        o.append(f'<rect x="{px-4}" y="-300" width="8" height="180" fill="url(#goldh)"/>')
    o.append(f'<path d="M-130 -298 Q0 -400 130 -298Z" fill="{"#3A1A40" if dark else "url(#wood)"}" stroke="url(#gold)" stroke-width="3"/><rect x="-136" y="-302" width="272" height="10" fill="url(#gold)"/>')
    for i in range(14):
        o.append(f'<path d="M{-132+i*19} -292 q9 12 19 0" fill="#C4211A" stroke="#E2A92B" stroke-width="1"/>')
    o.append('<path d="M120 -60 Q200 -80 280 -70" fill="none" stroke="#5E2A10" stroke-width="7" stroke-linecap="round"/>')
    o.append('<circle cx="-30" cy="-30" r="56" fill="#3A1508"/><circle cx="-30" cy="-30" r="50" fill="none" stroke="url(#gold)" stroke-width="9"/>')
    for i in range(12):
        o.append(f'<path transform="translate(-30 -30) rotate({i*30})" d="M-2.5 -10 L-1.8 -46 L1.8 -46 L2.5 -10Z" fill="#7A2614" stroke="#E2A92B" stroke-width="1"/>')
    o.append('<circle cx="-30" cy="-30" r="9" fill="url(#gold)"/>')
    o.append('</g>')

def horse(o, tx, ty, s, fill="url(#horse)", saddle="#B3261E", flip=False, phase=0, dark=False):
    o.append(f'<g transform="translate({f(tx)} {f(ty)}) scale({f(-s if flip else s)} {f(s)})">')
    hf = "#2A2A34" if dark else fill
    o.append(f'<path d="M-82 -8 q-40 -6 -58 30 q-6 16 4 34 q10 -30 30 -36 q-16 18 -12 40 q20 -30 36 -56z" fill="{"#1A1A22" if dark else "#EDE6D8"}" stroke="#8C7A62" stroke-width="1.5"/>')
    legs = [("M-62 20 q-10 28 -26 40 q-4 10 4 24", "M-40 22 q4 30 -4 52 q2 10 10 14"), ("M62 18 q30 6 40 -12 q10 -8 18 -2", "M50 24 q10 30 0 64")] if phase == 0 else [("M-60 20 q-4 30 -20 50 q0 10 8 16", "M-44 24 q10 30 0 56 q4 8 12 10"), ("M60 16 q34 14 46 0 q8 -10 18 -4", "M44 26 q22 26 12 60")]
    for pair in legs:
        for d in pair:
            o.append(f'<path d="{d}" fill="none" stroke="{hf}" stroke-width="13" stroke-linecap="round"/>')
    o.append(f'<path d="M-86 -4 q4 -36 50 -40 q50 -4 92 -10 q34 6 38 36 q2 28 -24 40 q-60 10 -120 2 q-38 -6 -36 -28z" fill="{hf}" stroke="#8C7A62" stroke-width="1.5"/>')
    o.append('<g transform="translate(60 -40) scale(1.22) translate(-60 40)">')
    o.append(f'<path d="M58 -46 q20 -36 46 -60 q20 -14 34 -4 q10 8 26 34 q6 10 -2 16 q-10 4 -18 -6 q-8 -8 -16 -6 q-14 20 -16 52 q-30 18 -54 -26z" fill="{hf}" stroke="#8C7A62" stroke-width="1.5"/>')
    o.append('<path d="M126 -112 l-6 -22 l12 14z" fill="#EDE6D8" stroke="#8C7A62" stroke-width="1"/><circle cx="140" cy="-96" r="3.4" fill="#1A0E06"/>')
    for k in range(9):
        t = k / 8
        o.append(f'<path d="M{f(60+66*t)} {f(-50-60*t)} q-16 {f(6-4*t)} -22 {f(18-6*t)}" fill="none" stroke="{"#111" if dark else "#D9CFBE"}" stroke-width="5" stroke-linecap="round"/>')
    o.append('<path d="M124 -118 q-6 -30 10 -44 q4 22 -2 44z" fill="#C4211A"/><path d="M118 -106 q20 4 34 22 q6 10 14 12" fill="none" stroke="url(#gold)" stroke-width="4"/><circle cx="132" cy="-92" r="4" fill="#C4211A" stroke="#FFE38A" stroke-width="1"/>')
    o.append('</g>')
    o.append(f'<path d="M-30 -42 q30 -4 60 -6 l8 50 q-38 10 -76 4z" fill="{saddle}" stroke="url(#gold)" stroke-width="3"/><circle cx="0" cy="-18" r="7" fill="url(#gold)"/>')
    o.append('</g>')

def elephant(o, x, y, s=1.0, flip=False):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(-s if flip else s)} {f(s)})">')
    o.append('<path d="M-90 -40 q0 -90 80 -96 q70 -4 96 40 q20 6 24 30 q4 40 -10 70 l-10 -4 q4 -20 -2 -40 q-2 30 -8 52 h-22 v-30 h-80 v30 h-22 q-10 -20 -8 -40 q-30 10 -38 -12z" fill="#8E8A94" stroke="#4A4650" stroke-width="2"/>')
    o.append('<path d="M100 -40 q16 50 -6 80 q-6 6 -10 0 q14 -30 0 -64z" fill="#8E8A94" stroke="#4A4650" stroke-width="2"/>')
    o.append('<path d="M60 -106 q-30 -10 -40 20 q4 30 30 34z" fill="#A6A2AC" stroke="#4A4650" stroke-width="1.5"/><circle cx="84" cy="-80" r="3" fill="#120A06"/><path d="M96 -30 q20 -4 26 6" stroke="#FFF8EC" stroke-width="5" fill="none"/>')
    o.append('<path d="M-60 -124 q50 -20 110 6 l-6 60 q-50 10 -100 -6z" fill="url(#cloth-r)" stroke="url(#gold)" stroke-width="3"/>')
    o.append('<path d="M-50 -130 h80 v-30 h-80z" fill="url(#gold)"/><path d="M-60 -160 q50 -40 100 0z" fill="url(#cloth-o)"/><line x1="-10" y1="-160" x2="-10" y2="-190" stroke="#E2A92B" stroke-width="2"/>')
    o.append('<path d="M60 -110 q20 -10 30 4" stroke="url(#gold)" stroke-width="5" fill="none"/>')
    o.append('</g>')

def crowd(o, x0, x1, y, rng, n=14, tod="day"):
    """A row of small citizens, painted simply (background)."""
    cols = ["#C4211A", "#E86A10", "#3F7D3A", "#3B4F9A", "#9C2A6A", "#E2A92B", "#FFF3E0"]
    sk = ["#C98E5E", "#A9784A", "#E0B088"]
    for i in range(n):
        x = x0 + (x1 - x0) * (i + .5) / n + rng.uniform(-8, 8)
        h = rng.uniform(80, 100)
        c = rng.choice(cols); s = rng.choice(sk)
        female = rng.random() < .45
        o.append(f'<path d="M{f(x-14)} {f(y)} q2 {f(-h*.5)} 14 {f(-h*.65)} q12 {f(h*.15)} 14 {f(h*.65)}z" fill="{c}" stroke="#000" stroke-opacity=".2"/>')
        o.append(f'<circle cx="{f(x)}" cy="{f(y-h*.75)}" r="9" fill="{s}"/>')
        if female:
            o.append(f'<path d="M{f(x-10)} {f(y-h*.78)} q10 -14 20 0 q-4 -6 -10 -6 q-8 2 -10 6z" fill="{c}"/>')
        else:
            o.append(f'<path d="M{f(x-9)} {f(y-h*.8)} q9 -12 18 0z" fill="{rng.choice(cols)}"/>')
        if rng.random() < .4:
            o.append(f'<path d="M{f(x+6)} {f(y-h*.6)} l10 -14" stroke="{s}" stroke-width="4" stroke-linecap="round"/>')

def lotus_pond(o, x, y, w=300):
    o.append(f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="34" fill="url(#water)" stroke="#6A8A5A" stroke-width="4"/>')
    for k in range(6):
        lx = x - w / 2 + 30 + k * (w - 60) / 5
        o.append(f'<ellipse cx="{f(lx)}" cy="{y+(k%2)*10-4}" rx="14" ry="5" fill="#3F7D3A"/><path d="M{f(lx-6)} {y+(k%2)*10-6} q6 -16 12 0z" fill="#F07AA0"/>')

# ---------------------------------------------------------------- frame
def frame(o, caption):
    o.append('<rect x="9" y="9" width="1182" height="682" fill="none" stroke="#5E1E10" stroke-width="18"/>')
    o.append('<rect x="18" y="18" width="1164" height="664" fill="none" stroke="#E2A92B" stroke-width="3"/><rect x="2" y="2" width="1196" height="696" fill="none" stroke="#E2A92B" stroke-width="2"/>')
    o.append('<path d="M20 9 H1180 M20 691 H1180" stroke="#E2A92B" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 19.6"/><path d="M9 20 V680 M1191 20 V680" stroke="#E2A92B" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 18.6"/>')
    for x, y in ((9, 9), (1191, 9), (9, 691), (1191, 691)):
        o.append(f'<circle cx="{x}" cy="{y}" r="16" fill="#5E1E10" stroke="#E2A92B" stroke-width="2"/>' + "".join(f'<path transform="translate({x} {y}) rotate({k*45})" d="M0 -3 Q4 -8 0 -13 Q-4 -8 0 -3Z" fill="#FFD15A"/>' for k in range(8)))
    # toran
    o.append('<path d="M18 24 Q65 38 113 24 T208 24 T303 24 T398 24 T493 24 T588 24 T683 24 T778 24 T873 24 T968 24 T1063 24 T1182 24" fill="none" stroke="#B8860B" stroke-width="1.5"/>')
    for i in range(24):
        x = 42 + i * 47.5
        o.append(f'<path d="M{f(x)} 28 q-4 10 0 18 q4 -8 0 -18z" fill="#3F7D3A"/>' if i % 2 else f'<circle cx="{f(x)}" cy="31" r="6" fill="#E8900C"/><circle cx="{f(x)}" cy="31" r="2.5" fill="#F4C430"/>')
    w = max(260, 10.5 * len(caption) + 60)
    x0 = 600 - w / 2
    o.append(f'<path d="M{f(x0+16)} 648 h{f(w-32)} q16 0 16 16 q0 16 -16 16 h{f(-(w-32))} q-16 0 -16 -16 q0 -16 16 -16z" fill="#2A1B4D" stroke="#E2A92B" stroke-width="2.5"/>')
    o.append(f'<text x="600" y="671" text-anchor="middle" font-family="Georgia, \'Noto Serif Devanagari\', serif" font-size="17" fill="#FFE38A" letter-spacing=".5">{caption}</text>')
