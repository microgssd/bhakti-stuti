"""Turn a one-line scene spec into a finished 1200x700 SVG.

Spec: "setting tod | item | item | ..."
  setting: palace court city ayodhya lanka forest ashram river ganga mountain vatika ocean bridge battle sky yajna pyre
  item (figure): name@x[:pose][:lower][:f|:r][:h=holding][:s=scale][:y=feet]
  item (prop):   throne  throne_padukas  crowd  fire@x  hut@x  boat  golden_deer@x  deer  jatayu@x  jatayu_w@x
                 chariot@x  chariot_dark@x  pushpaka  shiva_bow  shiva_bow_broken  pyre@x  elephant@x  pond
                 army_vanara  army_raks  army_both  horses  tree@x  palm@x  banyan@x  ashoka@x  bridge
"""
import re, zlib
from lib import DEFS, Rng
import scenes as S
import mbprops as M
from figures import figure, CAST

FEET = 622

def parse(spec):
    parts = [p.strip() for p in spec.split("|") if p.strip()]
    head = parts[0].split()
    setting, tod = head[0], (head[1] if len(head) > 1 else "day")
    return setting, tod, parts[1:]

def background(o, setting, tod, rng, props):
    if setting in ("palace", "court"):
        S.palace_interior(o, tod, rng, throne="throne" in props or "throne_padukas" in props)
        if "throne_padukas" in props:
            S.throne_prop(o, 600, 520, padukas=True)
        return
    if setting == "chamber":
        S.palace_interior(o, tod, rng, throne=False)
        # a royal couch
        o.append('<path d="M760 560 h300 v-60 q-20 -40 -60 -40 h-220 q-30 0 -20 40z" fill="url(#cloth-r)" stroke="url(#gold)" stroke-width="4"/><rect x="760" y="556" width="300" height="20" fill="url(#gold)"/><ellipse cx="1000" cy="500" rx="40" ry="16" fill="#FFF3E0"/>')
        return
    if setting in ("city", "ayodhya", "lanka", "mithila"):
        S.city(o, tod, rng, "lanka" if setting == "lanka" else "ayodhya")
        S.ground(o, tod, rng, 478)
        return
    if setting == "yajna":
        S.sky(o, tod, rng)
        S.hills(o, tod, 450)
        S.ground(o, tod, rng, 470)
        # pavilion
        o.append('<rect x="330" y="230" width="540" height="18" fill="url(#gold)"/><path d="M320 232 Q600 120 880 232Z" fill="url(#cloth-o)" stroke="url(#gold)" stroke-width="3"/>')
        for x in (350, 470, 730, 850):
            o.append(f'<rect x="{x-6}" y="246" width="12" height="250" fill="url(#goldh)"/>')
        for i in range(28):
            o.append(f'<path d="M{332+i*19.3:.0f} 248 q9 12 19 0" fill="#3F7D3A" stroke="#E2A92B" stroke-width="1"/>')
        S.fire_altar(o, 600, 560, 1.1)
        return
    if setting in ("forest", "ashram", "panchavati", "chitrakuta"):
        S.sky(o, tod, rng)
        S.hills(o, tod, 440)
        S.ground(o, tod, rng, 470)
        sets = [((90, "banyan", .9), (1100, "mango", 1.1), (300, "palm", .9), (930, "palm", .8)),
                ((140, "mango", 1.2), (1060, "banyan", 1.0), (420, "palm", .7)),
                ((80, "palm", 1.0), (220, "mango", .9), (1000, "mango", 1.0), (1140, "palm", .9)),
                ((160, "ashoka", 1.0), (1040, "banyan", .9), (760, "palm", .7))]
        if rng.random() < .3:
            o.append('<path d="M0 520 Q300 490 600 520 T1200 510 V560 H0Z" fill="url(#water)" opacity=".9"/>')
        if not any(p.startswith(("tree", "palm", "banyan")) for p in props):
            for x, k, s in rng.choice(sets):
                S.tree(o, x, 500, s, k, tod, rng)
        if rng.random() < .35:
            S.deer(o, rng.choice([200, 1000]), 540, .5, flip=rng.random() < .5)
        if setting in ("ashram", "panchavati", "chitrakuta"):
            S.hut(o, 860 if setting != "panchavati" else 300, 500, .95, tod)
            S.deer(o, 1040, 520, .55)
        return
    if setting in ("river", "ganga"):
        S.sky(o, tod, rng)
        S.hills(o, tod, 430)
        o.append('<rect x="0" y="440" width="1200" height="30" fill="#6E9478"/>')
        S.tree(o, 140, 470, .7, "palm", tod, rng); S.tree(o, 1060, 470, .8, "mango", tod, rng)
        S.river(o, tod, rng, 470)
        o.append('<path d="M0 600 Q300 570 620 600 T1200 590 V700 H0Z" fill="#C9A06A"/>')
        return
    if setting == "mountain":
        S.sky(o, tod, rng)
        S.mountains(o, tod, rng)
        S.ground(o, tod, rng, 500)
        return
    if setting == "vatika":
        S.sky(o, "night", rng, sun_x=980)
        o.append('<rect x="0" y="380" width="1200" height="120" fill="#1E2A44"/>')
        for x in range(0, 1200, 90):
            o.append(f'<rect x="{x+20}" y="300" width="50" height="160" fill="#7A6A3A" opacity=".7"/><path d="M{x+14} 300 Q{x+45} 250 {x+76} 300Z" fill="#B8962E" opacity=".7"/>')
        S.ground(o, "night", rng, 470)
        S.tree(o, 330, 560, 1.25, "ashoka", "night", rng)
        S.lotus_pond(o, 900, 600, 260)
        return
    if setting in ("ocean", "shore"):
        S.sky(o, tod, rng)
        S.sea(o, tod, rng, 400)
        o.append('<path d="M0 520 Q300 480 640 520 T1200 510 V700 H0Z" fill="#E0C08A"/>')
        for _ in range(12):
            x, y = rng.uniform(40, 1160), rng.uniform(540, 680)
            o.append(f'<path d="M{x:.0f} {y:.0f} q6 -8 12 0 q-6 4 -12 0z" fill="#F4E8D8" stroke="#C9A06A"/>')
        return
    if setting == "bridge":
        S.sky(o, tod, rng)
        S.sea(o, tod, rng, 380)
        o.append('<path d="M760 380 q120 -60 300 -20 q60 10 140 0 V400 H760Z" fill="#B8962E"/>')
        for x in range(800, 1180, 50):
            o.append(f'<rect x="{x}" y="{340-((x//50)%3)*20}" width="30" height="{50+((x//50)%3)*20}" fill="url(#gold)"/>')
        S.bridge(o, 0, 1200, 560, rng)
        return
    if setting == "battle":
        S.battlefield(o, tod, rng)
        return
    if setting == "sky":
        S.sky(o, tod, rng)
        S.sea(o, tod, rng, 560)
        for cx, cy, sc in ((200, 420, .9), (900, 480, 1.1), (560, 300, .6)):
            S.cloud(o, cx, cy, sc, tod)
        return
    if setting == "kurukshetra":
        S.battlefield(o, tod, rng)
        return
    if setting == "himalaya":
        M.snow(o, tod, rng)
        return
    if setting == "heaven":
        M.heaven(o, rng)
        return
    if setting == "dwaraka":
        S.sky(o, tod, rng)
        S.sea(o, tod, rng, 560)
        o.append('<g transform="translate(0 -40)">')
        S.city(o, tod, rng, "lanka")
        o.append('</g>')
        o.append('<rect x="0" y="470" width="1200" height="100" fill="#E0C08A"/>')
        return
    if setting == "lake":
        S.sky(o, tod, rng)
        S.hills(o, tod, 430)
        S.ground(o, tod, rng, 460)
        S.tree(o, 120, 520, 1, "banyan", tod, rng); S.tree(o, 1080, 520, 1, "mango", tod, rng)
        S.lotus_pond(o, 600, 560, 520)
        return
    if setting == "camp":
        S.sky(o, tod, rng)
        S.hills(o, tod, 450)
        S.ground(o, tod, rng, 470)
        for x in (200, 520, 860, 1100):
            o.append(f'<path d="M{x-90} 500 L{x} 380 L{x+90} 500Z" fill="#E8DCC4" stroke="#8A7A5A" stroke-width="2"/><path d="M{x} 380 v-30" stroke="#5E3A1A" stroke-width="3"/><path d="M{x} 350 l20 6 l-20 6z" fill="#C4211A"/><path d="M{x-18} 500 L{x} 440 L{x+18} 500Z" fill="#3A2A18"/>')
        return
    if setting == "pyre":
        S.sky(o, tod, rng)
        S.hills(o, tod, 440)
        S.ground(o, tod, rng, 470)
        return
    raise ValueError(setting)

