"""Scene specs for every Mahabharata section, worked out from who appears and what happens in Ganguli's text."""
import json, re, collections, random
from figures import CAST
from names import CRE, norm
B = "/home/claude/bhakti/data/mahabharata"
PARVAS = ["adi","sabha","vana","virata","udyoga","bhishma","drona","karna","shalya","sauptika","stri","shanti","anushasana","ashvamedhika","ashramavasika","mausala","mahaprasthanika","svargarohana"]
DISPLAY = {"rama_exile":"Rama","sita_exile":"Sita","lakshmana_exile":"Lakshmana","ravana":"Ravana","sugriva":"Sugriva","krishna":"Krishna","arjuna":"Arjuna","bhima":"Bhima","yudhishthira":"Yudhishthira","nakula":"Nakula","sahadeva":"Sahadeva","draupadi":"Draupadi","kunti":"Kunti","gandhari":"Gandhari","dhritarashtra":"Dhritarashtra","duryodhana":"Duryodhana","dushasana":"Dushasana","karna":"Karna","bhishma":"Bhishma","drona":"Drona","kripa":"Kripa","ashwatthama":"Ashwatthama","vidura":"Vidura","shakuni":"Shakuni","sanjaya":"Sanjaya","vyasa":"Vyasa","shantanu":"Shantanu","ganga":"Ganga","satyavati":"Satyavati","pandu":"Pandu","madri":"Madri","abhimanyu":"Abhimanyu","ghatotkacha":"Ghatotkacha","hidimbi":"Hidimbi","drupada":"Drupada","dhrishtadyumna":"Dhrishtadyumna","shikhandi":"Shikhandi","virata":"Virata","kichaka":"Kichaka","jayadratha":"Jayadratha","shalya":"Shalya","balarama":"Balarama","subhadra":"Subhadra","uttara":"Uttara","ekalavya":"Ekalavya","yaksha":"the Yaksha","yama":"Yama","savitri":"Savitri","nala":"Nala","damayanti":"Damayanti","indra":"Indra","shiva":"Shiva","brahma":"Brahma","narada":"Narada","parashurama":"Parashurama","hanuman":"Hanuman","sage":"the sage","king":"the king","agni":"Agni"}
PANDAVA = {"krishna","arjuna","bhima","yudhishthira","nakula","sahadeva","abhimanyu","ghatotkacha","drupada","dhrishtadyumna","shikhandi","virata","satyaki"}
KAURAVA = {"duryodhana","dushasana","karna","bhishma","drona","kripa","ashwatthama","shakuni","jayadratha","shalya"}
REPL = [(r"sons? of drona", "aswatthaman"), (r"sons? of ganga|ganga's son|son of santanu|santanu's son", "bhishma"), (r"sons? of (kunti|pritha)", "partha"),
        (r"son of (radha|adhiratha|surya)|suta's son|son of the suta", "karna"), (r"son of subhadra|subhadra's son", "abhimanyu"),
        (r"sons? of (dhritarashtra)|dhritarashtra's son", "duryodhana"), (r"sons? of pandu|pandu's sons?|pandavas?", "pandavas"),
        (r"son of (dharma|yama)", "yudhishthira"), (r"son of (vayu|the wind.god)", "bhima"), (r"son of bharadwaja|bharadwaja's son", "drona"),
        (r"son of (gotama|saradwat)", "kripa"), (r"son of (suvala|subala)", "sakuni"), (r"son of madri", "nakula")]
WAR = re.compile(r"\b(shafts?|arrows?|battle|slew|slain|smote|pierced|mace|bow|chariot|car-warrior|fought|combat|weapons?)\b")
GRIEF = re.compile(r"\b(wept|weeping|lament\w*|grief|sorrow\w*|tears|cried)\b")
FOREST = re.compile(r"\b(forest|woods?|hermitage|asylum|ascetics?|tree)\b")
COURT = re.compile(r"\b(assembly|court|palace|throne|council|city)\b")
RIVER = re.compile(r"\b(river|ganga|lake|waters|bank|tirtha)\b")
MOUNT = re.compile(r"\b(mountain|himavat|gandhamadana|kailasa|peak)\b")
NIGHT = re.compile(r"\b(night|darkness|moon)\b")
SACR = re.compile(r"\b(sacrifice|homa|sacrificial)\b")

