"""Katha paintings, set 2 (20 more stories): new cast and props on top of kart.py.

Usage: python3 kart2.py            -> renders every story in specs2.py to out/<slug>/NN.svg (+ .png)
       python3 kart2.py varaha     -> one story
Props whose name starts with "dice_" are drawn in front of the figures (compose.py draws "dice*" last).
"""
import sys, math
import kart as K
from kart import F, C, S, f

# ---------------------------------------------------------------- cast
NEW2 = {
    "manu":        dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#E2A92B", upper="cloth-o", crown="mukut", hair="#1E120A", beard="king", garland=True),
    "lakshmi":     dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True, garland=True),
    "dhanvantari": dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper=None, crown="mukut", hair="#0E0A1E", halo=True, garland=True),
    "varaha":      dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="mukut", hair="#0E0A1E", halo=True, garland=True, boar=True, weapon="chakra", scale=1.3),
    "hiranyaksha": dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#E2A92B", upper="cloth-r", crown="raks", hair="#0A0608", armor=True, weapon="gada", scale=1.15, fangs=True),
    "bhudevi":     dict(kind="woman", skin="sk-wheat", saree="cloth-g", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "durga":       dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="mukut", hair="#120A06", halo=True, weapon="trishul", arms10=True, garland=True),
    "mahishasura": dict(kind="raks", skin="sk-raks", dhoti="cloth-k", border="#7A2614", upper=None, crown="horns", hair="#0A0608", fangs=True, armor=True, weapon="sword", scale=1.12),
    "chandra":     dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#9FB6D6", upper="cloth-w", crown="mukut", hair="#1E120A", halo=True, garland=True),
    "hanuman_baby":dict(kind="vanara", skin="sk-vanara", dhoti="cloth-r", border="#E2A92B", crown="none", halo=True, tail=True, scale=.56),
    "anjana":      dict(kind="woman", skin="sk-vanara2", saree="cloth-o", border="#E2A92B", blouse="#C4211A", crown="tiara", hair="#3A2A20"),
    "vayu":        dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper="cloth-w", crown="mukut", hair="#1E120A", halo=True, garland=True),
    "markandeya":  dict(kind="man", skin="sk-wheat", dhoti="cloth-o", border="#C4211A", upper=None, crown="none", hair="#1E120A", scale=.72, tilak=True),
    "mrikandu":    dict(kind="sage", skin="sk-wheat", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#C8C0B4", beard="sage"),
    "marudvati":   dict(kind="woman", skin="sk-wheat", saree="cloth-y", border="#C4211A", blouse="#C4211A", crown="none", hair="#120A06", veil=True, jewels=1),
    "satyavan":    dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="none", hair="#1E120A", jewels=0),
    "satyavan_lie":dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="none", hair="#1E120A", jewels=0),
    "ashvapati":   dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", upper="cloth-p", crown="mukut", hair="#E8E4DA", beard="king", robe=True),
    "blind_king":  dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="none", hair="#E8E4DA", beard="sage", staff=True, jewels=0),
    "shravan":     dict(kind="man", skin="sk-wheat", dhoti="cloth-o", border="#C4211A", upper=None, crown="none", hair="#1E120A", jewels=0, scale=.9),
    "old_father":  dict(kind="sage", skin="sk-wheat", dhoti="cloth-w", border="#8A3A0A", crown="jata", hair="#F4F0E8", beard="sage", staff=True),
    "old_mother":  dict(kind="woman", skin="sk-wheat", saree="cloth-w", border="#8A3A0A", blouse="#8A3A0A", crown="none", hair="#DAD4CA", veil=True, jewels=0, hunch=True, scale=.88),
    "dasharatha_young": dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#C4211A", upper="cloth-r", crown="kirita", hair="#1E120A", weapon="bow", quiver=True),
    "ratnakar":    dict(kind="man", skin="sk-dusk", dhoti="cloth-k", border="#5A3A1A", upper=None, crown="band", hair="#120A06", beard="king", weapon="gada", jewels=0),
    "valmiki_young": dict(kind="sage", skin="sk-dusk", dhoti="cloth-w", border="#3F7D3A", crown="jata", hair="#1E120A", beard="sage", halo=True),
    "balarama_child": dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper=None, crown="none", hair="#1E120A", scale=.66),
    "gopi":        dict(kind="woman", skin="sk-wheat", saree="cloth-g", border="#E2A92B", blouse="#C4211A", crown="none", hair="#120A06", veil=True),
    "gopi2":       dict(kind="woman", skin="sk-dusk", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="none", hair="#120A06", veil=True),
    "duryodhana_young": dict(kind="man", skin="sk-wheat", dhoti="cloth-k", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", weapon="bow", scale=.86),
    "prince":      dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", weapon="bow", scale=.86),
    "arjuna_young":dict(kind="man", skin="sk-dusk", dhoti="cloth-y", border="#C4211A", upper=None, crown="kirita", hair="#1E120A", weapon="bow", quiver=True, scale=.86),
    "yudhi_young": dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", weapon="bow", scale=.86),
}
for k, v in NEW2.items():
    F.CAST[k] = C.CAST[k] = v

# Grey filter for the clay statue of Drona.
C.DEFS = C.DEFS.replace("</defs>", '<filter id="clay"><feColorMatrix type="matrix" values=".3 .4 .2 0 .12  .25 .38 .18 0 .08  .2 .3 .14 0 .05  0 0 0 1 0"/></filter></defs>', 1)

# Boar head for Varaha (facing right like the lion head).
_head2 = F.head_human
def head_human(o, hx, hy, c, line):
    if not c.get("boar"):
        return _head2(o, hx, hy, c, line)
    o.append(f'<path d="M{f(hx-18)} {f(hy-30)} q30 -16 50 4 q22 6 30 22 q4 14 -6 20 q-26 10 -50 4 q-30 -4 -32 -26z" fill="#4E5E86" stroke="#1E2440" stroke-width="1.6"/>')
    o.append(f'<path d="M{f(hx-14)} {f(hy-34)} l-8 -18 l18 10z" fill="#3A4870" stroke="#1E2440" stroke-width="1.2"/>')
    o.append(f'<ellipse cx="{f(hx+58)}" cy="{f(hy+4)}" rx="8" ry="10" fill="#6A7AA4" stroke="#1E2440" stroke-width="1.2"/>')
    o.append(f'<path d="M{f(hx+40)} {f(hy+12)} q16 4 14 -22" stroke="#FFF7E6" stroke-width="5" fill="none" stroke-linecap="round"/>')
    o.append(f'<circle cx="{f(hx+18)}" cy="{f(hy-12)}" r="4" fill="#FFF7E0"/><circle cx="{f(hx+19)}" cy="{f(hy-12)}" r="2.2" fill="#140A04"/>')
    F.crown(o, hx, hy - 30, c, "#000")