def add_prop(o, p, tod, rng):
    name, _, arg = p.partition("@")
    x = float(arg) if arg else None
    if name == "crowd":
        S.crowd(o, 160, 1040, 500, rng, 16, tod)
    elif name == "crowd_l":
        S.crowd(o, 40, 360, 500, rng, 7, tod)
    elif name == "crowd_r":
        S.crowd(o, 840, 1160, 500, rng, 7, tod)
    elif name == "fire":
        S.fire_altar(o, x or 600, 600, 1)
    elif name == "hut":
        S.hut(o, x or 860, 500, .95, tod)
    elif name == "boat":
        S.boat_prop(o, x or 600, 600, 1)
    elif name == "golden_deer":
        S.golden_deer(o, x or 900, 560, 1.1)
    elif name == "deer":
        S.deer(o, x or 1040, 540, .6)
    elif name == "jatayu":
        S.jatayu(o, x or 800, 300, 1.2)
    elif name == "jatayu_w":
        S.jatayu(o, x or 760, 600, 1.1, wounded=True)
    elif name == "chariot":
        S.chariot(o, x or 450, 640, 1)
        S.horse(o, (x or 450) + 330, 560, .78, saddle="#B3261E")
    elif name == "chariot_f":
        S.chariot(o, x or 760, 640, 1, flip=True)
        S.horse(o, (x or 760) - 330, 560, .78, saddle="#3A2440", flip=True)
    elif name == "chariot_dark":
        S.chariot(o, x or 450, 640, 1, dark=True)
        S.horse(o, (x or 450) + 330, 560, .78, dark=True, saddle="#3A2440")
    elif name == "pushpaka":
        S.pushpaka(o, x or 600, 420, 1.15)
    elif name == "shiva_bow":
        S.shiva_bow(o, x or 600, 560, 1)
    elif name == "shiva_bow_broken":
        S.shiva_bow(o, x or 600, 560, 1, broken=True)
    elif name == "pyre":
        S.pyre(o, x or 600, 620)
    elif name == "elephant":
        S.elephant(o, x or 950, 600, 1)
    elif name == "pond":
        S.lotus_pond(o, x or 900, 610, 260)
    elif name == "army_vanara":
        S.army(o, 30, 1170, 470, ["#F08A24", "#FFC23A", "#3F7D3A"], "#5A3A2A" if tod != "night" else "#1A1420", rng, "vanara")
    elif name == "army_raks":
        S.army(o, 30, 1170, 470, ["#B3261E", "#2E1726", "#3B4F9A"], "#2E1726", rng)
    elif name == "army_both":
        S.army(o, 30, 520, 474, ["#F08A24", "#FFC23A"], "#5A3A2A", rng, "vanara")
        S.army(o, 680, 1170, 474, ["#B3261E", "#3B4F9A"], "#2E1726", rng)
    elif name == "army":
        S.army(o, 30, 1170, 474, ["#F08A24", "#FFC23A", "#E8E2D0"], "#3E1F33", rng)
    elif name == "horses":
        for i, (hx, hy, s) in enumerate(((820, 540, .8), (920, 560, .86))):
            S.horse(o, hx, hy, s, phase=i % 2)
    elif name in ("tree", "palm", "banyan", "ashoka", "mango"):
        S.tree(o, x or 1000, 520, 1, "mango" if name == "tree" else name, tod, rng)
    elif name == "bridge":
        S.bridge(o, 0, 1200, 580, rng)
    elif name == "mountain_peak":
        o.append(f'<path d="M{x-220} 600 L{x-60} 300 L{x} 240 L{x+80} 320 L{x+240} 600Z" fill="#6E5446"/><path d="M{x} 240 L{x+80} 320 L{x+40} 600 L{x-20} 360Z" fill="#000" opacity=".15"/>')
    elif name == "lanka_burning":
        for i in range(8):
            fx = 80 + i * 150 + rng.uniform(-30, 30)
            o.append(f'<path d="M{fx:.0f} 470 q-30 -80 10 -160 q0 50 20 60 q10 -60 40 -90 q-10 60 10 90 q20 -20 16 -50 q40 70 -10 150z" fill="url(#fire)" opacity=".9"/>')
        o.append('<rect width="1200" height="480" fill="#C4211A" opacity=".18"/>')
    elif name == "rain":
        for _ in range(140):
            rx, ry = rng.uniform(0, 1200), rng.uniform(0, 640)
            o.append(f'<line x1="{rx:.0f}" y1="{ry:.0f}" x2="{rx-6:.0f}" y2="{ry+22:.0f}" stroke="#CFE4F6" stroke-width="1.4" opacity=".6"/>')
    elif name == "flowers_rain":
        for _ in range(60):
            rx, ry = rng.uniform(40, 1160), rng.uniform(40, 420)
            o.append(f'<circle cx="{rx:.0f}" cy="{ry:.0f}" r="4" fill="{rng.choice(["#F08A24","#FFD15A","#F07AA0","#FFF3E0"])}"/>')
    elif name == "stone":
        o.append(f'<path d="M{(x or 700)-70} 612 q-10 -70 40 -80 q60 -6 80 30 q10 30 -6 50z" fill="#8A8A8E" stroke="#4A4A50" stroke-width="2"/>')
    elif name == "sanjeevani":
        o.append('<path d="M520 300 q60 -160 160 -120 q70 -80 140 20 q20 60 -30 100z" fill="#5E8E4A" stroke="#2E5A2A" stroke-width="3"/>' + "".join(f'<circle cx="{560+k*34}" cy="{250+(k%2)*24}" r="8" fill="#{"8FD06A" if k%2 else "FFE38A"}"/>' for k in range(7)))
    elif name == "fire_ring":
        o.append('<circle cx="600" cy="560" r="180" fill="url(#glow)"/>' + "".join(f'<path d="M{430+k*42} 620 q-14 -60 10 -110 q2 34 14 40 q6 -30 20 -46 q-2 40 6 56z" fill="url(#fire)"/>' for k in range(9)))
    elif name == "arrow_bed":
        M.arrow_bed(o, x or 640, 600, rng)
    elif name == "dice":
        M.dice_board(o, x or 600, 620)
    elif name == "fish_target":
        M.fish_target(o, int(x or 600))
    elif name == "dog":
        M.dog(o, int(x or 900))
    elif name == "kapidhvaja":
        M.kapidhvaja(o, x or 420)
    elif name == "kapidhvaja_f":
        M.kapidhvaja(o, x or 780, flip=True)
    elif name == "lac_fire":
        M.lac_fire(o, rng)
    elif name == "vishvarupa":
        M.vishvarupa(o)
    elif name == "elephant_l":
        S.elephant(o, x or 250, 600, 1, flip=True)
    elif name == "cows":
        for i, cx in enumerate((760, 920, 1080)):
            o.append(f'<g transform="translate({cx} 610) scale(.9)"><path d="M-80 -40 q0 -50 60 -54 q60 -2 76 20 q16 -2 26 10 q8 14 -4 22 q-10 4 -20 0 q-6 30 -30 36 h-80 q-30 -4 -28 -34z" fill="{["#FFF8EC","#C8A47A","#8A6A4A"][i]}" stroke="#5A4A3A" stroke-width="2"/><path d="M-60 -10 v30 M-40 -10 v30 M20 -10 v30 M40 -10 v30" stroke="{["#FFF8EC","#C8A47A","#8A6A4A"][i]}" stroke-width="8"/><circle cx="84" cy="-48" r="3" fill="#120A06"/></g>')
    elif name == "cow":
        cx = x or 950
        o.append(f'<g transform="translate({cx} 610) scale(1.5)"><path d="M-80 -40 q0 -50 60 -54 q60 -2 76 20 q16 -2 26 10 q8 14 -4 22 q-10 4 -20 0 q-6 30 -30 36 h-80 q-30 -4 -28 -34z" fill="#FFF8EC" stroke="#8C7A62" stroke-width="2"/>' + "".join(f'<path d="M{lx} -10 l{a} 34" stroke="#FFF8EC" stroke-width="8" stroke-linecap="round"/>' for lx, a in ((-60, -4), (-40, 4), (20, -2), (40, 4))) + '<path d="M60 -70 q-4 -16 6 -20 M80 -68 q8 -14 0 -22" stroke="#C8B89A" stroke-width="4" fill="none"/><circle cx="84" cy="-48" r="3" fill="#120A06"/><path d="M-40 -60 q40 -10 70 4 l-4 16 q-34 -10 -62 -4z" fill="url(#cloth-r)" stroke="url(#gold)" stroke-width="2"/><circle cx="20" cy="-110" r="40" fill="url(#glow)"/></g>')
    elif name == "kabandha":
        cx = x or 860
        o.append(f'<g transform="translate({cx} 620)"><path d="M-120 0 q-20 -200 120 -220 q140 20 120 220z" fill="url(#sk-raks2)" stroke="#24143A" stroke-width="3"/><ellipse cx="0" cy="-120" rx="40" ry="22" fill="#2A1830"/><path d="M-30 -120 l10 14 l10 -14 l10 14 l10 -14 l10 14" stroke="#FFF" stroke-width="3" fill="none"/><circle cx="0" cy="-170" r="22" fill="#FFD15A"/><circle cx="0" cy="-170" r="9" fill="#C4211A"/><path d="M-110 -150 q-120 -40 -200 30 M110 -150 q120 -40 200 30" stroke="url(#sk-raks2)" stroke-width="22" fill="none" stroke-linecap="round"/></g>')
    elif name == "ganga_descent":
        o.append('<path d="M560 40 q-40 200 10 400 q30 120 -40 200 h180 q-60 -80 -30 -200 q40 -200 -20 -400z" fill="#BFE6F6" opacity=".85"/>' + "".join(f'<path d="M{580+k*14} 60 q-30 200 10 400 q20 100 -30 180" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".8"/>' for k in range(8)))
    elif name == "babies":
        for k, bx in enumerate((520, 580, 640, 700)):
            o.append(f'<ellipse cx="{bx}" cy="596" rx="24" ry="14" fill="url(#cloth-{"yrgp"[k]})" stroke="url(#gold)" stroke-width="2"/><circle cx="{bx+20}" cy="588" r="11" fill="url(#{"sk-rama" if k==0 else "sk-fair"})"/>')
        o.append('<path d="M480 610 h260 v14 h-260z" fill="url(#gold)"/>')
    elif name == "horse_lone":
        S.horse(o, x or 900, 560, .95, saddle="#C4211A")
    elif name == "sampati":
        S.jatayu(o, x or 850, 520, 1.5)
    else:
        raise ValueError("prop " + p)

