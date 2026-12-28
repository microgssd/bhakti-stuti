"""Pose-able figures for the Ramayana scenes. Local coordinates: facing right, feet on y=0, standing height ~215."""
from lib import f

SKIN_LINE = {"sk-rama": "#123A70", "sk-fair": "#9C6A42", "sk-wheat": "#8A5A30", "sk-dusk": "#5A3218",
             "sk-vanara": "#7A3A10", "sk-vanara2": "#5A3E20", "sk-bear": "#120C08", "sk-raks": "#143020",
             "sk-raks2": "#24143A", "sk-ravana": "#1A1222"}

# ---------------------------------------------------------------- characters
CAST = {
    "rama":       dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="mukut", hair="#0E0A1E", halo=True, garland=True, quiver=True, weapon="bow"),
    "rama_exile": dict(kind="man", skin="sk-rama", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#2A1A10", halo=True, quiver=True, weapon="bow", jewels=0),
    "rama_young": dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="kirita", hair="#0E0A1E", halo=True, scale=.82, weapon="bow", quiver=True),
    "lakshmana":  dict(kind="man", skin="sk-fair", dhoti="cloth-o", border="#7A2614", upper="cloth-g", crown="kirita", hair="#1E120A", halo=False, quiver=True, weapon="bow"),
    "lakshmana_exile": dict(kind="man", skin="sk-fair", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#2A1A10", quiver=True, weapon="bow", jewels=0),
    "lakshmana_young": dict(kind="man", skin="sk-fair", dhoti="cloth-o", border="#7A2614", upper="cloth-g", crown="kirita", hair="#1E120A", scale=.8, weapon="bow", quiver=True),
    "bharata":    dict(kind="man", skin="sk-wheat", dhoti="cloth-g", border="#E2A92B", upper="cloth-y", crown="kirita", hair="#1E120A"),
    "bharata_ascetic": dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#2A1A10", jewels=0),
    "shatrughna": dict(kind="man", skin="sk-fair", dhoti="cloth-p", border="#E2A92B", upper="cloth-b", crown="kirita", hair="#1E120A"),
    "dasharatha": dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#C4211A", upper="cloth-r", crown="mukut", hair="#E8E4DA", beard="king", robe=True),
    "janaka":     dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#3F7D3A", upper="cloth-g", crown="mukut", hair="#D8D2C6", beard="king", robe=True),
    "king":       dict(kind="man", skin="sk-wheat", dhoti="cloth-b", border="#E2A92B", upper="cloth-r", crown="mukut", hair="#1E120A", robe=True),
    "sita":       dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "sita_exile": dict(kind="woman", skin="sk-fair", saree="cloth-bark", border="#8A5A2A", blouse="#7A5230", crown="none", hair="#120A06", halo=True, jewels=0),
    "sita_captive": dict(kind="woman", skin="sk-fair", saree="cloth-y", border="#B3261E", blouse="#C4211A", crown="none", hair="#120A06", halo=True, jewels=0, loose=True),
    "kausalya":   dict(kind="woman", skin="sk-wheat", saree="cloth-w", border="#C4211A", blouse="#C4211A", crown="tiara", hair="#3A2A20", veil=True),
    "kaikeyi":    dict(kind="woman", skin="sk-fair", saree="cloth-g", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06"),
    "sumitra":    dict(kind="woman", skin="sk-wheat", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#2A1A10", veil=True),
    "manthara":   dict(kind="woman", skin="sk-dusk", saree="cloth-k", border="#7A2614", blouse="#3A2440", crown="none", hair="#C8C0B4", hunch=True, scale=.85),
    "woman":      dict(kind="woman", skin="sk-wheat", saree="cloth-o", border="#C4211A", blouse="#3F7D3A", crown="none", hair="#120A06", veil=True),
    "shabari":    dict(kind="woman", skin="sk-dusk", saree="cloth-bark", border="#5A3A1A", blouse="#6A4426", crown="none", hair="#DAD4CA", hunch=True, scale=.85, jewels=0),
    "ahalya":     dict(kind="woman", skin="sk-fair", saree="cloth-w", border="#E2A92B", blouse="#E2A92B", crown="none", hair="#120A06", halo=True),
    "tara":       dict(kind="woman", skin="sk-vanara2", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#3A2A20"),
    "sage":       dict(kind="sage", skin="sk-wheat", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#E8E4DA", beard="sage", staff=True),
    "vasishtha":  dict(kind="sage", skin="sk-fair", dhoti="cloth-w", border="#C4211A", crown="jata", hair="#F4F0E8", beard="sage", halo=True),
    "vishvamitra":dict(kind="sage", skin="sk-dusk", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#E8E4DA", beard="sage", staff=True, halo=True),
    "valmiki":    dict(kind="sage", skin="sk-wheat", dhoti="cloth-w", border="#3F7D3A", crown="jata", hair="#F4F0E8", beard="sage", halo=True, book=True),
    "narada":     dict(kind="sage", skin="sk-fair", dhoti="cloth-y", border="#C4211A", crown="jata", hair="#1E120A", beard=None, veena=True, halo=True),
    "minister":   dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#3B4F9A", upper="cloth-b", crown="turban", hair="#3A2A20", beard="short"),
    "guha":       dict(kind="man", skin="sk-dusk", dhoti="cloth-g", border="#E2A92B", upper=None, crown="band", hair="#120A06", jewels=1),
    "man":        dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", upper="cloth-r", crown="turban", hair="#1E120A"),
    "soldier":    dict(kind="man", skin="sk-wheat", dhoti="cloth-r", border="#E2A92B", upper=None, crown="helmet", hair="#1E120A", armor=True, weapon="spear"),
    "hanuman":    dict(kind="vanara", skin="sk-vanara", dhoti="cloth-r", border="#E2A92B", crown="mukut", halo=True, weapon="gada", tail=True),
    "sugriva":    dict(kind="vanara", skin="sk-vanara2", dhoti="cloth-g", border="#E2A92B", crown="mukut", tail=True),
    "vali":       dict(kind="vanara", skin="sk-vanara", dhoti="cloth-y", border="#C4211A", crown="mukut", tail=True, garland=True, scale=1.08),
    "angada":     dict(kind="vanara", skin="sk-vanara", dhoti="cloth-b", border="#E2A92B", crown="kirita", tail=True, scale=.92),
    "vanara":     dict(kind="vanara", skin="sk-vanara2", dhoti="cloth-o", border="#7A2614", crown="none", tail=True, scale=.9),
    "jambavan":   dict(kind="bear", skin="sk-bear", dhoti="cloth-y", border="#C4211A", crown="kirita", scale=1.0),
    "ravana":     dict(kind="ravana", skin="sk-ravana", dhoti="cloth-k", border="#E2A92B", upper="cloth-r", crown="raks", hair="#0A0608", armor=True, weapon="sword", scale=1.12),
    "ravana_ascetic": dict(kind="sage", skin="sk-dusk", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#3A2A20", beard="sage", staff=True, sly=True),
    "vibhishana": dict(kind="raks", skin="sk-raks", dhoti="cloth-w", border="#E2A92B", upper="cloth-y", crown="mukut", hair="#0A0608", fangs=False),
    "kumbhakarna":dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#E2A92B", upper=None, crown="raks", hair="#0A0608", fangs=True, scale=1.75, weapon="spear", armor=True),
    "indrajit":   dict(kind="raks", skin="sk-raks2", dhoti="cloth-r", border="#E2A92B", upper=None, crown="raks", hair="#0A0608", fangs=True, armor=True, weapon="bow"),
    "rakshasa":   dict(kind="raks", skin="sk-raks", dhoti="cloth-k", border="#7A2614", upper=None, crown="horns", hair="#0A0608", fangs=True, armor=True, weapon="sword"),
    "rakshasi":   dict(kind="raksi", skin="sk-raks2", saree="cloth-k", border="#7A2614", blouse="#3A2440", crown="horns", hair="#0A0608", fangs=True),
    "shurpanakha":dict(kind="raksi", skin="sk-raks", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#0A0608", fangs=True),
    "tataka":     dict(kind="raksi", skin="sk-raks2", saree="cloth-k", border="#7A2614", blouse="#3A2440", crown="horns", hair="#0A0608", fangs=True, scale=1.6),
    "lava":       dict(kind="man", skin="sk-rama", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#1E120A", scale=.66, quiver=True, weapon="bow", jewels=0),
    "kusha":      dict(kind="man", skin="sk-rama", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#1E120A", scale=.66, quiver=True, weapon="bow", jewels=0),
    "vishnu":     dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="mukut", hair="#0E0A1E", halo=True, garland=True, weapon="chakra"),
    "indra":      dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper="cloth-y", crown="mukut", hair="#1E120A", halo=True, weapon="vajra"),
    "shiva":      dict(kind="sage", skin="sk-raks", dhoti="cloth-bark", border="#5A3A1A", crown="jata", hair="#2A1A10", halo=True, weapon="trishul", moon=True, extra_skin="#8AA6B8"),
    "parashurama":dict(kind="sage", skin="sk-dusk", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#2A1A10", beard="short", halo=True, weapon="axe"),
    "ganga":      dict(kind="woman", skin="sk-fair", saree="cloth-b", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", halo=True),
    "apsara":     dict(kind="woman", skin="sk-fair", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06"),
    "shanta":     dict(kind="woman", skin="sk-fair", saree="cloth-y", border="#C4211A", blouse="#C4211A", crown="tiara", hair="#120A06"),
    "mandodari":  dict(kind="woman", skin="sk-wheat", saree="cloth-k", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", veil=True),
    "rishyashringa": dict(kind="sage", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", crown="jata", hair="#3A2418", beard=None, horn=True),
    "agastya":    dict(kind="sage", skin="sk-dusk", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#F4F0E8", beard="sage", halo=True),
    "bharadvaja": dict(kind="sage", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", crown="jata", hair="#F4F0E8", beard="sage"),
    "anasuya":    dict(kind="woman", skin="sk-wheat", saree="cloth-o", border="#8A3A0A", blouse="#C2540A", crown="none", hair="#E8E4DA", hunch=True, jewels=0),
    "sumantra":   dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#3B4F9A", upper="cloth-b", crown="turban", hair="#D8D2C6", beard="king"),
    "maricha":    dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#7A2614", upper=None, crown="horns", hair="#0A0608", fangs=True, weapon="sword"),
    "khara":      dict(kind="raks", skin="sk-raks", dhoti="cloth-r", border="#E2A92B", upper=None, crown="raks", hair="#0A0608", fangs=True, armor=True, weapon="sword", scale=1.1),
    "viradha":    dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#7A2614", upper=None, crown="horns", hair="#0A0608", fangs=True, scale=1.5, weapon="spear"),
    "trijata":    dict(kind="raksi", skin="sk-raks", saree="cloth-g", border="#E2A92B", blouse="#3A2440", crown="none", hair="#C8C0B4", fangs=False),
    "sita_queen": dict(kind="woman", skin="sk-fair", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="mukutf", hair="#120A06", halo=True),
    "rama_king":  dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="mukut", hair="#0E0A1E", halo=True, garland=True, robe=True),
    # ---------------- Mahabharata
    "krishna":    dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="peacock", hair="#0E0A1E", halo=True, garland=True, weapon="flute"),
    "krishna_war":dict(kind="man", skin="sk-rama", dhoti="cloth-y", border="#C4211A", upper="cloth-o", crown="peacock", hair="#0E0A1E", halo=True, garland=True, weapon="whip"),
    "arjuna":     dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#C4211A", upper="cloth-r", crown="kirita", hair="#1E120A", quiver=True, weapon="bow", armor=True),
    "arjuna_exile": dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#1E120A", quiver=True, weapon="bow", jewels=0),
    "bhima":      dict(kind="man", skin="sk-dusk", dhoti="cloth-o", border="#7A2614", upper=None, crown="kirita", hair="#120A06", weapon="gada", scale=1.15, beard="short"),
    "yudhishthira": dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#E2A92B", upper="cloth-y", crown="mukut", hair="#1E120A", weapon="spear", beard="short"),
    "yudhishthira_exile": dict(kind="man", skin="sk-wheat", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="jata", hair="#1E120A", jewels=0),
    "nakula":     dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper="cloth-g", crown="kirita", hair="#1E120A", weapon="sword"),
    "sahadeva":   dict(kind="man", skin="sk-fair", dhoti="cloth-g", border="#E2A92B", upper="cloth-b", crown="kirita", hair="#1E120A", weapon="sword"),
    "draupadi":   dict(kind="woman", skin="sk-dusk", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#0A0604", halo=True),
    "draupadi_loose": dict(kind="woman", skin="sk-dusk", saree="cloth-r", border="#E2A92B", blouse="#E2A92B", crown="none", hair="#0A0604", halo=True, loose=True),
    "draupadi_exile": dict(kind="woman", skin="sk-dusk", saree="cloth-bark", border="#8A5A2A", blouse="#7A5230", crown="none", hair="#0A0604", loose=True, jewels=0),
    "kunti":      dict(kind="woman", skin="sk-wheat", saree="cloth-w", border="#C4211A", blouse="#C4211A", crown="none", hair="#C8C0B4", veil=True),
    "gandhari":   dict(kind="woman", skin="sk-fair", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#3A2A20", blindfold=True, veil=True),
    "dhritarashtra": dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#3B4F9A", upper="cloth-b", crown="mukut", hair="#E8E4DA", beard="king", blind=True, robe=True),
    "duryodhana": dict(kind="man", skin="sk-wheat", dhoti="cloth-p", border="#E2A92B", upper="cloth-k", crown="mukut", hair="#120A06", weapon="gada", armor=True, beard="short"),
    "dushasana":  dict(kind="man", skin="sk-dusk", dhoti="cloth-k", border="#7A2614", upper="cloth-r", crown="kirita", hair="#120A06", weapon="sword", beard="short"),
    "karna":      dict(kind="man", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", upper=None, crown="mukut", hair="#1E120A", quiver=True, weapon="bow", armor=True, halo=True, sunhalo=True),
    "bhishma":    dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", upper="cloth-w", crown="mukut", hair="#F4F0E8", beard="sage", quiver=True, weapon="bow", armor=True),
    "bhishma_bed":dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#E2A92B", upper=None, crown="none", hair="#F4F0E8", beard="sage"),
    "drona":      dict(kind="sage", skin="sk-wheat", dhoti="cloth-o", border="#8A3A0A", crown="jata", hair="#E8E4DA", beard="sage", weapon="bow", quiver=True, armor=True),
    "kripa":      dict(kind="sage", skin="sk-wheat", dhoti="cloth-w", border="#8A3A0A", crown="jata", hair="#D8D2C6", beard="short", weapon="bow", quiver=True),
    "ashwatthama":dict(kind="man", skin="sk-wheat", dhoti="cloth-o", border="#7A2614", upper=None, crown="jata", hair="#1E120A", weapon="sword", armor=True, gem=True),
    "vidura":     dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#3F7D3A", upper="cloth-g", crown="turban", hair="#E8E4DA", beard="king"),
    "shakuni":    dict(kind="man", skin="sk-fair", dhoti="cloth-k", border="#C4211A", upper="cloth-g", crown="turban", hair="#C8C0B4", beard="short", hunch=True, scale=.95),
    "sanjaya":    dict(kind="man", skin="sk-wheat", dhoti="cloth-w", border="#3B4F9A", upper="cloth-b", crown="turban", hair="#3A2A20", beard="short"),
    "vyasa":      dict(kind="sage", skin="sk-dusk", dhoti="cloth-w", border="#C4211A", crown="jata", hair="#2A1A10", beard="sage", halo=True, book=True),
    "ganesha":    dict(kind="ganesha", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", crown="mukut", halo=True, scale=1.0),
    "shantanu":   dict(kind="man", skin="sk-wheat", dhoti="cloth-b", border="#E2A92B", upper="cloth-r", crown="mukut", hair="#1E120A", robe=True),
    "satyavati":  dict(kind="woman", skin="sk-dusk", saree="cloth-b", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#0A0604"),
    "pandu":      dict(kind="man", skin="sk-fair", dhoti="cloth-w", border="#C4211A", upper="cloth-y", crown="mukut", hair="#1E120A", weapon="bow", quiver=True),
    "madri":      dict(kind="woman", skin="sk-fair", saree="cloth-g", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06"),
    "abhimanyu":  dict(kind="man", skin="sk-wheat", dhoti="cloth-r", border="#E2A92B", upper=None, crown="kirita", hair="#1E120A", weapon="bow", quiver=True, armor=True, scale=.9),
    "ghatotkacha":dict(kind="raks", skin="sk-raks2", dhoti="cloth-k", border="#E2A92B", upper=None, crown="raks", hair="#0A0608", fangs=True, scale=1.7, weapon="gada", armor=True),
    "hidimbi":    dict(kind="raksi", skin="sk-raks", saree="cloth-g", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#0A0608", fangs=False),
    "drupada":    dict(kind="man", skin="sk-wheat", dhoti="cloth-y", border="#C4211A", upper="cloth-r", crown="mukut", hair="#D8D2C6", beard="king", robe=True),
    "dhrishtadyumna": dict(kind="man", skin="sk-dusk", dhoti="cloth-r", border="#E2A92B", upper=None, crown="kirita", hair="#120A06", weapon="sword", armor=True),
    "shikhandi":  dict(kind="man", skin="sk-fair", dhoti="cloth-p", border="#E2A92B", upper=None, crown="kirita", hair="#120A06", weapon="bow", quiver=True),
    "virata":     dict(kind="man", skin="sk-wheat", dhoti="cloth-b", border="#E2A92B", upper="cloth-y", crown="mukut", hair="#C8C0B4", beard="king", robe=True),
    "kichaka":    dict(kind="man", skin="sk-dusk", dhoti="cloth-k", border="#7A2614", upper="cloth-r", crown="kirita", hair="#120A06", beard="short", scale=1.08),
    "jayadratha": dict(kind="man", skin="sk-wheat", dhoti="cloth-g", border="#E2A92B", upper=None, crown="mukut", hair="#120A06", weapon="bow", armor=True, beard="short"),
    "shalya":     dict(kind="man", skin="sk-fair", dhoti="cloth-y", border="#3B4F9A", upper=None, crown="mukut", hair="#C8C0B4", beard="king", weapon="spear", armor=True),
    "balarama":   dict(kind="man", skin="sk-fair", dhoti="cloth-b", border="#E2A92B", upper="cloth-b", crown="mukut", hair="#1E120A", weapon="plough", halo=True, scale=1.08),
    "subhadra":   dict(kind="woman", skin="sk-fair", saree="cloth-y", border="#C4211A", blouse="#C4211A", crown="tiara", hair="#120A06"),
    "uttara":     dict(kind="woman", skin="sk-fair", saree="cloth-p", border="#E2A92B", blouse="#E2A92B", crown="tiara", hair="#120A06", scale=.92),
    "ekalavya":   dict(kind="man", skin="sk-dusk", dhoti="cloth-bark", border="#5A3A1A", upper=None, crown="band", hair="#120A06", weapon="bow", quiver=True, jewels=1, scale=.9),
    "yaksha":     dict(kind="raks", skin="sk-raks", dhoti="cloth-g", border="#E2A92B", upper=None, crown="mukut", hair="#0A0608", fangs=False, halo=True),
    "yama":       dict(kind="man", skin="sk-ravana", dhoti="cloth-r", border="#E2A92B", upper=None, crown="raks", hair="#0A0608", weapon="noose", halo=True),
    "savitri":    dict(kind="woman", skin="sk-fair", saree="cloth-bark", border="#8A5A2A", blouse="#C4211A", crown="none", hair="#120A06", halo=True),
    "nala":       dict(kind="man", skin="sk-wheat", dhoti="cloth-y", border="#C4211A", upper="cloth-g", crown="mukut", hair="#1E120A"),
    "damayanti":  dict(kind="woman", skin="sk-fair", saree="cloth-o", border="#E2A92B", blouse="#3F7D3A", crown="tiara", hair="#120A06"),
    "warrior":    dict(kind="man", skin="sk-wheat", dhoti="cloth-r", border="#E2A92B", upper=None, crown="helmet", hair="#1E120A", armor=True, weapon="sword"),
    "kaurava":    dict(kind="man", skin="sk-dusk", dhoti="cloth-k", border="#E2A92B", upper=None, crown="kirita", hair="#120A06", armor=True, weapon="bow", quiver=True),
    "brahma":     dict(kind="sage", skin="sk-fair", dhoti="cloth-r", border="#E2A92B", crown="mukut", hair="#F4F0E8", beard="sage", halo=True, heads4=True, book=True),
    "agni":       dict(kind="man", skin="sk-dusk", dhoti="cloth-r", border="#E2A92B", upper="cloth-o", crown="flame", hair="#C4211A", halo=True),
}

# ---------------------------------------------------------------- poses
# Arms as (shoulder, elbow, hand) for back and front arm; hand style.
def arms_for(pose):
    sb, sf = (-20, -142), (22, -142)
    P = {
        "stand":   ((sb, (-25, -104), (-27, -66)), (sf, (30, -104), (34, -68)), "open", "open"),
        "anjali":  ((sb, (2, -108), (22, -124)), (sf, (40, -112), (24, -126)), "none", "anjali"),
        "bless":   ((sb, (-25, -104), (-27, -66)), (sf, (48, -122), (52, -164)), "open", "palm"),
        "point":   ((sb, (-25, -104), (-27, -66)), (sf, (56, -140), (90, -146)), "open", "point"),
        "give":    ((sb, (-25, -104), (-27, -66)), (sf, (48, -112), (74, -118)), "open", "give"),
        "draw":    ((sb, (12, -136), (-4, -150)), (sf, (56, -144), (86, -146)), "fist", "fist"),
        "bow":     ((sb, (-25, -104), (-27, -66)), (sf, (38, -110), (46, -122)), "open", "fist"),
        "grief":   ((sb, (-25, -104), (-27, -70)), (sf, (44, -150), (24, -184)), "open", "palm"),
        "mace":    ((sb, (-25, -104), (-27, -66)), (sf, (40, -120), (30, -152)), "open", "fist"),
        "sword":   ((sb, (-30, -112), (-36, -82)), (sf, (46, -170), (54, -204)), "open", "fist"),
        "carry":   ((sb, (-30, -190), (-10, -236)), (sf, (44, -190), (26, -238)), "fist", "fist"),
        "hold":    ((sb, (4, -104), (24, -110)), (sf, (40, -106), (32, -112)), "none", "give"),
        "spear":   ((sb, (-25, -104), (-27, -66)), (sf, (40, -116), (40, -132)), "open", "fist"),
        "embrace": ((sb, (10, -118), (40, -128)), (sf, (54, -128), (66, -132)), "none", "open"),
    }
    return P.get(pose, P["stand"])

# ---------------------------------------------------------------- parts
def stroke_arm(o, pts3, skin, line, w=12):
    (x0, y0), (x1, y1), (x2, y2) = pts3
    d = f"M{f(x0)} {f(y0)} Q{f(x1)} {f(y1)} {f(x2)} {f(y2)}"
    o.append(f'<path d="{d}" fill="none" stroke="{line}" stroke-width="{w+3}" stroke-linecap="round"/>')
    o.append(f'<path d="{d}" fill="none" stroke="url(#{skin})" stroke-width="{w}" stroke-linecap="round"/>')

def hand(o, x, y, style, skin, line):
    if style == "none":
        return
    if style == "palm":
        o.append(f'<path d="M{f(x-7)} {f(y+8)} q-3 -12 0 -20 q3 0 3 8 q1 -12 5 -12 q3 0 3 11 q2 -9 5 -8 q3 1 2 10 q3 -5 5 -3 q2 8 -5 16 q-6 5 -18 -2z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
        return
    if style == "anjali":
        o.append(f'<path d="M{f(x-6)} {f(y+12)} q2 -22 8 -30 q4 2 4 8 q3 -2 5 1 q-2 16 -9 24z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
        return
    if style == "point":
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="6" fill="url(#{skin})" stroke="{line}" stroke-width="1"/><path d="M{f(x+4)} {f(y-2)} l12 -2" stroke="url(#{skin})" stroke-width="4" stroke-linecap="round"/>')
        return
    r = 6.5 if style in ("open", "give") else 6
    o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{r}" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')

def bangles(o, x, y):
    o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="3" fill="url(#gold)"/>')

def head_human(o, hx, hy, c, line):
    skin = c["skin"]
    hair = c.get("hair", "#120A06")
    kind = c["kind"]
    female = kind in ("woman", "raksi")
    # back hair
    if female:
        if c.get("loose"):
            o.append(f'<path d="M{f(hx-14)} {f(hy-18)} q-26 8 -24 60 q2 40 -8 70 q20 -6 28 -40 q6 -40 8 -70z" fill="{hair}"/>')
        else:
            o.append(f'<path d="M{f(hx-16)} {f(hy-16)} q-18 12 -14 34 q4 10 12 6z" fill="{hair}"/><circle cx="{f(hx-22)}" cy="{f(hy+8)}" r="11" fill="{hair}"/><circle cx="{f(hx-22)}" cy="{f(hy+8)}" r="11" fill="none" stroke="url(#gold)" stroke-width="1.5" stroke-dasharray="3 3"/>')
            o.append(f'<path d="M{f(hx-24)} {f(hy+16)} q-8 40 2 84" fill="none" stroke="{hair}" stroke-width="7" stroke-linecap="round"/>')
            for k in range(6):
                o.append(f'<path d="M{f(hx-27)} {f(hy+24+k*12)} l6 6" stroke="#000" stroke-opacity=".25" stroke-width="1.2"/>')
    elif kind in ("man", "raks", "ravana") and c.get("crown") not in ("jata",):
        o.append(f'<path d="M{f(hx-30)} {f(hy-16)} q-6 30 -4 62 q8 16 18 6 q-4 -30 0 -54z" fill="{hair}"/>')
        for k in range(4):
            o.append(f'<circle cx="{f(hx-26+(k%2)*5)}" cy="{f(hy+4+k*10)}" r="5" fill="{hair}"/>')
    # neck
    o.append(f'<path d="M{f(hx-7)} {f(hy+18)} l2 14 h14 l2 -16z" fill="url(#{skin})"/>')
    # face (profile right)
    o.append(f'<path d="M{f(hx-14)} {f(hy-2)} q-2 -24 17 -25 q19 -1 22 17 q1 5 6 9 q-3 3 -6 3 q2 6 -1 9 q-2 8 -12 9 q-15 2 -24 -8z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
    # front hair line
    if c.get("crown") != "jata" or female:
        o.append(f'<path d="M{f(hx-24)} {f(hy-12)} q10 -14 30 -12 q-10 4 -14 14 q-4 14 -8 16 q-6 -6 -8 -18z" fill="{hair}"/>')
    # eye, brow, lips
    o.append(f'<path d="M{f(hx+11)} {f(hy-6)} q6 -4 11 0 q-6 4 -11 0z" fill="#fff"/><circle cx="{f(hx+18)}" cy="{f(hy-6)}" r="2" fill="#120A06"/>')
    brow = "#E8E4DA" if hair in ("#E8E4DA", "#F4F0E8", "#D8D2C6", "#DAD4CA", "#C8C0B4") else "#1A0E06"
    if kind in ("raks", "raksi", "ravana"):
        o.append(f'<path d="M{f(hx+8)} {f(hy-14)} l16 4" stroke="{brow}" stroke-width="3" stroke-linecap="round"/><circle cx="{f(hx+18)}" cy="{f(hy-6)}" r="2" fill="#C4211A"/>')
    else:
        o.append(f'<path d="M{f(hx+9)} {f(hy-12)} q7 -4 13 0" fill="none" stroke="{brow}" stroke-width="1.6"/>')
    o.append(f'<path d="M{f(hx+22)} {f(hy+10)} q3 1 5 -1" fill="none" stroke="#B3261E" stroke-width="2.2" stroke-linecap="round"/>')
    if c.get("fangs"):
        o.append(f'<path d="M{f(hx+20)} {f(hy+10)} l2 6 l2 -6z M{f(hx+25)} {f(hy+9)} l1.5 5 l1.5 -5z" fill="#FFF"/>')
    # tilak
    if not female and kind not in ("raks", "ravana"):
        o.append(f'<path d="M{f(hx+21)} {f(hy-20)} v7" stroke="#C4211A" stroke-width="2"/><path d="M{f(hx+18)} {f(hy-20)} v6 M{f(hx+24)} {f(hy-20)} v6" stroke="#FFF" stroke-width="1"/>' if c.get("halo") else f'<path d="M{f(hx+21)} {f(hy-20)} v6" stroke="#C4211A" stroke-width="2"/>')
    if female:
        o.append(f'<circle cx="{f(hx+22)}" cy="{f(hy-17)}" r="2" fill="#C4211A"/>')
        if c.get("jewels", 2):
            o.append(f'<circle cx="{f(hx+27)}" cy="{f(hy+4)}" r="2.5" fill="none" stroke="url(#gold)" stroke-width="1.5"/>')
    # moustache / beard
    beard = c.get("beard")
    bcol = hair if hair not in ("#0E0A1E",) else "#1A0E06"
    if beard == "sage":
        o.append(f'<path d="M{f(hx+4)} {f(hy+6)} q10 4 22 2 q4 18 -6 40 q-10 22 -24 30 q4 -22 -2 -40 q-4 -18 10 -32z" fill="{bcol}" stroke="#B8B0A0" stroke-width=".8"/>')
        o.append(f'<path d="M{f(hx+14)} {f(hy+6)} q8 2 14 -2" fill="none" stroke="{bcol}" stroke-width="3" stroke-linecap="round"/>')
    elif beard == "king":
        o.append(f'<path d="M{f(hx+4)} {f(hy+8)} q12 4 22 0 q2 14 -8 22 q-10 6 -18 0 q-4 -10 4 -22z" fill="{bcol}"/>')
        o.append(f'<path d="M{f(hx+14)} {f(hy+6)} q8 2 14 -2" fill="none" stroke="{bcol}" stroke-width="3" stroke-linecap="round"/>')
    elif beard == "short" or kind in ("raks", "ravana"):
        o.append(f'<path d="M{f(hx+14)} {f(hy+6)} q8 3 15 -2" fill="none" stroke="#1A0E06" stroke-width="2.4" stroke-linecap="round"/>')
    # earring
    if c.get("jewels", 2):
        o.append(f'<circle cx="{f(hx-2)}" cy="{f(hy+8)}" r="4.5" fill="url(#gold)"/><circle cx="{f(hx-2)}" cy="{f(hy+15)}" r="2.4" fill="#C4211A"/>')
    else:
        o.append(f'<circle cx="{f(hx-2)}" cy="{f(hy+8)}" r="2.5" fill="#7A5230"/>')
    crown(o, hx, hy, c, hair)
    if c.get("blindfold"):
        o.append(f'<path d="M{f(hx-16)} {f(hy-10)} q22 -4 44 2 l-1 8 q-22 -6 -44 -2z" fill="#F2E6CF" stroke="#B8A888" stroke-width="1"/><path d="M{f(hx-16)} {f(hy-6)} q-10 6 -14 20" stroke="#F2E6CF" stroke-width="4" fill="none"/>')
    if c.get("blind"):
        o.append(f'<path d="M{f(hx+10)} {f(hy-7)} q6 -4 12 0 q-6 3 -12 0z" fill="url(#{c["skin"]})"/><path d="M{f(hx+10)} {f(hy-6)} q6 3 12 0" fill="none" stroke="#5A3A22" stroke-width="1.4"/>')
    if c.get("gem"):
        o.append(f'<circle cx="{f(hx+20)}" cy="{f(hy-20)}" r="4" fill="#7FD0FF" stroke="#FFF" stroke-width="1.2"/>')
    if c.get("moon"):
        o.append(f'<path d="M{f(hx+6)} {f(hy-50)} q10 6 18 -2 q-8 10 -18 2z" fill="#F4F1E4"/><path d="M{f(hx-14)} {f(hy+26)} q20 16 40 0 q6 -6 0 -10" fill="none" stroke="#3F7D3A" stroke-width="4"/>')
    if c.get("horn"):
        o.append(f'<path d="M{f(hx+12)} {f(hy-20)} q4 -16 -2 -26 q10 8 8 26z" fill="#E8E0CC" stroke="#6A5A40"/>')

def crown(o, hx, hy, c, hair):
    t = c.get("crown", "none")
    if t == "mukut":
        o.append(f'<path d="M{f(hx-20)} {f(hy-18)} q22 -8 44 2 l-4 -34 l-7 10 l-6 -26 l-7 22 l-8 -30 l-6 30 l-8 -16z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.2"/>')
        o.append(f'<rect x="{f(hx-22)}" y="{f(hy-23)}" width="48" height="7" rx="2" fill="url(#gold)" stroke="#8A5A10" stroke-width="1"/>')
        for dx, col in ((-12, "#C4211A"), (0, "#3F7D3A"), (12, "#C4211A")):
            o.append(f'<circle cx="{f(hx+dx)}" cy="{f(hy-19.5)}" r="2.6" fill="{col}"/>')
        o.append(f'<circle cx="{f(hx-5)}" cy="{f(hy-40)}" r="3.5" fill="#C4211A" stroke="#FFE38A" stroke-width="1"/>')
        o.append(f'<path d="M{f(hx-24)} {f(hy-20)} q-14 -4 -16 8 q8 -4 16 0z" fill="url(#gold)"/>')
    elif t == "kirita":
        o.append(f'<path d="M{f(hx-18)} {f(hy-18)} q20 -10 40 0 l-2 -14 l-6 6 l-6 -20 l-6 16 l-6 -22 l-6 20 l-6 -8z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.2"/>')
        o.append(f'<rect x="{f(hx-20)}" y="{f(hy-22)}" width="44" height="6" rx="2" fill="url(#gold)" stroke="#8A5A10" stroke-width="1"/>')
        o.append(f'<circle cx="{f(hx+2)}" cy="{f(hy-19)}" r="2.4" fill="#C4211A"/>')
    elif t == "tiara":
        o.append(f'<path d="M{f(hx-16)} {f(hy-20)} q18 -10 38 0" fill="none" stroke="url(#gold)" stroke-width="4"/><path d="M{f(hx+4)} {f(hy-28)} l4 -8 l4 8 l-4 6z" fill="url(#gold)"/><circle cx="{f(hx+8)}" cy="{f(hy-27)}" r="2" fill="#C4211A"/>')
        o.append(f'<path d="M{f(hx+20)} {f(hy-20)} q2 4 0 8" stroke="url(#gold)" stroke-width="2" fill="none"/><circle cx="{f(hx+20)}" cy="{f(hy-10)}" r="2" fill="#FFF"/>')
        if c.get("veil"):
            o.append(f'<path d="M{f(hx-26)} {f(hy-14)} q20 -28 50 -12 q-30 -2 -42 16 q-8 26 -6 70 q-14 -40 -2 -74z" fill="url(#{c.get("saree","cloth-r")})" opacity=".92"/>')
    elif t == "jata":
        jc = c.get("hair", "#2A1A10")
        o.append(f'<path d="M{f(hx-22)} {f(hy-10)} q-4 -22 18 -24 q20 0 22 14 q-20 -6 -40 10z" fill="{jc}"/>')
        o.append(f'<ellipse cx="{f(hx-2)}" cy="{f(hy-34)}" rx="13" ry="12" fill="{jc}"/><ellipse cx="{f(hx-2)}" cy="{f(hy-46)}" rx="8" ry="8" fill="{jc}"/>')
        for k in range(3):
            o.append(f'<path d="M{f(hx-12+k*8)} {f(hy-42)} q2 8 0 16" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.2"/>')
        o.append(f'<path d="M{f(hx-14)} {f(hy-26)} q12 4 26 0" fill="none" stroke="#7A4A20" stroke-width="3" stroke-dasharray="2 2"/>')
        o.append(f'<path d="M{f(hx-26)} {f(hy-12)} q-6 26 0 56 q8 6 12 -2 q-6 -26 -2 -50z" fill="{jc}"/>')
    elif t == "turban":
        col = "#C4211A" if c.get("dhoti") != "cloth-r" else "#E2A92B"
        o.append(f'<path d="M{f(hx-20)} {f(hy-12)} q-4 -24 20 -26 q24 0 24 18 q-22 -6 -44 8z" fill="{col}"/><path d="M{f(hx-16)} {f(hy-22)} q18 -10 36 0 M{f(hx-18)} {f(hy-16)} q20 -8 40 2" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><circle cx="{f(hx+6)}" cy="{f(hy-30)}" r="3" fill="url(#gold)"/><path d="M{f(hx+6)} {f(hy-32)} q4 -14 12 -16" fill="none" stroke="#F2E6CF" stroke-width="2"/>')
    elif t == "helmet":
        o.append(f'<path d="M{f(hx-18)} {f(hy-10)} q-2 -26 20 -28 q22 2 22 22 q-20 -8 -42 6z" fill="#8A8E96" stroke="#3A3E46" stroke-width="1.2"/><path d="M{f(hx+2)} {f(hy-38)} l2 -10 l2 10z" fill="#C4211A"/>')
    elif t == "band":
        o.append(f'<path d="M{f(hx-18)} {f(hy-16)} q20 -10 40 0" fill="none" stroke="#C4211A" stroke-width="4"/><path d="M{f(hx-14)} {f(hy-22)} q-6 -16 6 -22 q0 12 -6 22z" fill="#2E6E4E"/>')
    elif t == "raks":
        o.append(f'<path d="M{f(hx-22)} {f(hy-18)} q22 -8 46 2 l-2 -22 l-8 8 l-4 -28 l-8 22 l-6 -30 l-6 28 l-8 -22 l-2 24z" fill="url(#gold)" stroke="#4A2A08" stroke-width="1.2"/>')
        o.append(f'<rect x="{f(hx-24)}" y="{f(hy-23)}" width="50" height="7" rx="2" fill="#2A1830" stroke="url(#gold)" stroke-width="1.5"/>')
        for dx in (-12, 0, 12):
            o.append(f'<circle cx="{f(hx+dx)}" cy="{f(hy-19.5)}" r="2.4" fill="#7FD0FF"/>')
    elif t == "horns":
        o.append(f'<path d="M{f(hx-6)} {f(hy-22)} q-10 -20 4 -34 q-2 16 6 30z M{f(hx+12)} {f(hy-20)} q6 -20 22 -24 q-10 10 -14 26z" fill="#E8E0CC" stroke="#6A5A40" stroke-width="1"/>')
        o.append(f'<path d="M{f(hx-24)} {f(hy-14)} l-6 -10 l8 2 l2 -12 l6 8 l6 -10 l4 10 l8 -6" fill="none" stroke="{hair}" stroke-width="5" stroke-linejoin="round"/>')
    elif t == "peacock":
        o.append(f'<path d="M{f(hx-20)} {f(hy-18)} q22 -8 44 2 l-4 -30 l-7 10 l-6 -22 l-7 18 l-8 -24 l-6 26 l-8 -14z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.2"/><rect x="{f(hx-22)}" y="{f(hy-23)}" width="48" height="7" rx="2" fill="url(#gold)" stroke="#8A5A10" stroke-width="1"/><circle cx="{f(hx+2)}" cy="{f(hy-19.5)}" r="2.6" fill="#C4211A"/>')
        o.append(f'<path d="M{f(hx+10)} {f(hy-40)} q22 -30 14 -64" fill="none" stroke="#2E6E4E" stroke-width="2.2"/>' + "".join(f'<path d="M{f(hx+10+20*k/9)} {f(hy-40-64*k/9)} l-8 -3 M{f(hx+10+20*k/9)} {f(hy-40-64*k/9)} l8 -1" stroke="#3F9D5A" stroke-width="1.4"/>' for k in range(10)))
        fx, fy = hx + 24, hy - 106
        o.append(f'<ellipse cx="{f(fx)}" cy="{f(fy)}" rx="10" ry="14" fill="#2E8B57"/><ellipse cx="{f(fx)}" cy="{f(fy+2)}" rx="7" ry="10" fill="#E2A92B"/><ellipse cx="{f(fx)}" cy="{f(fy+3)}" rx="5" ry="7" fill="#1A7FA8"/><ellipse cx="{f(fx)}" cy="{f(fy+4)}" rx="2.6" ry="4" fill="#102A6B"/>')
    elif t == "mukutf":
        o.append(f'<path d="M{f(hx-16)} {f(hy-18)} q18 -8 36 2 l-3 -22 l-6 8 l-5 -18 l-5 16 l-6 -20 l-5 20 l-6 -10z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.2"/><circle cx="{f(hx+2)}" cy="{f(hy-22)}" r="2.4" fill="#C4211A"/>')
    elif t == "flame":
        o.append(f'<path d="M{f(hx-16)} {f(hy-16)} q-8 -24 6 -40 q0 14 8 18 q2 -20 14 -28 q-2 18 8 26 q6 -6 4 -16 q12 14 2 40z" fill="url(#fire)"/>')

def head_vanara(o, hx, hy, c, line):
    skin = c["skin"]
    muzzle = "#F4D8B0" if c["kind"] == "vanara" else "#8A6A50"
    if c["kind"] == "bear":
        o.append(f'<circle cx="{f(hx-14)}" cy="{f(hy-22)}" r="8" fill="url(#{skin})"/>')
        o.append(f'<path d="M{f(hx-24)} {f(hy)} q-2 -30 24 -30 q22 0 26 18 q16 2 18 14 q-2 12 -18 10 q-8 12 -24 12 q-24 0 -26 -24z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
        o.append(f'<path d="M{f(hx+20)} {f(hy-6)} q18 -2 22 10 q-6 10 -22 6z" fill="{muzzle}"/><circle cx="{f(hx+42)}" cy="{f(hy+2)}" r="4" fill="#120A06"/>')
        o.append(f'<circle cx="{f(hx+12)}" cy="{f(hy-10)}" r="2.6" fill="#FFE38A"/><circle cx="{f(hx+12)}" cy="{f(hy-10)}" r="1.4" fill="#120A06"/>')
        o.append(f'<path d="M{f(hx-24)} {f(hy+16)} q14 18 40 10" fill="none" stroke="#DAD4CA" stroke-width="4"/>')
        crown(o, hx, hy - 4, c, "#000")
        return
    o.append(f'<path d="M{f(hx-7)} {f(hy+18)} l2 14 h14 l2 -16z" fill="url(#{skin})"/>')
    o.append(f'<circle cx="{f(hx-16)}" cy="{f(hy-4)}" r="9" fill="url(#{skin})" stroke="{line}" stroke-width="1"/><circle cx="{f(hx-16)}" cy="{f(hy-4)}" r="4.5" fill="{muzzle}"/>')
    o.append(f'<path d="M{f(hx-16)} {f(hy-4)} q-2 -30 22 -28 q22 2 22 20 q2 10 -2 16 q-10 14 -24 16 q-18 0 -18 -24z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
    o.append(f'<path d="M{f(hx-14)} {f(hy-4)} url" />' if False else "")
    o.append(f'<path d="M{f(hx-14)} {f(hy-4)} q0 -22 20 -22" fill="url(#fur)"/>')
    # face mask & muzzle
    o.append(f'<path d="M{f(hx+2)} {f(hy-16)} q14 -8 22 2 q2 6 0 10 q12 0 16 8 q2 12 -12 16 q-14 4 -22 -4 q-8 -10 -4 -32z" fill="{muzzle}" stroke="{line}" stroke-width=".8"/>')
    o.append(f'<path d="M{f(hx+28)} {f(hy+4)} q6 0 10 4" fill="none" stroke="#5A2A0A" stroke-width="2"/><circle cx="{f(hx+36)}" cy="{f(hy-2)}" r="2.2" fill="#3A1A08"/>')
    o.append(f'<path d="M{f(hx+20)} {f(hy+14)} q8 2 14 -4" fill="none" stroke="#7A2614" stroke-width="2" stroke-linecap="round"/>')
    o.append(f'<path d="M{f(hx+10)} {f(hy-10)} q6 -4 11 0 q-6 4 -11 0z" fill="#FFF"/><circle cx="{f(hx+16)}" cy="{f(hy-10)}" r="2" fill="#120A06"/>')
    o.append(f'<path d="M{f(hx+6)} {f(hy-16)} q10 -6 18 0" fill="none" stroke="#5A2A0A" stroke-width="2.2"/>')
    if c.get("halo"):
        o.append(f'<path d="M{f(hx+18)} {f(hy-26)} v8" stroke="#C4211A" stroke-width="2.2"/>')
    o.append(f'<circle cx="{f(hx-2)}" cy="{f(hy+10)}" r="4" fill="url(#gold)"/>')
    crown(o, hx + 2, hy - 2, c, "#000")

def head_ganesha(o, hx, hy, c, line):
    sk = "#F2C9A0"
    o.append(f'<path d="M{f(hx-7)} {f(hy+18)} l2 14 h14 l2 -16z" fill="url(#{c["skin"]})"/>')
    o.append(f'<path d="M{f(hx-30)} {f(hy-12)} q-16 30 6 48 q18 -6 18 -34z" fill="#E8B48A" stroke="{line}" stroke-width="1"/>')
    o.append(f'<path d="M{f(hx-20)} {f(hy)} q-2 -32 26 -32 q30 0 30 26 q2 14 -6 26 q4 20 0 40 q-4 12 -12 8 q6 -14 2 -36 q-10 6 -22 2 q-18 -6 -18 -34z" fill="{sk}" stroke="{line}" stroke-width="1"/>')
    o.append(f'<path d="M{f(hx+26)} {f(hy+10)} q14 4 18 -6" stroke="#FFF8EC" stroke-width="4" stroke-linecap="round" fill="none"/>')
    o.append(f'<circle cx="{f(hx+16)}" cy="{f(hy-8)}" r="2.4" fill="#120A06"/><path d="M{f(hx+8)} {f(hy-22)} q8 -6 16 0" stroke="#C4211A" stroke-width="2.4" fill="none"/>')
    crown(o, hx + 4, hy - 6, c, "#000")

def head_ravana(o, hx, hy, c, line):
    # nine more heads in a shallow arc behind the main one (ten in all)
    for dx in (-88, -66, -44, -22, 22, 44, 66, 88):
        ox, oy = hx + dx, hy + 2 + abs(dx) * .1
        sub = []
        head_human(sub, 0, 0, {**c, "crown": "raks", "jewels": 1, "hair": "#0A0608", "kind": "raksnohair"}, line)
        o.append(f'<g transform="translate({f(ox)} {f(oy)}) scale(.72)">{"".join(sub)}</g>')
    head_human(o, hx, hy, c, line)

# ---------------------------------------------------------------- props held
def bow(o, x, y, h=190, string=True):
    top, bot = y - h / 2, y + h / 2
    o.append(f'<path d="M{f(x-4)} {f(top)} Q{f(x+30)} {f(y)} {f(x-4)} {f(bot)}" fill="none" stroke="#5E2A10" stroke-width="6" stroke-linecap="round"/>')
    o.append(f'<path d="M{f(x-4)} {f(top)} Q{f(x+30)} {f(y)} {f(x-4)} {f(bot)}" fill="none" stroke="#E2A92B" stroke-width="1.8" stroke-dasharray="6 9"/>')
    o.append(f'<circle cx="{f(x-4)}" cy="{f(top)}" r="3.5" fill="url(#gold)"/><circle cx="{f(x-4)}" cy="{f(bot)}" r="3.5" fill="url(#gold)"/>')
    if string:
        o.append(f'<line x1="{f(x-4)}" y1="{f(top)}" x2="{f(x-4)}" y2="{f(bot)}" stroke="#F2E6CF" stroke-width="1.1"/>')

def quiver(o, x, y):
    o.append(f'<g transform="rotate(-20 {f(x)} {f(y)})"><rect x="{f(x-9)}" y="{f(y-40)}" width="16" height="70" rx="5" fill="#7A2614" stroke="#E2A92B" stroke-width="1.8"/>')
    for k in range(4):
        o.append(f'<line x1="{f(x-6+k*4)}" y1="{f(y-40)}" x2="{f(x-7+k*4)}" y2="{f(y-62)}" stroke="#5E3A1A" stroke-width="1.8"/><path d="M{f(x-10+k*4)} {f(y-62)} l3 -9 l3 9z" fill="#E8E2D0"/>')
    o.append('</g>')

def gada(o, x, y, x2, y2):
    o.append(f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x2)}" y2="{f(y2)}" stroke="url(#goldh)" stroke-width="6" stroke-linecap="round"/>')
    o.append(f'<circle cx="{f(x2)}" cy="{f(y2)}" r="17" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.5"/>')
    for k in range(6):
        import math
        a = k * math.pi / 3
        o.append(f'<circle cx="{f(x2+11*math.cos(a))}" cy="{f(y2+11*math.sin(a))}" r="2.6" fill="#C4211A"/>')
    o.append(f'<path d="M{f(x2-4)} {f(y2-17)} l4 -10 l4 10z" fill="url(#gold)"/>')

def sword(o, x, y, x2, y2):
    o.append(f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x2)}" y2="{f(y2)}" stroke="#DCE4EE" stroke-width="5" stroke-linecap="round"/><line x1="{f(x)}" y1="{f(y)}" x2="{f(x2)}" y2="{f(y2)}" stroke="#8A96A8" stroke-width="1"/>')
    o.append(f'<line x1="{f(x-10)}" y1="{f(y+4)}" x2="{f(x+10)}" y2="{f(y-4)}" stroke="url(#gold)" stroke-width="4"/>')

def spear(o, x, y_top, y_bot):
    o.append(f'<line x1="{f(x)}" y1="{f(y_bot)}" x2="{f(x)}" y2="{f(y_top)}" stroke="#5E3A1A" stroke-width="3.5"/><path d="M{f(x-6)} {f(y_top)} l6 -22 l6 22z" fill="#C8D0DA" stroke="#6A7480" stroke-width="1"/><path d="M{f(x-4)} {f(y_top+6)} q4 6 8 0" stroke="#C4211A" stroke-width="3" fill="none"/>')

def staff(o, x, y_top, y_bot):
    o.append(f'<line x1="{f(x)}" y1="{f(y_bot)}" x2="{f(x)}" y2="{f(y_top)}" stroke="#7A4A20" stroke-width="4" stroke-linecap="round"/><path d="M{f(x)} {f(y_top)} q-10 -6 -8 -16" stroke="#7A4A20" stroke-width="3" fill="none"/>')

def kamandalu(o, x, y):
    o.append(f'<path d="M{f(x-11)} {f(y)} q0 -18 11 -18 q11 0 11 18 q-11 8 -22 0z" fill="#4A2A10" stroke="#E2A92B" stroke-width="1.2"/><path d="M{f(x+10)} {f(y-8)} q8 -2 10 -10" stroke="#4A2A10" stroke-width="3" fill="none"/><path d="M{f(x-8)} {f(y-18)} q8 -14 16 0" stroke="#4A2A10" stroke-width="2" fill="none"/>')

def book(o, x, y):
    o.append(f'<path d="M{f(x-16)} {f(y)} l16 -6 l16 6 v18 l-16 -6 l-16 6z" fill="#F2E6CF" stroke="#7A4A20" stroke-width="1.5"/><line x1="{f(x)}" y1="{f(y-6)}" x2="{f(x)}" y2="{f(y+12)}" stroke="#7A4A20"/>')

def veena(o, x, y):
    o.append(f'<line x1="{f(x-40)}" y1="{f(y+30)}" x2="{f(x+44)}" y2="{f(y-50)}" stroke="#7A2614" stroke-width="6" stroke-linecap="round"/><circle cx="{f(x-40)}" cy="{f(y+30)}" r="16" fill="#A9561E" stroke="#E2A92B" stroke-width="2"/><circle cx="{f(x+30)}" cy="{f(y-36)}" r="11" fill="#A9561E" stroke="#E2A92B" stroke-width="2"/>')

# ---------------------------------------------------------------- the figure
def figure(name, x, y, s=1.0, pose="stand", flip=False, lower=None, extra=None, holding=None):
    """Draw a character. lower: 'stand' | 'walk' | 'kneel' | 'sit' | 'lie'."""
    c = dict(CAST[name])
    if extra:
        c.update(extra)
    s = s * c.get("scale", 1)
    kind = c["kind"]
    skin = c["skin"]
    line = SKIN_LINE.get(skin, "#5A3A22")
    lower = lower or ("walk" if pose == "walk" else "stand")
    pose = "stand" if pose == "walk" else pose
    dy = {"stand": 0, "walk": 0, "kneel": 46, "sit": 82, "lie": 0, "fly": 0}[lower]
    female = kind in ("woman", "raksi")
    if kind == "ganesha":
        kind = "man"; c = {**c, "kind": "ganesha"}
    o = []
    tr = f'translate({f(x)} {f(y)}) scale({f(-s) if flip else f(s)} {f(s)})'
    if lower == "lie":
        L = 200 * s
        y = min(y, 610)
        o.append(f'<g transform="translate({f(x + L/2)} {f(y - 10*s)}) rotate(-88) scale({f(s)})">')
    elif lower == "fly":
        o.append(f'<g transform="translate({f(x)} {f(y)}) rotate({72 if not flip else -72}) scale({f(-s) if flip else f(s)} {f(s)})">')
    else:
        o.append(f'<g transform="{tr}">')
    hx, hy = 2, -178 + dy
    if c.get("hunch"):
        hx, hy = 14, -164 + dy
    # halo
    if c.get("sunhalo"):
        o.append(f'<circle cx="{f(hx+6)}" cy="{f(hy-6)}" r="54" fill="#FFB43C" opacity=".35"/>' + "".join(f'<path transform="translate({f(hx+6)} {f(hy-6)}) rotate({k*15})" d="M0 -42 l4 -16 l-4 -4 l-4 4z" fill="#F59A2A"/>' for k in range(24)))
    if c.get("halo"):
        o.append(f'<circle cx="{f(hx+6)}" cy="{f(hy-6)}" r="40" fill="#FFE38A" opacity=".55"/><circle cx="{f(hx+6)}" cy="{f(hy-6)}" r="40" fill="none" stroke="#E2A92B" stroke-width="2"/>')
        for k in range(20):
            o.append(f'<path transform="translate({f(hx+6)} {f(hy-6)}) rotate({k*18})" d="M0 -40 l2.5 -8 l-2.5 -3 l-2.5 3z" fill="#E2A92B"/>')
    if c.get("heads4"):
        for dx in (-30, 30):
            sub = []
            head_human(sub, 0, 0, c, line)
            o.append(f'<g transform="translate({f(hx+dx)} {f(hy+2)}) scale(.8)">{"".join(sub)}</g>')
    # tail
    if c.get("tail"):
        o.append(f'<path d="M-20 {f(-70+dy)} q-60 10 -64 -50 q-2 -40 30 -52 q20 -4 22 12 q-14 -6 -24 6 q-14 30 6 50 q18 18 36 10z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
    # quiver
    if c.get("quiver"):
        quiver(o, -26, -118 + dy)
    ab, af, hb, hf = arms_for(pose)
    ab = tuple((px, py + dy) for px, py in ab)
    af = tuple((px, py + dy) for px, py in af)
    arm_w = 10 if female else (16 if kind in ("vanara", "bear", "raks", "ravana") else 12)
    # back arm
    stroke_arm(o, ab, skin, line, arm_w)
    hand(o, ab[2][0], ab[2][1], hb, skin, line)
    # lower body
    lower_body(o, c, lower, dy, line)
    # torso
    torso(o, c, dy, line, female)
    # head
    if c["kind"] == "ganesha":
        head_ganesha(o, hx, hy, c, line)
    elif kind in ("vanara", "bear"):
        head_vanara(o, hx, hy, c, line)
    elif kind == "ravana":
        head_ravana(o, hx, hy, c, line)
    else:
        head_human(o, hx, hy, c, line)
    stroke_arm(o, af, skin, line, arm_w)
    if c.get("jewels", 2):
        mx = (af[0][0] + af[1][0]) / 2; my = (af[0][1] + af[1][1]) / 2
        bangles(o, mx, my)
        bangles(o, af[2][0] - (af[2][0]-af[1][0]) * .2, af[2][1] - (af[2][1]-af[1][1]) * .2)
    hand(o, af[2][0], af[2][1], hf, skin, line)
    # held items
    wpn = holding or c.get("weapon")
    hxf, hyf = af[2]
    if pose == "draw":
        bow(o, 90, -146 + dy, 200)
        o.append(f'<line x1="{-4}" y1="{f(-150+dy)}" x2="{116}" y2="{f(-147+dy)}" stroke="#5E3A1A" stroke-width="2"/><path d="M116 {f(-152+dy)} l12 5 l-12 5z" fill="#C8D0DA"/><path d="M-4 {f(-150+dy)} l-8 -5 m8 5 l-8 5" stroke="#C4211A" stroke-width="2"/>')
        o.append(f'<path d="M86 {f(-246+dy)} L-4 {f(-150+dy)} L86 {f(-46+dy)}" fill="none" stroke="#F2E6CF" stroke-width="1.1"/>')
    elif wpn == "bow" and pose in ("stand", "bow", "bless", "point", "grief", "anjali", "give"):
        bx, by = (hxf + 4, hyf) if pose == "bow" else (ab[2][0] - 4, ab[2][1])
        if pose == "anjali":
            bx, by = -40, -96 + dy
        bow(o, bx, by, 190 if lower == "stand" or lower == "walk" else 160)
    elif wpn == "gada":
        if pose == "mace":
            gada(o, hxf, hyf, hxf - 44, hyf - 70)
        else:
            gada(o, ab[2][0], ab[2][1] + 4, ab[2][0] - 6, ab[2][1] + 60)
    elif wpn == "sword":
        if pose == "sword":
            sword(o, hxf, hyf, hxf + 30, hyf - 80)
        else:
            sword(o, ab[2][0], ab[2][1], ab[2][0] - 10, ab[2][1] + 74)
    elif wpn == "flute":
        o.append(f'<line x1="{f(hxf-30)}" y1="{f(hyf+6)}" x2="{f(hxf+40)}" y2="{f(hyf-14)}" stroke="#8A5A10" stroke-width="5" stroke-linecap="round"/>' + "".join(f'<circle cx="{f(hxf-20+k*10)}" cy="{f(hyf+3-k*2.8)}" r="1.4" fill="#3A1A08"/>' for k in range(5)) + f'<path d="M{f(hxf+40)} {f(hyf-14)} q8 6 4 16" stroke="#C4211A" stroke-width="2" fill="none"/>')
    elif wpn == "whip":
        o.append(f'<line x1="{f(hxf)}" y1="{f(hyf)}" x2="{f(hxf+36)}" y2="{f(hyf-70)}" stroke="#5E2A10" stroke-width="3"/><path d="M{f(hxf+36)} {f(hyf-70)} q26 8 20 34 q-6 18 8 30" fill="none" stroke="#5E2A10" stroke-width="1.6"/>')
    elif wpn == "noose":
        o.append(f'<path d="M{f(hxf)} {f(hyf)} q10 30 -6 50 q-20 10 -16 -10 q6 -14 22 -8" fill="none" stroke="#3A2A18" stroke-width="3"/>')
    elif wpn == "plough":
        x0, y0 = ab[2]
        o.append(f'<line x1="{f(x0)}" y1="{f(y0+60)}" x2="{f(x0+4)}" y2="{f(y0-130)}" stroke="#7A4A20" stroke-width="5"/><path d="M{f(x0+4)} {f(y0-130)} q24 4 26 26 q-14 -6 -26 -4z" fill="url(#gold)" stroke="#8A5A10"/>')
    elif wpn == "chakra":
        cx, cy = af[2][0] + 4, af[2][1] - 14
        o.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="14" fill="none" stroke="url(#gold)" stroke-width="4"/>' + "".join(f'<path transform="translate({f(cx)} {f(cy)}) rotate({k*30})" d="M0 -14 l3 -6 l-3 -2 l-3 2z" fill="#E2A92B"/>' for k in range(12)) + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="4" fill="#C4211A"/>')
        o.append(f'<path d="M{f(ab[2][0]-8)} {f(ab[2][1]+2)} q4 -14 12 -12 q10 4 4 16 q-8 6 -16 -4z" fill="#FFF8EC" stroke="#B9A88C"/>')
    elif wpn == "vajra":
        o.append(f'<g transform="translate({f(hxf)} {f(hyf-6)})"><rect x="-3" y="-22" width="6" height="44" fill="url(#gold)"/><path d="M0 -22 q-12 -6 -6 -20 q4 8 6 8 q2 0 6 -8 q6 14 -6 20z M0 22 q-12 6 -6 20 q4 -8 6 -8 q2 0 6 8 q6 -14 -6 -20z" fill="url(#gold)" stroke="#8A5A10"/></g>')
    elif wpn == "trishul":
        o.append(f'<line x1="{f(ab[2][0])}" y1="{f(ab[2][1]+60)}" x2="{f(ab[2][0])}" y2="{f(ab[2][1]-150)}" stroke="#4A4A50" stroke-width="4"/><path d="M{f(ab[2][0]-18)} {f(ab[2][1]-170)} q0 20 18 20 q18 0 18 -20 M{f(ab[2][0])} {f(ab[2][1]-150)} v-28" fill="none" stroke="#8A96A8" stroke-width="4"/><path d="M{f(ab[2][0]-6)} {f(ab[2][1]-120)} q6 -10 12 0 q-6 10 -12 0" fill="#7A6A9A"/>')
    elif wpn == "axe":
        x0, y0 = ab[2]
        o.append(f'<line x1="{f(x0)}" y1="{f(y0+50)}" x2="{f(x0+6)}" y2="{f(y0-120)}" stroke="#5E3A1A" stroke-width="4"/><path d="M{f(x0+6)} {f(y0-118)} q26 -4 30 -26 q-16 4 -30 0 z" fill="#C8D0DA" stroke="#5A6470" stroke-width="1.5"/>')
    elif wpn == "spear":
        spear(o, hxf + 2, hyf - 120, hyf + 60)
    if c.get("staff") and pose in ("stand", "bless", "point", "grief"):
        staff(o, ab[2][0], ab[2][1] - 110, ab[2][1] + 66)
    if c.get("kind") == "sage" and not c.get("staff") and not c.get("veena") and pose in ("stand", "bless", "point"):
        kamandalu(o, ab[2][0], ab[2][1] + 14)
    if c.get("book") and pose in ("stand", "bless", "point", "give"):
        book(o, ab[2][0] + 4, ab[2][1] - 6)
    if c.get("veena"):
        veena(o, 4, -112 + dy)
    if holding == "ring":
        o.append(f'<circle cx="{f(hxf+6)}" cy="{f(hyf-4)}" r="5" fill="none" stroke="url(#gold)" stroke-width="3"/><circle cx="{f(hxf+6)}" cy="{f(hyf-9)}" r="2.4" fill="#C4211A"/>')
    if holding == "padukas":
        o.append(f'<g transform="translate({f(hxf-6)} {f(hyf-30)})"><path d="M0 0 q-10 20 0 40 q10 -20 0 -40z" fill="url(#gold)" stroke="#8A5A10"/><path d="M14 0 q-10 20 0 40 q10 -20 0 -40z" fill="url(#gold)" stroke="#8A5A10"/><circle cx="0" cy="8" r="2.5" fill="#C4211A"/><circle cx="14" cy="8" r="2.5" fill="#C4211A"/></g>')
    if holding == "lotus":
        o.append(f'<path d="M{f(hxf)} {f(hyf)} l2 -30" stroke="#3F7D3A" stroke-width="2"/><path d="M{f(hxf+2)} {f(hyf-30)} q-10 -6 -4 -18 q4 6 4 12 q0 -10 6 -16 q6 6 0 16 q0 -6 6 -10 q4 12 -6 16z" fill="#F07AA0" stroke="#B3265E" stroke-width="1"/>')
    if holding == "mountain":
        o.append(f'<path d="M{f(-40)} {f(-238+dy)} q30 -90 70 -60 q30 -40 60 10 q10 30 -10 50z" fill="#5E8E4A" stroke="#2E5A2A" stroke-width="2"/>' +
                 "".join(f'<circle cx="{f(-20+k*16)}" cy="{f(-262+dy+(k%2)*10)}" r="6" fill="#{"8FD06A" if k%2 else "FFE38A"}"/>' for k in range(6)))
    if holding == "torch":
        o.append(f'<line x1="{f(hxf)}" y1="{f(hyf)}" x2="{f(hxf+6)}" y2="{f(hyf-40)}" stroke="#5E3A1A" stroke-width="4"/><path d="M{f(hxf+6)} {f(hyf-40)} q-12 -10 0 -30 q2 12 8 14 q4 -6 2 -12 q10 18 -10 28z" fill="url(#fire)"/>')
    if holding == "garland":
        for k in range(14):
            import math
            a = k / 13 * math.pi
            o.append(f'<circle cx="{f(hxf+18*math.cos(a)-2)}" cy="{f(hyf+18*math.sin(a)+4)}" r="3.4" fill="{["#F08A24","#FFD15A","#C4211A"][k%3]}"/>')
    if holding == "fire":
        o.append(f'<path d="M{f(hxf)} {f(hyf)} q-16 -16 -4 -40 q4 14 10 16 q2 -10 0 -20 q16 20 4 44z" fill="url(#fire)"/>')
    o.append('</g>')
    return "".join(o)

def torso(o, c, dy, line, female):
    kind = c["kind"]
    skin = c["skin"]
    if female:
        o.append(f'<path d="M-22 {f(-140+dy)} q22 -10 44 0 l-2 30 q-20 8 -40 0z" fill="{c.get("blouse","#C4211A")}" stroke="{line}" stroke-width=".8"/>')
        o.append(f'<path d="M-18 {f(-110+dy)} q20 6 38 0 l2 22 q-22 6 -42 0z" fill="url(#{skin})"/>')
        o.append(f'<path d="M-24 {f(-92+dy)} q10 -30 46 -50 q6 4 6 10 q-30 16 -40 44z" fill="url(#{c.get("saree","cloth-r")})" stroke="{c.get("border","#E2A92B")}" stroke-width="2"/>')
        o.append(f'<path d="M-22 {f(-140+dy)} q-10 30 -8 70 q4 4 8 0 q-2 -36 6 -66z" fill="url(#{c.get("saree","cloth-r")})" stroke="{c.get("border","#E2A92B")}" stroke-width="1.5"/>')
        if c.get("jewels", 2):
            o.append(f'<path d="M-10 {f(-142+dy)} q12 14 24 0" fill="none" stroke="url(#gold)" stroke-width="3"/><path d="M-14 {f(-142+dy)} q16 24 32 0" fill="none" stroke="url(#gold)" stroke-width="1.6"/><circle cx="2" cy="{f(-124+dy)}" r="3" fill="#C4211A"/>')
        return
    if kind in ("vanara", "bear"):
        o.append(f'<path d="M-30 {f(-146+dy)} q32 -12 62 0 q4 36 -4 60 q-28 10 -56 0 q-6 -24 -2 -60z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
        o.append(f'<path d="M-30 {f(-146+dy)} q32 -12 62 0 q4 36 -4 60 q-28 10 -56 0 q-6 -24 -2 -60z" fill="url(#fur)"/>')
        o.append(f'<path d="M-14 {f(-130+dy)} q16 30 32 0" fill="#F4D8B0" opacity=".6"/>' if kind == "vanara" else "")
        if c.get("crown") in ("mukut", "kirita"):
            o.append(f'<path d="M-20 {f(-146+dy)} q20 18 42 0" fill="none" stroke="url(#gold)" stroke-width="4"/>')
        if c.get("garland"):
            garland(o, dy)
        return
    shoulders = 30 if kind in ("raks", "ravana") else 26
    if c.get("armor"):
        o.append(f'<path d="M{-shoulders} {f(-146+dy)} q{shoulders} -12 {shoulders*2} 0 q4 36 -4 58 q-{shoulders-4} 10 -{shoulders*2-8} 0 q-6 -22 -2 -58z" fill="url(#gold)" stroke="#8A5A10" stroke-width="1.2"/>')
        o.append(f'<path d="M{-shoulders} {f(-146+dy)} q{shoulders} -12 {shoulders*2} 0 q4 36 -4 58 q-{shoulders-4} 10 -{shoulders*2-8} 0 q-6 -22 -2 -58z" fill="url(#scales)" opacity=".7"/>')
        if kind in ("raks", "ravana"):
            o.append(f'<path d="M{-shoulders} {f(-146+dy)} q{shoulders} -12 {shoulders*2} 0 q4 36 -4 58 q-{shoulders-4} 10 -{shoulders*2-8} 0 q-6 -22 -2 -58z" fill="#2A1830" opacity=".55"/>')
    else:
        o.append(f'<path d="M{-shoulders} {f(-146+dy)} q{shoulders} -12 {shoulders*2} 0 q4 36 -4 58 q-{shoulders-4} 10 -{shoulders*2-8} 0 q-6 -22 -2 -58z" fill="url(#{skin})" stroke="{line}" stroke-width="1"/>')
        o.append(f'<path d="M-6 {f(-124+dy)} q10 6 20 0" fill="none" stroke="{line}" stroke-opacity=".35" stroke-width="1.2"/>')
    if kind == "sage":
        o.append(f'<path d="M-16 {f(-146+dy)} L22 {f(-90+dy)}" stroke="#FFF8E8" stroke-width="1.8"/>')
        for k in range(14):
            import math
            a = math.pi * (0.15 + 0.7 * k / 13)
            o.append(f'<circle cx="{f(2+24*math.cos(a)-12*math.cos(a)*0)}" cy="{f(-146+dy+34*math.sin(a))}" r="3" fill="#6A3A1A"/>')
        return
    if not c.get("armor"):
        o.append(f'<path d="M-18 {f(-146+dy)} L22 {f(-90+dy)}" stroke="#FFF8E8" stroke-width="1.6"/>')
    if c.get("jewels", 2):
        o.append(f'<path d="M-14 {f(-146+dy)} q16 16 32 0" fill="none" stroke="#FFE38A" stroke-width="3"/><path d="M-18 {f(-146+dy)} q20 26 40 0" fill="none" stroke="url(#gold)" stroke-width="2"/><circle cx="2" cy="{f(-128+dy)}" r="3" fill="#C4211A"/>')
    if c.get("garland"):
        garland(o, dy)
    up = c.get("upper")
    if up:
        o.append(f'<path d="M-28 {f(-144+dy)} q-14 30 -10 66 q6 2 8 -2 q-2 -30 10 -58 q20 6 44 -6 q4 -4 4 -8 q-26 10 -56 8z" fill="url(#{up})" stroke="#000" stroke-opacity=".2" stroke-width="1"/>')

def garland(o, dy):
    cols = ["#C4211A", "#FFF3E0", "#F4C430", "#3F7D3A", "#E86A10"]
    for k in range(18):
        t = k / 17
        x = -20 + 44 * t
        yy = -146 + dy + (1 - (2 * t - 1) ** 2) * 86
        o.append(f'<circle cx="{f(x)}" cy="{f(yy)}" r="3.4" fill="{cols[k%5]}" stroke="#7A2614" stroke-width=".5"/>')

def lower_body(o, c, lower, dy, line):
    kind = c["kind"]
    female = kind in ("woman", "raksi")
    skin = c["skin"]
    cloth = c.get("saree") if female else c.get("dhoti", "cloth-y")
    border = c.get("border", "#C4211A")
    feet_col = f"url(#{skin})"
    if lower in ("stand", "walk"):
        spread = 16 if lower == "walk" else 4
        if female:
            o.append(f'<path d="M-24 {f(-92)} q24 -8 48 0 q10 40 18 86 q-42 12 -86 0 q8 -46 20 -86z" fill="url(#{cloth})" stroke="{border}" stroke-width="1.5"/>')
            for k in range(6):
                o.append(f'<path d="M{-14+k*7} -86 q{-4+k*1.5} 40 {-8+k*3} 80" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1.2"/>')
            o.append(f'<path d="M-42 -8 q44 12 86 0" fill="none" stroke="{border}" stroke-width="5"/>')
            o.append(f'<ellipse cx="{-10-spread}" cy="-2" rx="9" ry="4" fill="{feet_col}"/><ellipse cx="{12+spread}" cy="-2" rx="9" ry="4" fill="{feet_col}"/>')
            return
        if kind == "sage" or c.get("dhoti") == "cloth-bark" or kind in ("vanara", "bear"):
            # knee length cloth, bare shins
            o.append(f'<path d="M{-10-spread/2} -40 l{-6-spread/2} 36 M{10+spread/2} -40 l{6+spread/2} 36" stroke="{line}" stroke-width="{15 if kind in ("vanara","bear") else 13}" stroke-linecap="round"/>')
            o.append(f'<path d="M{-10-spread/2} -40 l{-6-spread/2} 36 M{10+spread/2} -40 l{6+spread/2} 36" stroke="url(#{skin})" stroke-width="{12 if kind in ("vanara","bear") else 10}" stroke-linecap="round"/>')
            o.append(f'<path d="M-26 -90 q26 -8 52 0 l8 52 q-34 10 -68 0z" fill="url(#{cloth})" stroke="{border}" stroke-width="1.5"/>')
            if cloth == "cloth-bark":
                for k in range(5):
                    o.append(f'<path d="M{-22+k*11} -84 q2 20 -2 42" fill="none" stroke="#4A2A10" stroke-opacity=".5" stroke-width="1.4"/>')
            o.append(f'<path d="M-34 -38 q34 10 68 0" fill="none" stroke="{border}" stroke-width="4"/>')
        else:
            o.append(f'<path d="M-26 -92 q26 -8 52 0 l{8+spread/2} 84 q-34 10 -{68+spread} 0z" fill="url(#{cloth})" stroke="#000" stroke-opacity=".2" stroke-width="1"/>')
            for k in range(5):
                o.append(f'<path d="M{-14+k*7} -86 q{-2+k} 40 {-4+2*k} 76" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1.3"/>')
            o.append(f'<path d="M{-34-spread/2} -10 q{34+spread/2} 10 {68+spread} 0" fill="none" stroke="{border}" stroke-width="5"/>')
            o.append(f'<path d="M-24 -90 q24 10 48 -2 l-2 8 q-24 10 -44 2z" fill="{border}"/>')
            o.append(f'<path d="M0 -84 q-6 40 4 70 l6 0 q-8 -30 -2 -70z" fill="{border}" opacity=".85"/>')
        o.append(f'<ellipse cx="{-14-spread}" cy="-3" rx="10" ry="4.5" fill="{feet_col}" stroke="{line}" stroke-width=".8"/><ellipse cx="{14+spread}" cy="-3" rx="10" ry="4.5" fill="{feet_col}" stroke="{line}" stroke-width=".8"/>')
        if c.get("jewels", 2):
            o.append(f'<path d="M{-22-spread} -8 h14 M{6+spread} -8 h14" stroke="url(#gold)" stroke-width="2.5"/>')
        if c.get("robe"):
            o.append(f'<path d="M-30 -144 q-16 60 -14 136 q10 6 18 0 q-4 -70 4 -128z" fill="url(#{c.get("upper","cloth-r")})" opacity=".9"/>')
    elif lower == "kneel":
        o.append(f'<path d="M-24 {f(-92+dy)} q24 -8 48 0 l40 34 q4 10 -4 14 l-30 0 l-6 -6 l-30 6 q-30 -4 -26 -30z" fill="url(#{cloth})" stroke="{border}" stroke-width="1.5"/>')
        o.append(f'<path d="M-30 -4 q40 6 90 0" fill="none" stroke="{border}" stroke-width="4"/>')
        o.append(f'<ellipse cx="66" cy="-4" rx="10" ry="4.5" fill="{feet_col}" stroke="{line}" stroke-width=".8"/><ellipse cx="-30" cy="-4" rx="8" ry="4" fill="{feet_col}"/>')
    elif lower == "sit":
        o.append(f'<path d="M-30 {f(-92+dy)} q30 -10 60 0 q30 6 34 0 q12 8 6 18 q-40 10 -110 0 q-14 -10 10 -18z" fill="url(#{cloth})" stroke="{border}" stroke-width="1.5"/>')
        o.append(f'<path d="M-56 -4 q56 10 112 0" fill="none" stroke="{border}" stroke-width="4"/>')
        o.append(f'<ellipse cx="40" cy="-10" rx="9" ry="4" fill="{feet_col}" stroke="{line}" stroke-width=".8"/>')
    elif lower in ("lie", "fly"):
        o.append(f'<path d="M-26 -92 q26 -8 52 0 l6 84 q-32 8 -64 0z" fill="url(#{cloth})" stroke="{border}" stroke-width="1.5"/>')
