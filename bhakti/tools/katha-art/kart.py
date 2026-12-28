"""Katha (children's stories) paintings: the Ramayana/Mahabharata vector engine plus new characters and props.

Usage: python3 kart.py            -> renders every story in specs.py to out/<slug>/NN.svg (+ .png previews)
       python3 kart.py barbarik   -> one story
"""
import sys, os, math, subprocess
sys.path.insert(0, "/home/claude/mbart")
import figures as F
import compose as C
import scenes as S

f = F.f

# ---------------------------------------------------------------- new characters
NEW = {
    "narasimha":     dict(kind="man", skin="sk-wheat", dhoti="cloth-y", border="#C4211A", upper=None, crown="mukut", hair="#C7781C", halo=True, garland=True, lion=True, scale=1.22, jewels=2),
    "prahlad":       dict(kind="man", skin="sk-fair", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="none", hair="#1E120A", halo=True, scale=.62, tilak=True),
    "hiranyakashipu":dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#E2A92B", upper="cloth-r", crown="raks", hair="#0A0608", armor=True, weapon="gada", scale=1.15),
    "bali":          dict(kind="man", skin="sk-wheat", dhoti="cloth-p", border="#E2A92B", upper="cloth-r", crown="mukut", hair="#1E120A", robe=True, garland=True),
    "vamana":        dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper=None, crown="none", hair="#0E0A1E", halo=True, scale=.6, umbrella=True),
    "trivikrama":    dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="mukut", hair="#0E0A1E", halo=True, garland=True, weapon="chakra", scale=2.1),
    "shukra":        dict(kind="sage", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", crown="jata", hair="#F4F0E8", beard="sage", staff=True),
    "bhasmasura":    dict(kind="raks", skin="sk-raks", dhoti="cloth-k", border="#7A2614", upper=None, crown="horns", hair="#0A0608", fangs=True, armor=False, scale=1.1),
    "mohini":        dict(kind="woman", skin="sk-fair", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "barbarik":      dict(kind="man", skin="sk-wheat", dhoti="cloth-b", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", quiver=True, weapon="bow", scale=.92),
    "barbarik_glow": dict(kind="man", skin="sk-wheat", dhoti="cloth-b", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", halo=True, sunhalo=True, scale=.92),
    "maurvi":        dict(kind="woman", skin="sk-dusk", saree="cloth-g", border="#E2A92B", blouse="#C4211A", crown="tiara", hair="#120A06"),
    "devi":          dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True, weapon="trishul"),
    "krishna_brahmin": dict(kind="sage", skin="sk-rama", dhoti="cloth-w", border="#E2A92B", crown="jata", hair="#0E0A1E", beard=None, staff=True),
    "dhruva":        dict(kind="man", skin="sk-fair", dhoti="cloth-o", border="#C4211A", upper=None, crown="none", hair="#1E120A", scale=.6),
    "dhruva_star":   dict(kind="man", skin="sk-fair", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="kirita", hair="#1E120A", halo=True, scale=.66),
    "uttanapada":    dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", upper="cloth-r", crown="mukut", hair="#1E120A", robe=True),
    "suniti":        dict(kind="woman", skin="sk-wheat", saree="cloth-w", border="#C4211A", blouse="#C4211A", crown="none", hair="#120A06", veil=True, jewels=0),
    "suruchi":       dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06"),
    "uttama":        dict(kind="man", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", upper="cloth-y", crown="kirita", hair="#1E120A", scale=.6),
    "nachiketa":     dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", upper=None, crown="none", hair="#1E120A", scale=.62),
    "vajashravas":   dict(kind="sage", skin="sk-wheat", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#C8C0B4", beard="sage"),
    "kartikeya":     dict(kind="man", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", halo=True, weapon="spear", scale=.85),
    "parvati":       dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "krishna_child": dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper=None, crown="peacock", hair="#0E0A1E", halo=True, garland=True, weapon="flute", scale=.66),
    "gopa":          dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", upper=None, crown="turban", hair="#1E120A", scale=.62),
    "yashoda":       dict(kind="woman", skin="sk-wheat", saree="cloth-y", border="#C4211A", blouse="#C4211A", crown="none", hair="#120A06", veil=True),
    "sudama":        dict(kind="man", skin="sk-dusk", dhoti="cloth-w", border="#9A8A70", upper=None, crown="none", hair="#3A2A20", jewels=0, staff=True),
    "sudama_wife":   dict(kind="woman", skin="sk-dusk", saree="cloth-w", border="#9A8A70", blouse="#7A6A50", crown="none", hair="#120A06", veil=True, jewels=0),
    "krishna_king":  dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="peacock", hair="#0E0A1E", halo=True, garland=True, robe=True),
    "rukmini":       dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "karna_giver":   dict(kind="man", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", upper=None, crown="mukut", hair="#1E120A", armor=True, halo=True, sunhalo=True),
    "indra_brahmin": dict(kind="sage", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", crown="jata", hair="#E8E4DA", beard="sage", staff=True),
    "surya":         dict(kind="man", skin="sk-fair", dhoti="cloth-o", border="#C4211A", upper="cloth-y", crown="mukut", hair="#1E120A", halo=True, sunhalo=True, garland=True),
    "karna_plain":   dict(kind="man", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", upper=None, crown="mukut", hair="#1E120A", halo=True, jewels=0),
    "aditi":         dict(kind="woman", skin="sk-fair", saree="cloth-y", border="#C4211A", blouse="#C4211A", crown="tiara", hair="#120A06", halo=True),
    "adhiratha":     dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#8A3A0A", upper="cloth-o", crown="turban", hair="#3A2A20"),
    "radha_mother":  dict(kind="woman", skin="sk-wheat", saree="cloth-o", border="#C4211A", blouse="#3F7D3A", crown="none", hair="#120A06", veil=True),
    "child":         dict(kind="man", skin="sk-wheat", dhoti="cloth-o", border="#C4211A", upper=None, crown="none", hair="#1E120A", scale=.6),
}
for k, v in NEW.items():
    F.CAST[k] = v
    C.CAST[k] = v

# Shiva in his traditional ash-blue (the epic engine's Shiva shares the rakshasa green).
C.DEFS = C.DEFS.replace('<linearGradient id="sk-raks"', '<linearGradient id="sk-shiva" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9C3D6"/><stop offset="1" stop-color="#5F7E9C"/></linearGradient><linearGradient id="sk-raks"', 1)
F.SKIN_LINE["sk-shiva"] = "#3E5468"
F.CAST["shiva"] = C.CAST["shiva"] = {**F.CAST["shiva"], "skin": "sk-shiva"}

# Lion head for Narasimha: patch the human head drawer.
_head_human = F.head_human
def head_human(o, hx, hy, c, line):
    if not c.get("lion"):
        _head_human(o, hx, hy, c, line)
        if c.get("tilak"):
            o.append(f'<path d="M{f(hx+12)} {f(hy-22)} v10" stroke="#E2A92B" stroke-width="2.4" stroke-linecap="round"/>')
        return
    mane = "".join(f'<path transform="translate({f(hx+4)} {f(hy-2)}) rotate({k*24})" d="M0 -26 q12 -14 0 -34 q-12 20 0 34z" fill="#C7781C" stroke="#7A3E08" stroke-width="1"/>' for k in range(15))
    o.append(mane)
    o.append(f'<circle cx="{f(hx+4)}" cy="{f(hy-2)}" r="30" fill="#E8A33D" stroke="#7A3E08" stroke-width="1.4"/>')
    o.append(f'<path d="M{f(hx+12)} {f(hy+2)} q22 2 26 14 q-10 12 -28 8z" fill="#F2C27A" stroke="#7A3E08" stroke-width="1.2"/>')
    o.append(f'<circle cx="{f(hx+36)}" cy="{f(hy+10)}" r="4" fill="#3A1A08"/>')
    o.append(f'<path d="M{f(hx+18)} {f(hy+18)} q8 6 18 2" stroke="#7A1A10" stroke-width="2.2" fill="none"/>')
    o.append(f'<circle cx="{f(hx+16)}" cy="{f(hy-10)}" r="4.6" fill="#FFF7E0"/><circle cx="{f(hx+17)}" cy="{f(hy-10)}" r="2.4" fill="#2A1A06"/>')
    o.append(f'<path d="M{f(hx+6)} {f(hy-20)} q10 -6 20 0" stroke="#7A3E08" stroke-width="2.6" fill="none"/>')
    F.crown(o, hx + 4, hy - 24, c, "#000")
F.head_human = head_human

# Umbrella for Vamana (drawn after the figure, over the right shoulder).
_figure = F.figure
def figure(name, x, y, s=1.0, pose="stand", flip=False, lower=None, extra=None, holding=None):
    out = _figure(name, x, y, s, pose=pose, flip=flip, lower=lower, extra=extra, holding=holding)
    c = F.CAST.get(name, {})
    if c.get("umbrella"):
        k = s * c.get("scale", 1)
        ux = x + (-40 if flip else 40) * k
        top = y - 300 * k
        out += (f'<line x1="{f(ux)}" y1="{f(y-120*k)}" x2="{f(ux)}" y2="{f(top)}" stroke="#7A4A20" stroke-width="{f(5*k)}"/>'
                f'<path d="M{f(ux-80*k)} {f(top+30*k)} Q{f(ux)} {f(top-50*k)} {f(ux+80*k)} {f(top+30*k)} Z" fill="#F2E6CF" stroke="#8A6A3A" stroke-width="{f(3*k)}"/>'
                + "".join(f'<line x1="{f(ux)}" y1="{f(top-10*k)}" x2="{f(ux+d*k)}" y2="{f(top+28*k)}" stroke="#B8A27A" stroke-width="{f(1.6*k)}"/>' for d in (-60, -30, 0, 30, 60)))
    return out
F.figure = figure
C.figure = figure

# No caption plate on story paintings (the story text sits below the picture).
_frame = S.frame
def frame(o, caption):
    if caption:
        return _frame(o, caption)
    tmp = []
    _frame(tmp, "x")
    o.extend(tmp[:-2])
S.frame = frame

# ---------------------------------------------------------------- new props
def peacock(o, x, y=610, s=1.0, flip=False):
    sx = -s if flip else s
    tail = "".join(f'<g transform="rotate({a})"><path d="M0 0 q-20 -60 0 -130 q20 70 0 130z" fill="#1F8A6C" stroke="#0E5A44" stroke-width="1"/><circle cx="0" cy="-112" r="9" fill="#1F4FA0"/><circle cx="0" cy="-112" r="4" fill="#E2A92B"/></g>' for a in range(-70, 71, 14))
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})"><g transform="translate(-30 -40)">{tail}</g>'
             f'<ellipse cx="0" cy="-40" rx="34" ry="22" fill="#1F4FA0"/><path d="M20 -50 q14 -30 8 -60" stroke="#1F4FA0" stroke-width="12" fill="none" stroke-linecap="round"/>'
             f'<circle cx="28" cy="-112" r="11" fill="#1F4FA0"/><path d="M38 -112 l12 4 l-12 4z" fill="#E2A92B"/><circle cx="31" cy="-115" r="2.4" fill="#fff"/>'
             f'<path d="M24 -124 l-2 -14 M28 -124 l2 -16 M32 -124 l6 -12" stroke="#1F4FA0" stroke-width="2"/>'
             f'<path d="M-6 -20 l-4 20 M8 -20 l4 20" stroke="#B8862A" stroke-width="3"/></g>')

def mouse(o, x, y=616, s=1.0, flip=False):
    sx = -s if flip else s
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})"><path d="M-30 0 q-30 -10 -44 6" stroke="#6A5A4A" stroke-width="3" fill="none"/>'
             f'<ellipse cx="0" cy="-12" rx="30" ry="16" fill="#8A7A6A" stroke="#4A3A2A" stroke-width="1.2"/><circle cx="26" cy="-20" r="11" fill="#8A7A6A" stroke="#4A3A2A" stroke-width="1.2"/>'
             f'<circle cx="22" cy="-32" r="7" fill="#E8B4A0" stroke="#4A3A2A"/><circle cx="32" cy="-22" r="2" fill="#120A06"/><circle cx="37" cy="-17" r="2.4" fill="#C46A6A"/>'
             f'<path d="M-8 2 q0 -6 4 0 M10 2 q0 -6 4 0" stroke="#4A3A2A" stroke-width="2" fill="none"/><rect x="-14" y="-30" width="20" height="8" rx="3" fill="#C4211A"/></g>')