FIG_RE = re.compile(r"^([a-z_0-9]+)@(-?\d+)(.*)$")

def compose(spec, caption, seed=1):
    rng = Rng(seed)
    setting, tod, items = parse(spec)
    figs, props = [], []
    for it in items:
        m = FIG_RE.match(it)
        if m and m.group(1) in CAST:
            figs.append((m.group(1), float(m.group(2)), [t for t in m.group(3).split(":") if t]))
        else:
            props.append(it)
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700" width="1200" height="700">', DEFS, '<g clip-path="url(#frame)">']
    background(o, setting, tod, rng, props)
    back = [p for p in props if not p.startswith(("throne", "dice", "dog", "arrow_bed", "golden_deer", "jatayu_w", "boat", "fire", "flowers_rain", "rain", "stone", "pyre", "fire_ring", "babies", "ganga_descent"))]
    front = [p for p in props if p not in back and not p.startswith("throne")]
    for p in back:
        add_prop(o, p, tod, rng)
    for p in front:
        if p.startswith(("boat", "pyre", "fire_ring", "stone", "ganga_descent")):
            add_prop(o, p, tod, rng)
    mean_x = sum(x for _, x, _ in figs) / len(figs) if figs else 600
    for name, x, opts in figs:
        pose, lower, flip, holding, s, y = "stand", None, None, None, 1.32, FEET
        for t in opts:
            if t in ("f", "r"):
                flip = t == "f"
            elif t.startswith("h="):
                holding = t[2:]
            elif t.startswith("s="):
                s = float(t[2:])
            elif t.startswith("y="):
                y = float(t[2:])
            elif t in ("stand", "walk", "kneel", "sit", "lie", "fly"):
                lower = t
            else:
                pose = t
        if flip is None:
            flip = x > mean_x + 20 if len(figs) > 1 else x > 640
        if setting == "sky" and y == FEET:
            y = 520
        o.append(figure(name, x, y, s, pose=pose, flip=flip, lower=lower, holding=holding))
    for p in front:
        if not p.startswith(("boat", "pyre", "fire_ring", "stone", "ganga_descent")):
            add_prop(o, p, tod, rng)
    if setting not in ("palace", "court", "chamber", "sky", "bridge", "ocean", "river", "ganga"):
        S.grass(o, rng, 640, 690, 40, tod)
    o.append('</g>')
    S.frame(o, caption)
    o.append('</svg>')
    return "".join(o)
