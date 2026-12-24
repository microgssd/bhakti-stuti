"""Katha paintings, set 3 (50 stories, six pictures each): cast, props, settings and poses on top of kart2.py.

Usage: python3 kart3.py              -> every story in specs3.py to out3/<slug>/001.svg ... 006.svg
       python3 kart3.py kannappa     -> one story
Props whose name starts with "dice_" are drawn in front of the figures.
"""
import sys, os, math, random, zlib
import kart2 as K2
import kart as K
from kart import F, C, S, f

sys.path.insert(0, "/home/claude/mbart")
import mbprops as M

# ---------------------------------------------------------------- colours
def grad(i, a, b):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'

C.DEFS = C.DEFS.replace("</defs>", grad("sk-kali", "#4A4E8A", "#1E1E46") + grad("sk-turm", "#FFD75A", "#E0A21E") + grad("sk-bone", "#FBF4E2", "#D6C9A6")
                        + grad("sk-stone", "#5A5A66", "#2C2C36") + grad("sk-nandi", "#FFFFFF", "#D8D4CC") + grad("sk-horse", "#FFFFFF", "#CFE0F2")
                        + '<radialGradient id="light3"><stop offset="0" stop-color="#FFFBE0" stop-opacity=".95"/><stop offset=".5" stop-color="#FFE38A" stop-opacity=".5"/><stop offset="1" stop-color="#FFE38A" stop-opacity="0"/></radialGradient>'
                        + '<linearGradient id="beam3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB43C" stop-opacity="0"/><stop offset=".25" stop-color="#FFD25A"/><stop offset=".5" stop-color="#FFFDF0"/><stop offset=".75" stop-color="#FFD25A"/><stop offset="1" stop-color="#FFB43C" stop-opacity="0"/></linearGradient>'
                        + "</defs>", 1)
F.SKIN_LINE.update({"sk-kali": "#10102E", "sk-turm": "#9A6A10", "sk-bone": "#8A7A56", "sk-stone": "#16161E", "sk-nandi": "#7A7468", "sk-horse": "#5A7090"})

# ---------------------------------------------------------------- cast
R, G, B, Y, O, P_, W, KK, BK = "cloth-r", "cloth-g", "cloth-b", "cloth-y", "cloth-o", "cloth-p", "cloth-w", "cloth-k", "cloth-bark"
RED, GOLD, BRN, INK = "#C4211A", "#E2A92B", "#5A3A1A", "#1E120A"

def m(skin="sk-wheat", dhoti=W, border=RED, upper=None, crown="none", hair=INK, **k):
    return dict(kind="man", skin=skin, dhoti=dhoti, border=border, upper=upper, crown=crown, hair=hair, **k)
def w(skin="sk-wheat", saree=O, border=RED, blouse=RED, crown="none", hair="#120A06", **k):
    return dict(kind="woman", skin=skin, saree=saree, border=border, blouse=blouse, crown=crown, hair=hair, **k)
def sg(skin="sk-wheat", dhoti=O, border="#8A3A0A", hair="#E8E4DA", beard="sage", **k):
    return dict(kind="sage", skin=skin, dhoti=dhoti, border=border, crown="jata", hair=hair, beard=beard, **k)
def rk(skin="sk-raks2", dhoti=KK, border=GOLD, upper=None, crown="raks", hair="#0A0608", **k):
    return dict(kind="raks", skin=skin, dhoti=dhoti, border=border, upper=upper, crown=crown, hair=hair, **k)
def boy(**k):
    d = dict(scale=.62); d.update(k); return m(**d)

A = F.CAST
NEW3 = {
    # avatars
    "veda_child": boy(skin="sk-fair", dhoti=Y, upper=O, halo=True, tilak=True, scale=.58),
    "madhu": rk(upper=R, crown="horns", fangs=True, scale=1.12), "kaitabha": rk(skin="sk-raks", crown="horns", fangs=True, scale=1.12),
    "hayagriva": m("sk-horse", Y, RED, R, "mukut", "#8AA6C8", halo=True, garland=True, horse=True, weapon="chakra"),
    "rama_bhargava": sg("sk-dusk", hair="#2A1A10", beard=None, scale=.9), "jamadagni": sg("sk-wheat", W, halo=True, staff=True),
    "sahasrarjuna": m("sk-dusk", R, GOLD, P_, "mukut", armor=True, arms6=True, beard="king", weapon="gada", scale=1.1),
    "fisher": m("sk-dusk", W, "#3B4F9A", None, "band", jewels=0), "fisher_wife": w("sk-dusk", G, GOLD, RED, jewels=1),
    "guest_brahma": sg("sk-fair", W, halo=False), "guest_vishnu": sg("sk-rama", Y, hair="#2A1A10", beard=None, staff=True), "guest_shiva": sg("sk-shiva", BK, hair="#3A2A20", beard="short", staff=True),
    "saraswati": w("sk-fair", W, GOLD, GOLD, "tiara", halo=True, veena=True),
    "dattatreya": sg("sk-wheat", O, hair="#2A1A10", beard=None, halo=True, heads4=True, garland=True, weapon="trishul"),
    "yadu": m("sk-fair", B, GOLD, R, "mukut"), "jaya": m("sk-rama", Y, RED, B, "mukut", weapon="gada", garland=True), "vijaya": m("sk-rama", O, RED, G, "mukut", weapon="gada", garland=True),
    "kumara": boy(skin="sk-fair", dhoti=O, halo=True, tilak=True, jewels=0, scale=.6),
    "indradyumna": m("sk-wheat", W, GOLD, R, "mukut", beard="king", robe=True), "gundicha": w("sk-fair", P_, GOLD, GOLD, "tiara"),
    "carpenter": m("sk-wheat", W, BRN, None, "turban", "#E8E4DA", beard="sage", jewels=0),
    "vena": m("sk-dusk", KK, GOLD, P_, "raks", beard="king", robe=True), "prithu": m("sk-fair", Y, RED, R, "mukut", halo=True, garland=True, weapon="bow", quiver=True),
    "archi": w("sk-fair", R, GOLD, GOLD, "tiara", halo=True),
    # people
    "farmer": m("sk-dusk", W, BRN, None, "turban", jewels=0), "farmer_wife": w("sk-dusk", O, GOLD, "#3F7D3A", veil=True, jewels=1),
    "farmer_old": m("sk-dusk", W, BRN, None, "turban", "#E8E4DA", beard="king", jewels=0),
    "merchant": m("sk-wheat", W, GOLD, G, "turban", beard="king"), "queen": w("sk-fair", R, GOLD, GOLD, "tiara", veil=True),
    "courtier": m("sk-wheat", W, GOLD, B, "turban", "#3A2A20", beard="short"), "servant": m("sk-wheat", W, "#3B4F9A", O, "turban", jewels=0), "maid": w("sk-wheat", G, GOLD, O and RED, jewels=1),
    "priest": sg("sk-fair", W, RED, "#C8C0B4", None, halo=False), "priest_hiding": sg("sk-fair", W, RED, "#C8C0B4", None, scale=.8),
    "scholar": m("sk-fair", O, RED, W, "none", "#F4F0E8", beard="sage", book=True, jewels=0), "student": boy(skin="sk-fair", dhoti=O, tilak=True, jewels=0, scale=.66),
    "washerwoman": w("sk-dusk", B, GOLD, RED, veil=True, jewels=1), "girl_friend": w("sk-wheat", P_, GOLD, GOLD, scale=.82, holding3="lamp"),
    "friend": w("sk-wheat", O, "#3F7D3A", "#3F7D3A", jewels=1, scale=.94), "digger": m("sk-dusk", BK, BRN, None, "band", jewels=0, holding3="spade"),
    "dom": m("sk-dusk", KK, "#7A6A5A", None, "none", jewels=0, beard="king", scale=1.12, staff=True), "carpenter2": m(),
    # ramayana
    "girl_sita": w("sk-fair", Y, RED, RED, "tiara", scale=.62), "boy_rama": boy(skin="sk-rama", dhoti=Y, crown="kirita", halo=True, scale=.52), "lakshmana_child": boy(skin="sk-fair", dhoti=B, crown="kirita", scale=.5),
    "gautama": sg("sk-wheat", O, halo=True), "false_gautama": sg("sk-wheat", O), "kevat": m("sk-dusk", W, RED, None, "band", jewels=0), "kevat_wife": w("sk-dusk", O, "#3F7D3A", "#3F7D3A", veil=True, jewels=1),
    "sushena": sg("sk-vanara2", W, hair="#F4F0E8", staff=True), "hanuman_tiny": {**A["hanuman"], "scale": .34},
    "surasa": dict(kind="raksi", skin="sk-raks", saree=G, border=GOLD, blouse="#7A2614", crown="raks", hair="#0A0608", fangs=True, scale=1.9),
    "rakshas_boy_r": rk("sk-ravana", R, scale=.66), "rakshas_boy_k": rk("sk-raks", KK, scale=.8, fangs=True), "rakshas_boy_v": rk("sk-raks2", W, border=RED, scale=.62), "rakshas_child": rk("sk-raks", O, crown="horns", scale=.5),
    # mahabharata
    "devavrata": m("sk-fair", W, GOLD, R, "mukut", halo=True, weapon="bow", quiver=True), "devavrata_boy": boy(skin="sk-fair", dhoti=W, crown="kirita", weapon="bow", quiver=True, scale=.72),
    "fisher_chief": m("sk-dusk", B, GOLD, None, "turban", "#E8E4DA", beard="king"), "bhima_young": m("sk-wheat", R, GOLD, None, "kirita", weapon="gada", scale=1.08), "bhima_carry": m("sk-wheat", R, GOLD, None, "kirita", scale=1.12, carry2=True),
    "purochana": m("sk-dusk", P_, GOLD, KK, "turban", beard="short", scale=.95), "durvasa": sg("sk-dusk", O, RED, "#D8D2C6", staff=True), "pushkara": m("sk-dusk", P_, GOLD, KK, "mukut"),
    "damayanti_forest": w("sk-fair", W, GOLD, GOLD, jewels=0, loose=True), "nala_poor": m("sk-fair", BK, BRN, jewels=0), "bahuka": m("sk-dusk", O, BRN, None, "turban", hunch=True, jewels=0, scale=.86),
    "shakuntala": w("sk-fair", BK, "#3F7D3A", "#3F7D3A", halo=True, jewels=1, flowerhair=True), "dushyanta": m("sk-wheat", Y, RED, R, "mukut", weapon="bow", quiver=True), "kanva": sg("sk-wheat", W, halo=True, staff=True),
    "gautami": w("sk-wheat", W, "#8A3A0A", "#8A3A0A", hair="#DAD4CA", veil=True, jewels=0), "bharata_boy": boy(skin="sk-fair", dhoti=R, crown="kirita", scale=.62),
    "hidimba": rk("sk-raks", KK, "#7A2614", crown="horns", fangs=True, scale=1.35), "baby_ghatotkacha": rk("sk-raks", O, crown="none", scale=.5),
    "arjuna_ascetic": m("sk-dusk", BK, BRN, None, "jata", "#2A1A10", weapon="bow", quiver=True, jewels=0, halo=True), "kirata": sg("sk-dusk", BK, BRN, "#2A1A10", None, weapon="bow"), "kirata_garland": sg("sk-shiva", BK, BRN, "#2A1A10", None, halo=True, garland=True, weapon="trishul", moon=True),
    "kirata_wife": w("sk-dusk", BK, GOLD, "#C4211A", flowerhair=True), "poor_brahmin": sg("sk-wheat", W, "#9A8A70", jewels=0), "poor_wife": w("sk-wheat", W, "#9A8A70", "#7A6A50", hair="#DAD4CA", veil=True, jewels=0),
    "poor_son": m("sk-wheat", W, "#9A8A70", jewels=0), "poor_girl": w("sk-wheat", W, "#C4211A", "#7A6A50", veil=True, jewels=0, scale=.92), "guest_old": sg("sk-dusk", BK, BRN, "#F4F0E8", staff=True), "guest_shining": m("sk-fair", W, GOLD, Y, "mukut", halo=True, sunhalo=True, garland=True),
    "dharma": m("sk-fair", W, GOLD, O, "mukut", halo=True, sunhalo=True, garland=True, beard="king"),
    # krishna, ganesha
    "kamsa": m("sk-dusk", KK, GOLD, R, "raks", beard="king", armor=True, weapon="sword", scale=1.08), "devaki": w("sk-fair", Y, RED, RED, "tiara"), "vasudeva": m("sk-wheat", W, GOLD, O, "none", beard="short"),
    "vasudeva_basket": m("sk-wheat", W, GOLD, None, "none", beard="short", baskethead=True), "nanda": m("sk-wheat", W, RED, O, "turban", "#8A7A6A", beard="king"),
    "fruit_seller": w("sk-dusk", O, "#3F7D3A", "#7A6A50", hair="#DAD4CA", veil=True, jewels=0, hunch=True, scale=.94),
    "satyabhama": w("sk-fair", P_, GOLD, GOLD, "tiara", garland=True), "satrajit": m("sk-wheat", O, RED, Y, "turban", beard="king"), "prasena": m("sk-fair", B, GOLD, R, "turban", weapon="bow", quiver=True), "jambavati": w("sk-dusk", G, GOLD, RED, "tiara", flowerhair=True),
    "turmeric_boy": m("sk-turm", O, RED, scale=.62), "gana": rk("sk-raks", O, RED, None, "horns", scale=.72, belly=True), "nandi_man": m("sk-nandi", R, GOLD, None, "none", bull=True, garland=True, scale=.96),
    "kubera": m("sk-wheat", Y, RED, R, "mukut", beard="king", garland=True, robe=True, belly=True, scale=.95),
    # shiva, devi
    "kapila": sg("sk-dusk", O, halo=True), "bhagiratha": sg("sk-wheat", W, GOLD, "#2A1A10", "short"), "ganga_devi": {**A["ganga"], "garland": True}, "shiva_big": dict(A["shiva"]), "jahnu": sg("sk-dusk", W, belly=True),
    "girl_parvati": w("sk-fair", R, GOLD, GOLD, "tiara", scale=.62), "himavan": m("sk-fair", W, "#9FB6D6", B, "mukut", "#F4F0E8", beard="sage", robe=True), "mena": w("sk-fair", B, GOLD, GOLD, "tiara", veil=True),
    "parvati_hermit": w("sk-fair", BK, BRN, "#6A4426", halo=True, jewels=0, loose=True), "young_hermit": sg("sk-fair", O, hair="#1E120A", beard=None, staff=True),
    "tarakasura": rk("sk-raks", KK, "#7A2614", R, "raks", fangs=True, armor=True, weapon="gada"), "krittika": w("sk-fair", B, GOLD, "#9FB6D6", "tiara", starhair=True, scale=.86),
    "kartikeya_boy": boy(skin="sk-fair", dhoti=R, border=GOLD, crown="kirita", halo=True, scale=.68), "bhringi": sg("sk-dusk", W, thin=True), "bhringi_bones": sg("sk-bone", W, bones=True), "bhringi_three": sg("sk-dusk", W, leg3=True),
    "ardhanari": dict(A["shiva"]), "annapurna": w("sk-fair", R, GOLD, "#3F7D3A", "tiara", halo=True, garland=True, holding3="ladle"),
    "raktabija": rk("sk-ravana", KK, GOLD, R, "horns", fangs=True, weapon="gada"), "kali": w("sk-kali", BK, "#C4211A", "#7A1A10", "mukut", loose=True, halo=True, tongue=True, arms4=True, skulls=True),
    "nandi_boy": boy(skin="sk-wheat", dhoti=W, scale=.68),
    # saints
    "harishchandra": m("sk-fair", W, GOLD, R, "mukut", beard="short", robe=True), "harish_poor": m("sk-fair", W, "#9A8A70", None, "none", beard="short", jewels=0), "shaivya": w("sk-fair", Y, RED, RED, "tiara"), "shaivya_poor": w("sk-fair", W, "#9A8A70", "#7A6A50", veil=True, jewels=0),
    "rohit": boy(skin="sk-fair", dhoti=O, scale=.56), "rohit_asleep": boy(skin="sk-fair", dhoti=O, scale=.56),
    "ambarisha": m("sk-wheat", Y, RED, W, "mukut", halo=True, garland=True), "kannappa": m("sk-dusk", BK, BRN, None, "band", beard="short", quiver=True, jewels=1, garland=False), "hunter_friend": m("sk-dusk", BK, BRN, None, "band", weapon="spear", jewels=0),
    "girl_mira": w("sk-fair", R, GOLD, GOLD, "tiara", scale=.58), "mira": w("sk-fair", W, "#C4211A", "#E2A92B", veil=True, halo=True, jewels=1, garland=True), "rana": m("sk-wheat", R, GOLD, G, "mukut", beard="king", robe=True, weapon="sword"),
    "tulsidas_young": m("sk-fair", W, RED, None, "none", jewels=0), "ratnavali": w("sk-fair", G, GOLD, RED), "tulsidas": sg("sk-fair", W, RED, "#F4F0E8", halo=True), "old_man_hanuman": sg("sk-vanara2", BK, BRN, "#F4F0E8", staff=True, scale=.95),
    "rama_prince": {**A["rama_young"], "scale": .95}, "lakshmana_prince": {**A["lakshmana_young"], "scale": .95},
    "namdev_boy": boy(skin="sk-wheat", dhoti=W, crown="turban", scale=.58), "namdev": m("sk-wheat", W, RED, None, "turban", jewels=0), "tailor": m("sk-wheat", W, RED, B, "turban", jewels=0, beard="short"), "gonai": w("sk-wheat", G, GOLD, RED, veil=True, jewels=1),
    "vitthal": m("sk-stone", Y, RED, None, "mukut", garland=True, hips=True, brick=True), "vitthal_alive": m("sk-rama", Y, RED, None, "mukut", garland=True, halo=True, brick=True), "vitthal_glow": m("sk-rama", Y, RED, None, "mukut", garland=True, halo=True, sunhalo=True, hips=True, brick=True),
    "vishnuchitta": sg("sk-dusk", W, RED, garland=False), "andal_girl": w("sk-fair", G, GOLD, RED, scale=.72, flowerhair=True), "andal": w("sk-fair", R, GOLD, "#3F7D3A", "tiara", halo=True, flowerhair=True), "vatapatra": m("sk-stone", Y, RED, R, "mukut", garland=False, weapon="chakra", brick=True),
    "satyakama_boy": boy(skin="sk-dusk", dhoti=W, border=BRN, jewels=0, scale=.62), "satyakama": m("sk-dusk", W, BRN, None, "none", beard="short", jewels=0, halo=True), "jabala": w("sk-dusk", B, "#9A8A70", "#7A6A50", veil=True, jewels=0), "gautama_guru": sg("sk-wheat", W, halo=True),
}
NEW3["durga"] = {**A["durga"], "arms10": False, "arms6": True}
for k, v in NEW3.items():
    F.CAST[k] = C.CAST[k] = v