F.head_human = head_human

# Extra arms for Durga: fanned arms holding gifts, drawn behind the body.
_fig2 = F.figure
def figure(name, x, y, s=1.0, pose="stand", flip=False, lower=None, extra=None, holding=None):
    c = F.CAST.get(name, {})
    out = _fig2(name, x, y, s, pose=pose, flip=flip, lower=lower, extra=extra, holding=holding)
    if c.get("arms10"):
        k = s * c.get("scale", 1)
        cy = y - 212 * k
        items = ["#E2A92B", "#C4211A", "#3F7D3A", "#F2E6CF", "#E2A92B", "#C4211A"]
        arms = []
        for i, ang in enumerate((-150, -175, 160, -30, -5, 20)):
            a = math.radians(ang)
            cx = x + (-16 if i < 3 else 16) * k
            ex, ey = cx + math.cos(a) * 118 * k, cy + math.sin(a) * 96 * k
            arms.append(f'<path d="M{f(cx)} {f(cy)} Q{f((cx+ex)/2)} {f((cy+ey)/2+10*k)} {f(ex)} {f(ey)}" stroke="#8A5A3A" stroke-width="{f(15*k)}" stroke-linecap="round" fill="none"/>'
                        f'<path d="M{f(cx)} {f(cy)} Q{f((cx+ex)/2)} {f((cy+ey)/2+10*k)} {f(ex)} {f(ey)}" stroke="#F2C9A0" stroke-width="{f(11*k)}" stroke-linecap="round" fill="none"/>'
                        f'<path d="M{f(ex-12*k)} {f(ey)} h{f(24*k)}" stroke="url(#gold)" stroke-width="{f(4*k)}"/>'
                        f'<circle cx="{f(ex)}" cy="{f(ey-12*k)}" r="{f(10*k)}" fill="{items[i]}" stroke="#6A4A10" stroke-width="{f(1.5*k)}"/>')
        out = "".join(arms) + out
    return out
F.figure = C.figure = figure

# ---------------------------------------------------------------- props
def g(x, y, s=1.0, flip=False):
    return f'<g transform="translate({f(x)} {f(y)}) scale({f(-s if flip else s)} {f(s)})">'

def fish(o, x, y=560, s=1.0, flip=False, horn=False, gold=False):
    body = "url(#gold)" if gold else "#C9D6E2"
    o.append(g(x, y, s, flip) + f'<path d="M-90 0 q60 -60 140 -10 q20 10 0 20 q-80 50 -140 -10z" fill="{body}" stroke="#4A5A6A" stroke-width="3"/>'
             '<path d="M-86 0 l-50 -40 q6 40 0 80z" fill="' + body + '" stroke="#4A5A6A" stroke-width="3"/>'
             '<circle cx="28" cy="-8" r="7" fill="#fff"/><circle cx="30" cy="-8" r="4" fill="#111"/>'
             + "".join(f'<path d="M{-40+i*16} -12 q8 10 0 22" stroke="#4A5A6A" stroke-width="1.6" fill="none" opacity=".6"/>' for i in range(5))
             + ('<path d="M0 -32 q10 -50 34 -70 q-8 40 -18 72z" fill="#F2E6CF" stroke="#7A5A2A" stroke-width="3"/>' if horn else "")
             + ('<circle cx="0" cy="-10" r="120" fill="#FFE38A" opacity=".18"/>' if gold else "") + '</g>')

def pot(o, x, y=600, s=1.0, fishin=False, butter=False):
    o.append(g(x, y, s) + '<path d="M-36 -60 q-34 30 -10 60 h92 q24 -30 -10 -60z" fill="#B5562A" stroke="#5A2A10" stroke-width="3"/>'
             '<ellipse cx="10" cy="-62" rx="28" ry="8" fill="#7A3414" stroke="#5A2A10" stroke-width="2"/>'
             '<path d="M-30 -30 h80" stroke="#E2A92B" stroke-width="4"/>'
             + ('<path d="M-4 -70 q14 -16 28 0 q-14 10 -28 0z" fill="#C9D6E2" stroke="#4A5A6A"/>' if fishin else "")
             + ('<ellipse cx="10" cy="-66" rx="24" ry="9" fill="#FFF6D8"/>' if butter else "") + '</g>')

def ark(o, x=600, y=560):
    o.append(g(x, y) + '<path d="M-300 0 h600 q-40 80 -120 90 h-360 q-80 -10 -120 -90z" fill="#8A5A2A" stroke="#3A2210" stroke-width="4"/>'
             + "".join(f'<path d="M{-290+i*58} 10 v70" stroke="#5A3A18" stroke-width="2"/>' for i in range(11)) +
             '<rect x="-200" y="-110" width="400" height="110" fill="#B07A3A" stroke="#3A2210" stroke-width="4"/>'
             '<path d="M-220 -110 L0 -190 L220 -110z" fill="#7A3414" stroke="#3A2210" stroke-width="4"/>'
             + "".join(f'<rect x="{-170+i*90}" y="-80" width="50" height="40" fill="#3A2210"/>' for i in range(4)) +
             '<path d="M260 0 q30 -60 70 -100" stroke="#C9B48A" stroke-width="6" fill="none"/></g>')

def waves(o, y=600, n=9, col="#2E6AA0"):
    o.append("".join(f'<path d="M{i*150-40} {y} q40 -40 80 0 t80 0" fill="none" stroke="{col}" stroke-width="6" opacity=".8"/>' for i in range(n)))

def storm(o):
    o.append('<rect x="0" y="0" width="1200" height="700" fill="#1A2440" opacity=".35"/>'
             + "".join(f'<line x1="{x}" y1="0" x2="{x-60}" y2="700" stroke="#A8C0DC" stroke-width="2" opacity=".45"/>' for x in range(30, 1300, 46)))

