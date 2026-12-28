import type { FeelingId } from "./feelings";
import type { Lang } from "./i18n";

/** What Shree AI suggests for each feeling: small, ordinary steps that help, written by us so they are instant and free. Not scripture. */
export const HELP: Record<FeelingId, [en: string, hi: string, bn: string][]> = {
  happy: [
    ["Stop for a moment and notice what made you happy. Joy you notice stays longer.", "एक पल रुककर देखिए कि खुशी किस बात से मिली। जिस खुशी पर ध्यान दें, वह देर तक रहती है।", "একটু থেমে দেখুন, কীসে এই আনন্দ এল। যে আনন্দ খেয়াল করা যায়, তা বেশিক্ষণ থাকে।"],
    ["Tell one person about it today, and let them be happy with you.", "आज किसी एक को यह बात बताइए और उसे भी अपनी खुशी में शामिल कीजिए।", "আজ একজনকে কথাটা বলুন, তাকেও আনন্দে সঙ্গী করুন।"],
    ["Write one line about today. On a hard day, read it again.", "आज के बारे में एक पंक्ति लिख लीजिए। किसी कठिन दिन इसे फिर पढ़िए।", "আজকের কথা এক লাইনে লিখে রাখুন। কোনো কঠিন দিনে আবার পড়বেন।"],
    ["Do one kind thing while your heart is full.", "मन भरा हुआ है, तो आज एक भलाई का काम भी कर दीजिए।", "মন ভরা থাকতে থাকতে একটি ভালো কাজ করে ফেলুন।"],
  ],
  peaceful: [
    ["Remember what brought you here: the place, the hour, the quiet. You can come back to it.", "याद रखिए कि यह शांति कैसे मिली: कौन-सी जगह, कौन-सा समय। आप यहाँ फिर लौट सकते हैं।", "মনে রাখুন কীভাবে এই শান্তি এল: কোন জায়গা, কোন সময়। আবার এখানে ফিরতে পারবেন।"],
    ["Keep ten minutes like this every day, at the same time.", "रोज़ एक ही समय पर ऐसे दस मिनट अपने लिए रखिए।", "রোজ একই সময়ে এমন দশ মিনিট নিজের জন্য রাখুন।"],
    ["A calm mind decides well. Think now about one thing you have been putting off.", "शांत मन सही निर्णय लेता है। जिस बात को टालते आए हैं, उस पर अभी सोच लीजिए।", "শান্ত মন ঠিক সিদ্ধান্ত নেয়। যে কথাটা ফেলে রেখেছেন, এখন সেটা ভেবে দেখুন।"],
    ["Listen to someone at home today, without hurrying them.", "आज घर में किसी की बात बिना जल्दी किए सुनिए।", "আজ বাড়ির কারও কথা তাড়া না দিয়ে শুনুন।"],
  ],
  grateful: [
    ["Before you sleep, name three good things from today, even very small ones.", "सोने से पहले आज की तीन अच्छी बातें याद कीजिए, चाहे कितनी भी छोटी हों।", "ঘুমোনোর আগে আজকের তিনটি ভালো কথা মনে করুন, যত ছোটই হোক।"],
    ["Tell someone exactly what they did for you, not only 'thank you'.", "सिर्फ़ धन्यवाद नहीं, यह भी बताइए कि उन्होंने आपके लिए क्या किया।", "শুধু ধন্যবাদ নয়, বলুন তিনি আপনার জন্য ঠিক কী করেছিলেন।"],
    ["Before a meal, think for a moment of the hands that grew and cooked it.", "भोजन से पहले उन हाथों को याद कीजिए जिन्होंने अन्न उगाया और पकाया।", "খাওয়ার আগে একবার ভাবুন, কারা এই অন্ন ফলিয়েছেন আর রেঁধেছেন।"],
    ["Pass it on: do for someone else what was once done for you.", "इसे आगे बढ़ाइए: जो कभी किसी ने आपके लिए किया, वही किसी और के लिए कीजिए।", "এগিয়ে দিন: একদিন কেউ আপনার জন্য যা করেছিলেন, আপনি আরেকজনের জন্য করুন।"],
  ],
  hopeful: [
    ["Turn the hope into one step so small that you can do it today.", "अपनी आशा को एक ऐसे छोटे कदम में बदलिए जो आज ही हो सके।", "আশাটাকে এমন একটি ছোট পদক্ষেপ করুন, যা আজই করা যায়।"],
    ["Choose a fixed time for it, such as after your morning tea.", "उसके लिए एक समय तय कीजिए, जैसे सुबह की चाय के बाद।", "তার জন্য একটা সময় ঠিক করুন, যেমন সকালের চায়ের পরে।"],
    ["Think of one thing that may get in the way, and what you will do then.", "सोच लीजिए कि कौन-सी एक रुकावट आ सकती है, और तब आप क्या करेंगे।", "ভেবে রাখুন কোন একটি বাধা আসতে পারে, আর তখন কী করবেন।"],
    ["If you miss a day, begin again the next day. One missed day changes nothing.", "एक दिन छूट जाए तो अगले दिन फिर शुरू कीजिए। एक दिन से कुछ नहीं बिगड़ता।", "একদিন বাদ গেলে পরদিন আবার শুরু করুন। একদিনে কিছু যায় আসে না।"],
  ],
  worried: [
    ["Breathe in slowly, and breathe out for longer than you breathed in. Do this ten times.", "धीरे-धीरे साँस लीजिए, और उससे ज़्यादा देर तक छोड़िए। ऐसा दस बार कीजिए।", "ধীরে শ্বাস নিন, আর তার চেয়ে বেশি সময় ধরে ছাড়ুন। দশবার করুন।"],
    ["Make two lists: what you can do something about, and what you cannot. Work only on the first.", "दो सूचियाँ बनाइए: जो आपके हाथ में है और जो नहीं है। काम केवल पहली पर कीजिए।", "দুটি তালিকা করুন: যা আপনার হাতে আছে, আর যা নেই। শুধু প্রথমটি নিয়ে কাজ করুন।"],
    ["Give worry a fixed fifteen minutes in the evening. When it comes at other times, tell it to wait.", "शाम को चिंता के लिए पंद्रह मिनट तय कीजिए। बाकी समय वह आए तो उसे रुकने को कहिए।", "সন্ধ্যায় দুশ্চিন্তার জন্য পনেরো মিনিট রাখুন। অন্য সময় এলে তাকে অপেক্ষা করতে বলুন।"],
    ["Do not read news or messages in the last hour before bed.", "सोने से पहले के एक घंटे में समाचार और संदेश मत देखिए।", "ঘুমের আগের এক ঘণ্টা খবর বা মেসেজ দেখবেন না।"],
  ],
  angry: [
    ["Do not answer yet. Walk away for ten minutes, or drink a glass of water first.", "अभी उत्तर मत दीजिए। दस मिनट के लिए वहाँ से हट जाइए, या पहले एक गिलास पानी पीजिए।", "এখনই উত্তর দেবেন না। দশ মিনিটের জন্য সরে যান, বা আগে এক গ্লাস জল খান।"],
    ["Write the angry message, but do not send it. Read it again tomorrow.", "गुस्से वाला संदेश लिख लीजिए, पर भेजिए मत। कल उसे फिर पढ़िए।", "রাগের মেসেজটা লিখুন, কিন্তু পাঠাবেন না। কাল আবার পড়ুন।"],
    ["Ask yourself what hurt you underneath the anger. Speak about that hurt.", "अपने से पूछिए कि गुस्से के नीचे चोट किस बात की है। उसी चोट की बात कीजिए।", "নিজেকে জিজ্ঞাসা করুন, রাগের তলায় কোন কথায় লেগেছে। সেই কথাটাই বলুন।"],
    ["Begin with 'I felt…', and not with 'You always…'.", "बात 'मुझे ऐसा लगा…' से शुरू कीजिए, 'तुम हमेशा…' से नहीं।", "'আমার খারাপ লেগেছে…' দিয়ে শুরু করুন, 'তুমি সবসময়…' দিয়ে নয়।"],
  ],
  sad: [
    ["You do not have to hide it or hurry it. Let yourself cry if you need to.", "इसे छिपाना या जल्दी मिटाना ज़रूरी नहीं। रोना आए तो रो लीजिए।", "এটা লুকোতে বা তাড়াতাড়ি কাটাতে হবে না। কান্না পেলে কাঁদুন।"],
    ["Tell one person, 'I am not feeling well today.' You do not have to explain more.", "किसी एक से कहिए, 'आज मन ठीक नहीं है।' इससे ज़्यादा समझाना ज़रूरी नहीं।", "একজনকে বলুন, 'আজ মনটা ভালো নেই।' এর বেশি বোঝাতে হবে না।"],
    ["Do only the next small thing: wash your face, eat something, sit in the light.", "बस अगला छोटा काम कीजिए: मुँह धोइए, कुछ खा लीजिए, रोशनी में बैठिए।", "শুধু পরের ছোট কাজটুকু করুন: মুখ ধোন, কিছু খান, আলোয় বসুন।"],
    ["If it has stayed for two weeks or more, please see a doctor or a counsellor. That is care, not weakness.", "यह दो हफ़्ते या उससे ज़्यादा से है, तो डॉक्टर या काउंसलर से मिलिए। यह कमज़ोरी नहीं, अपनी देखभाल है।", "দু'সপ্তাহ বা তার বেশি থাকলে ডাক্তার বা কাউন্সেলরের কাছে যান। এটা দুর্বলতা নয়, নিজের যত্ন।"],
  ],
  lonely: [
    ["Call instead of typing. Hearing a voice helps more than a message.", "संदेश लिखने की जगह फ़ोन कीजिए। आवाज़ सुनने से मन ज़्यादा हल्का होता है।", "মেসেজ না লিখে ফোন করুন। গলার আওয়াজ শুনলে মন বেশি হালকা হয়।"],
    ["Go to the same place at the same time each week: a temple, a class, a park. Faces become friends.", "हर हफ़्ते एक ही समय एक ही जगह जाइए: मंदिर, कक्षा या पार्क। चेहरे धीरे-धीरे मित्र बन जाते हैं।", "প্রতি সপ্তাহে একই সময়ে একই জায়গায় যান: মন্দির, ক্লাস বা পার্ক। চেনা মুখ একদিন বন্ধু হয়।"],
    ["Offer to help someone. Being needed brings people close.", "किसी की मदद करने की पेशकश कीजिए। किसी के काम आना लोगों को पास लाता है।", "কাউকে সাহায্য করতে চান বলে জানান। কারও কাজে লাগলে মানুষ কাছে আসে।"],
    ["Eat one meal today with someone, or while talking to someone on the phone.", "आज एक समय का भोजन किसी के साथ कीजिए, या फ़ोन पर बात करते हुए।", "আজ একবেলা কারও সঙ্গে খান, বা ফোনে কথা বলতে বলতে খান।"],
  ],
  restless: [
    ["Name five things that you can see around you, slowly. It brings the mind back to the room.", "अपने आसपास की पाँच चीज़ों के नाम धीरे-धीरे लीजिए। मन वापस यहीं लौट आता है।", "চারপাশের পাঁচটি জিনিসের নাম ধীরে ধীরে বলুন। মন এখানেই ফিরে আসে।"],
    ["Choose one task and do only that for fifteen minutes. Then take a break.", "एक काम चुनिए और पंद्रह मिनट केवल वही कीजिए। फिर थोड़ा विराम लीजिए।", "একটি কাজ বেছে পনেরো মিনিট শুধু সেটাই করুন। তারপর একটু থামুন।"],
    ["Walk quickly for ten minutes. A body that has moved makes a quieter mind.", "दस मिनट तेज़ चलिए। शरीर चल ले, तो मन भी शांत होने लगता है।", "দশ মিনিট জোরে হাঁটুন। শরীর নড়াচড়া করলে মনও শান্ত হয়।"],
    ["Write down everything that is going round in your head. Paper can hold it for you.", "मन में जो भी घूम रहा है, सब लिख डालिए। काग़ज़ उसे सँभाल लेगा।", "মাথায় যা ঘুরছে, সব লিখে ফেলুন। কাগজ সেটা ধরে রাখবে।"],
  ],
};