# ---------------------------------------------------------------- poses
_arms = F.arms_for
def arms_for(pose):
    sb, sf = (-20, -142), (22, -142)
    if pose == "hips":
        return ((sb, (-52, -112), (-20, -88)), (sf, (56, -112), (22, -88)), "open", "open")
    if pose == "hold_up":
        return ((sb, (-25, -104), (-27, -66)), (sf, (46, -182), (38, -236)), "open", "palm")
    if pose == "whisper":
        return ((sb, (-25, -104), (-27, -66)), (sf, (56, -140), (44, -172)), "open", "palm")
    return _arms(pose)
F.arms_for = arms_for

# ---------------------------------------------------------------- heads
_head = F.head_human
def head_human(o, hx, hy, c, line):
    if c.get("horse"):
        o.append(f'<path d="M{f(hx-22)} {f(hy+36)} q-14 -48 6 -66 q14 -14 28 -6 q20 12 34 36 q8 16 -2 22 q-14 6 -26 -4 q-8 14 -14 18 z" fill="url(#sk-horse)" stroke="{line}" stroke-width="1.6"/>'
                 f'<path d="M{f(hx-10)} {f(hy-32)} l-2 -20 l13 15z" fill="url(#sk-horse)" stroke="{line}" stroke-width="1.4"/>'
                 + "".join(f'<path d="M{f(hx-10-i*2.4)} {f(hy-34+i*11)} q-20 0 -20 18 q12 -6 21 -4z" fill="#7FA0CC" stroke="{line}" stroke-width=".8"/>' for i in range(7)) +
                 f'<circle cx="{f(hx+13)}" cy="{f(hy-12)}" r="3.6" fill="#120A06"/><circle cx="{f(hx+14)}" cy="{f(hy-13)}" r="1.1" fill="#FFF"/><path d="M{f(hx+6)} {f(hy-20)} q7 -5 14 0" stroke="#120A06" stroke-width="1.8" fill="none"/><ellipse cx="{f(hx+37)}" cy="{f(hy+10)}" rx="2.4" ry="3" fill="{line}"/><path d="M{f(hx+24)} {f(hy+20)} q8 4 14 -1" stroke="#B3261E" stroke-width="1.8" fill="none"/><path d="M{f(hx+4)} {f(hy-28)} v10" stroke="{RED}" stroke-width="3"/>')
        F.crown(o, hx - 2, hy - 22, c, "#000")
        return
    if c.get("bull"):
        o.append(f'<path d="M{f(hx-14)} {f(hy-22)} q-20 -14 -14 -36 q6 16 22 22z M{f(hx+14)} {f(hy-24)} q18 -16 10 -36 q-4 18 -18 24z" fill="#C9B48A" stroke="{line}" stroke-width="1.4"/>'
                 f'<path d="M{f(hx-18)} {f(hy+30)} q-10 -40 2 -54 q16 -10 30 0 q12 10 22 26 q6 12 -4 18 q-14 6 -26 0 q-8 0 -10 14z" fill="url(#sk-nandi)" stroke="{line}" stroke-width="1.6"/>'
                 f'<path d="M{f(hx-16)} {f(hy-14)} q-22 -2 -24 10 q12 8 24 0z" fill="#F4D8CC" stroke="{line}" stroke-width="1.2"/>'
                 f'<ellipse cx="{f(hx+30)}" cy="{f(hy+10)}" rx="9" ry="8" fill="#F0C8B8" stroke="{line}" stroke-width="1"/><circle cx="{f(hx+32)}" cy="{f(hy+8)}" r="1.8" fill="#5A2A1A"/>'
                 f'<circle cx="{f(hx+12)}" cy="{f(hy-6)}" r="3.4" fill="#2A1608"/><path d="M{f(hx+2)} {f(hy-24)} q8 -6 16 0" stroke="{RED}" stroke-width="3" fill="none"/>')
        return
    _head(o, hx, hy, c, line)
    if c.get("tongue"):
        o.append(f'<path d="M{f(hx+18)} {f(hy+10)} q8 2 8 6 q2 16 -4 18 q-7 -1 -6 -14z" fill="#E03A2E" stroke="#7A1A10" stroke-width="1"/><circle cx="{f(hx+18)}" cy="{f(hy-6)}" r="2.6" fill="#E03A2E"/>')
    if c.get("flowerhair"):
        o.append("".join(f'<circle cx="{f(hx-26+i*5)}" cy="{f(hy-6-i*5)}" r="4.4" fill="{("#FFFDF4","#F7A8BC")[i%2]}" stroke="#C98A9A" stroke-width=".6"/>' for i in range(5)))
    if c.get("starhair"):
        o.append(f'<path transform="translate({f(hx+2)} {f(hy-42)})" d="M0 -14 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z" fill="#FFF3B0" stroke="{GOLD}" stroke-width="1.2"/>')
F.head_human = head_human

# ---------------------------------------------------------------- figure extras
_n = [0]
_figure = F.figure
def extra_arms(c, n, items):
    skin, line = c["skin"], F.SKIN_LINE.get(c["skin"], "#5A3A22")
    out = []
    angs = {2: ((-160, 0), (-20, 1)), 4: ((-150, 0), (170, 0), (-30, 1), (10, 1))}[n]
    for i, (ang, side) in enumerate(angs):
        a = math.radians(ang)
        cx = -16 if side == 0 else 16
        ex, ey = cx + math.cos(a) * 78, -140 + math.sin(a) * 66
        d = f"M{f(cx)} -138 Q{f((cx+ex)/2)} {f((-138+ey)/2+14)} {f(ex)} {f(ey)}"
        out.append(f'<path d="{d}" fill="none" stroke="{line}" stroke-width="14" stroke-linecap="round"/><path d="{d}" fill="none" stroke="url(#{skin})" stroke-width="11" stroke-linecap="round"/>' + items(i, ex, ey))
    return "".join(out)