def mandara(o, x=600, y=600, kurma=True):
    if kurma:
        o.append(g(x, y + 30) + '<ellipse cx="0" cy="0" rx="210" ry="56" fill="#5F7A3A" stroke="#2A3A14" stroke-width="4"/>'
                 + "".join(f'<path d="M{-150+i*60} -30 l30 -14 l30 14 l-30 14z" fill="#7E9A4E" stroke="#2A3A14" stroke-width="2"/>' for i in range(6)) +
                 '<path d="M200 0 q50 -10 70 10 q-10 24 -60 16z" fill="#7E9A4E" stroke="#2A3A14" stroke-width="3"/><circle cx="246" cy="2" r="4" fill="#111"/></g>')
    o.append(f'<path d="M{x-90} {y} L{x-20} {y-420} L{x+30} {y-430} L{x+90} {y}z" fill="#7A6A5A" stroke="#3A2E24" stroke-width="4"/>'
             f'<path d="M{x-20} {y-420} l14 70 l20 -60 l16 70" stroke="#5A4A3A" stroke-width="3" fill="none"/>'
             + "".join(f'<path d="M{x-80+i*8} {y-40-i*48} q{90-i*6} 24 {170-i*16} 0" fill="none" stroke="#3F7D3A" stroke-width="16" stroke-linecap="round"/>' for i in range(6)))

def vasuki(o, x0=120, x1=1080, y=420):
    o.append(f'<path d="M{x0} {y} C{x0+250} {y-60} {x1-250} {y+60} {x1} {y}" fill="none" stroke="#2E5A2A" stroke-width="22" stroke-linecap="round"/>'
             f'<path d="M{x0} {y} C{x0+250} {y-60} {x1-250} {y+60} {x1} {y}" fill="none" stroke="#9EC46A" stroke-width="6" stroke-dasharray="14 18"/>'
             f'<ellipse cx="{x0-12}" cy="{y}" rx="30" ry="20" fill="#2E5A2A"/><circle cx="{x0-24}" cy="{y-6}" r="4" fill="#FFE38A"/>')

def poison(o, x=600, y=360):
    o.append("".join(f'<circle cx="{x+dx}" cy="{y+dy}" r="{r}" fill="#2A1A3A" opacity=".55"/>' for dx, dy, r in ((0, 0, 90), (-90, 30, 70), (90, 20, 74), (-40, -70, 60), (60, -60, 64), (0, 90, 50)))
             + "".join(f'<path d="M{x-120+i*40} {y+80} q20 -40 0 -80 q-20 -40 0 -80" stroke="#5A2A7A" stroke-width="5" fill="none" opacity=".7"/>' for i in range(7)))

def kalasha(o, x=600, y=600, s=1.0, glow=True):
    o.append(g(x, y, s) + ('<circle cx="0" cy="-60" r="80" fill="#FFE38A" opacity=".35"/>' if glow else "") +
             '<path d="M-40 -70 q-40 40 -6 70 h92 q34 -30 -6 -70z" fill="url(#gold)" stroke="#7A5A10" stroke-width="3"/>'
             '<rect x="-26" y="-92" width="52" height="22" fill="url(#gold)" stroke="#7A5A10" stroke-width="2"/>'
             '<path d="M-30 -92 q30 -50 60 0" fill="#3F7D3A" stroke="#1E4A1A" stroke-width="2"/><circle cx="0" cy="-118" r="14" fill="#B8742F"/></g>')

def cow_white(o, x, y=600, s=1.0, flip=False):
    o.append(g(x, y, s, flip) + '<path d="M-90 -50 q0 -50 60 -54 q80 -4 100 10 q30 -10 44 6 q10 20 -10 30 q-10 30 -40 40 h-120 q-36 -8 -34 -32z" fill="#F7F1E4" stroke="#7A6A5A" stroke-width="3"/>'
             + "".join(f'<path d="M{lx} -12 v56" stroke="#7A6A5A" stroke-width="10" stroke-linecap="round"/>' for lx in (-70, -44, 40, 64)) +
             '<path d="M112 -64 l14 -30 M96 -66 l-4 -30" stroke="#C9A050" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="-46" r="4" fill="#111"/>'
             '<circle cx="0" cy="-60" r="110" fill="#FFE38A" opacity=".14"/></g>')

def horse7(o, x, y=600):
    S.horse(o, x, y - 40, .95, fill="#F7F1E4", saddle="#E2A92B")
    o.append("".join(f'<path d="M{x+60+i*10} {y-170+i*4} q20 -16 36 -4 q-6 14 -26 18z" fill="#F7F1E4" stroke="#7A6A5A" stroke-width="2"/>' for i in range(3)))

def lotus_seat(o, x, y=622, s=1.0):
    o.append(g(x, y, s) + "".join(f'<path transform="rotate({a})" d="M0 0 q-24 -50 0 -90 q24 40 0 90z" fill="#F4A6B8" stroke="#B4465E" stroke-width="2"/>' for a in range(-80, 81, 20)) + '</g>')

def tiny_boar(o, x, y=420, s=.35, glow=True):
    o.append(g(x, y, s) + ('<circle cx="0" cy="-40" r="120" fill="#FFE38A" opacity=".5"/>' if glow else "") +
             '<path d="M-90 -40 q10 -60 90 -60 q60 0 90 30 q30 0 30 20 q-10 20 -40 20 q-20 40 -80 40 h-60 q-40 -10 -30 -50z" fill="#4E5E86" stroke="#1E2440" stroke-width="4"/>'
             + "".join(f'<path d="M{lx} 0 v40" stroke="#1E2440" stroke-width="14" stroke-linecap="round"/>' for lx in (-60, -30, 40, 70)) +
             '<path d="M110 -20 q20 0 18 -26" stroke="#FFF" stroke-width="8" fill="none"/><circle cx="80" cy="-44" r="6" fill="#111"/></g>')

def earth_globe(o, x, y, r=60):
    o.append(f'<circle cx="{x}" cy="{y}" r="{r+14}" fill="#FFE38A" opacity=".35"/><circle cx="{x}" cy="{y}" r="{r}" fill="#3E7CB8" stroke="#1E3A5A" stroke-width="3"/>'
             f'<path d="M{x-r*.7} {y-r*.2} q{r*.3} {-r*.5} {r*.7} {-r*.3} q{r*.2} {r*.4} {-r*.2} {r*.6} q{-r*.4} {r*.1} {-r*.5} {-r*.3}z" fill="#6FA046"/>'
             f'<path d="M{x+r*.1} {y+r*.3} q{r*.4} {-r*.2} {r*.6} {r*.1} q{-r*.1} {r*.4} {-r*.5} {r*.4}z" fill="#6FA046"/>')