def features(paras):
    t = norm(" ".join(paras))
    for a, b in REPL:
        t = re.sub(a, b, t)
    c = collections.Counter()
    for r, n in CRE:
        c[n] += len(r.findall(t))
    c["narrator"] = 0
    sp = collections.Counter()
    for m in re.finditer(r"([a-z][a-z\- ]{2,30}?) said", t):
        for r, n in CRE:
            if r.search(m.group(1)):
                sp[n] += 1
    w = {k: len(rx.findall(t)) for k, rx in (("war", WAR), ("grief", GRIEF), ("forest", FOREST), ("court", COURT), ("river", RIVER), ("mount", MOUNT), ("night", NIGHT), ("sacr", SACR))}
    return c, sp, w, len(t)

def exile_name(n, parva, sec):
    exile = (parva == "vana") or (parva == "virata" and sec < 4) or (parva == "sabha" and sec >= 77)
    if exile and n in ("arjuna", "yudhishthira"):
        return n + "_exile"
    if exile and n == "draupadi":
        return "draupadi_exile"
    return n

POS = {1: [600], 2: [420, 780], 3: [330, 600, 870], 4: [260, 490, 720, 950]}

def place(cast, poses):
    xs = POS[len(cast)]
    return " | ".join(f"{n}@{x}:{p}" for n, x, p in zip(cast, xs, poses))

def pick(c, exclude=(), k=3):
    return [n for n, v in c.most_common(14) if v > 0 and n not in exclude and n in CAST][:k]