def figure(name, x, y, s=1.0, pose="stand", flip=False, lower=None, extra=None, holding=None):
    c = F.CAST.get(name, {})
    if name == "ardhanari":
        _n[0] += 1
        i, k = _n[0], s
        kw = dict(pose=pose, flip=False, lower=lower)
        L = _figure("parvati", x, y, s, **kw); Rr = _figure("shiva", x, y, s, **kw)
        return (f'<clipPath id="ah{i}a"><rect x="{f(x-300*k)}" y="{f(y-420*k)}" width="{f(303*k)}" height="{f(480*k)}"/></clipPath><clipPath id="ah{i}b"><rect x="{f(x+3*k)}" y="{f(y-420*k)}" width="{f(300*k)}" height="{f(480*k)}"/></clipPath>'
                f'<circle cx="{f(x)}" cy="{f(y-150*k)}" r="{f(190*k)}" fill="url(#light3)"/><g clip-path="url(#ah{i}a)">{L}</g><g clip-path="url(#ah{i}b)">{Rr}</g>')
    if c.get("hips") and pose == "stand":
        pose = "hips"
    if pose == "garland":
        pose, holding = "give", "garland"
    h3 = c.get("holding3")
    mine = None
    if holding in ("staff", "vel", "tanpura", "scroll", "ladle", "broom", "lamp", "spade", "veena"):
        mine, holding = holding, "none"
    elif h3 and holding is None and pose in ("stand", "give", "bless", "point"):
        mine = h3
    if mine in ("staff", "vel", "spade") and pose == "stand":
        pose = "spear"
    if mine in ("ladle", "lamp") and pose == "stand":
        pose = "give"
    out = _figure(name, x, y, s, pose=pose, flip=flip, lower=lower, extra=extra, holding=holding)
    if not c:
        return out
    k = s * c.get("scale", 1)
    low = lower or ("walk" if pose == "walk" else "stand")
    dy = {"kneel": 46, "sit": 82}.get(low, 0)
    pre, post = [], []
    hand = arms_for("stand" if pose == "walk" else pose)[1][2]
    hx, hy = hand[0], hand[1] + dy
    if mine == "staff":
        post.append(f'<line x1="{hx+4}" y1="{hy-96}" x2="{hx+4}" y2="0" stroke="#7A4A20" stroke-width="6" stroke-linecap="round"/><circle cx="{hx+3}" cy="{hy}" r="7" fill="url(#{c["skin"]})"/>')
    if mine == "vel":
        post.append(f'<line x1="{hx+4}" y1="{hy-110}" x2="{hx+4}" y2="0" stroke="url(#goldh)" stroke-width="5"/><path d="M{hx+4} {hy-176} q20 34 0 62 q-20 -28 0 -62z" fill="#F4F8FF" stroke="#8A96A8" stroke-width="2"/><circle cx="{hx+4}" cy="{hy-150}" r="34" fill="url(#light3)"/><path d="M{hx+4} {hy-176} q20 34 0 62 q-20 -28 0 -62z" fill="none" stroke="{GOLD}" stroke-width="2"/><circle cx="{hx+3}" cy="{hy}" r="7" fill="url(#{c["skin"]})"/>')
    if mine == "spade":
        post.append(f'<line x1="{hx+4}" y1="{hy-60}" x2="{hx+4}" y2="-14" stroke="#7A4A20" stroke-width="5"/><path d="M{hx-10} -22 h28 q2 24 -14 30 q-16 -6 -14 -30z" fill="#9AA4AE" stroke="#4A5058" stroke-width="2"/>')
    if mine == "tanpura":
        yy = -110 + dy
        post.append(f'<g transform="rotate(24 -6 {yy})"><rect x="-10" y="{yy-120}" width="8" height="150" fill="#A9561E" stroke="#5E2A10"/><ellipse cx="-6" cy="{yy+44}" rx="25" ry="29" fill="#C9762E" stroke="#5E2A10" stroke-width="2.5"/><path d="M-8 {yy-110} v150 M-4 {yy-110} v150" stroke="#F2E6CF" stroke-width="1"/><circle cx="-6" cy="{yy+44}" r="6" fill="#5E2A10"/><path d="M-14 {yy-112} h16 M-14 {yy-104} h16" stroke="{GOLD}" stroke-width="3"/></g>')
    if mine == "veena":
        o = []; F.veena(o, 4, -112 + dy); post.append("".join(o))
    if mine == "scroll":
        post.append(f'<path d="M4 {-108+dy} h58 v30 h-58z" fill="#F7EBCF" stroke="#8A5A2A" stroke-width="2"/><path d="M12 {-100+dy} h42 M12 {-93+dy} h42 M12 {-86+dy} h30" stroke="#8A5A2A" stroke-width="1.6"/>')
    if mine == "ladle":
        post.append(f'<path d="M{hx-10} {hy-6} L{hx+46} {hy-34}" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/><path d="M{hx+36} {hy-32} q14 22 30 -8z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.6"/><path d="M{hx+40} {hy-34} q12 -10 24 -4" fill="#FFFDF0"/>')
    if mine == "broom":
        post.append(f'<line x1="{hx}" y1="{hy-30}" x2="{hx+34}" y2="-46" stroke="#7A4A20" stroke-width="5"/><path d="M{hx+26} -50 l18 4 l12 48 h-42z" fill="#D8B25A" stroke="#8A6A2A" stroke-width="1.6"/>')
    if mine == "lamp":
        post.append(f'<circle cx="{hx+6}" cy="{hy-16}" r="30" fill="url(#light3)"/><path d="M{hx-8} {hy-6} h28 q-4 12 -14 12 q-10 0 -14 -12z" fill="#B5562A" stroke="#5A2A10"/><path d="M{hx+6} {hy-6} q-7 -8 0 -20 q7 12 0 20z" fill="#FFB43C"/>')
    if c.get("tongue") and c.get("skulls"):
        post.append("".join(f'<circle cx="{f(-22+i*7.4)}" cy="{f(-136+dy+22*math.sin(i/6*math.pi)*1.6)}" r="5" fill="#F2EAD6" stroke="#7A6A4A" stroke-width=".9"/><circle cx="{f(-23.5+i*7.4)}" cy="{f(-137+dy+22*math.sin(i/6*math.pi)*1.6)}" r="1" fill="#2A1A10"/><circle cx="{f(-20.5+i*7.4)}" cy="{f(-137+dy+22*math.sin(i/6*math.pi)*1.6)}" r="1" fill="#2A1A10"/>' for i in range(7)))
    if c.get("arms4"):
        def it(i, ex, ey):
            if i == 0:
                return f'<path d="M{f(ex-4)} {f(ey)} q-20 -30 8 -62 q-2 30 12 40 q-2 16 -12 24z" fill="#DCE4EE" stroke="#5A6470" stroke-width="1.6"/>'
            return f'<circle cx="{f(ex)}" cy="{f(ey-8)}" r="9" fill="#F07A7A" stroke="#A8261E" stroke-width="1.4"/><circle cx="{f(ex)}" cy="{f(ey-8)}" r="3" fill="#FFE38A"/>'
        pre.append(f'<g transform="translate(0 {dy})">{extra_arms(c, 2, it)}</g>')
    if c.get("arms6"):
        cols = ["#DCE4EE", "#E2A92B", "#DCE4EE", "#C4211A"]
        pre.append(f'<g transform="translate(0 {dy})">' + extra_arms(c, 4, lambda i, ex, ey: f'<path d="M{f(ex)} {f(ey+6)} l{f(ex*.12)} -52" stroke="{cols[i]}" stroke-width="6" stroke-linecap="round"/><circle cx="{f(ex)}" cy="{f(ey)}" r="6" fill="url(#{c["skin"]})"/>') + '</g>')
    if c.get("belly") and low != "lie":
        post.append(f'<ellipse cx="4" cy="{-88+dy}" rx="27" ry="23" fill="url(#{c["skin"]})" stroke="{F.SKIN_LINE.get(c["skin"], "#5A3A22")}" stroke-width="1"/><circle cx="14" cy="{-82+dy}" r="2" fill="#5A3A22"/>')
    if c.get("kind") == "ganesha" and low not in ("lie", "fly"):
        hh = -178 + dy
        post.append(f'<path d="M14 {hh+4} q26 4 24 34 q-2 30 -22 38 q-16 4 -18 -10 q0 -10 10 -9 q-2 8 5 8 q10 -4 8 -26 q-2 -16 -14 -22z" fill="#F2C9A0" stroke="#8A5A3A" stroke-width="1.6"/>' + "".join(f'<path d="M{24+i} {hh+22+i*9} q7 2 12 0" stroke="#C98A5A" stroke-width="1.6" fill="none"/>' for i in range(4)) + f'<path d="M-26 {hh-14} q-26 26 -2 50 q22 -4 22 -36 q-6 -18 -20 -14z" fill="#F2C9A0" stroke="#8A5A3A" stroke-width="1.6"/><path d="M-22 {hh-4} q-14 18 0 30 q12 -6 12 -22z" fill="#F7A8A0"/>')
    if c.get("bones"):
        post.append("".join(f'<path d="M-17 {f(-128+dy+i*9)} q18 6 35 0" stroke="#8A7A56" stroke-width="3" fill="none"/>' for i in range(5)) + f'<path d="M1 {-134+dy} v52" stroke="#8A7A56" stroke-width="3"/>')
    if c.get("leg3"):
        pre.append(f'<path d="M-2 -70 L-34 -4" stroke="#5A3A22" stroke-width="13" stroke-linecap="round"/><path d="M-2 -70 L-34 -4" stroke="url(#{c["skin"]})" stroke-width="10" stroke-linecap="round"/><path d="M-42 0 h20" stroke="url(#{c["skin"]})" stroke-width="8" stroke-linecap="round"/>')
    if c.get("brick"):
        pre.append(f'<rect x="-44" y="-4" width="88" height="18" fill="#B5562A" stroke="#6A2A10" stroke-width="2"/>')
    if c.get("baskethead"):
        post.append('<ellipse cx="4" cy="-222" rx="52" ry="18" fill="#B8862A" stroke="#6A4A10" stroke-width="2.4"/><circle cx="4" cy="-238" r="46" fill="url(#light3)"/><ellipse cx="4" cy="-230" rx="38" ry="10" fill="#F2E6CF"/><path d="M-20 -232 q24 -18 44 0z" fill="url(#cloth-y)"/><circle cx="26" cy="-240" r="11" fill="url(#sk-rama)" stroke="#2A3A6A"/><path d="M20 -250 q6 -8 12 0" stroke="url(#gold)" stroke-width="3" fill="none"/>'
                    f'<path d="M22 -142 Q54 -170 46 -216" stroke="{F.SKIN_LINE["sk-wheat"]}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M22 -142 Q54 -170 46 -216" stroke="url(#sk-wheat)" stroke-width="11" fill="none" stroke-linecap="round"/>')
    tr = f'<g transform="translate({f(x)} {f(y)}) scale({f(-k if flip else k)} {f(k)})">'
    if low in ("lie", "fly"):
        pre, post = [], []
    res = (tr + "".join(pre) + "</g>" if pre else "") + out + (tr + "".join(post) + "</g>" if post else "")
    if c.get("carry2"):
        res = _figure("kunti", x - 40, y - 150 * k, s * .62, lower="sit", pose="anjali", flip=flip) + res + _figure("yudhi_young", x + 46, y - 150 * k, s * .6, lower="sit", flip=flip)
    return res
F.figure = C.figure = K.F.figure = figure

# ---------------------------------------------------------------- little drawing helpers
g = K2.g
def el(x, y, rx, ry, fill, st=None, sw=2, extra=""):
    return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}"' + (f' stroke="{st}" stroke-width="{sw}"' if st else "") + f'{extra}/>'