def deep_sea(o):
    o.append('<rect x="0" y="0" width="1200" height="700" fill="#0E2A4A"/>'
             + "".join(f'<circle cx="{(i*137)%1200}" cy="{(i*251)%700}" r="{2+i%4}" fill="#9CC8EA" opacity=".35"/>' for i in range(40))
             + '<path d="M0 640 q300 -40 600 0 t600 0 V700 H0z" fill="#2A3A2A"/>')

def lion(o, x, y=622, s=1.0, flip=False):
    o.append(g(x, y, s, flip) + '<path d="M-130 -70 q10 -60 90 -60 h90 q40 0 50 30 l-10 70 h-24 v-40 h-120 v40 h-26 q-14 -20 -10 -40 q-40 10 -40 -30z" fill="#D89A3A" stroke="#7A4A10" stroke-width="3"/>'
             '<path d="M-140 -60 q-40 -30 -30 -70" stroke="#D89A3A" stroke-width="8" fill="none"/><circle cx="-172" cy="-132" r="10" fill="#7A3E08"/>'
             + "".join(f'<path transform="translate(96 -120) rotate({k*30})" d="M0 -30 q14 -16 0 -40 q-14 22 0 40z" fill="#9A5A14"/>' for k in range(12)) +
             '<circle cx="96" cy="-120" r="36" fill="#E8B04D" stroke="#7A4A10" stroke-width="2"/><circle cx="110" cy="-130" r="5" fill="#111"/>'
             '<path d="M116 -110 q14 6 22 0" stroke="#7A1A10" stroke-width="3" fill="none"/></g>')

def buffalo(o, x, y=622, s=1.0, flip=False, dark=True):
    col = "#2A2626" if dark else "#4A4040"
    o.append(g(x, y, s, flip) + f'<path d="M-120 -60 q0 -70 90 -74 q90 -2 120 20 q40 0 46 30 q2 30 -30 40 q-20 30 -50 40 h-130 q-50 -10 -46 -56z" fill="{col}" stroke="#000" stroke-width="2"/>'
             + "".join(f'<path d="M{lx} -10 v50" stroke="{col}" stroke-width="16" stroke-linecap="round"/>' for lx in (-90, -56, 60, 90)) +
             '<path d="M150 -80 q50 -30 30 -80 q30 40 -10 90z M110 -84 q-40 -30 -20 -80 q-30 40 4 90z" fill="#D8CDB8" stroke="#5A4A3A" stroke-width="2"/>'
             '<circle cx="150" cy="-52" r="5" fill="#E04A2A"/></g>')

def sun_big(o, x=900, y=170, r=90, face=False):
    o.append(f'<circle cx="{x}" cy="{y}" r="{r*1.8}" fill="#FFD27A" opacity=".35"/>'
             + "".join(f'<path transform="translate({x} {y}) rotate({a})" d="M0 {-r-8} l10 -30 l-20 0z" fill="#F7A43D"/>' for a in range(0, 360, 20))
             + f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F48A2A" stroke="#C4581A" stroke-width="4"/><circle cx="{x-r*.3}" cy="{y-r*.3}" r="{r*.35}" fill="#FFC870" opacity=".7"/>'
             + (f'<path d="M{x-30} {y+20} q30 24 60 0" stroke="#8A3A0A" stroke-width="5" fill="none"/><circle cx="{x-28}" cy="{y-10}" r="6" fill="#8A3A0A"/><circle cx="{x+28}" cy="{y-10}" r="6" fill="#8A3A0A"/>' if face else ""))

def squirrel(o, x, y=616, s=1.0, flip=False, stripes=False, sandy=False):
    o.append(g(x, y, s, flip) + '<path d="M-30 0 q-10 -34 20 -40 q30 -4 36 22 q4 18 -14 18z" fill="#9A6A3A" stroke="#4A2A10" stroke-width="2"/>'
             '<path d="M-28 -10 q-60 -10 -40 -70 q30 -20 40 10 q-20 20 -10 50z" fill="#B8864A" stroke="#4A2A10" stroke-width="2"/>'
             '<circle cx="28" cy="-36" r="14" fill="#9A6A3A" stroke="#4A2A10" stroke-width="2"/><circle cx="34" cy="-40" r="3" fill="#111"/><path d="M22 -50 l2 -10 l6 8z" fill="#9A6A3A"/>'
             + ('<path d="M-14 -34 q20 -8 36 4 M-16 -26 q20 -8 38 4 M-16 -18 q20 -8 36 6" stroke="#F4EAD0" stroke-width="3" fill="none"/>' if stripes else "")
             + (''.join(f'<circle cx="{-30+(i*13)%60}" cy="{-30+(i*7)%30}" r="2.4" fill="#E8D3A0"/>' for i in range(14)) if sandy else "") + '</g>')

def rama_stones(o, y=560):
    for i, x in enumerate(range(80, 1180, 120)):
        o.append(f'<ellipse cx="{x}" cy="{y + (i%2)*10}" rx="62" ry="26" fill="#8A8278" stroke="#4A443C" stroke-width="3"/>'
                 f'<text x="{x}" y="{y + (i%2)*10 + 8}" text-anchor="middle" font-size="22" font-family="serif" fill="#E2A92B">राम</text>')

def berries(o, x, y=600, s=1.0):
    o.append(g(x, y, s) + '<path d="M-60 -30 q60 50 120 0 l-10 30 q-50 30 -100 0z" fill="#B8862A" stroke="#6A4A10" stroke-width="2"/>'
             + "".join(f'<circle cx="{-46+(i*17)%92}" cy="{-34-(i*11)%22}" r="9" fill="{("#C4211A","#E2A92B","#8A1A3A")[i%3]}" stroke="#5A1A10"/>' for i in range(12)) + '</g>')

def flower_path(o, x0=200, x1=1100, y=630):
    o.append(f'<path d="M{x0} {y} L{x1} {y-20} L{x1} {y+10} L{x0} {y+40}z" fill="#D9B880" opacity=".7"/>'
             + "".join(f'<circle cx="{x0+i*28}" cy="{y+10-i*0.7 + (i%3)*6}" r="5" fill="{("#F4A6B8","#FFD27A","#F7F1E4")[i%3]}"/>' for i in range(32)))