def scene(parva, sec, paras, rng):
    c, sp, w, L = features(paras)
    # name clashes inside stories-within-the-story
    if c["damayanti"] and c["bhima"]:
        c["king"] += c.pop("bhima"); sp.pop("bhima", None)
    if c["ravana"] or c["sita_exile"]:
        c["rama_exile"] = c.pop("parashurama", 0)
        if sp.get("parashurama"): sp["rama_exile"] = sp.pop("parashurama")
        for k in ("bhima", "arjuna", "nala"):
            c.pop(k, None)
    tod = rng.choice(["day", "day", "dawn", "dusk"]) if w["night"] < 3 else "night"
    speakers = [n for n, _ in sp.most_common(3) if n in CAST]
    top = pick(c)
    # parva modes
    if parva == "bhishma" and 25 <= sec <= 42:
        return gita(sec, rng)
    if parva in ("shanti", "anushasana") and (c["bhishma"] >= 3 or sp.get("bhishma")) and not (parva == "shanti" and sec < 38):
        listeners = [n for n in pick(c, ("bhishma",), 3) if n in ("yudhishthira", "krishna", "arjuna", "bhima", "vyasa", "narada", "nakula", "sahadeva")][:2] or ["yudhishthira"]
        extra = " | ".join(f"{n}@{x}:{p}" for n, x, p in zip(listeners, (1000, 230), ("anjali:kneel", "bless")))
        return f"kurukshetra {rng.choice(['dawn','day','dusk'])} | arrow_bed@640 | bhishma_bed@640:{rng.choice(['bless','point','stand'])}:lie:y=520 | {extra}", "Bhishma's teaching from the bed of arrows"
    # heroes already fallen in earlier parvas never fight again
    dead = {"drona": {"bhishma"}, "karna": {"bhishma", "drona", "abhimanyu", "jayadratha", "ghatotkacha", "drupada", "virata"}, "shalya": {"bhishma", "drona", "karna", "abhimanyu", "jayadratha", "ghatotkacha", "drupada", "virata", "dushasana"}, "sauptika": {"bhishma", "drona", "karna", "shalya"}}.get(parva, set())
    if parva in ("drona", "karna", "shalya") and top and top[0] == "bhishma":
        if c["karna"]:
            return f"kurukshetra dusk | arrow_bed@560 | bhishma_bed@560:bless:lie:y=520 | karna@1000:anjali:kneel:f", "Karna before Bhishma on the bed of arrows"
        return f"palace {tod} | dhritarashtra@420:grief:sit:y=500 | sanjaya@820:point", "Dhritarashtra and Sanjaya remember Bhishma"
    for k in dead:
        c.pop(k, None); sp.pop(k, None)
    top = pick(c)
    speakers = [n for n in speakers if n not in dead]
    if parva in ("bhishma", "drona", "karna", "shalya") and w["war"] >= 8:
        return battle(c, sp, w, rng, dead)
    if parva == "sauptika":
        if w["war"] > 6:
            return "camp night | ashwatthama@420:sword | warrior@820:lie:y=640 | fire_ring", "Ashwatthama's night raid"
        return f"forest night | {place(['ashwatthama','kripa','kaurava'], ['grief','point','stand'])}", "Ashwatthama, Kripa and Kritavarman"
    if parva == "stri":
        women = [n for n in ("gandhari", "kunti", "draupadi") if c[n]] or ["gandhari"]
        cast = women[:2] + [n for n in pick(c, women, 2) if n in ("krishna", "yudhishthira", "dhritarashtra", "vyasa")][:1]
        return f"kurukshetra dusk | {place(cast, ['grief']*len(cast))} | warrior@1040:lie:y=650", "The women of the Kurus mourn"
    if parva == "mahaprasthanika":
        return "himalaya day | yudhishthira_exile@300:walk:r | bhima@480:walk:r | arjuna_exile@660:walk:r | draupadi_exile@840:walk:r | dog@1040", "The great journey"
    if parva == "svargarohana":
        cast = [n for n in pick(c, (), 3) if n in ("yudhishthira", "indra", "narada", "krishna", "bhima", "arjuna", "draupadi", "karna", "duryodhana")][:3] or ["yudhishthira", "indra"]
        return f"heaven day | {place(cast, ['anjali','bless','stand'][:len(cast)])}", "Yudhishthira in heaven"
    if parva == "mausala":
        return f"dwaraka {tod} | {place(pick(c,(),2) or ['krishna','balarama'], ['grief','stand'])}", "The end of the Yadavas"
    # setting
    setting = "palace"
    if w["forest"] >= max(w["court"], 3) or parva == "vana":
        setting = rng.choice(["forest", "ashram"]) if w["forest"] else "forest"
    if w["river"] >= 4 and w["river"] > w["court"]:
        setting = "river"
    if w["mount"] >= 3 and w["mount"] >= w["forest"]:
        setting = "mountain"
    if w["sacr"] >= 4:
        setting = "yajna"
    if parva in ("virata",) and setting == "forest" and w["forest"] < 3:
        setting = "palace"
    if parva == "ashramavasika" and sec > 15:
        setting = "ashram"
    if parva == "udyoga" and w["war"] >= 10:
        setting = "camp"
    cast = []
    for n in speakers + top:
        if n not in cast and n != "narrator":
            cast.append(n)
    cast = cast[:3]
    if not cast:
        cast = {"adi": ["vyasa"], "vana": ["sage"], "udyoga": ["dhritarashtra", "sanjaya"]}.get(parva, ["sage"])
    if parva in ("bhishma", "drona", "karna", "shalya") and set(cast) <= {"dhritarashtra", "sanjaya"} | set():
        cast = ["dhritarashtra", "sanjaya"]
    cast = [exile_name(n, parva, sec) for n in cast]
    if setting == "palace" and any(k in cast for k in ("dhritarashtra", "yudhishthira", "virata", "drupada", "duryodhana")) and len(cast) <= 3 and rng.random() < .55:
        king = next(k for k in ("dhritarashtra", "yudhishthira", "virata", "drupada", "duryodhana") if k in cast)
        rest = [n for n in cast if n != king][:2]
        others = " | ".join(f"{n}@{x}:{p}" for n, x, p in zip(rest, (300, 900), ("point", "anjali")))
        spec = f"palace {tod} | throne | {king}@600:bless:sit:y=500" + (f" | {others}" if others else "")
    else:
        g = w["grief"] >= 4
        poses = []
        for i, n in enumerate(cast):
            if g and i > 0:
                poses.append("grief")
            elif i == 0:
                poses.append(rng.choice(["point", "bless", "point"]))
            else:
                poses.append(rng.choice(["anjali", "stand", "anjali"]))
        spec = f"{setting} {tod} | " + place(cast, poses)
    names = [DISPLAY.get(n) or DISPLAY.get(n.replace("_exile", "").replace("_loose", ""), n) for n in cast]
    title = (" and ".join([", ".join(names[:-1]), names[-1]]) if len(names) > 1 else names[0])
    return spec, title