def pa(d, fill="none", st=None, sw=2, extra=""):
    return f'<path d="{d}" fill="{fill}"' + (f' stroke="{st}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if st else "") + f'{extra}/>'
def glow(x, y, r):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="url(#light3)"/>'
def flame(x, y, s=1.0):
    return pa(f"M{f(x)} {f(y)} q{f(-18*s)} {f(-20*s)} {f(-4*s)} {f(-52*s)} q{f(4*s)} {f(16*s)} {f(10*s)} {f(18*s)} q{f(4*s)} {f(-12*s)} {f(2*s)} {f(-24*s)} q{f(18*s)} {f(26*s)} {f(-8*s)} {f(58*s)}z", "url(#fire)")
def diya(x, y, s=1.0):
    return glow(x, y - 14 * s, 34 * s) + pa(f"M{f(x-16*s)} {f(y-6*s)} h{f(32*s)} q{f(-4*s)} {f(14*s)} {f(-16*s)} {f(14*s)} q{f(-12*s)} 0 {f(-16*s)} {f(-14*s)}z", "#B5562A", "#5A2A10", 1.6) + pa(f"M{f(x)} {f(y-6*s)} q{f(-8*s)} {f(-9*s)} 0 {f(-23*s)} q{f(8*s)} {f(14*s)} 0 {f(23*s)}z", "#FFB43C", "#E0701A", 1)
def bowl(x, y, r, col="url(#gold)", st="#7A5A10", fill=None):
    return (el(x, y - r * .55, r, r * .28, fill or "#5A3A10", st, 2) if fill else "") + pa(f"M{f(x-r)} {f(y-r*.6)} q{f(r*.1)} {f(r*.75)} {f(r)} {f(r*.75)} q{f(r*.9)} 0 {f(r)} {f(-r*.75)}z", col, st, 2) + (el(x, y - r * .6, r, r * .26, fill, st, 2) if fill else "")
def figs(o, *a):
    for name, x, y, s, kw in a:
        o.append(F.figure(name, x, y, s, **kw))
def rnd(*k):
    return random.Random(zlib.crc32(repr(k).encode()))

def quad(o, x, y, s, flip, body, st, hump=False, horns="#C9A050", cloth=False, lying=False, spot=None):
    o.append(g(x, y, s, flip) +
             (pa("M-112 -72 q-22 20 -10 60", None or "none", st, 5) + el(-124, -8, 5, 9, st)) +
             ("" if lying else "".join(pa(f"M{lx} -40 l{d} 40", "none", st, 19) + pa(f"M{lx} -40 l{d} 38", "none", body, 15) for lx, d in ((-84, -4), (-56, 4), (44, -3), (70, 4)))) +
             pa("M-114 -70 q0 -46 56 -46 " + ("q40 0 66 -4 q18 -34 40 -4 " if hump else "q60 0 100 0 ") + "q34 6 40 40 q4 40 -30 50 q-90 12 -190 2 q-38 -8 -42 -38z", body, st, 3) +
             pa("M70 -100 q20 -40 56 -38 q26 4 34 28 q8 18 -8 22 q-20 6 -34 0 q-10 20 -30 30z", body, st, 3) +
             pa("M106 -136 q-10 -22 4 -38 M128 -138 q14 -14 10 -34", "none", horns, 7) + pa("M96 -128 q-24 -2 -28 12 q16 8 28 -2z", body, st, 2) +
             '<circle cx="128" cy="-118" r="4.4" fill="#1A0E06"/>' + el(154, -100, 8, 9, "#F0C8B8", st, 1.6) +
             (el(-50, -86, 26, 16, spot) + el(20, -60, 22, 14, spot) if spot else "") +
             (pa("M-60 -114 q44 -8 84 0 l4 56 q-48 10 -92 0z", "url(#cloth-r)", "url(#gold)", 4) + "".join(f'<circle cx="{-46+i*20}" cy="-70" r="4" fill="{GOLD}"/>' for i in range(4)) + pa("M78 -66 q16 22 40 6", "none", GOLD, 5) + el(100, -54, 7, 8, "url(#gold)", "#7A5A10", 1.4) if cloth else "") +
             (pa("M-100 -28 q-10 24 30 26 h40 M60 -30 q50 10 46 28 h-60", "none", st, 18) + pa("M-100 -28 q-10 24 30 26 h40 M60 -30 q50 10 46 28 h-60", "none", body, 13) if lying else "") + '</g>')

def boar(o, x, y=620, s=1.0, flip=False, col="#4A3A32"):
    o.append(g(x, y, s, flip) + "".join(pa(f"M{lx} -30 v30", "none", col, 14) for lx in (-60, -34, 30, 52)) +
             pa("M-92 -50 q4 -50 70 -52 q70 -2 100 26 q30 6 40 26 q-4 16 -26 14 q-20 20 -60 22 h-90 q-34 -8 -34 -36z", col, "#1E140E", 3) +
             "".join(pa(f"M{-70+i*14} {-94-(i%2)*4} l4 -14 l6 14z", "#2A1E18") for i in range(9)) + pa("M54 -84 l-4 -20 l18 12z", col, "#1E140E", 2) +
             pa("M92 -44 q12 -2 12 -20", "none", "#FFF7E6", 6) + '<circle cx="74" cy="-62" r="4" fill="#E8C040"/>' + el(116, -48, 6, 8, "#8A6A5A", "#1E140E", 1.6) + '</g>')

def swan(o, x, y=560, s=1.0, flip=False, gold=False):
    b, st = ("url(#gold)", "#7A5A10") if gold else ("#FFFFFF", "#8A96A8")
    o.append((glow(x, y - 50 * s, 110 * s) if gold else "") + g(x, y, s, flip) + pa("M-70 -20 q-30 -20 -34 -44 q30 12 60 10 q50 -6 76 14 q10 -34 -6 -62 q-10 -30 14 -40 q24 -4 28 16 q-20 0 -20 10 q16 40 4 76 q-14 40 -60 42 q-46 2 -62 -22z", b, st, 3) +
             pa("M-54 -34 q30 -30 74 -10 q-20 26 -74 10z", b, st, 2) + pa("M66 -126 l24 6 l-22 6z", "#F08A24", st, 1.4) + '<circle cx="54" cy="-128" r="3.4" fill="#111"/></g>')

def bird(o, x, y, s, col, beak="#E2A92B", flip=False, crest=None, tail=None):
    o.append(g(x, y, s, flip) + (tail or "") + pa("M-34 -18 q0 -26 32 -28 q26 0 34 20 q-6 26 -34 26 q-26 0 -32 -18z", col, "#2A1A10", 2) + f'<circle cx="26" cy="-46" r="13" fill="{col}" stroke="#2A1A10" stroke-width="2"/>' + pa("M37 -48 l16 4 l-15 5z", beak, "#2A1A10", 1) +
             '<circle cx="30" cy="-49" r="2.8" fill="#111"/>' + (crest or "") + pa("M-24 -26 q20 -12 34 4 q-16 14 -34 -4z", "#00000022") + pa("M-4 0 v14 M8 0 v14", "none", "#C48A2A", 3) + '</g>')

def dog(o, x, y=620, s=1.0, flip=False, mode="sit"):
    col, st = "#E0B45A", "#6A4A1A"
    if mode == "run":
        o.append(g(x, y, s, flip) + pa("M-70 -50 l-40 26 M-60 -44 l-20 38 M50 -44 l36 28 M40 -40 l14 34", "none", st, 14) + pa("M-70 -50 l-40 26 M-60 -44 l-20 38 M50 -44 l36 28 M40 -40 l14 34", "none", col, 10) +
                 pa("M-80 -56 q-34 -10 -40 -34", "none", col, 8) + pa("M-84 -52 q10 -26 70 -24 q60 -2 74 -16 q10 -20 30 -18 q20 2 34 22 q-6 12 -26 10 q-10 24 -40 32 q-60 14 -104 10 q-30 -2 -38 -16z", col, st, 3) + pa("M76 -90 l-14 -22 l22 10z", col, st, 2) +
                 '<circle cx="98" cy="-88" r="3.6" fill="#111"/>' + "".join(el(126 + (i % 2) * 6, -76 + i * 6, 20, 5, "#EBCB94", "#8A5A2A", 1.4) for i in range(4)) + '</g>')
    else:
        o.append(g(x, y, s, flip) + pa("M-50 -8 q-40 4 -44 -28", "none", col, 8) + pa("M-54 0 q-6 -60 40 -80 q30 -6 40 20 q10 34 10 60z", col, st, 3) + pa("M26 -50 v48 M8 -46 v46", "none", st, 13) + pa("M26 -50 v46 M8 -46 v44", "none", col, 9) +
                 pa("M-4 -84 q4 -34 36 -34 q20 2 36 24 q-2 12 -22 12 q-8 14 -28 16z", col, st, 3) + pa("M8 -112 l-14 -14 l-4 24z M26 -116 l-2 -20 l16 18z", col, st, 2) + '<circle cx="40" cy="-100" r="3.6" fill="#111"/>' + el(67, -94, 5, 4, "#111") + '</g>')

def lingam(o, x, y=622, tear=False, small=False):
    K2.lingam(o, x, y, glow=False)
    o.append(pa(f"M{x-20} {y-96} q9 -8 18 0 q-9 8 -18 0z M{x+4} {y-96} q9 -8 18 0 q-9 8 -18 0z", "#FFF", "#111", 1) + f'<circle cx="{x-11}" cy="{y-96}" r="3" fill="#111"/><circle cx="{x+13}" cy="{y-96}" r="3" fill="#111"/>' if tear else "")
    if tear:
        o.append(pa(f"M{x+13} {y-90} q-4 14 0 30 q6 -14 0 -30z", "#E03A2E"))

def tree_base(o, x, y, s):
    o.append(g(x, y, s) + pa("M-12 0 q4 -40 -4 -70 h26 q-8 30 -4 70z", "#7A4A20", "#3A2210", 2) + "".join(el(dx, dy, r, r * .8, "#2F7A3A", "#1A4A20", 2) for dx, dy, r in ((-36, -90, 34), (34, -92, 36), (0, -122, 40), (0, -84, 34))) + "".join(f'<circle cx="{-46+i*15}" cy="{-84-(i%3)*20}" r="4" fill="#8FD06A"/>' for i in range(7)) + '</g>')

def scales(o, up=False):
    a = -26 if up else 26                       # up: Krishna's pan rises
    lx, rx, ly, ry = 390, 790, (330 if up else 470), (560 if up else 430)
    o.append(pa("M590 622 V190", "none", "#6A4A10", 26) + pa("M590 622 V190", "none", GOLD, 18) + pa("M500 624 h180 l-20 -26 h-140z", "url(#gold)", "#6A4A10", 3) +
             pa(f"M390 {190+a*-1*-1 if up else 230} L790 {216 if up else 178}", "none", "#6A4A10", 20) + pa(f"M390 {164 if up else 230} L790 {216 if up else 178}", "none", GOLD, 13) + '<circle cx="590" cy="196" r="20" fill="url(#gold)" stroke="#6A4A10" stroke-width="3"/>')
    for x, ty, py in ((390, 164 if up else 230, 372 if up else 488), (790, 216 if up else 178, 590 if up else 494)):
        o.append(pa(f"M{x} {ty} L{x-104} {py} M{x} {ty} L{x+104} {py}", "none", "#8A5A10", 4) + pa(f"M{x-114} {py} h228 q-14 40 -114 42 q-100 -2 -114 -42z", "url(#gold)", "#6A4A10", 3))

def heap(o, x, y=620, s=1.0, cols=("#FFD25A", "#F2B22E", "#C4211A", "#3F9D5A", "#3B6FC0", "#FFF6D0")):
    r = rnd("heap", x)
    o.append(g(x, y, s) + glow(0, -50, 170) + pa("M-130 0 q30 -60 70 -90 q50 -50 100 -8 q60 40 92 98z", "url(#gold)", "#8A5A10", 3) +
             "".join((lambda px, py: f'<circle cx="{f(px)}" cy="{f(py)}" r="{f(r.uniform(5,10))}" fill="{r.choice(cols)}" stroke="#7A5A10" stroke-width="1"/>')(r.uniform(-105, 105), -r.uniform(2, 60)) for _ in range(34)) +
             pa("M-20 -112 l8 -26 l10 14 l8 -20 l8 20 l10 -14 l6 26z", "url(#gold)", "#8A5A10", 2) + '</g>')

def baby(o, x, y, s=1.0, skin="sk-fair", cloth=Y, crown=False):
    o.append(g(x, y, s) + pa("M-40 0 q-6 -26 26 -30 q40 -6 52 14 q0 16 -14 18z", f"url(#{cloth})", "#8A5A10", 2) + f'<circle cx="38" cy="-22" r="15" fill="url(#{skin})" stroke="#5A3A22" stroke-width="1.6"/>' + pa("M26 -30 q10 -14 24 -4", "none", "#1E120A", 5) + '<circle cx="42" cy="-22" r="1.8" fill="#111"/>' + pa("M42 -14 q4 3 8 0", "none", "#B3261E", 1.8) + '</g>')

def cradle(o, x, n=1, y=622):
    wd = 86 + n * 26
    o.append(pa(f"M{x-wd-14} {y} L{x-wd+10} {y-170} M{x-wd+34} {y} L{x-wd+10} {y-170} M{x+wd+14} {y} L{x+wd-10} {y-170} M{x+wd-34} {y} L{x+wd-10} {y-170} M{x-wd+10} {y-170} H{x+wd-10}", "none", "#7A4A20", 9) +
             pa(f"M{x-wd+30} {y-168} L{x-wd+26} {y-80} M{x+wd-30} {y-168} L{x+wd-26} {y-80}", "none", GOLD, 4) + (glow(x, y - 90, 110)))
    for i in range(n):
        baby(o, x - (n - 1) * 27 + i * 54 - 10, y - 74, .72, ("sk-rama" if i == 0 else "sk-fair"), (Y, B, R, G)[i])
    o.append(pa(f"M{x-wd+12} {y-86} h{2*wd-24} q-8 52 -{wd-12} 54 q-{wd-20} -2 -{wd-12} -54z", "url(#wood)", "#4A2A10", 3) + pa(f"M{x-wd+18} {y-70} h{2*wd-36}", "none", GOLD, 4))

def village(o, tod, rng):
    S.sky(o, tod, rng); S.hills(o, tod, 440); S.ground(o, tod, rng, 470)
    for x, s in ((60, .6), (1150, .62)):
        S.tree(o, x, 500, s, "mango", tod, rng)
    for x in (200, 350, 900):
        K.hut_poor(o, x, 496) if False else o.append(f'<g transform="translate({x} 500) scale(.6)"><rect x="-80" y="-90" width="160" height="90" fill="#C99A6A" stroke="#6A4A2A" stroke-width="2"/><path d="M-104 -84 L0 -166 L104 -84Z" fill="#B8A05A" stroke="#6A5A2A" stroke-width="2"/><rect x="-18" y="-60" width="36" height="60" fill="{"#FFD25A" if tod in ("night","dusk") else "#5A3A1A"}"/></g>')
    o.append(pa("M420 700 Q560 560 540 500 L640 500 Q700 580 800 700z", "#E8C890", None, 0, ' opacity=".55"'))

def cave(o, tod, rng):
    o.append('<rect width="1200" height="700" fill="#2A2230"/>' + pa("M0 0 H1200 V700 H0z", "#3A2E3E") + el(600, 330, 520, 300, "#4E4054") + el(600, 360, 380, 220, "#665468", None, 0, ' opacity=".8"') +
             "".join(pa(f"M{x} 0 l{w_} {h} l{w_} -{h}z", "#241C2A") for x, w_, h in ((40, 30, 120), (160, 24, 70), (300, 20, 50), (780, 22, 60), (930, 28, 100), (1070, 32, 130))) + pa("M0 560 Q300 530 600 552 T1200 546 V700 H0z", "#54444E") +
             "".join(el(rng.uniform(0, 1200), rng.uniform(580, 690), rng.uniform(14, 40), rng.uniform(6, 14), "#463844") for _ in range(16)) + pa("M0 700 V120 q90 160 70 330 q-10 130 40 250z M1200 700 V140 q-90 150 -70 320 q10 120 -40 240z", "#241C2A"))

def prison(o, tod, rng):
    o.append('<rect width="1200" height="700" fill="#3A3A48"/>' + "".join(f'<rect x="{(i%10)*130-(60 if (i//10)%2 else 0)}" y="{(i//10)*64}" width="126" height="60" fill="{("#4A4A5A","#454556","#505062")[i%3]}" stroke="#2A2A36" stroke-width="3"/>' for i in range(80)) + '<path d="M0 560 H1200 V700 H0z" fill="#55505A"/>' +
             '<rect x="520" y="90" width="160" height="150" rx="70" fill="#12183A" stroke="#22222C" stroke-width="8"/><circle cx="636" cy="140" r="18" fill="#F4F0E0"/><circle cx="560" cy="170" r="3" fill="#FFF"/><circle cx="590" cy="130" r="2.4" fill="#FFF"/>' + "".join(f'<rect x="{546+i*32}" y="92" width="9" height="146" fill="#22222C"/>' for i in range(4)) +
             "".join(diya(x, 330) for x in (120, 1080)))

def lac(o, tod, rng, burning=False):
    S.sky(o, tod, rng); S.hills(o, tod, 450); S.ground(o, tod, rng, 480)
    o.append('<rect x="230" y="210" width="740" height="300" fill="#C9663A" stroke="#6A2A10" stroke-width="5"/>' + pa("M190 214 L600 60 L1010 214z", "#A8421E", "#6A2A10", 5) + "".join(f'<rect x="{270+i*120}" y="260" width="66" height="{250 if i==2 else 120}" rx="30" fill="{"#FFB43C" if burning else "#5A2410"}" stroke="{GOLD}" stroke-width="4"/>' for i in range(6)) + "".join(pa(f"M{240+i*46} 212 q8 24 16 0z", "#E88A4A") for i in range(16)) + "".join(f'<rect x="{x}" y="214" width="26" height="296" fill="#E09A5A" stroke="#6A2A10" stroke-width="3"/>' for x in (232, 360, 600, 840, 944)))
    if burning:
        for i in range(17):
            o.append(flame(200 + i * 50, 230 + (i % 3) * 20, 1.8 + (i % 4) * .5) + (flame(240 + i * 46, 520, 1.6 + (i % 3) * .4) if i % 2 else ""))
        o.append('<rect width="1200" height="700" fill="#FF6A1A" opacity=".14"/>' + "".join(el(300 + i * 130, 60 - (i % 2) * 20, 80, 34, "#2A1A1A", None, 0, ' opacity=".5"') for i in range(6)))

_bg = C.background
def background(o, setting, tod, rng, props):
    fn = {"village": village, "cave": cave, "prison": prison, "lac_palace": lac, "lac_burning": lambda a, b, c: lac(a, b, c, True)}.get(setting)
    return fn(o, tod, rng) if fn else _bg(o, setting, tod, rng, props)
C.background = background

# ---------------------------------------------------------------- props
def y_(a, d):
    return K2.opt(a, "y", d)

def shesha(o, x, y, s=1.0, hood=True):
    o.append(g(x, y, s) + "".join(pa(f"M{-210+i*8} {20+i*22} q210 {50-i*6} {420-i*16} 0", "none", ("#2E5A7A", "#4A86A8", "#2E5A7A")[i], 30) for i in range(3)) + pa("M-196 30 q190 46 386 0", "none", "#8FC4D8", 5, ' stroke-dasharray="12 12"') +
             ("".join(pa(f"M-170 10 q{-40+i*4} -90 {-66+i*26} {-190+abs(i-3)*12}", "none", "#2E5A7A", 16) + el(-236 + i * 26, -186 + abs(i - 3) * 12, 17, 27, "#4A86A8", "#1A3A52", 2) + el(-236 + i * 26, -180 + abs(i - 3) * 12, 8, 14, "#F2D88A") + f'<circle cx="{-240+i*26}" cy="{-198+abs(i-3)*12}" r="2" fill="#C4211A"/><circle cx="{-232+i*26}" cy="{-198+abs(i-3)*12}" r="2" fill="#C4211A"/>' for i in range(7)) if hood else "") + '</g>')

def umbrella_snake(o, x):
    o.append(pa(f"M{x-170} 640 q-70 -120 -30 -300 q20 -80 90 -110", "none", "#1A3A52", 40) + pa(f"M{x-170} 640 q-70 -120 -30 -300 q20 -80 90 -110", "none", "#4A86A8", 32) +
             "".join(el(x - 96 + i * 32, 214 - (24 if 0 < i < 6 else 0) - (14 if 1 < i < 5 else 0), 26, 42, "#4A86A8", "#1A3A52", 3) + el(x - 96 + i * 32, 226 - (24 if 0 < i < 6 else 0) - (14 if 1 < i < 5 else 0), 12, 22, "#F2D88A") + "".join(f'<circle cx="{x-96+i*32+d}" cy="{200-(24 if 0<i<6 else 0)-(14 if 1<i<5 else 0)}" r="3" fill="#C4211A"/>' for d in (-7, 7)) for i in range(7)))

def three_deities(o, x):
    o.append(f'<rect x="{x-250}" y="560" width="500" height="50" fill="url(#gold)" stroke="#7A5A10" stroke-width="4"/>' + pa(f"M{x-270} 560 V240 Q{x} 90 {x+270} 240 V560", "none", GOLD, 16) + glow(x, 400, 280))
    for dx, face, eye, s in ((-150, "#FFF8EC", "#1A1A1A", 1.0), (0, "#F2B22E", "#1A1A1A", .78), (150, "#22222A", "#1A1A1A", 1.0)):
        o.append(g(x + dx, 560, s) + pa("M-62 0 q-10 -100 0 -130 h124 q10 30 0 130z", face, "#5A3A10", 3) + pa("M-62 -90 h-34 v26 h34z M62 -90 h34 v26 h-34z", face, "#5A3A10", 3) + pa("M-66 -128 q0 -110 66 -112 q66 2 66 112 q-66 20 -132 0z", face, "#5A3A10", 3) +
                 "".join(f'<circle cx="{e}" cy="-172" r="24" fill="#C4211A"/><circle cx="{e}" cy="-172" r="20" fill="#FFF"/><circle cx="{e}" cy="-172" r="11" fill="{eye}"/>' for e in (-28, 28)) + pa("M-26 -134 q26 24 52 0", "none", "#C4211A", 7) + pa("M0 -232 v24 M-8 -228 q8 20 16 0", "none", "#FFF" if face != "#FFF8EC" else "#C4211A", 4) +
                 pa("M-50 -236 l10 -44 l16 22 l10 -34 l14 34 l14 -34 l10 34 l16 -22 l10 44z", "url(#gold)", "#7A5A10", 2.4) + pa("M-60 -110 q60 70 120 0", "none", "#F08A24", 10, ' stroke-dasharray="1 13"') + pa("M-62 -40 h124 v40 h-124z", "url(#cloth-y)", "#C4211A", 3) + '</g>')

def ratha(o, x):
    o.append(pa(f"M{x-190} 540 h380 v-50 h-380z", "url(#cloth-r)", "#6A1A10", 4) + "".join(f'<circle cx="{x-140+i*93}" cy="570" r="44" fill="#8A5A2A" stroke="#4A2A10" stroke-width="6"/>' + "".join(pa(f"M{x-140+i*93} 570 l{f(38*math.cos(k*math.pi/4))} {f(38*math.sin(k*math.pi/4))}", "none", GOLD, 4) for k in range(8)) + f'<circle cx="{x-140+i*93}" cy="570" r="9" fill="url(#gold)"/>' for i in range(4)) +
             "".join(f'<rect x="{x+d}" y="330" width="16" height="160" fill="url(#gold)" stroke="#7A5A10"/>' for d in (-150, -60, 44, 134)) + pa(f"M{x-180} 332 Q{x-110} 180 {x} 80 Q{x+110} 180 {x+180} 332z", "url(#cloth-r)", GOLD, 6) + "".join(pa(f"M{x-180+i*30} 332 Q{x} {200} {x} 84", "none", GOLD if i % 2 else "#FFD97A", 7, ' opacity=".7"') for i in range(13)) + pa(f"M{x} 80 v-40 l34 12 l-34 12", "#C4211A", "#7A5A10", 3) + pa(f"M{x-190} 540 Q{x-300} 580 {x-400} 600", "none", "#C9A050", 8))

def tiny_krishna(o, x, y, s=.34):
    o.append(glow(x, y - 40, 60)); o.append(F.figure("krishna_child", x, y, s * 1.5))

def altar(o, x, y=622):
    o.append(pa(f"M{x-80} {y} h160 v-46 h-160z M{x-60} {y-46} h120 v-34 h-120z", "url(#wood)", "#4A2A10", 3) + pa(f"M{x-76} {y-80} V{y-250} Q{x} {y-330} {x+76} {y-250} V{y-80}", "none", GOLD, 9) + glow(x, y - 170, 110) + "".join(f'<circle cx="{x-60+i*20}" cy="{y-82}" r="7" fill="{("#F7A43D","#C4211A","#FFF3E0")[i%3]}"/>' for i in range(7)))
    o.append(F.figure("krishna_child", x, y - 82, .95))
    o.append(diya(x - 60, y - 48, .7) + diya(x + 60, y - 48, .7))

def well(o, x, y=622):
    o.append(el(x, y - 70, 92, 24, "#7A6A5A", "#3A2E24", 4) + pa(f"M{x-92} {y-70} v66 q90 40 184 0 v-66 q-92 40 -184 0z", "#9A8A76", "#3A2E24", 4) + el(x, y - 72, 72, 16, "#9CCBEA", "#3A2E24", 2) + "".join(pa(f"M{x-80+i*40} {y-42+(i%2)*14} h30", "none", "#6A5A48", 3) for i in range(5)) + pa(f"M{x-86} {y-70} V{y-230} M{x+86} {y-70} V{y-230} M{x-100} {y-230} H{x+100}", "none", "#7A4A20", 10) + pa(f"M{x+20} {y-228} V{y-130}", "none", "#C9A050", 4) + el(x - 14, y - 74, 13, 7, "#F2C9A0") + el(x + 14, y - 74, 13, 7, "#6F8FD0"))

def feast(o, x=600, y=600, wd=470):
    r = rnd("feast", wd)
    o.append(pa(f"M{x-wd} {y-46} h{2*wd} l20 46 h-{2*wd+40}z", "url(#cloth-r)", GOLD, 5))
    for i in range(int(wd / 34)):
        px = x - wd + 40 + i * 68
        if px > x + wd - 30: break
        k = i % 4
        o.append([bowl(px, y - 40, 28, fill="#F2B22E"), el(px, y - 50, 34, 10, "url(#gold)", "#7A5A10") + "".join(f'<circle cx="{px-20+j*10}" cy="{y-60-(j%2)*9}" r="8" fill="#F2A23A" stroke="#B86A10"/>' for j in range(5)),
                  "".join(el(px, y - 48 - j * 8, 30, 7, "#EBCB94", "#8A5A2A", 1.4) for j in range(6)), bowl(px, y - 40, 26, fill="#FFFDF0")][k])

def mongoose(o, x, y=620, s=1.0):
    o.append(g(x, y, s) + glow(30, -30, 90) + pa("M-60 -16 q-60 0 -84 -30 q40 0 88 4z", "#8A6A4A", "#3A2A1A", 2) + pa("M-70 -4 q0 -36 50 -38 q40 -2 60 -14 q20 -20 44 -8 q14 12 24 18 q-6 12 -30 10 q-20 24 -50 30z", "#8A6A4A", "#3A2A1A", 2.4) + pa("M-14 -42 q36 0 54 -14 q20 -20 44 -8 q14 12 24 18 q-6 12 -30 10 q-20 24 -50 32 h-42z", "url(#gold)", "#8A5A10", 2.4) +
             pa("M-50 -4 v10 M-30 -4 v10 M20 -4 v10 M40 -4 v10", "none", "#3A2A1A", 6) + '<circle cx="86" cy="-54" r="3.4" fill="#111"/>' + el(107, -46, 4, 3, "#111") + pa("M62 -66 q2 -10 12 -6z", "#C99A4A", "#3A2A1A", 1.6) + '</g>')

def dry(o):
    r = rnd("dry")
    o.append('<rect x="0" y="470" width="1200" height="230" fill="#C9A06A" opacity=".85"/>' + "".join(pa((lambda X, Yy: f"M{X:.0f} {Yy:.0f} l{r.uniform(20,60):.0f} {r.uniform(-14,14):.0f} l{r.uniform(10,40):.0f} {r.uniform(-20,20):.0f} m-30 0 l{r.uniform(-20,20):.0f} 24")(r.uniform(0, 1150), r.uniform(500, 690)), "none", "#7A5A34", 3) for _ in range(46)) + "".join(pa(f"M{x} 520 q4 -60 -4 -110 M{x} 460 l-34 -36 M{x-2} 440 l30 -34", "none", "#6A4A2A", 9) for x in (70, 1130)))

def wheat(o):
    o.append('<rect x="0" y="470" width="1200" height="90" fill="#C9B84A"/>' + "".join(pa(f"M{x} 560 q-3 -40 {(x%5)-2} -74", "none", "#8FA03A", 3) + "".join(el(x + (x % 5) - 2 + (4 if j % 2 else -4), 488 + j * 6, 4, 6, "#F2C23A") for j in range(5)) for x in range(8, 1200, 17)))

def rays(o, x=600, y=120, col="#FFE38A"):
    o.append("".join(pa(f"M{x} {y} L{f(x+1100*math.cos(a))} {f(y+1100*math.sin(a))} L{f(x+1100*math.cos(a+.07))} {f(y+1100*math.sin(a+.07))}z", col, None, 0, ' opacity=".28"') for a in [i * .21 for i in range(30)]) + glow(x, y, 200))

def pillar_light(o, x=600):
    o.append(f'<rect x="{x-150}" y="0" width="300" height="700" fill="url(#beam3)" opacity=".55"/><rect x="{x-74}" y="0" width="148" height="700" fill="url(#beam3)"/>' + "".join(pa(f"M{x-60+i*24} 700 q{16 if i%2 else -16} -180 0 -350 q{-16 if i%2 else 16} -180 0 -350", "none", "#FFF", 2.4, ' opacity=".7"') for i in range(6)))

def flood(o):
    o.append('<path d="M0 480 Q200 440 400 480 T800 476 T1200 470 V700 H0z" fill="#2E5A8A"/>' + "".join(pa(f"M{x} {y} q30 -30 64 0 t64 0", "none", "#A8CCE8", 5, ' opacity=".7"') for x, y in ((40, 520), (260, 560), (500, 530), (760, 570), (960, 520), (120, 640), (420, 660), (820, 650), (1030, 620))) + pa("M420 700 Q500 560 600 540 Q700 560 780 700z", "#C9A06A", "#8A6A3A", 3))

def follow(o):
    o.append(pa("M0 380 Q240 420 330 520 Q420 600 640 600 Q780 600 800 640 Q700 690 480 690 Q180 690 60 560 Q20 480 0 470z", "url(#water)", "#5A9AC0", 3) + "".join(pa(f"M{x} {y} q18 -12 38 0", "none", "#FFF", 4, ' opacity=".8"') for x, y in ((90, 470), (180, 540), (300, 600), (420, 640), (560, 640), (680, 624), (250, 660))) + "".join(el(x, y, 15, 7, "#FFF", None, 0, ' opacity=".8"') for x, y in ((790, 630), (770, 612), (800, 646))))

def rope_swing(o, x):
    o.append(pa(f"M{x-60} 0 V430 M{x+60} 0 V430", "none", GOLD, 6) + "".join(f'<circle cx="{x+d}" cy="{y}" r="7" fill="{("#F7A43D","#C4211A")[(y//40)%2]}"/>' for d in (-60, 60) for y in range(40, 430, 40)) + pa(f"M{x-84} 426 h168 v22 h-168z", "url(#gold)", "#7A5A10", 3) + pa(f"M{x-76} 424 q76 -22 152 0z", "url(#cloth-r)"))

def gate(o, x):
    o.append(glow(x, 330, 330) + f'<rect x="{x-210}" y="200" width="60" height="420" fill="url(#gold)" stroke="#7A5A10" stroke-width="4"/><rect x="{x+150}" y="200" width="60" height="420" fill="url(#gold)" stroke="#7A5A10" stroke-width="4"/>' + pa(f"M{x-240} 206 Q{x} 20 {x+240} 206 v-30 Q{x} -30 {x-240} 176z", "url(#gold)", "#7A5A10", 4) + pa(f"M{x-150} 620 V230 Q{x} 110 {x+150} 230 V620z", "#FFF8DC", "#E2A92B", 4, ' opacity=".85"') + "".join(pa(f"M{x-200+i*36} 190 q18 26 36 0", "none", "#F08A24", 8, ' stroke-dasharray="1 9"') for i in range(11)) + "".join(f'<circle cx="{x+d}" cy="230" r="13" fill="{c}" stroke="#7A5A10" stroke-width="3"/>' for d, c in ((-180, "#C4211A"), (180, "#3B6FC0"))))

def altar_door(o, x, temple=False):
    o.append(f'<rect x="{x-110}" y="230" width="220" height="392" fill="#6A4422" stroke="url(#gold)" stroke-width="12"/>' + pa(f"M{x} 234 V622", "none", "#3A2210", 5) + "".join(f'<rect x="{x+dx}" y="{yy}" width="70" height="92" fill="none" stroke="#A8783A" stroke-width="4"/>' for dx in (-88, 18) for yy in (260, 376, 492)) + f'<circle cx="{x-14}" cy="440" r="8" fill="url(#gold)"/><circle cx="{x+14}" cy="440" r="8" fill="url(#gold)"/>')

def ganga_fall(o, x=620):
    o.append(pa(f"M{x-150} 0 Q{x-120} 120 {x-34} 190 Q{x} 214 {x+40} 190 Q{x+110} 120 {x+170} 0z", "#CDEBFA", None, 0, ' opacity=".9"') + "".join(pa(f"M{x-130+i*30} 0 Q{x-90+i*20} 110 {x-24+i*6} 196", "none", "#FFF", 4) for i in range(10)) + "".join(el(x - 60 + i * 24, 196 + (i % 2) * 12, 20, 12, "#FFF", None, 0, ' opacity=".85"') for i in range(6)))

def ganga_front(o, x=620):
    o.append(pa(f"M{x+24} 262 q60 60 40 160 q-20 110 60 210 h-70 q-40 -90 -26 -200 q8 -90 -24 -160z", "#CDEBFA", "#8AC0DC", 2, ' opacity=".9"') + pa(f"M{x+32} 290 q44 60 28 150 q-12 100 40 180", "none", "#FFF", 4))

def crack_ground(o):
    o.append("".join(pa(d, "none", "#1A1210", w_) for d, w_ in (("M600 640 L520 660 L440 640 L340 676 L220 660", 8), ("M600 640 L700 664 L790 646 L900 680 L1030 660", 8), ("M520 660 L500 696", 5), ("M790 646 L800 600 L850 570", 5), ("M340 676 L300 620", 5), ("M600 640 L610 700", 6))))

def rice(o, x, y=622, s=1.0):
    r = rnd("rice", x)
    o.append(g(x, y, s) + pa("M-150 0 q30 -110 100 -190 q50 -60 100 0 q70 80 100 190z", "#FFFDF4", "#C9BFA4", 3) + "".join(el(r.uniform(-90, 90), -r.uniform(6, 130), 5, 2.4, "#E8E0C8") for _ in range(50)) + el(0, 4, 176, 16, "#3F7D3A", "#1E4A1A", 3) + pa("M0 -218 v-34 l24 8 l-24 8", "#F08A24", "#7A4A20", 3) + '</g>')

def giant(o, x):
    o.append(f'<g transform="translate({x} 600)">' + pa("M-460 0 h900 v40 h-900z", "url(#wood)", "#4A2A10", 4) + pa("M-300 -6 q60 -190 260 -190 q220 0 330 120 q60 40 110 70z", "url(#cloth-p)", GOLD, 5) + pa("M-120 -190 q120 -20 230 40", "none", GOLD, 6) + el(-350, -70, 88, 78, "url(#sk-raks)", "#1E3A22", 4) + pa("M-430 -90 q-20 -70 70 -84 q80 -4 90 60 q-60 -30 -160 24z", "#120A06") + pa("M-376 -74 q16 10 34 0 M-326 -74 q12 8 26 0", "none", "#120A06", 5) + pa("M-364 -30 q24 20 54 2 q-20 34 -54 -2z", "#7A1A10", "#120A06", 2) + pa("M-350 -28 l5 12 l6 -10z M-326 -28 l5 10 l5 -12z", "#FFF") + el(-300, -56, 12, 14, "url(#sk-raks)", "#1E3A22", 3) +
             pa("M400 -20 q40 -70 54 -10 M424 -16 q36 -60 50 0", "url(#sk-raks)", "#1E3A22", 4) + "".join(f'<text x="{-260+i*44}" y="{-150-i*46}" font-family="serif" font-size="{34+i*14}" fill="#FFF3C0" opacity=".8">z</text>' for i in range(4)) + '</g>')

def ghato_star(o, x):
    o.append(glow(x, 170, 170) + f'<g opacity=".55">' + F.figure("ghatotkacha", x, 372, .92, pose="bless") + '</g>' + "".join(f'<circle cx="{x+dx}" cy="{yy}" r="{r}" fill="#FFF6D0"/>' for dx, yy, r in ((-60, 90, 4), (50, 70, 5), (0, 130, 4), (-30, 220, 4), (60, 200, 5), (20, 300, 4))))

def garlandp(o, x, y):
    o.append("".join(f'<circle cx="{f(x+58*math.cos(a))}" cy="{f(y+46*math.sin(a))}" r="9" fill="{("#F08A24","#FFF3E0","#C4211A","#3F9D5A")[i%4]}" stroke="#7A3A10" stroke-width="1"/>' for i, a in enumerate([k * math.pi * 2 / 20 for k in range(20)])))

def bush(o, x):
    o.append(g(x, 622) + "".join(el(dx, dy, r, r * .8, c, "#1E4A24", 2) for dx, dy, r, c in ((-70, -36, 50, "#2F7A3A"), (70, -36, 52, "#2F7A3A"), (0, -66, 60, "#3F8F48"), (0, -24, 56, "#358540"))) + "".join(pa(f"M{-90+i*18} {-90+(i*37)%70} q8 -10 14 0 q-7 9 -14 0z", "#8FD06A", "#1E4A24", 1) for i in range(11)) + "".join(pa(f"M{-60+i*30} -100 v-22", "none", "#7A4A8A", 5, ' stroke-dasharray="3 3"') for i in range(5)) + '</g>')

def fourk(o, x):
    for i, dx in enumerate((-90, 40, 170, 300)):
        o.append(glow(x + dx, 520, 90)); o.append(F.figure("krishna_child", x + dx, 610 + (i % 2) * 14, 1.25, pose=("bless", "point", "stand", "bless")[i], flip=i > 1))

def sixb(o):
    for i, x in enumerate((215, 345, 475, 805, 945, 1075)):
        baby(o, x + (28 if i < 3 else -28), 494, .7, "sk-fair", (R, Y, O, R, Y, O)[i])
        o.append(f'<circle cx="{x+(50 if i<3 else -6)}" cy="470" r="2" fill="#FFF3B0"/>')

def hill(o):
    r = rnd("hill")
    o.append(pa("M60 330 Q200 60 420 90 Q600 -40 820 90 Q1040 70 1150 330 Q900 380 600 372 Q300 380 60 330z", "#5E8E4A", "#2E5A2A", 6) + pa("M60 330 Q300 380 600 372 Q900 380 1150 330 L1100 372 L1040 350 L960 390 L880 362 L760 400 L640 376 L520 402 L420 370 L300 392 L220 356 L130 372z", "#8A6A4A", "#4A3420", 4) + "".join(el(r.uniform(200, 1000), r.uniform(120, 300), r.uniform(24, 46), r.uniform(18, 30), r.choice(("#3F7D3A", "#6FA046", "#4F8F42")), "#2E5A2A", 2) for _ in range(26)) + "".join(f'<circle cx="{r.uniform(150,1050):.0f}" cy="{r.uniform(130,310):.0f}" r="6" fill="{r.choice(("#FFD15A","#F07AA0","#FFF"))}"/>' for _ in range(24)))
    for _ in range(90):
        rx, ry = r.uniform(0, 1200), r.uniform(0, 130)
        o.append(f'<line x1="{rx:.0f}" y1="{ry:.0f}" x2="{rx-8:.0f}" y2="{ry+26:.0f}" stroke="#CFE4F6" stroke-width="2" opacity=".6"/>')

def rows(o, y=640, n=15):
    o.append("".join(diya(50 + i * (1100 / (n - 1)), y + (i % 2) * 10, .85) for i in range(n)))

def reeds(o):
    o.append("".join(pa(f"M{x} 640 q{(x%7)-3} -{90+(x*7)%90} {(x%11)-5} -{170+(x*13)%120}", "none", ("#C9A84A", "#A8B44A", "#E0C468")[x % 3], 6) + el(x + (x % 11) - 5, 640 - 170 - (x * 13) % 120, 6, 20, "#8A5A2A") for x in list(range(20, 470, 21)) + list(range(740, 1190, 21))))

def sky_chariot(o, x):
    o.append(glow(x, 330, 210)); S.pushpaka(o, x, 340, .62)

def basketf(o, x, kind):
    o.append(pa(f"M{x-62} 588 h124 q-8 36 -62 36 q-54 0 -62 -36z", "#B8862A", "#6A4A10", 3) + "".join(pa(f"M{x-54+i*15} 594 q8 12 15 0", "none", "#7A5A1A", 2) for i in range(7)))
    r = rnd(kind, x)
    if kind == "fruit":
        o.append("".join(el(x - 46 + i * 15, 580 - (i % 3) * 13, 13, 11, ("#F2A23A", "#E8C23A", "#D9572B")[i % 3], "#7A4A10", 1.4) for i in range(7)) + pa(f"M{x+6} 566 q26 -30 46 -8 q-22 -4 -36 16z", "#FFE04A", "#8A6A10", 2))
    elif kind == "gem":
        o.append(glow(x, 560, 130) + "".join(pa(f"M{x-46+i*13} {580-(i%3)*14} l8 -11 l8 11 l-8 11z", ("#C4211A", "#3F9D5A", "#3B6FC0", "#FFF6D0")[i % 4], "#FFF", 1.4) for i in range(8)) + pa(f"M{x-3} 540 q5 -5 9 0 M{x+7} 543 q5 -5 9 0", "none", "#FFF", 5))
    else:
        o.append("".join(f'<circle cx="{x-48+i*12}" cy="{582-(i%3)*11}" r="9" fill="{("#F7A43D","#F4F0E8","#C4211A","#F07AA0")[i%4]}" stroke="#7A3A10" stroke-width="1"/>' for i in range(9)))

def nandib(o, x, flip, stone=False, y=622, s=1.0):
    quad(o, x, y, s, flip, "#8A8A94" if stone else "#FBF8F0", "#3A3A44" if stone else "#7A7468", hump=True, horns="#5A5A64" if stone else "#C9A050", cloth=not stone, lying=stone)
    if stone:
        o.append(f'<rect x="{x-140}" y="{y}" width="290" height="20" fill="#7A7A84" stroke="#3A3A44" stroke-width="3"/>'); garlandp(o, x + (-88 if flip else 88), y - 70)

def ranga(o, x):
    shesha(o, x, 560, 1.15); o.append(F.figure("vishnu", x - 40, 566, 1.35, lower="lie"))

def door_temple(o, x=1060):
    o.append(f'<rect x="700" y="180" width="260" height="440" fill="#7A6A72" stroke="#3A2E3A" stroke-width="5"/>' + pa("M680 184 L830 60 L980 184z", "#9A8A92", "#3A2E3A", 5) + '<rect x="736" y="230" width="188" height="390" rx="80" fill="#2A1A24" stroke="url(#gold)" stroke-width="8"/>' + glow(820, 520, 150))

def fire_demon(o, x):
    o.append(glow(x, 380, 260) + g(x, 622, 1.0) + pa("M-110 0 q-60 -160 10 -260 q-6 60 26 80 q-10 -110 50 -180 q0 70 40 90 q20 -50 14 -90 q70 90 60 190 q24 -10 30 -50 q40 130 -30 220z", "url(#fire)", "#C4211A", 4) + pa("M-40 -200 l26 14 M50 -200 l-26 14", "none", "#5A0A08", 8) + '<circle cx="-22" cy="-176" r="9" fill="#FFF6D0"/><circle cx="32" cy="-176" r="9" fill="#FFF6D0"/><circle cx="-20" cy="-175" r="4" fill="#5A0A08"/><circle cx="34" cy="-175" r="4" fill="#5A0A08"/>' + pa("M-34 -140 q38 34 78 0 l-10 22 l-10 -14 l-10 18 l-10 -16 l-10 16 l-10 -18z", "#5A0A08") + pa("M100 -120 l70 -110", "none", "#DCE4EE", 9) + '</g>')

def eyes_pair(x, y):
    return f'<circle cx="{x-9}" cy="{y}" r="3" fill="#111"/><circle cx="{x+9}" cy="{y}" r="3" fill="#111"/>'

def web(o, x):
    o.append("".join(pa(f"M{x} 250 L{f(x+96*math.cos(a))} {f(250+96*math.sin(a))}", "none", "#F4F0E8", 2) for a in [k * math.pi / 5 for k in range(10)]) + "".join(pa("M" + " L".join(f"{f(x+r*math.cos(k*math.pi/5))} {f(250+r*math.sin(k*math.pi/5))}" for k in range(11)), "none", "#F4F0E8", 1.8) for r in (24, 46, 68, 88)) + el(x + 8, 256, 11, 9, "#3A2A20") + "".join(pa(f"M{x+8} 256 l{d} {e}", "none", "#3A2A20", 2) for d in (-20, 20) for e in (-12, 0, 12)))

def dog2_like(o, x, a): dog(o, x, mode="sit", flip="f" in a)

def oneline(fn): return fn

PROPS3 = {
    # animals
    "cow_white": lambda o, x, a: (o.append(glow(x or 300, 550, 130)), quad(o, x or 300, 622, .86, "f" in a, "#FFFDF6", "#8A7A62", cloth=True)),
    "calf": lambda o, x, a: quad(o, x or 700, y_(a, 622), .52, ":f" in a, "#D9A46A", "#6A4420", horns="none"),
    "nandi_bull": lambda o, x, a: nandib(o, x or 1000, "r" not in a, s=.92), "nandi_stone": lambda o, x, a: nandib(o, x or 420, False, True), "bull_white": lambda o, x, a: nandib(o, x or 760, True),
    "earth_cow": lambda o, x, a: (o.append(glow(x, 540, 190)), quad(o, x, 622, 1.05, True, "#B9CF8A", "#4A6A2A", hump=True, spot="#8FB45A")),
    "wild_boar": lambda o, x, a: (boar(o, x, 622, 1.25), o.append("".join(pa(f"M{x-40+i*70} 470 L{x-10+i*40} 540", "none", "#7A4A20", 5) for i in range(2)))), "boar": lambda o, x, a: boar(o, x or 860, 622, 1.0, col="#5A4A66" if y_(a, 0) == 1 else "#4A3A32"),
    "swan": lambda o, x, a: swan(o, x or 700, y_(a, 590), 1.0), "gold_swan": lambda o, x, a: swan(o, x, 600, .9, "f" in a, True), "mongoose": lambda o, x, a: mongoose(o, x or 600, s=1.25),
    "rooster": lambda o, x, a: bird(o, x, 612, 1.25, "#C4511A", crest=pa("M16 -58 q2 -14 8 -4 q4 -12 8 0 q8 -8 4 6z", "#E03A2E") + pa("M36 -38 q4 12 -4 12z", "#E03A2E"), tail=pa("M-30 -20 q-50 -10 -46 -66 q20 24 28 30 q-10 -30 4 -44 q14 40 26 60z", "#2E6E4E", "#1A3A20", 2)),
    "pigeon": lambda o, x, a: bird(o, x, 440, .9, "#8A96B4", "#5A5A64"), "parrot": lambda o, x, a: bird(o, x, y_(a, 300), 1.0, "#3F9D4A", "#C4211A", True, tail=pa("M-30 -14 q-40 10 -70 40 q50 -6 80 -26z", "#2F7A3A", "#1A3A20", 2)),
    "diver_bird": lambda o, x, a: bird(o, x, 590, .9, "#2A2A36", "#E2A92B", True, crest=pa("M16 -58 l-10 -14 l16 8z", "#2A2A36")), "bird_flock": lambda o, x, a: [bird(o, 960 + i * 62, 612 - (i % 2) * 24, .5, "#A8784A", flip=i % 2 == 0) for i in range(4)],
    "rabbit": lambda o, x, a: o.append(g(x, 622, 1.1) + el(0, -22, 34, 22, "#F2EAE0", "#7A6A5A") + f'<circle cx="32" cy="-40" r="15" fill="#F2EAE0" stroke="#7A6A5A" stroke-width="2"/>' + pa("M24 -52 q-10 -34 0 -38 q8 10 6 36z M34 -54 q0 -34 10 -34 q6 12 -2 36z", "#F2EAE0", "#7A6A5A", 2) + '<circle cx="38" cy="-42" r="2.6" fill="#111"/>' + el(-36, -24, 8, 8, "#FFF") + '</g>'),
    "dog_run": lambda o, x, a: dog(o, x, mode="run"), "dog_sit": lambda o, x, a: dog(o, x, mode="sit", flip=True), "dog2": dog2_like,
    "elephant_old": lambda o, x, a: o.append('<g transform="translate(0 40)">') or K.elephant_wild(o, x, 590, 1.6, True) or o.append(pa(f"M{x-70} 390 q60 -26 130 4", "none", "#6FA046", 14) + '</g>' + pa(f"M{x-250} 640 q250 -46 500 0 v60 h-500z", "#5E8E4A")),
    "horse_white": lambda o, x, a: S.horse(o, x, 560, .85, fill="#FBF8F0", saddle="#C4211A"), "baby_deer": lambda o, x, a: S.deer(o, x, 600, .5), "big_bee": lambda o, x, a: o.append(g(x, 330, 1.5) + el(-14, -34, 30, 18, "#EAF4FF", "#6A7A8A", 2, ' opacity=".85" transform="rotate(-24)"') + el(20, -36, 28, 17, "#EAF4FF", "#6A7A8A", 2, ' opacity=".85" transform="rotate(20)"') + el(0, 0, 44, 30, "#2A2430", "#0A0608", 3) + pa("M-16 -26 q-10 26 0 52 M4 -30 q-8 30 0 58", "none", "#F2B22E", 9) + '<circle cx="42" cy="-4" r="18" fill="#2A2430"/><circle cx="48" cy="-8" r="5" fill="#FFF"/><circle cx="50" cy="-8" r="2.4" fill="#111"/>' + pa("M50 -20 q8 -16 20 -14 M42 -22 q2 -16 12 -20", "none", "#2A2430", 3) + pa("M44 6 q4 20 -6 30 q-10 -14 -4 -28z", "#E8E4DA") + '</g>' + pa("M150 420 q60 60 130 -20", "none", "#5A4A6A", 4, ' stroke-dasharray="4 12"')),
    # food and pots
    "cook_pot": lambda o, x, a: o.append(flame(x - 24, 616, .8) + flame(x + 6, 620, 1) + flame(x + 30, 616, .8) + glow(x, 520, 100) + pa(f"M{x-60} 522 q-14 60 24 74 h72 q38 -14 24 -74z", "url(#gold)", "#7A5A10", 3) + el(x, 522, 62, 15, "#FFFDF0", "#7A5A10", 3) + "".join(pa(f"M{x-24+i*24} 500 q-12 -20 0 -40 q12 -20 0 -40", "none", "#FFF", 5, ' opacity=".6"') for i in range(3))),
    "empty_pots": lambda o, x, a: o.append("".join(g(px, 618, .9) + pa("M-40 0 q-14 -44 14 -52 h52 q28 8 14 52z" if i % 2 else "M0 -44 q50 6 48 44 q-14 4 -16 -4 q-34 6 -36 -40z", "#9A6A3A", "#4A2A10", 3) + el(-8 if i % 2 else 0, -52 if i % 2 else -22, 27, 9 if i % 2 else 22, "#2A1A10") + '</g>' for i, px in enumerate((800, 900, 1000, 1090)))),
    "milk_bowl": lambda o, x, a: o.append(bowl(x or 600, y_(a, 618), 34, fill="#FFFDF4")), "golden_bowl": lambda o, x, a: o.append(glow(x, y_(a, 470), 80) + bowl(x, y_(a, 470), 32, fill="#FFFDF4")), "copper_bowl": lambda o, x, a: o.append(glow(x, y_(a, 612), 70) + bowl(x, y_(a, 612), 40, "#C9713A", "#6A2A10", "#7A3A1A")),
    "moon_water": lambda o, x, a: o.append(bowl(x, 616, 62, fill="#2E4A7A") + el(x, 579, 17, 8, "#FFF9E0")), "turmeric_bowl": lambda o, x, a: o.append(bowl(x, 616, 36, "#B5562A", "#5A2A10", "#F2B22E")), "rice_bowl_small": lambda o, x, a: o.append(glow(x, y_(a, 480), 60) + bowl(x, y_(a, 480), 27, "#8A5A2A", "#3A2210", "#FFFDF4")),
    "wash_bowl": lambda o, x, a: o.append(bowl(x, 622, 62, "#C9713A", "#6A2A10", "#9CCBEA")), "water_cup_small": lambda o, x, a: o.append(bowl(x, 470, 20, fill="#9CCBEA") + "".join(pa(f"M{x-10+i*10} {430+i*6} q-5 9 0 12 q5 -3 0 -12z", "#5AA8E0") for i in range(3))), "ghee_pot": lambda o, x, a: o.append(bowl(x, y_(a, 440), 20, "#B5562A", "#5A2A10", "#FFE38A")), "goblet": lambda o, x, a: o.append(pa(f"M{x-22} 440 h44 q0 38 -18 42 v22 h14 v8 h-36 v-8 h14 v-22 q-18 -4 -18 -42z", "url(#gold)", "#7A5A10", 2.4) + el(x, 440, 22, 6, "#5A7A3A", "#7A5A10", 2) + pa(f"M{x-8} 424 q-8 -14 2 -26 M{x+8} 424 q8 -12 0 -24", "none", "#7AA04A", 3)),
    "food_leaf": lambda o, x, a: o.append(pa(f"M{x-60} 612 q60 -32 120 0 q-60 24 -120 0z", "#3F9D4A", "#1E4A1A", 2.4) + "".join(el(x - 26 + i * 18, 603 - (i % 2) * 6, 13, 9, "#A8622E", "#5A2A10", 1.6) for i in range(4))), "food_scraps": lambda o, x, a: o.append("".join(el(560 + i * 34, 618 + (i % 3) * 8, 10, 6, ("#A8622E", "#3F9D4A", "#F2E6CF")[i % 3], "#5A2A10", 1.4) for i in range(6)) + "".join(el(330 + i * 30, 650 - (i % 2) * 12, 9, 5, "#5A7A9A", None, 0, ' opacity=".55"') for i in range(6))),
    "mangoes": lambda o, x, a: o.append("".join(el(x + dx, dyy, 13, 11, "#F2A23A", "#8A4A10", 1.6) for dx, dyy in ((-14, 490), (12, 492), (-2, 474), (0, 456)))), "flour_bowls": lambda o, x, a: o.append("".join(bowl(x - 45 + i * 34, 640, 16, "#B5562A", "#5A2A10", "#FFFDF4") for i in range(4))),
    "feast_table": lambda o, x, a: feast(o), "feast_table_small": lambda o, x, a: feast(o, x, 622, 120), "rice_mountain": lambda o, x, a: rice(o, x, s=1.15), "rice_mountain_small": lambda o, x, a: rice(o, x, s=.55), "rice_trail": lambda o, x, a: o.append("".join(el(640 + i * 13, 626 + (i * 7) % 18, 4, 2, "#FFFDF4", "#B8AE94", .8) for i in range(34)) + "") or [bird(o, 760 + i * 74, 626, .34, "#A8784A", flip=True) for i in range(5)],
    "fruit_basket": lambda o, x, a: basketf(o, x, "fruit"), "gem_basket": lambda o, x, a: basketf(o, x, "gem"), "flowers_basket": lambda o, x, a: basketf(o, x, "flowers"),
    # Vishnu, Krishna
    "shesha": lambda o, x, a: shesha(o, x + 40, 570, 1.2), "shesha_small": lambda o, x, a: shesha(o, x + 60, 590, .75), "shesha_umbrella": lambda o, x, a: umbrella_snake(o, x), "tiny_krishna": lambda o, x, a: tiny_krishna(o, x or 600, y_(a, 500)), "tiny_krishna_altar": lambda o, x, a: altar(o, int(x)), "three_deities": lambda o, x, a: three_deities(o, int(x)), "ratha": lambda o, x, a: (ratha(o, int(x)), o.append(f'<g transform="translate({x} 492) scale(.44) translate(0 -560)">'), three_deities(o, 0), o.append('</g>')),
    "four_krishnas": lambda o, x, a: fourk(o, x), "ranganatha": lambda o, x, a: ranga(o, x), "hill_raised": lambda o, x, a: hill(o), "river_flood": lambda o, x, a: flood(o), "chains_fall": lambda o, x, a: o.append("".join(f'<ellipse cx="{f(x0+i*17)}" cy="{f(630+(i%2)*6)}" rx="11" ry="7" fill="none" stroke="#9AA0AE" stroke-width="5"/>' for x0 in (330, 760) for i in range(8))), "big_scales": lambda o, x, a: scales(o), "big_scales_up": lambda o, x, a: scales(o, True), "tulsi_leaf": lambda o, x, a: o.append(glow(790, 560, 90) + pa("M768 584 q22 -34 46 -6 q-20 26 -46 6z", "#4FAF4A", "#1E4A1A", 2.4) + pa("M770 583 q20 -8 40 -6", "none", "#1E4A1A", 1.6)),
    "tulsi_pot": lambda o, x, a: tree_base(o, x, 556, .72) or o.append(pa(f"M{x-42} 556 h84 l-12 66 h-60z", "#B5562A", "#5A2A10", 3) + pa(f"M{x-48} 552 h96 v14 h-96z", "#C9713A", "#5A2A10", 2)), "tulsi_bush": lambda o, x, a: bush(o, x), "jewel_glow": lambda o, x, a: o.append(glow(x or 600, y_(a, 400), 130) + g(x or 600, y_(a, 400), 1.0) + "".join(pa("M0 -26 l5 -26 l-10 0z", "#FFF3B0", None, 0, f' transform="rotate({k*45})"') for k in range(8)) + pa("M-17 -6 l9 -13 h16 l9 13 l-17 22z", "#FF6A3A", "#FFF6D0", 2.4) + pa("M-17 -6 h34 M-8 -19 l8 35 l8 -35", "none", "#FFE0B0", 1.4) + '</g>'), "gold_heap": lambda o, x, a: o.append(f'<g transform="translate(0 {y_(a,622)-622})">') or heap(o, x, 622, .82) or o.append('</g>'),
    # Rama
    "cradle1": lambda o, x, a: cradle(o, int(x or 600), 1), "cradle3": lambda o, x, a: cradle(o, int(x or 600), 3), "cradle4": lambda o, x, a: cradle(o, int(x or 600), 4), "swing_empty": lambda o, x, a: rope_swing(o, int(x or 1000)), "parvati_shrine": lambda o, x, a: o.append(pa(f"M{x-80} 622 V360 Q{x} 230 {x+80} 360 V622z", "#8A5A2A", GOLD, 8) + glow(x, 470, 110)) or o.append(F.figure("parvati", x, 616, .92, pose="bless")) or o.append(diya(x - 50, 628, .8) + diya(x + 50, 628, .8)), "ahalya_stone": lambda o, x, a: o.append(glow(x, 540, 170) + pa(f"M{x-120} 626 q-10 -60 40 -80 q0 -70 56 -92 q60 6 60 82 q60 20 70 90z", "#8A8A92", "#4A4A54", 4) + pa(f"M{x-24} 520 q16 -30 42 -10 q10 16 -4 30 q30 20 34 60 M{x-24} 520 q-6 20 6 30 q-30 14 -40 50", "none", "#5E5E68", 4) + pa(f"M{x-4} 514 q8 5 16 0", "none", "#4A4A54", 2.4) + "".join(pa(f"M{x-100+i*46} {600-(i%2)*30} q10 -12 20 0 q-10 12 -20 0z", "#6FA046", "#2E5A2A", 1.2) for i in range(5))),
    "leaves_fall": lambda o, x, a: o.append("".join(pa(f"M{(i*173)%1160+20} {(i*97)%520+60} q9 -13 20 -2 q-8 14 -20 2z", ("#D9822B", "#C4511A", "#8FA03A", "#E2A92B")[i % 4], "#5A3A10", 1) for i in range(34))), "boat_small": lambda o, x, a: S.boat_prop(o, x or 760, 610, .82), "boat_ride": lambda o, x, a: o.append(pa("M220 560 q380 70 760 0 q-40 90 -140 96 h-480 q-100 -6 -140 -96z", "#8A5A2A", "#3A2210", 5) + pa("M236 578 q370 66 728 0", "none", GOLD, 6) + pa("M300 420 L210 690", "none", "#7A4A20", 10) + "".join(pa(f"M{x0} 672 q24 -16 50 0", "none", "#FFF", 4, ' opacity=".7"') for x0 in (120, 420, 700, 1000))), "padukas": lambda o, x, a: o.append(glow(x, 590, 90) + "".join(pa(f"M{x+d} 566 q-20 26 0 56 q20 -30 0 -56z", "url(#gold)", "#7A5A10", 2.6) + f'<circle cx="{x+d}" cy="580" r="5" fill="#C4211A"/>' for d in (-18, 20))),
    "lamps_row": lambda o, x, a: rows(o), "sea_low": lambda o, x, a: None, "mainaka": lambda o, x, a: o.append(glow(x, 480, 170) + pa(f"M{x-170} 640 L{x-80} 440 L{x-30} 400 L{x+30} 430 L{x+100} 390 L{x+190} 640z", "url(#gold)", "#7A5A10", 4) + pa(f"M{x-40} 500 q14 -10 28 0 M{x+26} 500 q14 -10 28 0 M{x-20} 536 q28 20 60 0", "none", "#7A3E08", 5)), "herbs_glow": lambda o, x, a: o.append("".join(glow(420 + i * 68, 600 - (i % 2) * 24, 60) + pa(f"M{420+i*68} {626-(i%2)*24} q-4 -20 0 -34 M{420+i*68} {606-(i%2)*24} q-16 -4 -20 -18 M{420+i*68} {606-(i%2)*24} q16 -4 20 -18", "none", "#5DBB4A", 6) + f'<circle cx="{420+i*68}" cy="{584-(i%2)*24}" r="9" fill="{("#FFF3B0","#A8E8FF","#FFC0D8")[i%3]}"/>' for i in range(8))),
    "carried_mountain": lambda o, x, a: o.append(g(x, y_(a, 330), 1.0) + pa("M-130 30 L-70 -80 L-30 -60 L10 -130 L60 -60 L90 -80 L140 30 Q0 74 -130 30z", "#6E8E5A", "#2E4A2A", 4) + pa("M10 -130 l22 38 l-20 -8 l-18 14z M-70 -80 l14 26 l-22 4z", "#FFF") + "".join(glow(-90 + i * 34, 6 - (i % 2) * 26, 26) + f'<circle cx="{-90+i*34}" cy="{6-(i%2)*26}" r="6" fill="{("#FFF3B0","#A8E8FF")[i%2]}"/>' for i in range(7)) + '</g>'), "mountain_small": lambda o, x, a: o.append(pa(f"M{x-170} 624 L{x-90} 440 L{x-40} 470 L{x+10} 380 L{x+80} 470 L{x+170} 624z", "#6E8E5A", "#2E4A2A", 4) + "".join(glow(x - 100 + i * 40, 560 - (i % 2) * 40, 30) for i in range(6))), "throne_none": lambda o, x, a: None, "tail_seat": lambda o, x, a: o.append("".join(el(x, 612 - i * 28, 86 - i * 5, 22, "url(#sk-vanara)", "#5A3010", 3) for i in range(7))), "crowns_fall": lambda o, x, a: o.append("".join(g(x + dx, yy, 1.0) + pa("M-26 0 q26 -10 52 0 l6 -34 l-14 12 l-8 -26 l-10 24 l-10 -24 l-8 26 l-14 -12z", "url(#gold)", "#7A5A10", 2.4) + '<circle cx="0" cy="-9" r="4" fill="#C4211A"/></g>' for dx, yy in ((-60, 500), (20, 620), (90, 560), (140, 630)))),
    "giant_sleep": lambda o, x, a: giant(o, x), "drums": lambda o, x, a: o.append("".join(el(x + dx, 560, 44, 15, "#F2E6CF", "#5A2A10", 4) + pa(f"M{x+dx-44} 560 q-12 40 6 66 h76 q18 -26 6 -66 q-44 26 -88 0z", "#C4511A", "#5A2A10", 4) + pa(f"M{x+dx-38} 574 l18 46 l20 -40 l20 40 l18 -46", "none", "#F2E6CF", 3) for dx in (-60, 50))),
    # Mahabharata
    "arrows_dam": lambda o, x, a: o.append("".join(pa(f"M{840+i*14} 640 L{850+i*14} {470+(i%3)*14}", "none", "#7A4A20", 5) + pa(f"M{845+i*14} {478+(i%3)*14} l5 -16 l6 16z", "#C8D0DA", "#5A6470", 1) for i in range(20))), "tunnel_hole": lambda o, x, a: o.append(el(x, 622, 96, 32, "#8A6A48", "#3A2A1A", 4) + el(x, 620, 76, 22, "#120A08") + pa(f"M{x-24} 634 V540 M{x+24} 634 V540 M{x-24} 600 h48 M{x-24} 576 h48 M{x-24} 552 h48", "none", "#A8783A", 6)), "ring_splash": lambda o, x, a: o.append("".join(el(x, 600, r, r * .28, "none", "#FFF", 3, ' opacity=".8"') for r in (22, 46, 72)) + f'<circle cx="{x}" cy="570" r="12" fill="none" stroke="url(#gold)" stroke-width="6"/><circle cx="{x}" cy="556" r="6" fill="#C4211A"/>' + "".join(pa(f"M{x+d} 588 q{d*.6} -26 {d} -30", "none", "#CDEBFA", 5) for d in (-24, 24))), "fish_ring": lambda o, x, a: K2.fish(o, x, 480, .42) or o.append(glow(x + 60, 470, 46) + f'<circle cx="{x+62}" cy="472" r="11" fill="none" stroke="url(#gold)" stroke-width="6"/>'), "draupadi_carried": lambda o, x, a: o.append(F.figure("draupadi_exile", x, 392, .9, lower="sit", pose="bless")), "ghatotkacha_star": lambda o, x, a: ghato_star(o, x), "arrows_scattered": lambda o, x, a: o.append("".join(pa(f"M{470+i*42} {650-(i%3)*16} l54 {(-1)**i*12}", "none", "#7A4A20", 5) + pa(f"M{524+i*42} {650-(i%3)*16+(-1)**i*12} l12 2 l-10 7z", "#C8D0DA") for i in range(7))), "gandiva_ground": lambda o, x, a: o.append(pa(f"M{x-130} 640 q130 -76 260 0", "none", "#5E2A10", 11) + pa(f"M{x-130} 640 q130 -76 260 0", "none", GOLD, 4, ' stroke-dasharray="10 12"') + pa(f"M{x-130} 640 h260", "none", "#F2E6CF", 2.4) + "".join(pa(f"M{x-60+i*30} 662 h70", "none", "#7A4A20", 4) for i in range(3))), "clothes_line": lambda o, x, a: o.append(pa(f"M{x-110} 620 V330 M{x+110} 620 V330", "none", "#7A4A20", 9) + pa(f"M{x-110} 340 q110 24 220 0", "none", "#C9A050", 4) + "".join(pa(f"M{x-96+i*68} 346 h54 v{90+i*12} h-54z", f"url(#{c})", "#5A3A1A", 2) for i, c in enumerate((W, B, O)))), "dry_land": lambda o, x, a: dry(o), "sky_chariot": lambda o, x, a: sky_chariot(o, x), "gate_gold": lambda o, x, a: gate(o, int(x)),
    "big_log": lambda o, x, a: o.append(glow(x, 580, 170) + pa(f"M{x-180} 560 h340 v66 h-340z", "url(#wood)", "#4A2A10", 4) + el(x + 160, 593, 18, 33, "#D9A868", "#4A2A10", 4) + el(x + 160, 593, 8, 16, "none", "#8A5A2A", 3) + "".join(pa(f"M{x-160+i*52} {574+(i%2)*24} h36", "none", "#5A3414", 4) for i in range(6)) + pa(f"M{x-60} 560 q10 -30 30 -34 M{x+60} 560 q-4 -20 10 -30", "none", "#3F7D3A", 6)), "big_door": lambda o, x, a: altar_door(o, int(x)), "wheat_field": lambda o, x, a: wheat(o), "web": lambda o, x, a: web(o, x), "bee_flower": lambda o, x, a: o.append(pa(f"M{x} 622 V480", "none", "#3F7D3A", 7) + "".join(el(x + 26 * math.cos(k * math.pi / 3), 470 + 26 * math.sin(k * math.pi / 3), 18, 14, "#F07AA0", "#B3265E", 1.6) for k in range(6)) + f'<circle cx="{x}" cy="470" r="14" fill="#FFD15A"/>' + el(x + 44, 420, 15, 10, "#F2B22E", "#2A1A10", 2) + pa(f"M{x+40} 411 v18 M{x+48} 411 v18", "none", "#2A1A10", 3) + el(x + 40, 408, 10, 6, "#EAF4FF", "#6A7A8A", 1.4)),
    # Ganesha, Shiva, Devi
    "bent_spears": lambda o, x, a: o.append("".join(pa(f"M{420+i*95} 650 q30 -40 60 -6 q16 20 34 -14", "none", "#7A4A20", 6) + pa(f"M{510+i*95} 634 l10 -18 l8 16z", "#C8D0DA", "#5A6470", 1.4) for i in range(5)) + el(330, 652, 24, 9, "#7A2614", "#3A1208", 2)), "yellow_cloth": lambda o, x, a: o.append(glow(x, 590, 130) + pa(f"M{x-110} 622 q20 -44 80 -44 q70 -10 130 14 q20 20 6 30z", "url(#cloth-y)", "#8A5A10", 3) + "".join(f'<circle cx="{x-70+i*34}" cy="{588-(i%2)*8}" r="8" fill="{("#F7A43D","#FFF3E0","#C4211A")[i%3]}"/>' for i in range(5)) + pa(f"M{x+110} 640 l80 -14", "none", "#7A4A20", 9)), "lamp": lambda o, x, a: o.append(diya(x or 740, 622, 1.4)), "ganga_fall": lambda o, x, a: ganga_fall(o), "ganga_front": lambda o, x, a: ganga_front(o), "snow_fall": lambda o, x, a: o.append("".join(f'<circle cx="{(i*151)%1190+5}" cy="{(i*89)%650+10}" r="{3+i%4}" fill="#FFF" opacity=".9"/>' for i in range(90))), "bent_tree": lambda o, x, a: o.append(pa("M1010 620 q-10 -120 -70 -190 q-40 -40 -100 -30", "none", "#6A4A2A", 22) + "".join(el(880 + dx, 400 + dyy, 44, 28, "#3F7D3A", "#1E4A1A", 3) for dx, dyy in ((-60, 10), (0, -14), (60, 10), (20, 30)))),
    "river_follow": lambda o, x, a: follow(o), "lamps_on_water": lambda o, x, a: o.append("".join(el(120 + i * 118, 560 + (i % 3) * 26, 26, 8, "#3F9D4A", "#1E4A1A", 1.6) + diya(120 + i * 118, 556 + (i % 3) * 26, .7) for i in range(9))), "ganas_drums": lambda o, x, a: [o.append(F.figure("gana", gx, 610, 1.15, pose=p, flip=gx > 600)) for gx, p in ((330, "hold_up"), (930, "bless"), (1060, "hold_up"))] and None, "reeds": lambda o, x, a: reeds(o), "baby_glow": lambda o, x, a: o.append(glow(x, 580, 170) + glow(x, 590, 90)) or baby(o, x - 12, 618, 1.25, "sk-rama" if "dark" in a else "sk-fair", Y), "six_babies": lambda o, x, a: sixb(o), "light_pillar": lambda o, x, a: pillar_light(o), "ketaki_flower": lambda o, x, a: o.append(g(x, y_(a, 380), 1.1) + "".join(pa("M0 0 q-14 -40 0 -76 q14 36 0 76z", "#FFFDF0", "#A8A05A", 2, f' transform="rotate({d})"') for d in (-50, -25, 0, 25, 50)) + pa("M0 0 q-4 30 6 50", "none", "#6FA046", 7) + eyes_pair(0, -20) + pa("M-6 -10 q6 5 12 0", "none", "#C4211A", 2) + '</g>'), "roots": lambda o, x, a: o.append("".join(pa(f"M{x0} 0 q{d} 120 {d//2} 260 q-10 60 {d//3} 120", "none", "#6A4A2A", w_) for x0, d, w_ in ((180, 60, 16), (300, -50, 11), (420, 40, 9), (780, -40, 10), (900, 60, 14), (1040, -60, 17)))),
    "shiva_lingam": lambda o, x, a: lingam(o, int(x)), "shiva_lingam_tear": lambda o, x, a: lingam(o, int(x), tear=True), "stars_night": lambda o, x, a: K.stars(o, 60), "cracks": lambda o, x, a: crack_ground(o), "hibiscus": lambda o, x, a: o.append(g(x or 250, 622, 1.0) + pa("M0 0 q-6 -50 4 -90 M0 -40 q24 -10 34 -34 M0 -30 q-26 -6 -36 -26", "none", "#3F7D3A", 6) + "".join(g(dx, dyy, .9) + "".join(el(15 * math.cos(k * 1.256), 15 * math.sin(k * 1.256), 13, 11, "#E03A2E", "#8A1A10", 1.6) for k in range(5)) + pa("M0 0 l14 -18", "none", "#FFD15A", 4) + '</g>' for dx, dyy in ((4, -104), (40, -80), (-40, -62))) + '</g>'),
    "plough": lambda o, x, a: o.append(pa(f"M{x-110} 560 L{x+20} 600 L{x+60} 640 M{x+10} 596 L{x+40} 500", "none", "#7A4A20", 13) + pa(f"M{x+50} 626 l34 24 l-44 2z", "#9AA4AE", "#4A5058", 2) + "".join(pa(f"M0 {640+i*20} Q600 {620+i*20} 1200 {640+i*20}", "none", "#8A5A34", 5, ' opacity=".6"') for i in range(3))), "fish_jump": lambda o, x, a: K2.fish(o, 330, 540, .4) or K2.fish(o, 880, 560, .34, True), "temple_door": lambda o, x, a: door_temple(o),
    # saints
    "cart_empty": lambda o, x, a: o.append("") , "fires_low": lambda o, x, a: o.append("".join(pa(f"M{px-60} 640 h120 M{px-46} 630 h92", "none", "#5A3414", 12) + glow(px, 600, 90) + flame(px - 22, 632, .9) + flame(px + 4, 634, 1.2) + flame(px + 26, 632, .8) for px in (CAM[1] - 600 / CAM[0] + 110, CAM[1] + 600 / CAM[0] - 110))), "temple_broom": lambda o, x, a: o.append(pa("M640 420 L700 600", "none", "#7A4A20", 7) + pa("M690 590 l24 -8 l24 56 h-52z", "#D8B25A", "#8A6A2A", 2)), "fire_demon": lambda o, x, a: fire_demon(o, x), "chakra_glow": lambda o, x, a: chakra(o, x or 640, y_(a, 330)), "chakra_chase": lambda o, x, a: chakra(o, x, 330) or o.append("".join(pa(f"M{x-240+i*20} {280+i*50} h{120-i*10}", "none", "#FFE38A", 5, ' opacity=".7"') for i in range(4))),
    "book_stack": lambda o, x, a: o.append(glow(x, 330, 230) + "".join(f'<rect x="{x-110+(i%2)*10}" y="{588-i*34}" width="210" height="32" fill="{("#7A2614","#2E5A7A","#5A7A2E","#7A5A10","#5A2A6A")[i]}" stroke="#2A1A10" stroke-width="3"/><path d="M{x-96+(i%2)*10} {604-i*34} h182" stroke="{GOLD}" stroke-width="3"/>' for i in range(5)) + pa(f"M{x-120} 440 q60 -30 120 0 q60 -30 120 0 v-50 q-60 -30 -120 0 q-60 -30 -120 0z", "#FFF8E0", "#7A4A20", 4) + f'<text x="{x-60}" y="424" text-anchor="middle" font-size="17" font-family="Noto Serif Devanagari, serif" fill="#C4211A">सत्यं शिवं</text><text x="{x+60}" y="424" text-anchor="middle" font-size="19" font-family="Noto Serif Devanagari, serif" fill="#C4211A">सुंदरम्</text>'), "golden_rays": lambda o, x, a: rays(o, 600, 80), "sunrise_rays": lambda o, x, a: rays(o, 600, 420, "#FFD25A"), "well_mirror": lambda o, x, a: well(o, int(x)), "garland_new": lambda o, x, a: garlandp(o, x, 590), "mist": lambda o, x, a: o.append("".join(el((i * 263) % 1200, 470 + (i % 4) * 46, 210, 24, "#FFF", None, 0, ' opacity=".35"') for i in range(9))), "campfire": lambda o, x, a: o.append(glow(x, 570, 180) + pa(f"M{x-50} 632 l100 -16 M{x-50} 616 l100 16", "none", "#5A3414", 13) + flame(x - 18, 622, 1.2) + flame(x + 6, 624, 1.7) + flame(x + 28, 622, 1.1)), "lion_tracks": lambda o, x, a: o.append("".join(g(560 + i * 90, 640 - (i % 2) * 26, .8) + el(0, 0, 16, 12, "#5A3A20") + "".join(el(-16 + k * 11, -17 - (k in (1, 2)) * 5, 5, 7, "#5A3A20") for k in range(4)) + '</g>' for i in range(5))), "lingam": lambda o, x, a: lingam(o, int(x)), "veena": lambda o, x, a: None, "lotus": lambda o, x, a: K.lotus_big(o, int(x or 1000), 620),
}

def chakra(o, x, y):
    o.append(glow(x, y, 170) + g(x, y, 1.0) + "".join(pa("M0 -58 l9 -24 l-9 -6 l-9 6z", "#FFB43C", "#C46A10", 1.4, f' transform="rotate({k*24})"') for k in range(15)) + f'<circle r="56" fill="none" stroke="url(#gold)" stroke-width="14"/>' + "".join(pa("M0 -14 V-50", "none", GOLD, 4, f' transform="rotate({k*30})"') for k in range(12)) + '<circle r="14" fill="#C4211A" stroke="#FFF6D0" stroke-width="4"/></g>')

_add3 = C.add_prop
def add_prop(o, p, tod, rng):
    name, _, arg = p.partition("@")
    name = name[5:] if name.startswith("dice_") else name
    xs, _, flags = arg.partition(":")
    if name in PROPS3:
        PROPS3[name](o, float(xs) if xs else None, ":" + flags if flags else "")
    else:
        _add3(o, p, tod, rng)
C.add_prop = add_prop

# ---------------------------------------------------------------- camera: move in on the figures
NOZOOM = ("temple_door", "hill_raised", "light_pillar", "ganga_fall", "shesha_umbrella", "vishvarupa", "big_scales", "ghatotkacha_star", "giant_sleep", "swing_empty", "sky_chariot", "carried_mountain", "ratha", "three_deities", "boat_ride", "web", "roots", "bent_tree", "river_flood", "pole_star", "moon_face", "kapidhvaja", "golden_rays", "sunrise_rays", "rakshasa_none")
CAM = [1.0, 600.0]
INDOOR = [False]
_grass = S.grass
S.grass = lambda *a, **k: None if INDOOR[0] else _grass(*a, **k)
def camera(spec):
    if any(n in spec for n in NOZOOM) or spec.startswith(("sky", "lac")):
        return 1.0, 600.0
    xs, top = [], 0
    for it in spec.split("|")[1:]:
        t = it.strip().split(":")
        n, _, xx = t[0].partition("@")
        n = n[5:] if n.startswith("dice_") else n
        s = next((float(q[2:]) for q in t if q.startswith("s=")), 1.32)
        c = F.CAST.get(n)
        if xx:
            half = 95 * s * c.get("scale", 1) if c else {"hut": 170, "hut_poor": 100, "gate_gold": 250, "horse_white": 150, "elephant_w": 160, "elephant_old": 270, "big_log": 190, "rice_mountain": 200, "tiny_krishna_altar": 95, "ranganatha": 330, "shesha": 330, "chariot_f": 330}.get(n, 125)
            if n in ("hut", "hut_poor", "tree", "palm", "banyan") :
                half = 60
            xs += [float(xx) - half, float(xx) + half]
        if c:
            y = next((float(q[2:]) for q in t if q.startswith("y=")), 622)
            top = max(top, 700 - y + 252 * s * c.get("scale", 1))
        elif n in ("throne",):
            xs += [430, 770]; top = max(top, 560)
        elif n in ("gate_gold", "big_door", "tiny_krishna_altar", "ranganatha", "shesha", "clothes_line", "statue", "fire_demon"):
            top = max(top, 520)
    if len(xs) < 2:
        return 1.0, 600.0
    lo, hi = max(0, min(xs)), min(1200, max(xs))
    z = min(1.42, 1130 / (hi - lo), 640 / max(top, 1))
    if z < 1.05:
        return 1.0, 600.0
    cx = (lo + hi) / 2
    h = 600 / z
    return z, min(max(cx, h), 1200 - h)
_frame3 = S.frame
def frame3(o, caption):
    z, cx = CAM
    if z > 1:
        o[2] += f'<g transform="translate({f(600-cx*z)} {f(700-700*z)}) scale({z:.3f})">'
        o[-1] = "</g></g>"
    _frame3(o, caption)
S.frame = frame3

def render(slug, specs, outdir="out3"):
    d = os.path.join(outdir, slug)
    os.makedirs(d, exist_ok=True)
    for i, spec in enumerate(specs, 1):
        CAM[:] = camera(spec)
        INDOOR[0] = spec.startswith(("prison", "cave", "heaven", "himalaya", "yajna_"))
        svg = K2.K.C.compose(spec, "", zlib.crc32(f"{slug}{i}".encode()) & 0xFFFF)
        open(os.path.join(d, f"{i:03d}.svg"), "w").write(svg)
    return d

if __name__ == "__main__":
    from specs3 import SPECS3
    only = sys.argv[1:] or list(SPECS3)
    for slug in only:
        try:
            render(slug, SPECS3[slug])
        except Exception as e:
            import traceback; traceback.print_exc(limit=-3); print("FAILED", slug, repr(e))