def jewels_fall(o, x=700, y=200):
    o.append("".join(f'<circle cx="{x+i*40}" cy="{y+i*55}" r="7" fill="url(#gold)" stroke="#7A5A10"/>' for i in range(6)))

def wooden_bird(o, x=900, y=230):
    o.append(f'<path d="M{x-220} {y+30} q120 -20 260 0" stroke="#5A3A18" stroke-width="16" fill="none" stroke-linecap="round"/>'
             f'<g transform="translate({x} {y})"><path d="M-40 0 q20 -40 60 -20 q20 10 30 0 q-6 20 -24 22 q-30 20 -66 -2z" fill="#3F9A4A" stroke="#1E4A1A" stroke-width="2"/>'
             '<path d="M-36 -2 q-24 -20 -30 6 q16 8 30 0z" fill="#C4211A"/><path d="M50 -4 l18 2 l-18 6z" fill="#E2A92B"/>'
             '<circle cx="34" cy="-10" r="6" fill="#fff"/><circle cx="35" cy="-10" r="3.6" fill="#111"/></g>')

def target_ring(o, x, y):
    o.append(f'<circle cx="{x}" cy="{y}" r="34" fill="none" stroke="#C4211A" stroke-width="3" stroke-dasharray="6 6"/>')

def dog(o, x, y=622, s=1.0, flip=False, arrows=False):
    o.append(g(x, y, s, flip) + '<path d="M-60 -40 q0 -30 40 -30 h50 q20 -30 40 -24 q16 10 6 30 q-4 20 -20 24 v40 h-14 v-30 h-60 v30 h-14 q-16 -14 -14 -36 q-20 0 -14 -20z" fill="#B88A5A" stroke="#4A2A10" stroke-width="2"/>'
             '<path d="M-60 -40 q-30 -10 -24 -36" stroke="#B88A5A" stroke-width="7" fill="none"/><circle cx="64" cy="-76" r="4" fill="#111"/>'
             + ("".join(f'<line x1="82" y1="{-66+i*3}" x2="{120+i*4}" y2="{-90+i*9}" stroke="#7A4A20" stroke-width="2.4"/>' for i in range(7)) if arrows else "") + '</g>')

def statue(o, x, y=622, s=1.1):
    o.append(f'<rect x="{x-70}" y="{y-14}" width="140" height="28" fill="#8A7A6A" stroke="#4A3E32" stroke-width="2"/>')
    o.append(f'<g filter="url(#clay)">' + F.figure("drona", x, y - 14, s, pose="bless") + '</g>')
    o.append("".join(f'<circle cx="{x-50+i*20}" cy="{y-18}" r="7" fill="{("#F7A43D","#C4211A","#F4F0E8")[i%3]}"/>' for i in range(6)))

def tail_path(o, x0=360, x1=900, y=616):
    o.append(f'<path d="M{x0} {y-30} C{x0+150} {y+20} {x1-200} {y-40} {x1} {y-10} q30 -30 10 -60" fill="none" stroke="#A86A2A" stroke-width="18" stroke-linecap="round"/>'
             f'<path d="M{x0} {y-30} C{x0+150} {y+20} {x1-200} {y-40} {x1} {y-10}" fill="none" stroke="#D89A5A" stroke-width="5" stroke-linecap="round" opacity=".7"/>')

def rocks(o, y=620):
    o.append(f'<path d="M0 {y-140} q80 -60 160 -20 q60 -70 140 0 v160 H0z" fill="#7A6A5A" stroke="#3A2E24" stroke-width="3"/>'
             f'<path d="M1200 {y-150} q-90 -50 -170 -10 q-60 -60 -130 6 v170 H1200z" fill="#7A6A5A" stroke="#3A2E24" stroke-width="3"/>')

def lotus_gold(o, x, y=560, n=5):
    for i in range(n):
        cx = x + i * 110 - n * 55
        o.append(g(cx, y + (i % 2) * 14, .6) + "".join(f'<path transform="rotate({a})" d="M0 0 q-24 -50 0 -90 q24 40 0 90z" fill="url(#gold)" stroke="#9A6A10" stroke-width="2"/>' for a in range(-60, 61, 20)) + '</g>')

def lingam(o, x, y=622, glow=False):
    o.append((f'<circle cx="{x}" cy="{y-90}" r="150" fill="#FFF2B0" opacity=".55"/>' if glow else "") +
             f'<path d="M{x-90} {y} q0 -40 90 -40 q90 0 90 40z" fill="#5A5A64" stroke="#22222A" stroke-width="3"/><path d="M{x+80} {y-14} h50 v12 h-50z" fill="#5A5A64"/>'
             f'<path d="M{x-36} {y-38} v-90 q36 -40 72 0 v90z" fill="#3A3A44" stroke="#22222A" stroke-width="3"/>'
             f'<path d="M{x-24} {y-110} h48 M{x-24} {y-100} h48 M{x-24} {y-90} h48" stroke="#F4F0E8" stroke-width="3"/><circle cx="{x}" cy="{y-100}" r="5" fill="#C4211A"/>'
             + "".join(f'<circle cx="{x-30+i*15}" cy="{y-42}" r="6" fill="{("#F7A43D","#F4F0E8")[i%2]}"/>' for i in range(5)))

def axe(o, x, y=622):
    o.append(f'<line x1="{x}" y1="{y}" x2="{x+60}" y2="{y-90}" stroke="#7A4A20" stroke-width="7"/><path d="M{x+50} {y-100} q30 -10 40 20 l-30 10z" fill="#9AA4AE" stroke="#4A5058" stroke-width="2"/>')

def wood_pile(o, x, y=622):
    o.append("".join(f'<rect x="{x-60+(i%3)*6}" y="{y-14-i*12}" width="120" height="12" rx="6" fill="#8A5A2A" stroke="#4A2A10" stroke-width="2"/>' for i in range(5)))