def battle(c, sp, w, rng, dead=()):
    pan = [n for n, v in c.most_common(20) if v and n in PANDAVA]
    kau = [n for n, v in c.most_common(20) if v and n in KAURAVA]
    a = pan[0] if pan else "arjuna"
    b = kau[0] if kau else rng.choice([n for n in ("kaurava", "kaurava", "karna", "drona") if n not in dead])
    tod = rng.choice(["day", "day", "dusk", "dawn"])
    slain = len(re.findall(r"\b(slain|slew|fell)\b", " ".join([])))  # placeholder
    pose_a = {"bhima": "mace", "ghatotkacha": "mace", "dhrishtadyumna": "sword", "nakula": "sword", "sahadeva": "sword", "yudhishthira": "spear", "krishna": "bless"}.get(a, "draw")
    pose_b = {"duryodhana": "mace", "dushasana": "sword", "shalya": "spear", "ashwatthama": "sword", "shakuni": "sword"}.get(b, "draw")
    army = rng.choice(["army_both", "army_both", ""])
    if a == "arjuna" and c["krishna"] >= 2 and rng.random() < .6:
        return f"kurukshetra {tod} | {army} | kapidhvaja@380 | arjuna@340:draw:y=520:s=1.05:r | krishna_war@500:stand:y=520:s=1.05:f | {b}@960:{pose_b}:f", f"Arjuna and {DISPLAY.get(b,'the Kauravas')} in battle"
    if a == "krishna":
        a = "arjuna"
    title = f"{DISPLAY.get(a,a)} and {DISPLAY.get(b,'the Kauravas')} in battle"
    big = {"bhima", "ghatotkacha", "duryodhana"}
    mode = rng.random()
    if mode < .3 and a not in big:
        return f"kurukshetra {tod} | {army} | chariot@300 | {a}@300:{pose_a}:y=520:s=1.05:r | {b}@900:{pose_b}:f", title
    if mode < .55 and b not in big:
        return f"kurukshetra {tod} | {army} | chariot_f@900 | {a}@300:{pose_a}:r | {b}@900:{pose_b}:y=520:s=1.05:f", title
    if mode < .7:
        third = rng.choice([n for n in ("warrior", "kaurava") ])
        return f"kurukshetra {tod} | {army} | {a}@300:{pose_a}:r | {b}@760:{pose_b}:f | {third}@1010:lie:y=650", title
    return f"kurukshetra {tod} | {army} | {a}@380:{pose_a}:r | {b}@830:{pose_b}:f", title

GITA = {25: "Arjuna's despair", 26: "Krishna begins to teach", 27: "The path of action", 28: "Knowledge", 29: "Renunciation of action", 30: "Meditation", 31: "Knowledge and wisdom", 32: "The imperishable", 33: "The royal secret", 34: "Divine glories", 35: "The vision of the cosmic form", 36: "Devotion", 37: "The field and its knower", 38: "The three gunas", 39: "The supreme person", 40: "Divine and demonic natures", 41: "Three kinds of faith", 42: "Liberation through surrender"}
def gita(sec, rng):
    t = GITA.get(sec, "The Bhagavad Gita")
    if sec == 35:
        return "kurukshetra day | vishvarupa | krishna@600:bless:s=2.2:y=640 | arjuna@200:anjali:kneel:r", t
    if sec == 25:
        return "kurukshetra dawn | army_both | kapidhvaja@380 | arjuna@340:grief:y=520:s=1.05:r | krishna_war@500:stand:y=520:s=1.05:f", t
    if sec == 42:
        return "kurukshetra day | army_both | kapidhvaja@380 | arjuna@340:draw:y=520:s=1.05:r | krishna_war@500:bless:y=520:s=1.05:f", t
    pose = rng.choice(["bless", "point", "bless"])
    if sec % 3 == 0:
        return f"kurukshetra {rng.choice(['dawn','day'])} | army_both | krishna@760:{pose}:f | arjuna@420:anjali:kneel:r", t
    return f"kurukshetra {rng.choice(['dawn','day','dusk'])} | army_both | kapidhvaja@380 | arjuna@340:anjali:y=520:s=1.05:r | krishna_war@500:{pose}:y=520:s=1.05:f", t

def all_specs(overrides):
    out = {}
    for p in PARVAS:
        d = json.load(open(f"{B}/{p}.json"))
        rows = []
        for s in d["sections"]:
            rng = random.Random(hash((p, s["n"])) & 0xffffffff)
            if (p, s["n"]) in overrides:
                title, spec = overrides[(p, s["n"])]
            else:
                spec, title = scene(p, s["n"], s["paras"], rng)
            rows.append((s["n"], title, spec))
        out[p] = rows
    return out