const ME = /\b(i|i'm|im|i’m|me|my|myself|mujhe|mujhko|mera|meri|mere|main|mai|hum|ami|amar|amake|feeling|feel)\b|मुझे|मुझको|मेरा|मेरी|मेरे|मैं|আমি|আমার|আমাকে|লাগছে/i;
const WORDS: [FeelingId, RegExp][] = [
  ["lonely", /\blonely|\balone\b|no one (loves|cares|understands)|nobody (loves|cares|understands)|akel[aie]\b|tanha|\beka\b|अकेल|तन्हा|একা|একলা|নিঃসঙ্গ/i],
  ["sad", /\bsad\b|sadness|\bdepress|\bupset\b|heartbr|broken heart|\bcry(ing)?\b|\bgrief|\bmiss (him|her|them|my)\b|unhappy|\budaa?s|\bdukhi|dil toot|mon kharap|उदास|दुखी|दुःखी|दिल टूट|रोना आ|रो रह|মন খারাপ|দুঃখ|কষ্ট|কান্না|মন ভেঙে/i],
  ["angry", /\bangry|\banger|\bfurious|\btemper\b|\bfrustrat|\bannoyed|gussa|krodh|\braag\b|गुस्स|ग़ुस्स|क्रोध|রাগ|ক্রোধ/i],
  ["worried", /\bworr(y|ied|ying)|\banxi|\bstress|\btens(e|ion)|\bafraid|\bscared|\bnervous|\bfear|chinta|\bdarr?\b|\bbhoy\b|चिंता|चिन्ता|चिंतित|तनाव|डर|घबरा|চিন্তা|টেনশন|ভয়|ভয়|উদ্বেগ/i],
  ["restless", /\brestless|overthink|can'?t (focus|concentrate|sleep)|\bdistract|bechain|osthir|बेचैन|मन नहीं लग|ध्यान नहीं|নিদ্রা|অস্থির|মন বস(ে|ছে) না|মনোযোগ/i],
  ["grateful", /\bgrateful|\bthankful|\bblessed\b|\bgratitude|कृतज्ञ|आभारी|কৃতজ্ঞ/i],
  ["hopeful", /\bhopeful|\bexcited|\boptimis|आशावान|उम्मीद है|আশাবাদী|আশা আছে/i],
  ["peaceful", /\bpeaceful|\bcalm\b|at peace|मन शांत|মন শান্ত/i],
  ["happy", /\bhappy\b|\bjoyful|\bglad\b|\bkhush\b|\bkhushi\b|खुश|প্রসন্ন|প্রফুল্ল|খুশি|আনন্দ/i],
];
const NOT = /\b(not|never|no longer|don'?t feel)\b|\bn(ahi|hi|a)\b|नहीं|না(\s|।|$)|নেই/i;

/** The feeling somebody writes about themselves ("I am so angry with my brother"), or null when it is an ordinary question. */
export function feelingIn(q: string): FeelingId | null {
  if (!ME.test(q)) return null;
  const good = new Set<FeelingId>(["grateful", "hopeful", "peaceful", "happy"]);
  for (const [id, re] of WORDS) if (re.test(q)) {
    // "How can I be happy?" is an ordinary question; "I am not happy" is sadness.
    if (!good.has(id)) return id;
    if (/\bhow\b|kaise|कैसे|কীভাবে|কেমন করে|\?/i.test(q)) return null;
    return !NOT.test(q) ? id : id === "happy" ? "sad" : id === "peaceful" ? "restless" : null;
  }
  return null;
}

/** Words that may mean somebody is thinking of ending their life or hurting themselves. Better one kind reply too many than one too few. */
const CRISIS = /suicid|\bkill(ing)? (myself|my self|me)\b|\bend(ing)? (my|this) life\b|\bend it all\b|\b(i|i'd|ill|i'll)\b[^.?!]{0,30}\b(want(ed)? to|wanna|wish to|going to|rather|should|could just) (die|be dead|disappear forever)\b|\bi wish i (was|were) dead|\bbetter off (dead|without me)\b|\b(don'?t|do not|dont|no longer) want to (live|be alive|exist|wake up)|\bno (reason|point) (to|in) (live|living)\b|\b(hurt|harm|cut)(ing|ting)? (myself|my self)\b|self.?harm|khud ?kh?ushi|aa?tma ?hatya|\bmar(na| jaana| jana) (chahta|chahti|chahata|hai)\b|\bmar ja(u|un|oon|unga|ungi)\b|\bjee?na nahi|jaan de (du|dun|doon)|\bmor(te|e jete) (chai|icche)|bachte (chai|icche)[^.]{0,8} n[ae]|आत्म ?हत्या|ख़?ुदकुशी|मरना चाह|मर जाना चाह|मर जाऊ|मरने का मन|जीना नहीं चाह|नहीं जीना|जीने का (मन|कोई)|जान दे दूँ|जान दे दूं|(खुद|ख़ुद|अपने आप) को (चोट|नुकसान|नुक़सान|खत्म|ख़त्म)|আত্ম ?হত্যা|মরতে (চাই|ইচ্ছ|ইচ্ছে)|মরে (যেতে|যাই|যাব)|বাঁচতে (চাই|ইচ্ছ|ইচ্ছে|ভালো)[^।]{0,12} না|নিজেকে (শেষ|আঘাত|কষ্ট দি)/i;
export const isCrisis = (q: string) => CRISIS.test(q);

/** Given at once, without the AI and without using up a question. Tele-MANAS (14416) is the Government of India's free 24-hour helpline. */
export const CRISIS_REPLY: Record<Lang, string> = {
  en: "I am really glad you told me. What you are carrying sounds very heavy, and you should not have to carry it alone.\n\nAre you thinking of ending your life, or are you in danger right now? If you are, please call 112, or go to someone near you and tell them just that.\n\nPlease also call Tele-MANAS on 14416. It is free, open day and night, and they speak many Indian languages. If you live outside India, call your local emergency number.\n\nIs there one person you trust whom you could call now? You can simply say, “I am not all right. Please stay with me.” If there is anything near you that you might use to hurt yourself, please ask them to take it away for now.\n\nYour life matters. I am an AI and cannot be beside you, but a person can. Will you call someone now?",
  hi: "आपने यह बताया, यह बहुत अच्छा किया। आप जो सह रहे हैं वह बहुत भारी लगता है, और इसे अकेले सहना नहीं पड़ना चाहिए।\n\nक्या आप अपना जीवन समाप्त करने के बारे में सोच रहे हैं, या अभी किसी ख़तरे में हैं? अगर हाँ, तो कृपया 112 पर फ़ोन कीजिए, या अपने पास के किसी व्यक्ति के पास जाकर यही बात कहिए।\n\nटेली-मानस को भी 14416 पर फ़ोन कीजिए। यह निःशुल्क है, दिन-रात खुला है और कई भारतीय भाषाओं में बात होती है। भारत से बाहर हों, तो अपने यहाँ के आपातकालीन नंबर पर फ़ोन कीजिए।\n\nक्या कोई ऐसा है जिस पर आपको भरोसा है और जिसे आप अभी फ़ोन कर सकें? बस इतना कहिए, “मैं ठीक नहीं हूँ। मेरे साथ रहिए।” अगर आपके पास ऐसी कोई चीज़ है जिससे आप ख़ुद को चोट पहुँचा सकते हैं, तो उनसे कहिए कि उसे अभी दूर रख दें।\n\nआपका जीवन क़ीमती है। मैं एक AI हूँ और आपके पास बैठ नहीं सकता, पर कोई इंसान बैठ सकता है। क्या आप अभी किसी को फ़ोन करेंगे?",
  bn: "আপনি কথাটা বলেছেন, এটা খুব ভালো করেছেন। যা বয়ে চলেছেন তা খুব ভারী মনে হচ্ছে, আর একা একা বইতে হবে এমন নয়।\n\nআপনি কি নিজের জীবন শেষ করার কথা ভাবছেন, বা এখন কোনো বিপদে আছেন? তাহলে দয়া করে 112 নম্বরে ফোন করুন, অথবা কাছের কারও কাছে গিয়ে ঠিক এই কথাটাই বলুন।\n\nটেলি-মানস-এও ফোন করুন, নম্বর 14416। এটি বিনামূল্যে, দিনরাত খোলা, আর অনেক ভারতীয় ভাষায় কথা বলা যায়। ভারতের বাইরে থাকলে সেখানকার জরুরি নম্বরে ফোন করুন।\n\nএমন কেউ কি আছেন যাঁকে আপনি ভরসা করেন, এখনই ফোন করতে পারেন? শুধু বলুন, “আমি ভালো নেই। আমার সঙ্গে থাকো।” কাছে যদি এমন কিছু থাকে যা দিয়ে নিজেকে আঘাত করতে পারেন, তাঁকে বলুন সেটা এখন সরিয়ে রাখতে।\n\nআপনার জীবনের দাম আছে। আমি একটি AI, আপনার পাশে বসতে পারি না, কিন্তু একজন মানুষ পারেন। এখন কাউকে ফোন করবেন?",
};