def kavad(o, x, y=622, s=1.0, people=True):
    """Shravan's carrying pole: yoke over the shoulder with a basket at each end (parents seated inside)."""
    k = s
    sy = y - 300 * k
    o.append(f'<line x1="{f(x-210*k)}" y1="{f(sy+10*k)}" x2="{f(x+210*k)}" y2="{f(sy-10*k)}" stroke="#C9A050" stroke-width="{f(12*k)}" stroke-linecap="round"/>')
    for side, dy in ((-1, 10), (1, -10)):
        bx, by = x + side * 200 * k, sy + dy * k
        o.append(f'<line x1="{f(bx-40*k)}" y1="{f(by+150*k)}" x2="{f(bx)}" y2="{f(by)}" stroke="#7A5A2A" stroke-width="{f(3*k)}"/><line x1="{f(bx+40*k)}" y1="{f(by+150*k)}" x2="{f(bx)}" y2="{f(by)}" stroke="#7A5A2A" stroke-width="{f(3*k)}"/>')
        if people:
            veil = side < 0
            o.append(f'<path d="M{f(bx-30*k)} {f(by+150*k)} q30 -80 60 0z" fill="{"#F4F0E8" if veil else "#E8DCC8"}" stroke="#8A7A6A" stroke-width="{f(2*k)}"/>'
                     f'<circle cx="{f(bx)}" cy="{f(by+80*k)}" r="{f(20*k)}" fill="#E0B088" stroke="#8A5A3A" stroke-width="{f(2*k)}"/>'
                     + (f'<path d="M{f(bx-24*k)} {f(by+84*k)} q24 -50 48 0" fill="#F4F0E8" stroke="#8A7A6A" stroke-width="{f(2*k)}"/>' if veil else
                        f'<path d="M{f(bx-14*k)} {f(by+92*k)} q14 26 28 0" fill="#F4F0E8"/><path d="M{f(bx-18*k)} {f(by+66*k)} q18 -16 36 0" fill="#F4F0E8"/>')
                     + f'<path d="M{f(bx-10*k)} {f(by+78*k)} h20" stroke="#5A3A2A" stroke-width="{f(2.4*k)}"/>')
        o.append(f'<path d="M{f(bx-56*k)} {f(by+140*k)} h{f(112*k)} q-6 50 -56 56 q-50 -6 -56 -56z" fill="#B8862A" stroke="#6A4A10" stroke-width="{f(3*k)}"/>'
                 + "".join(f'<path d="M{f(bx-48*k+i*16*k)} {f(by+150*k)} q8 14 16 0" stroke="#7A5A1A" stroke-width="{f(2*k)}" fill="none"/>' for i in range(6)))

def water_pot(o, x, y=600):
    o.append(f'<path d="M{x-22} {y-36} q-24 20 -6 36 h56 q18 -16 -6 -36z" fill="#C9A050" stroke="#6A4A10" stroke-width="2"/><ellipse cx="{x}" cy="{y-38}" rx="16" ry="5" fill="#6A4A10"/>')

def arrow_fly(o, x0, y0, x1, y1):
    o.append(f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="#7A4A20" stroke-width="4"/><path d="M{x1} {y1} l-16 -8 l4 8 l-4 8z" fill="#5A5A64"/>'
             + "".join(f'<line x1="{x0-20}" y1="{y0+d}" x2="{x0+10}" y2="{y0+d/3}" stroke="#E8E4DA" stroke-width="2" opacity=".6"/>' for d in (-12, 0, 12)))

def anthill(o, x, y=622):
    o.append(f'<path d="M{x-150} {y} q20 -150 80 -260 q70 -40 140 0 q60 110 80 260z" fill="#B07A44" stroke="#5A3A18" stroke-width="3"/>'
             + "".join(f'<ellipse cx="{x-90+(i*47)%200}" cy="{y-40-(i*61)%200}" rx="8" ry="5" fill="#5A3A18"/>' for i in range(14))
             + "".join(f'<circle cx="{x-60+i*30}" cy="{y-8}" r="2.4" fill="#2A1A0A"/>' for i in range(5)))

def krauncha(o, x, y=520, one=False):
    def bird(bx, by, flip):
        return (g(bx, by, 1, flip) + '<path d="M-30 0 q10 -30 40 -20 q10 -40 4 -70 q14 0 14 10 q2 40 -6 64 q20 10 6 24 q-30 10 -58 -8z" fill="#E8E4DA" stroke="#5A5A64" stroke-width="2"/>'
                '<path d="M28 -78 l22 4 l-22 4z" fill="#C4211A"/><circle cx="24" cy="-80" r="3" fill="#111"/><path d="M-4 18 v30 M10 18 v30" stroke="#C4211A" stroke-width="3"/></g>')
    o.append(bird(x, y, False) + ("" if one else bird(x + 110, y, True)))

def palm_leaves(o, x, y=600):
    o.append("".join(f'<rect x="{x-80}" y="{y-10-i*9}" width="160" height="8" rx="3" fill="#D9C08A" stroke="#8A6A3A" stroke-width="1.4"/>' for i in range(10))
             + "".join(f'<path d="M{x-70} {y-14-i*9} h140" stroke="#5A3A18" stroke-width="1" stroke-dasharray="4 3"/>' for i in range(10)))

def tusk_broken(o, x, y):
    o.append(f'<path d="M{x} {y} l40 -50 l8 6 l-38 50z" fill="#FFF7E6" stroke="#8A7A5A" stroke-width="2"/>')

def moon_face(o, x=900, y=150, r=70, laughing=True, dim=False, crescent=False):
    if crescent:
        o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F4F0E0"/><circle cx="{x+r*.45}" cy="{y-r*.1}" r="{r*.9}" fill="#1C1E4A"/>')
        return
    o.append(f'<circle cx="{x}" cy="{y}" r="{r*1.6}" fill="#FFF6D0" opacity="{.12 if dim else .3}"/><circle cx="{x}" cy="{y}" r="{r}" fill="{"#B8B4A4" if dim else "#F4F0E0"}" stroke="#A8A08A" stroke-width="3"/>'
             + (f'<path d="M{x-30} {y+14} q30 34 60 0z" fill="#8A3A2A"/><path d="M{x-34} {y-14} q10 -10 20 0 M{x+14} {y-14} q10 -10 20 0" stroke="#5A4A3A" stroke-width="4" fill="none"/>' if laughing else
                f'<path d="M{x-24} {y+26} q24 -14 48 0" stroke="#5A4A3A" stroke-width="4" fill="none"/><circle cx="{x-22}" cy="{y-10}" r="5" fill="#5A4A3A"/><circle cx="{x+22}" cy="{y-10}" r="5" fill="#5A4A3A"/>'))