def crocodile(o, x, y=600, s=1.0, flip=False):
    sx = -s if flip else s
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})"><path d="M-160 0 q60 -30 180 -20 q50 4 90 -4 l2 14 q-40 10 -90 12 q-110 10 -182 -2z" fill="#4A6A3A" stroke="#22381A" stroke-width="1.5"/>'
             + "".join(f'<path d="M{-130+i*22} -14 l8 -10 l8 10z" fill="#3A5A2A"/>' for i in range(9))
             + f'<path d="M30 -8 l60 -8" stroke="#F2F2E0" stroke-width="2" stroke-dasharray="3 3"/><circle cx="48" cy="-18" r="4" fill="#E8D040"/><circle cx="48" cy="-18" r="1.6" fill="#120A06"/></g>')

def kaliya(o, x, y=600, s=1.0):
    heads = ""
    for k, dx in enumerate((-90, -45, 0, 45, 90)):
        hy = -180 - (30 - abs(dx) / 3)
        heads += (f'<path d="M0 0 q{dx*0.4} -80 {dx} {hy+60}" stroke="#2A3A5A" stroke-width="26" fill="none" stroke-linecap="round"/>'
                  f'<ellipse cx="{dx}" cy="{hy+40}" rx="30" ry="40" fill="#3A4A6A" stroke="#1A2238" stroke-width="2"/>'
                  f'<ellipse cx="{dx}" cy="{hy+46}" rx="14" ry="24" fill="#E8C870" opacity=".85"/>'
                  f'<circle cx="{dx-8}" cy="{hy+24}" r="3" fill="#E84030"/><circle cx="{dx+8}" cy="{hy+24}" r="3" fill="#E84030"/>')
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})"><path d="M-200 30 q80 -40 160 0 t160 0 t140 -10" stroke="#2A3A5A" stroke-width="34" fill="none" stroke-linecap="round"/>{heads}</g>')

