import json, re, collections
D="/home/claude/bhakti/data/ramayana"
N={"राम":"Rama","राघव":"Rama","लक्ष्मण":"Laks","सौमित्रि":"Laks","सीता":"Sita","वैदेह":"Sita","जानकी":"Sita","मैथिली":"Sita","भरत":"Bharata","शत्रुघ्न":"Shatru","दशरथ":"Dasha","कैकेयी":"Kaikeyi","कौसल्या":"Kausalya","सुमित्रा":"Sumitra","मन्थरा":"Manthara","वसिष्ठ":"Vasish","विश्वामित्र":"Vishva","कौशिक":"Vishva","जनक":"Janaka","सुमन्त्र":"Sumantra","गुह":"Guha","हनुम":"Hanuman","हनूम":"Hanuman","मारुत":"Hanuman","सुग्रीव":"Sugriva","वालि":"Vali","वाली":"Vali","अङ्गद":"Angada","जाम्बव":"Jambavan","रावण":"Ravana","दशग्रीव":"Ravana","विभीषण":"Vibhish","कुम्भकर्ण":"Kumbha","इन्द्रजित":"Indrajit","मेघनाद":"Indrajit","शूर्पणखा":"Shurpa","मारीच":"Maricha","जटायु":"Jatayu","शबरी":"Shabari","अगस्त्य":"Agastya","ताटका":"Tataka","ताडका":"Tataka","अहल्या":"Ahalya","परशुराम":"Parashu","जामदग्न्य":"Parashu","भार्गव":"Parashu","अत्रि":"Atri","अनसूया":"Anasuya","विराध":"Viradha","खर":"Khara","कबन्ध":"Kabandha","तारा":"Tara","सम्पाति":"Sampati","लङ्का":"LANKA","समुद्र":"SEA","सागर":"SEA","सेतु":"BRIDGE","वाल्मीकि":"Valmiki","लव":"Lava","कुश":"Kusha","ब्रह्म":"Brahma","नारद":"Narada","भरद्वाज":"Bharadvaja","गङ्गा":"GANGA","चित्रकूट":"Chitrakuta","पञ्चवट":"Panchavati","पुष्पक":"Pushpaka","युद्ध":"WAR","अगस्त":"Agastya","शत्रुघ्":"Shatru","सुमन्त":"Sumantra","अश्वमेध":"ASHVAMEDHA","यज्ञ":"YAJNA","विवाह":"WEDDING","अभिषेक":"ABHISHEKA","शोक":"GRIEF","विलाप":"GRIEF","रुद":"GRIEF","कुम्भकर्ण":"Kumbha","प्रहस्त":"Prahasta","मन्दोदरी":"Mandodari","शुक":"Shuka","सारण":"Sarana","अक्ष":"Aksha","त्रिजटा":"Trijata","लवण":"Lavana","शम्बूक":"Shambuka","विष्णु":"Vishnu","इन्द्र":"Indra","वायु":"Vayu","कुबेर":"Kubera","वैश्रवण":"Kubera","वाली":"Vali","सगर":"Sagara","भगीरथ":"Bhagiratha","ऋश्यशृङ्ग":"Rishya","ऋष्यशृङ्ग":"Rishya","शान्ता":"Shanta","अश्व":"HORSE","नन्दिग्राम":"Nandigram","पादुक":"PADUKA"}
def scan(k):
    d=json.load(open(f"{D}/sa/{k}.json"))
    out=[]
    for s in d["sargas"]:
        txt=" ".join(v["sa"] for v in s["verses"])
        c=collections.Counter()
        for stem,lab in N.items():
            n=txt.count(stem)
            if n: c[lab]+=n
        out.append((s["n"],len(s["verses"]),c.most_common(7)))
    return out
if __name__=="__main__":
    import sys
    k=sys.argv[1]
    titles={}
    try:
        g=json.load(open(f"{D}/{k}.json"))
        titles={c["n"]:c["title"] for c in g["cantos"]}
    except: pass
    for n,v,c in scan(k):
        print(n, titles.get(n,""), "|", " ".join(f"{a}{b}" for a,b in c))