def modaks(o, x, y=600, spill=False):
    pts = [(x - 40 + i * 20, y - (i % 2) * 14) for i in range(5)] if not spill else [(x - 120 + i * 50, y + (i % 3) * 8) for i in range(6)]
    if not spill:
        o.append(f'<ellipse cx="{x}" cy="{y+8}" rx="80" ry="16" fill="url(#gold)" stroke="#7A5A10" stroke-width="2"/>')
    o.append("".join(f'<path d="M{px-14} {py} q14 -40 28 0z" fill="#FFF0C8" stroke="#B8862A" stroke-width="2"/><path d="M{px} {py-30} v-6" stroke="#B8862A" stroke-width="3"/>' for px, py in pts))

def snake(o, x, y=616):
    o.append(f'<path d="M{x-80} {y} q20 -20 40 0 t40 0 t40 0 q14 -24 30 -10" fill="none" stroke="#3F6A2A" stroke-width="10" stroke-linecap="round"/><circle cx="{x+72}" cy="{y-14}" r="3" fill="#111"/>')

def butter_pot_hang(o, x, y=180, broken=False):
    o.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{y-50}" stroke="#7A5A2A" stroke-width="3"/>'
             f'<path d="M{x-46} {y-50} L{x} {y+50} L{x+46} {y-50}" fill="none" stroke="#7A5A2A" stroke-width="3"/>')
    pot(o, x - 10, y + 40, 1.0, butter=True)
    if broken:
        o.append("".join(f'<path d="M{x-8+i*6} {y+40} q-2 {20+i*12} 4 {30+i*16}" stroke="#FFF6D8" stroke-width="7" stroke-linecap="round" fill="none"/>' for i in range(3)))

def monkey_window(o, x=1040, y=300):
    o.append(f'<rect x="{x-80}" y="{y-80}" width="160" height="150" fill="#2A3A5A" stroke="#7A4A20" stroke-width="8"/>'
             f'<circle cx="{x}" cy="{y+20}" r="26" fill="#9A6A3A"/><circle cx="{x}" cy="{y+26}" r="16" fill="#E8C8A0"/><circle cx="{x-8}" cy="{y+16}" r="3" fill="#111"/><circle cx="{x+8}" cy="{y+16}" r="3" fill="#111"/>')

def okhli(o, x, y=622, rope=True):
    o.append(f'<path d="M{x-50} {y} l10 -110 h80 l10 110z" fill="#7A6A5A" stroke="#3A2E24" stroke-width="3"/><ellipse cx="{x}" cy="{y-110}" rx="40" ry="10" fill="#3A2E24"/>'
             + (f'<path d="M{x+40} {y-60} q80 -10 120 -40" stroke="#C9A050" stroke-width="6" fill="none"/>' if rope else ""))

def rope_coil(o, x, y=622):
    o.append("".join(f'<ellipse cx="{x}" cy="{y-6-i*7}" rx="{46-i*3}" ry="9" fill="none" stroke="#C9A050" stroke-width="5"/>' for i in range(6)))

def cosmos(o, x=760, y=270, r=180):
    o.append(f'<circle cx="{x}" cy="{y}" r="{r+20}" fill="#FFE38A" opacity=".35"/><circle cx="{x}" cy="{y}" r="{r}" fill="#0B0E2A" stroke="url(#gold)" stroke-width="6"/>'
             + "".join(f'<circle cx="{x+((i*97)%(2*r-40))-r+20}" cy="{y+((i*61)%(2*r-40))-r+20}" r="{1.5+i%3}" fill="#FFF6D8"/>' for i in range(70))
             + f'<circle cx="{x-70}" cy="{y-60}" r="34" fill="#F48A2A"/><circle cx="{x+80}" cy="{y-80}" r="20" fill="#F4F0E0"/>'
             f'<ellipse cx="{x+70}" cy="{y+40}" rx="34" ry="10" fill="none" stroke="#C9B48A" stroke-width="4"/><circle cx="{x+70}" cy="{y+40}" r="18" fill="#C98A50"/>')
    earth_globe(o, x - 30, y + 80, 44)

def clouds(o, y=200):
    o.append("".join(f'<g opacity=".9"><circle cx="{x}" cy="{y+dy}" r="40" fill="#FFF"/><circle cx="{x+40}" cy="{y+dy-14}" r="50" fill="#FFF"/><circle cx="{x+90}" cy="{y+dy}" r="38" fill="#FFF"/></g>' for x, dy in ((80, 40), (430, 90), (980, 60))))

def cave(o, x=600):
    o.append(f'<path d="M0 0 H1200 V700 H0z" fill="#3A2E24"/><path d="M{x-420} 700 q0 -560 420 -580 q420 20 420 580z" fill="#5A4A3A"/><path d="M{x-340} 700 q0 -460 340 -480 q340 20 340 480z" fill="#2A2018"/>')

def wind(o, n=5, y=300):
    o.append("".join(f'<path d="M{100+i*50} {y+i*40} q200 -60 400 0 q120 30 200 -20" fill="none" stroke="#E8F4FF" stroke-width="4" opacity=".7"/>' for i in range(n)))

def opt(a, key, d):
    for t in a.split(":"):
        if t.startswith(key + "="):
            return float(t[len(key) + 1:])
    return d

def mud_room(o):
    """Cowherd's home in Gokul: plastered mud walls, a little window, earthen floor and a shelf of pots."""
    o.append('<rect x="0" y="0" width="1200" height="700" fill="#D9A56A"/><rect x="0" y="0" width="1200" height="60" fill="#7A4A20"/>'
             + "".join(f'<rect x="{x}" y="0" width="22" height="60" fill="#5A3414"/>' for x in range(40, 1200, 140))
             + '<path d="M0 470 H1200 V700 H0z" fill="#B98250"/><path d="M0 470 H1200" stroke="#8A5A2A" stroke-width="6"/>'
             + "".join(f'<path d="M{x} 520 q30 -14 60 0" stroke="#A06E40" stroke-width="3" fill="none" opacity=".6"/>' for x in range(30, 1200, 110))
             + '<rect x="120" y="330" width="260" height="14" fill="#7A4A20"/>'
             + "".join(f'<path d="M{150+i*56} 330 q-22 -30 0 -46 h24 q22 16 0 46z" fill="#B5562A" stroke="#5A2A10" stroke-width="2"/>' for i in range(4))
             + "".join(f'<path d="M{60+i*40} 250 l14 -20 l14 20 l-14 20z" fill="#FFF6E0" opacity=".8"/>' for i in range(3)))