def pillar(o, x, y=622, broken=False):
    if broken:
        o.append(f'<g><rect x="{f(x-40)}" y="{f(y-380)}" width="80" height="140" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/>'
                 f'<path d="M{f(x-40)} {f(y-240)} l20 18 l18 -22 l22 20 l20 -16 v-10 h-80z" fill="#FFF3C0"/>'
                 f'<rect x="{f(x-40)}" y="{f(y-140)}" width="80" height="140" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/>'
                 f'<circle cx="{f(x)}" cy="{f(y-220)}" r="120" fill="#FFE38A" opacity=".55"/>'
                 + "".join(f'<path transform="translate({f(x)} {f(y-220)}) rotate({k*30})" d="M0 -60 l8 -90 l-16 0z" fill="#FFD25A" opacity=".7"/>' for k in range(12)) + '</g>')
    else:
        o.append(f'<rect x="{f(x-40)}" y="{f(y-380)}" width="80" height="380" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/><rect x="{f(x-50)}" y="{f(y-392)}" width="100" height="16" fill="url(#gold)"/>')

def arrow_circle(o, x, y=600):
    o.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="70" ry="22" fill="none" stroke="#FFC23A" stroke-width="7" stroke-dasharray="16 10"/>'
             f'<g transform="translate({f(x+70)} {f(y)}) rotate(90)"><line x1="0" y1="0" x2="0" y2="-40" stroke="#5E3A1A" stroke-width="3"/><path d="M-6 -40 l6 -14 l6 14z" fill="#C8D0DA"/></g>'
             f'<path d="M{f(x-20)} {f(y+4)} q10 -14 26 -4 q-6 12 -26 4z" fill="#3F7D3A" stroke="#22501E"/>')

