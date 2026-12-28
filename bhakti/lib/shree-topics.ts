/**
 * Subjects people ask Shree AI about most, with the Gita verses that speak to each one directly.
 * Word search alone misses these ("control anger" matches long epic battle scenes better than the short verse
 * that answers it), so the verses are placed first in the sources. Every reference was checked against the site's text.
 * Patterns cover English, romanised Hindi/Bengali, Hindi and Bangla.
 */
type Topic = { id: string; re: RegExp; refs: string[] };

const T: Topic[] = [
  { id: "anger", re: /\banger|\bangry|\btemper\b|\brage\b|gussa|krodh|\braag\s+(kom|niyontron)|क्रोध|गुस्स|ग़ुस्स|রাগ|ক্রোধ/i, refs: ["2.62", "2.63", "16.21", "5.23", "3.37"] },
  { id: "duty", re: /\bduty|\bduties|kartavya|kortobbo|swadharma|svadharma|\bkarma yoga|results?\b.*\battach|attach\w*\b.*\bresults?|fruits? of|कर्तव्य|कर्म योग|कर्मयोग|फल की|স্বধর্ম|কর্তব্য|কর্মযোগ|ফলের আশা/i, refs: ["2.47", "3.19", "2.48", "3.8", "18.47"] },
  { id: "mind", re: /\bmind\b|\bfocus|concentrat|restless|distract|overthink|\bmann?\s+(ko|ka|kaise|shant)|एकाग्र|चंचल|भटक|(?:^|\s)(?:मन|दिमाग)\s+(को|का|की|शांत|नहीं|में|बहुत)|मन लग|মন(কে|ের)?\s|মনোযোগ|একাগ্র|চঞ্চল/i, refs: ["6.35", "6.26", "6.34", "6.5", "6.6"] },
  { id: "soul", re: /\bsoul|\batma|immortal|आत्मा|अमर|আত্মা|অমর/i, refs: ["2.20", "2.23", "2.13", "2.22", "15.7"] },
  { id: "death", re: /\bdeath|\bdying|\bdie[sd]?\b.*\b(after|we|person|people|someone)|after (we|i|you) die|afterlife|reincarn|rebirth|passed away|maut|mrityu|mrittu|मृत्यु|मौत|मरने|पुनर्जन्म|মৃত্যু|মরার|মারা যা|পুনর্জন্ম/i, refs: ["2.27", "2.22", "2.13", "8.6", "15.8"] },
  { id: "grief", re: /\bgrief|griev|mourn|lost my|\bsorrow|\bsad(ness)?\b|depress|\bdukh|\bshok\b|दुख|दुःख|शोक|উদাস|দুঃখ|শোক/i, refs: ["2.14", "2.27", "2.13", "6.17", "18.66"] },
  { id: "fear", re: /\bfear|afraid|scared|\bcourage|\bbrave|\bdarr?\b|\bbhoy\b|निडर|(?:^|\s)डर|भय|साहस|ভয়|ভয়|সাহস/i, refs: ["2.56", "16.1", "18.66", "4.10", "12.15"] },
  { id: "worry", re: /\bworr|anxi|stress|tension|chinta|चिंता|चिन्ता|तनाव|চিন্তা|উদ্বেগ|দুশ্চিন্তা/i, refs: ["18.66", "2.47", "9.22", "2.14", "6.17"] },
  { id: "devotee", re: /devotee|\bbhakta?\b|devotion|\bbhakti\b(?!.*stuti)|भक्त|भक्ति(?! स्तुति)|ভক্ত|ভক্তি(?! স্তুতি)/i, refs: ["12.13", "12.14", "12.15", "9.26", "9.22"] },
  { id: "surrender", re: /surrender|\brefuge|sharan|शरण|समर्पण|শরণ|সমর্পণ/i, refs: ["18.66", "18.65", "7.14", "9.22"] },
  { id: "divine", re: /divine (and|or|qualit)|demon(ic|iac)|asuri|दैवी|आसुरी|দৈবী|আসুরী/i, refs: ["16.1", "16.2", "16.3", "16.4", "16.5"] },
  { id: "gunas", re: /\bgunas?\b|sattv|\brajas|\btamas|तमोगुण|रजोगुण|सत्त्व|तीन गुण|তিনটি গুণ|তিন গুণ|গুণত্র|সত্ত্ব|রজোগুণ|তমোগুণ/i, refs: ["14.5", "14.6", "14.7", "14.8", "14.26"] },
  { id: "praise", re: /critici[sz]|\bpraise[ds]?\b(?!.*chalisa)|insult|\bblame|निंदा|निन्दा|अपमान|প্রশংসা|নিন্দা|অপমান/i, refs: ["12.19", "2.38", "14.24", "12.18"] },
  { id: "work", re: /work (as|is) worship|daily work|\b(my )?(job|office|career)\b|काम को पूजा|नौकरी|কাজকে পূজা|চাকরি/i, refs: ["18.46", "9.27", "3.9", "2.47"] },
  { id: "steady", re: /sthita|steady wisdom|स्थितप्रज्ञ|স্থিতপ্রজ্ঞ/i, refs: ["2.55", "2.56", "2.57", "2.58", "2.70"] },
  { id: "final", re: /(final|last) (teaching|message|words)|अंतिम सीख|অন্তিম|শেষ উপদেশ/i, refs: ["18.66", "18.65", "18.63", "18.78"] },
  { id: "renounce", re: /renunciat|renounc|sann?yas|\btyaga?\b|त्याग|संन्यास|ত্যাগ|সন্ন্যাস/i, refs: ["18.2", "18.9", "18.11", "6.1", "5.10"] },
  { id: "lonely", re: /\blonely|\balone\b|hopeless|no one (loves|cares)|akela|अकेल|निराश|একা |নিঃসঙ্গ|হতাশ/i, refs: ["9.22", "6.30", "18.61", "9.29", "18.66"] },
  { id: "food", re: /\bfood|\beat(ing)?\b|\bdiet|khana|\bbhojan|भोजन|आहार|खाना|খাবার|আহার|খাদ্য/i, refs: ["17.8", "17.9", "17.10", "6.17", "9.26"] },
  { id: "desire", re: /\bdesire|craving|\blust\b|greed|temptation|\bkaam?na|lalach|इच्छा|कामना|लालच|लोभ|কামনা|লোভ|বাসনা|ইচ্ছা/i, refs: ["3.37", "2.62", "2.70", "2.71", "16.21"] },
  { id: "peace", re: /\bpeace|\bcalm\b|shanti|शांति|शान्ति|শান্তি/i, refs: ["2.70", "2.71", "4.39", "2.66", "12.12"] },
  { id: "happiness", re: /happiness|\bhappy\b|\bjoy\b|\bsukh|(?:^|\s)खुश|सुख|আনন্দ|সুখ/i, refs: ["18.37", "5.22", "2.66", "6.27", "2.14"] },
  { id: "meditation", re: /meditat|\bdhyan|ध्यान|ধ্যান/i, refs: ["6.10", "6.11", "6.13", "6.25", "6.26"] },
  { id: "failure", re: /\bfail|\bexam|success|defeat|give up|motivat|asaphal|असफल|सफलता|हार |परीक्षा|ব্যর্থ|সাফল্য|পরীক্ষা/i, refs: ["2.47", "2.38", "2.40", "6.40", "6.5"] },
  { id: "avatar", re: /avatar|incarnat|why (did|does) (god|vishnu|krishna) (come|take)|yada yada|age after age|युग-?\s?युग|যুগে যুগে|अवतार|यदा यदा|অবতার|যদা যদা/i, refs: ["4.7", "4.8", "4.6"] },
  { id: "faith", re: /\bfaith|\bdoubt|shraddha|vishwas|श्रद्धा|विश्वास|संदेह|শ্রদ্ধা|বিশ্বাস|সন্দেহ/i, refs: ["4.39", "4.40", "17.3", "7.21"] },
  { id: "guru", re: /\bguru|teacher|गुरु|গুরু/i, refs: ["4.34", "4.38", "2.7"] },
  { id: "charity", re: /charity|donat|\bdaan\b|\bgiving\b|दान|দান/i, refs: ["17.20", "17.21", "17.22"] },
  { id: "virtue", re: /good qualities|virtue|good person|character|humility|forgiv|kshama|गुणवान|विनम्र|क्षमा|ক্ষমা|সদ্গুণ|বিনয়/i, refs: ["16.1", "16.2", "16.3", "13.7", "12.13"] },
  { id: "sin", re: /\bsin(s|ner|ners|ful)?\b|bad (people|person|man|deeds?|things)|mistakes?\b.*\b(forgive|past)|\bpaap\b|पाप|पापी|बुरे (लोग|काम)|পাপ|খারাপ মানুষ/i, refs: ["9.30", "9.31", "9.29", "4.36", "18.66"] },
  { id: "envy", re: /jealous|\benv(y|ious)|\bhat(e|red|ing)\b|compar\w+ (myself|with others)|\bego\b|\bpride\b|irshya|ahankar|ईर्ष्या|जलन|घृणा|नफ़?रत|अहंकार|घमंड|ঈর্ষা|হিংসা|ঘৃণা|অহংকার/i, refs: ["12.13", "12.15", "16.2", "16.3", "3.35"] },
  { id: "equality", re: /\bequal|\bcaste|discriminat|समान|ভেদাভেদ|সমান/i, refs: ["5.18", "9.29", "6.32", "13.28"] },
  { id: "speech", re: /\bspeech|\bspeak|truthful|\b(tell|telling|told) (a )?lies?\b|वाणी|सत्य|বাক্য|সত্য/i, refs: ["17.15", "16.2"] },
  { id: "universal", re: /universal form|vish(wa|va)r[ou]o?p|show\w* arjuna|viraa?t|विश्वरूप|विराट|বিশ্বরূপ|বিরাট রূপ/i, refs: ["11.12", "11.32", "11.10", "11.33"] },
  { id: "worship", re: /offer(ing)?s? to (god|krishna)|how (to|should i) (pray|worship)|simple worship|what offering|chadha(ye|na|ein|un)\b|अर्पण|चढ़ा|নিবেদন|অর্পণ/i, refs: ["9.26", "9.27", "9.34", "7.21"] },
];

/** The verses for the subjects a question is about: at most two subjects, best verses of each first. */
export function topicRefs(q: string): string[] {
  const hit = T.filter((t) => t.re.test(q)).slice(0, 2);
  const out: string[] = [];
  const each = hit.length === 1 ? 5 : 3;
  for (let i = 0; i < each; i++) for (const t of hit) if (t.refs[i] && !out.includes(t.refs[i])) out.push(t.refs[i]);
  return out.map((r) => `BG ${r}`);
}

/** The question asks for the Gita by name, or for Krishna's own words. */
export const asksGita = (q: string) => /\bg(ee|i)ta\b|krishna(?:'s| )?\s*(say|said|teach|tell|advice|words)|(?:say|said|teach)\w* (?:by|of) krishna|गीता|কৃষ্ণ.{0,12}(বলেন|বলেছেন)|कृष्ण.{0,12}(कहते|कहा|बताया)|গীতা/i.test(q);
