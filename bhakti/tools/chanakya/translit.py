"""Devanagari -> Bengali script and Roman (IAST). Sanskrit is spelled out in full; Hindi (aarti) drops
the silent inherent 'a' in the Roman form, the way it is sung."""
import re
from indic_transliteration import sanscript as S

V_SIGNS = set('ािीुूृॄेैोौॢॣ')
HALANT = '्'
CONS = re.compile('[\u0915-\u0939\u0958-\u095F]')

def to_bengali(t: str, hindi: bool = False) -> str:
    if hindi:  # Hindi nasal vowel endings (-ों, में, हैं) are chandrabindu, not anusvara
        t = re.sub('([\u093e-\u094c])\u0902(?=$|[^\u0900-\u097F])', '\\1\u0901', t)
        # Anusvara before a consonant is written as that consonant's own nasal in Bengali: मंदिर -> মন্দির, अंग -> অঙ্গ
        NAS = {**{c: 'ङ' for c in 'कखगघ'}, **{c: 'ञ' for c in 'चछजझ'}, **{c: 'ण' for c in 'टठडढ'},
               **{c: 'न' for c in 'तथदध'}, **{c: 'म' for c in 'पफबभ'}}
        t = re.sub('\u0902(?=([कखगघचछजझटठडढतथदधपफबभ]))', lambda m: NAS[m.group(1)] + '्', t)
    b = S.transliterate(t, S.DEVANAGARI, S.BENGALI)
    b = b.replace('ॐ', 'ওঁ')
    b = re.sub('ত্(?=$|[^\u0980-\u09FF])', 'ৎ', b)  # word-final त् is khanda-ta: পঠেৎ
    # য after a vowel (not in a conjunct, not word-initial) is written য় in Bengali.
    out = []
    for i, ch in enumerate(b):
        if ch == 'য':
            prev = b[i - 1] if i else ' '
            if prev not in ('্', ' ', '\n', '।', '॥', ',') and not prev.isdigit():
                ch = 'য়'
        out.append(ch)
    return ''.join(out)

def sa_roman(t: str) -> str:
    r = S.transliterate(t, S.DEVANAGARI, S.IAST)
    return r.replace('||', '॥').replace('|', '।').replace('ॐ', 'oṃ')

def _aksharas(word):
    """Split a Devanagari word into (consonant-cluster+vowel-sign, has_inherent_a) units."""
    units, i = [], 0
    while i < len(word):
        j = i + 1
        if CONS.match(word[i]):
            while j < len(word) and word[j] in ('़',):
                j += 1
            while j + 1 < len(word) and word[j] == HALANT and CONS.match(word[j + 1]):
                j += 2
                while j < len(word) and word[j] == '़':
                    j += 1
            inherent = not (j < len(word) and (word[j] in V_SIGNS or word[j] == HALANT))
            while j < len(word) and (word[j] in V_SIGNS or word[j] in 'ंँः्'):
                j += 1
            units.append([word[i:j], inherent])
        else:
            while j < len(word) and word[j] in 'ंँः':
                j += 1
            units.append([word[i:j], False])
        i = j
    return units

def hi_roman(t: str) -> str:
    def word(w):
        if not re.search(r'[ऀ-ॿ]', w) or w in ('ॐ',):
            return sa_roman(w)
        us = _aksharas(w)
        drop = [False] * len(us)
        if len(us) > 1 and us[-1][1]:
            drop[-1] = True
        # Only the final silent 'a' is dropped (jay, jagadīś, saṅkaṭ); medial ones are kept, as they are sung.
        parts = []
        for (u, inh), d in zip(us, drop):
            r = S.transliterate(u, S.DEVANAGARI, S.IAST)
            if d and r.endswith('a'):
                r = r[:-1]
            parts.append(r)
        s = ''.join(parts)
        s = re.sub(r'ṃ(?=[pbm])', 'm', s)
        s = s.replace('ṃ', 'n').replace('m̐', 'ṁ').replace('~', 'ṁ')
        return s
    return re.sub(r'[ऀ-ॿ]+', lambda m: word(m.group(0)), t).replace('||', '॥').replace('|', '।').replace('।।', '॥')

if __name__ == '__main__':
    import sys
    for t in sys.argv[1:]:
        print(to_bengali(t), '/', to_bengali(t, True)); print(sa_roman(t)); print(hi_roman(t))