def leaves_marked(o, x, y=300):
    for i in range(14):
        a = i * 2.3
        lx, ly = x + 150 * math.cos(a) * (0.4 + (i % 4) * .18), y + 70 * math.sin(a) * (0.5 + (i % 3) * .2)
        o.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="13" fill="#FFF3B0" opacity=".55"/><path transform="translate({f(lx)} {f(ly)}) rotate({i*40})" d="M0 -12 q10 8 0 22 q-10 -14 0 -22z" fill="#5DBB4A" stroke="#22501E" stroke-width="1.2"/><circle cx="{f(lx)}" cy="{f(ly)}" r="3.2" fill="#C4211A"/>')

def stars(o, n=40, seed=3):
    import random
    r = random.Random(seed)
    for _ in range(n):
        o.append(f'<circle cx="{r.randint(20,1180)}" cy="{r.randint(20,320)}" r="{r.choice((1.2,1.6,2.2))}" fill="#FFF6D0" opacity="{r.choice((.6,.8,1))}"/>')

def pole_star(o, x=600, y=120):
    o.append(f'<circle cx="{x}" cy="{y}" r="60" fill="#FFF3B0" opacity=".25"/><path d="M{x} {y-34} l9 25 l26 1 l-21 16 l8 26 l-22 -15 l-22 15 l8 -26 l-21 -16 l26 -1z" fill="#FFE680" stroke="#E2A92B" stroke-width="2"/>')