_sky = S.sky
NO_MOON = [False]
def sky(o, tod, rng, *a, **k):
    tmp = []
    _sky(tmp, tod, rng, *a, **k)
    if NO_MOON[0]:
        tmp = [t for t in tmp if 'url(#moonglow)' not in t]
    o.extend(tmp)
S.sky = sky
_compose = K.compose
def compose(spec, seed=1):
    NO_MOON[0] = "moon_face" in spec
    return _compose(spec, seed)
K.compose = compose

PROPS2 = {
    "mud_room": lambda o, x, a: mud_room(o),
    "fish": lambda o, x, a: fish(o, x or 600, 560, .5 if "small" in a else 1.0, flip="f" in a, horn="horn" in a, gold="gold" in a),
    "fish_hands": lambda o, x, a: fish(o, x or 600, 440, .22),
    "pot": lambda o, x, a: pot(o, x or 600, fishin="fish" in a, butter="butter" in a),
    "ark": lambda o, x, a: ark(o, x or 600),
    "waves": lambda o, x, a: waves(o),
    "storm": lambda o, x, a: storm(o),
    "rope": lambda o, x, a: o.append(f'<path d="M{x or 380} 470 Q600 300 820 330" stroke="#C9A050" stroke-width="8" fill="none"/>'),
    "mandara": lambda o, x, a: mandara(o, int(x or 600), kurma="nokurma" not in a),
    "vasuki": lambda o, x, a: vasuki(o),
    "poison": lambda o, x, a: poison(o, int(x or 600)),
    "kalasha": lambda o, x, a: kalasha(o, int(x or 600)),
    "cow_white": lambda o, x, a: cow_white(o, x or 300, flip="f" in a),
    "horse7": lambda o, x, a: horse7(o, int(x or 600)),
    "elephant_white": lambda o, x, a: S.elephant(o, x or 900, 600, .9, flip="f" in a),
    "lotus_seat": lambda o, x, a: lotus_seat(o, x or 600),
    "tiny_boar": lambda o, x, a: tiny_boar(o, x or 600),
    "earth": lambda o, x, a: earth_globe(o, int(x or 600), int(opt(a, "y", 300)), 60),
    "deep_sea": lambda o, x, a: deep_sea(o),
    "lion": lambda o, x, a: lion(o, x or 600, flip="f" in a, s=opt(a, "s", 1.0)),
    "buffalo": lambda o, x, a: buffalo(o, x or 600, flip="f" in a, s=opt(a, "s", 1.0)),
    "sun_big": lambda o, x, a: sun_big(o, int(x or 900), face="face" in a),
    "squirrel": lambda o, x, a: squirrel(o, x or 600, flip="f" in a, stripes="stripes" in a, sandy="sandy" in a, s=opt(a, "s", 1.0), y=opt(a, "y", 616)),
    "rama_stones": lambda o, x, a: rama_stones(o),
    "berries": lambda o, x, a: berries(o, x or 600),
    "flower_path": lambda o, x, a: flower_path(o),
    "jewels_fall": lambda o, x, a: jewels_fall(o, int(x or 700)),
    "wooden_bird": lambda o, x, a: wooden_bird(o, int(x or 900)),
    "target_ring": lambda o, x, a: target_ring(o, int(x or 934), 220),
    "dog2": lambda o, x, a: dog(o, x or 800, flip="f" in a, arrows="arrows" in a),
    "statue": lambda o, x, a: statue(o, int(x or 800)),
    "tail_path": lambda o, x, a: tail_path(o),
    "rocks": lambda o, x, a: rocks(o),
    "lotus_gold": lambda o, x, a: lotus_gold(o, int(x or 600)),
    "lingam": lambda o, x, a: lingam(o, int(x or 600), glow="glow" in a),
    "axe": lambda o, x, a: axe(o, int(x or 600)),
    "wood_pile": lambda o, x, a: wood_pile(o, int(x or 600)),
    "kavad": lambda o, x, a: kavad(o, x or 600, s=opt(a, "s", 1.0), people="empty" not in a),
    "water_pot": lambda o, x, a: water_pot(o, int(x or 600)),
    "arrow_fly": lambda o, x, a: arrow_fly(o, 300, 420, int(x or 700), 520),
    "anthill": lambda o, x, a: anthill(o, int(x or 600)),
    "krauncha": lambda o, x, a: krauncha(o, int(x or 700), one="one" in a),
    "palm_leaves": lambda o, x, a: palm_leaves(o, int(x or 600)),
    "tusk": lambda o, x, a: tusk_broken(o, int(x or 600), 520),
    "moon_face": lambda o, x, a: moon_face(o, int(x or 900), laughing="sad" not in a, dim="dim" in a, crescent="crescent" in a),
    "modaks": lambda o, x, a: modaks(o, int(x or 600), spill="spill" in a),
    "snake": lambda o, x, a: snake(o, int(x or 600)),
    "butter_pot": lambda o, x, a: butter_pot_hang(o, int(x or 600), broken="broken" in a),
    "monkey_window": lambda o, x, a: monkey_window(o, int(x or 1040)),
    "okhli": lambda o, x, a: okhli(o, int(x or 600), rope="norope" not in a),
    "rope_coil": lambda o, x, a: rope_coil(o, int(x or 600)),
    "cosmos": lambda o, x, a: cosmos(o, int(x or 760)),
    "clouds": lambda o, x, a: clouds(o),
    "cave": lambda o, x, a: cave(o),
    "wind": lambda o, x, a: wind(o),
}

_add2 = C.add_prop
def add_prop(o, p, tod, rng):
    name, _, arg = p.partition("@")
    name = name[5:] if name.startswith("dice_") else name
    xs, _, flags = arg.partition(":")
    if name in PROPS2:
        PROPS2[name](o, float(xs) if xs else None, flags)
    else:
        _add2(o, (name + ("@" + arg if arg else "")), tod, rng)
C.add_prop = add_prop

if __name__ == "__main__":
    from specs2 import SPECS2
    only = sys.argv[1:] or list(SPECS2)
    for slug in only:
        print(K.render(slug, SPECS2[slug]))