def lotus_big(o, x, y=600):
    for a in (-60, -30, 0, 30, 60):
        o.append(f'<path transform="translate({x} {y}) rotate({a})" d="M0 0 q-24 -40 0 -90 q24 50 0 90z" fill="#F4A6B8" stroke="#C4507A" stroke-width="1.5"/>')

def sweets(o, x, y=600):
    o.append(f'<ellipse cx="{x}" cy="{y}" rx="60" ry="14" fill="url(#gold)" stroke="#8A5A10"/>' + "".join(f'<circle cx="{x-36+i*18}" cy="{y-10-(i%2)*8}" r="9" fill="#F2A23A" stroke="#B86A10"/>' for i in range(5)))

def bundle(o, x, y=600):
    o.append(f'<path d="M{x-22} {y} q-6 -30 22 -36 q28 6 22 36z" fill="#E8E0CC" stroke="#8A7A5A" stroke-width="1.5"/><path d="M{x-6} {y-36} l6 -10 l6 10" stroke="#8A7A5A" stroke-width="2" fill="none"/>')

def palace_gold(o, x, y=470):
    o.append(f'<g transform="translate({x} {y})"><rect x="-150" y="-140" width="300" height="140" fill="url(#gold)" stroke="#8A5A10" stroke-width="2"/>'
             f'<path d="M-170 -140 L0 -230 L170 -140Z" fill="#C4211A" stroke="#8A5A10" stroke-width="2"/>'
             + "".join(f'<rect x="{-120+i*60}" y="-110" width="26" height="110" fill="#FFF3C0" stroke="#8A5A10"/>' for i in range(5)) + '</g>')

def hut_poor(o, x, y=600):
    o.append(f'<g transform="translate({x} {y})"><rect x="-80" y="-90" width="160" height="90" fill="#B88A5A" stroke="#6A4A2A" stroke-width="2"/>'
             f'<path d="M-100 -86 L0 -160 L100 -86Z" fill="#A8945A" stroke="#6A5A2A" stroke-width="2"/><rect x="-18" y="-60" width="36" height="60" fill="#5A3A1A"/></g>')

def race_path(o):
    o.append('<ellipse cx="600" cy="300" rx="380" ry="150" fill="none" stroke="#FFF3C0" stroke-width="6" stroke-dasharray="18 14" opacity=".9"/>')

def ash_puff(o, x, y=560):
    for i, (dx, dy, r) in enumerate(((0, 0, 50), (-40, 20, 36), (44, 18, 34), (-14, -46, 30), (24, -34, 26), (0, 60, 40))):
        o.append(f'<circle cx="{f(x+dx)}" cy="{f(y+dy)}" r="{r}" fill="#9A949C" opacity="{.35 + i*.07:.2f}"/>')
    o.append(f'<ellipse cx="{f(x)}" cy="{f(y+70)}" rx="60" ry="12" fill="#6A6470"/>')

def garuda(o, x, y=300, s=1.0):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})">'
             f'<path d="M0 0 q-120 -90 -260 -40 q120 10 160 60z" fill="#D9822B" stroke="#7A3E08" stroke-width="2"/>'
             f'<path d="M0 0 q120 -90 260 -40 q-120 10 -160 60z" fill="#D9822B" stroke="#7A3E08" stroke-width="2"/>'
             + "".join(f'<path d="M{-240+k*40} -36 q10 30 24 40" stroke="#E2A92B" stroke-width="3" fill="none"/>' for k in range(12)) +
             f'<ellipse cx="0" cy="20" rx="44" ry="40" fill="#C4211A" stroke="#7A3E08" stroke-width="2"/>'
             f'<circle cx="0" cy="-30" r="24" fill="#F2C27A" stroke="#7A3E08" stroke-width="2"/><path d="M18 -30 l22 8 l-22 6z" fill="#E2A92B" stroke="#7A3E08"/>'
             f'<circle cx="8" cy="-34" r="3" fill="#120A06"/><path d="M-16 -52 l8 -16 l8 12 l8 -14 l6 18z" fill="url(#gold)"/></g>')

def elephant_wild(o, x, y=612, s=1.0, flip=False):
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(-s if flip else s)} {f(s)})">'
             '<path d="M-90 -40 q0 -90 80 -96 q70 -4 96 40 q20 6 24 30 q4 40 -10 70 l-10 -4 q4 -20 -2 -40 q-2 30 -8 52 h-22 v-30 h-80 v30 h-22 q-10 -20 -8 -40 q-30 10 -38 -12z" fill="#8E8A94" stroke="#4A4650" stroke-width="2"/>'
             '<path d="M100 -40 q16 50 -6 80 q-6 6 -10 0 q14 -30 0 -64z" fill="#8E8A94" stroke="#4A4650" stroke-width="2"/>'
             '<path d="M60 -106 q-30 -10 -40 20 q4 30 30 34z" fill="#A6A2AC" stroke="#4A4650" stroke-width="1.5"/><circle cx="84" cy="-80" r="3.4" fill="#120A06"/>'
             '<path d="M94 -30 q26 -2 34 14" stroke="#FFF8EC" stroke-width="7" fill="none" stroke-linecap="round"/>'
             '<path d="M-30 -118 q40 -14 80 0" stroke="#A6A2AC" stroke-width="3" fill="none" opacity=".7"/></g>')

def elephant_trunk_up(o, x, y=612, s=1.0):
    elephant_wild(o, x, y, s)
    o.append(f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})"><path d="M100 -44 q40 -40 30 -110 l12 -2 q14 70 -30 120z" fill="#8E8A94" stroke="#4A4650" stroke-width="2"/></g>')
    lotus_big(o, int(x + 136 * s), int(y - 160 * s))

def lake_big(o):
    o.append('<path d="M0 520 Q300 500 600 515 T1200 505 V700 H0Z" fill="url(#water)"/>'
             + "".join(f'<path d="M{x} {y} q14 -6 28 0" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2" fill="none"/>' for x, y in ((120, 560), (380, 600), (700, 570), (980, 620), (1080, 550), (250, 650)))
             + "".join(f'<ellipse cx="{x}" cy="{y}" rx="18" ry="6" fill="#3F7D3A"/><path d="M{x-7} {y-2} q7 -18 14 0z" fill="#F07AA0"/>' for x, y in ((180, 600), (900, 560), (1050, 640), (330, 545))))

def water_front(o):
    o.append('<path d="M0 600 Q300 585 600 598 T1200 590 V700 H0Z" fill="url(#water)" opacity=".88"/>'
             + "".join(f'<path d="M{x} {y} q14 -6 28 0" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2" fill="none"/>' for x, y in ((160, 630), (520, 650), (840, 625), (1100, 660))))

def basket(o, x, y=600):
    o.append(f'<g transform="translate({x} {y})"><ellipse cx="0" cy="0" rx="62" ry="22" fill="#B8862A" stroke="#6A4A10" stroke-width="2"/>'
             + "".join(f'<path d="M{-56+i*14} -8 q7 12 14 0" stroke="#7A5A1A" stroke-width="2" fill="none"/>' for i in range(8)) +
             '<ellipse cx="0" cy="-10" rx="44" ry="12" fill="#F2E6CF"/><circle cx="-8" cy="-20" r="14" fill="#F2C9A0" stroke="#8A5A3A"/>'
             '<circle cx="-8" cy="-20" r="26" fill="#FFE38A" opacity=".45"/><path d="M-20 -24 a12 6 0 0 1 24 0" fill="url(#gold)"/></g>')

PROPS = {
    "peacock": lambda o, x, a: peacock(o, x or 900, flip="f" in a),
    "mouse": lambda o, x, a: mouse(o, x or 520, flip="f" in a),
    "crocodile": lambda o, x, a: crocodile(o, x or 600, flip="f" in a),
    "kaliya": lambda o, x, a: kaliya(o, x or 640),
    "pillar": lambda o, x, a: pillar(o, x or 600),
    "pillar_broken": lambda o, x, a: pillar(o, x or 600, broken=True),
    "arrow_circle": lambda o, x, a: arrow_circle(o, x or 700),
    "leaves_marked": lambda o, x, a: leaves_marked(o, x or 600),
    "stars": lambda o, x, a: stars(o),
    "pole_star": lambda o, x, a: pole_star(o, int(x or 600)),
    "lotus": lambda o, x, a: lotus_big(o, int(x or 600)),
    "sweets": lambda o, x, a: sweets(o, int(x or 600)),
    "bundle": lambda o, x, a: bundle(o, int(x or 600)),
    "palace_gold": lambda o, x, a: palace_gold(o, int(x or 900)),
    "hut_poor": lambda o, x, a: hut_poor(o, int(x or 900)),
    "race_path": lambda o, x, a: race_path(o),
    "ash_puff": lambda o, x, a: ash_puff(o, x or 820),
    "garuda": lambda o, x, a: garuda(o, x or 600),
    "elephant_w": lambda o, x, a: elephant_wild(o, x or 600, flip="f" in a),
    "elephant_up": lambda o, x, a: elephant_trunk_up(o, x or 600),
    "lake_big": lambda o, x, a: lake_big(o),
    "water_front": lambda o, x, a: water_front(o),
    "basket": lambda o, x, a: basket(o, int(x or 360)),
    "horse_blue": lambda o, x, a: S.horse(o, x or 760, 560, .95, fill="#4A6FC0", saddle="#E2A92B"),
}
BACK = {"garuda", "pillar", "pillar_broken", "stars", "pole_star", "palace_gold", "hut_poor", "race_path"}

_add_prop = C.add_prop
def add_prop(o, p, tod, rng):
    name, _, arg = p.partition("@")
    xs, _, flags = arg.partition(":")
    if name in PROPS:
        PROPS[name](o, float(xs) if xs else None, flags)
    else:
        _add_prop(o, p, tod, rng)
C.add_prop = add_prop

def compose(spec, seed=1):
    """Like compose.compose but with the katha cast/props; background props drawn before figures."""
    svg = C.compose(spec, "", seed)
    return svg

def render(slug, specs, outdir="out", png=True):
    d = os.path.join(outdir, slug)
    os.makedirs(d, exist_ok=True)
    for i, spec in enumerate(specs, 1):
        svg = compose(spec, seed=hash((slug, i)) & 0xFFFF)
        p = os.path.join(d, f"{i:02d}.svg")
        open(p, "w").write(svg)
        if png:
            subprocess.run(["rsvg-convert", "-w", "600", p, "-o", p[:-4] + ".png"], check=False)
    return d

if __name__ == "__main__":
    from specs import SPECS
    only = sys.argv[1:] or list(SPECS)
    for slug in only:
        print(render(slug, SPECS[slug]))
