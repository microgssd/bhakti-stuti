import type { Lang } from "./i18n";
import { SHOW } from "./switches";

/** Words for the detailed parts of the app page (/app) and the app video on the home page. */
export type AppShot = "home" | "japa" | "alarm" | "gita" | "offline" | "story" | "ai";
export type AppPageText = {
  film: { title: string; sub: string; play: string; more: string; length: string };
  whyTitle: string; whySub: string;
  colApp: string; colWeb: string; yes: string;
  why: [need: string, app: string, web: string][];
  whyNote: string;
  tourTitle: string; tourSub: string; tip: string; note: string;
  tour: { shot: AppShot; kicker: string; title: string; text: string; tip: string; note: string }[];
  startTitle: string; start: [string, string][];
  askTitle: string; ask: [string, string][];
  endTitle: string; endSub: string;
};

const T: Record<Lang, AppPageText> = {
  en: {
    film: { title: "See the app in 56 seconds", sub: "Mood cards, japa, reminders, the Gita, history and more, all filmed from the real app.", play: "Play the video", more: "See everything in the app", length: "0:56 · with music" },
    whyTitle: "Website or app?",
    whySub: "Both are free to start and share one account. For daily practice, the app does more.",
    colApp: "App", colWeb: "Website", yes: "Yes",
    why: [
      ["Reading without internet", "Yes. Save the scriptures on your phone", "Needs internet"],
      ["Reminders", "Ring like an alarm, or a soft notification", "A file for your phone’s calendar"],
      ["Japa", "Bead sound, a bell at 108, tap anywhere", "Tap to count, no sound"],
      ["Opening it", "One tap from your home screen", "Open a browser and find the page"],
      ["Membership and books", "The same account", "The same account"],
    ],
    whyNote: "Reading on a computer or a borrowed phone? The website is still the easiest way.",
    tourTitle: "A walk through the app",
    tourSub: "Every picture below is a real screen from the app.",
    tip: "Tip", note: "Good to know",
    tour: [
      { shot: "home", kicker: "EVERY DAY", title: "Begin the day with darshan", text: "Open the app and the temple doors part. Inside are today’s darshan, a sacred word and a Gita verse. The sky behind them follows the time of day, from pratah kala to night.", tip: "Light the four lamps on the home page: read the shloka, do a little japa, read one line of wisdom and finish with an aarti.", note: "In a hurry? Tap the doors and they open at once." },
      { shot: "japa", kicker: "JAPA", title: "Japa without looking at the screen", text: "Choose your mantra and tap anywhere. You hear a soft bead each time and a bell when the mala of 108 is complete. Your malas are saved to your account.", tip: "Close your eyes and keep your thumb on the screen. The bell tells you when 108 is done.", note: "Tapped by mistake? The arrow at the top takes one bead back. Sound and vibration can be turned off from the menu." },
      { shot: "alarm", kicker: "REMINDERS", title: "A reminder you will not miss", text: "Set a time for japa, a chalisa, a vrat or your daily reading. Choose an alarm that rings until you answer, a gentle notification, or a silent one.", tip: "Pick a time you are already free, such as just after your morning bath. A small habit at a fixed time lasts longer.", note: "Android asks permission for “Alarms & reminders”. Allow it, or a reminder may come a few minutes late." },
      { shot: "gita", kicker: "BHAGAVAD GITA", title: "All 700 verses, one at a time", text: "Each verse has a page of its own with the Sanskrit, how to say it, and the meaning in your language. Swipe to go on. The app remembers where you stopped.", tip: "Three verses a day takes about five minutes, and finishes the Gita in under eight months.", note: "Use the “Tt” button at the top to make the letters bigger. Helpful for parents and grandparents." },
      { shot: "offline", kicker: "OFFLINE LIBRARY", title: "Read on a train, or in a village", text: "Save the Ramayana, Mahabharata, history and more on your phone, then read them with no internet at all. The app shows the size before you download.", tip: "Download over Wi-Fi before a journey. All the texts together take about 30 MB without pictures.", note: "Bhajan videos and Shree AI still need internet." },
      { shot: "story", kicker: "HISTORY", title: "Our history, in pictures", text: "More than 80 tales of Hanuman, Krishna, Ganesha, Devi and the saints, told simply for children. Turn the pages together and talk about the lesson at the end.", tip: "Read it in your own language first, then again in English. Children pick up both.", note: "Each story shows its reading time and the age it suits." },
      { shot: "ai", kicker: "SHREE AI", title: "Ask a question, see the verse", text: "Ask about anger, worry, duty or a festival, in your own words and in any of the three languages. The answer names the verses it used, and you can open them.", tip: "Ask one clear question at a time. “How do I calm my anger?” works better than a long paragraph.", note: "AI can make mistakes, so open the verse and read it. Each account has a number of free questions a day." },
    ],
    startTitle: "Four things to do on day one",
    start: [
      ["Choose your language", "English, Hindi or Bengali. You can change it later from the menu."],
      ["Sign in with Google", "Your membership, books and japa count come with you."],
      ["Set one reminder", "Just one, at a time you can keep every day."],
      ["Save one book offline", "Then you always have something to read, even without a signal."],
    ],
    askTitle: "Questions people ask",
    ask: [
      ["Is the app free?", "Yes. Reading, history, japa and reminders are free. Membership and paid books are optional."],
      ["Does it work on an old phone?", "It needs Android 7 or newer. On slower phones the app reduces its animations by itself."],
      ["Will it use a lot of data?", "Very little for reading. Bhajan videos play from YouTube and use data like any video."],
      ["I already pay on the website. Do I pay again?", "No. Sign in with the same Google account and everything opens in the app."],
    ],
    endTitle: "Bring your mandir with you",
    endSub: "Free for Android. Installing takes a minute or two.",
  },
  hi: {
    film: { title: "56 सेकंड में देखिए ऐप", sub: "मन के भाव, जप, स्मरण, गीता, इतिहास और बहुत कुछ, सब असली ऐप से लिया हुआ।", play: "वीडियो चलाएँ", more: "ऐप में क्या-क्या है, देखें", length: "0:56 · संगीत के साथ" },
    whyTitle: "वेबसाइट या ऐप?",
    whySub: "दोनों मुफ़्त में शुरू होते हैं और खाता एक ही रहता है। रोज़ की साधना के लिए ऐप में ज़्यादा सुविधाएँ हैं।",
    colApp: "ऐप", colWeb: "वेबसाइट", yes: "हाँ",
    why: [
      ["बिना इंटरनेट पढ़ना", "हाँ, ग्रंथ फ़ोन में सहेज लें", "इंटरनेट चाहिए"],
      ["स्मरण", "अलार्म की तरह बजे, या हल्की सूचना आए", "फ़ोन के कैलेंडर के लिए फ़ाइल"],
      ["जप", "मनके की ध्वनि, 108 पर घंटी, कहीं भी छुएँ", "छूकर गिनें, ध्वनि नहीं"],
      ["खोलना", "होम स्क्रीन से एक टैप", "ब्राउज़र खोलकर पृष्ठ ढूँढना"],
      ["सदस्यता और पुस्तकें", "वही खाता", "वही खाता"],
    ],
    whyNote: "कंप्यूटर पर या किसी और के फ़ोन पर पढ़ रहे हैं? तब वेबसाइट ही सबसे आसान है।",
    tourTitle: "ऐप की एक सैर",
    tourSub: "नीचे की हर तस्वीर ऐप की असली स्क्रीन है।",
    tip: "सुझाव", note: "जान लें",
    tour: [
      { shot: "home", kicker: "हर दिन", title: "दिन की शुरुआत दर्शन से", text: "ऐप खोलते ही मंदिर के द्वार खुलते हैं। भीतर आज का दर्शन, एक पावन शब्द और गीता का श्लोक है। पीछे का आकाश समय के साथ बदलता है, प्रातः काल से रात तक।", tip: "होम पृष्ठ के चार दीप जलाइए: श्लोक पढ़िए, थोड़ा जप कीजिए, नीति की एक पंक्ति पढ़िए और आरती से समापन कीजिए।", note: "जल्दी में हैं? द्वार पर टैप कीजिए, वे तुरंत खुल जाएँगे।" },
      { shot: "japa", kicker: "जप", title: "स्क्रीन देखे बिना जप", text: "अपना मंत्र चुनिए और कहीं भी छूइए। हर बार मनके की हल्की ध्वनि आती है और 108 की माला पूरी होने पर घंटी बजती है। आपकी मालाएँ आपके खाते में सहेजी जाती हैं।", tip: "आँखें बंद करके अँगूठा स्क्रीन पर रखिए। 108 पूरे होने पर घंटी बता देगी।", note: "ग़लती से छू गया? ऊपर का तीर एक मनका वापस ले लेता है। ध्वनि और कंपन मेनू से बंद हो सकते हैं।" },
      { shot: "alarm", kicker: "स्मरण", title: "ऐसा स्मरण जो छूटे नहीं", text: "जप, चालीसा, व्रत या रोज़ के पाठ का समय तय कीजिए। चाहें तो अलार्म बजे जब तक आप उत्तर न दें, या हल्की सूचना आए, या बिल्कुल मौन।", tip: "ऐसा समय चुनिए जब आप पहले से ख़ाली हों, जैसे सुबह स्नान के बाद। तय समय की छोटी आदत देर तक टिकती है।", note: "Android “Alarms & reminders” की अनुमति माँगता है। अनुमति दीजिए, नहीं तो स्मरण कुछ मिनट देर से आ सकता है।" },
      { shot: "gita", kicker: "भगवद्गीता", title: "सभी 700 श्लोक, एक-एक करके", text: "हर श्लोक का अपना पृष्ठ है, संस्कृत और आपकी भाषा में अर्थ के साथ। आगे बढ़ने के लिए पन्ना सरकाइए। ऐप याद रखता है कि आप कहाँ रुके थे।", tip: "रोज़ तीन श्लोक में लगभग पाँच मिनट लगते हैं, और आठ महीने से पहले पूरी गीता हो जाती है।", note: "ऊपर के “Tt” बटन से अक्षर बड़े हो जाते हैं। माता-पिता और दादा-दादी के लिए उपयोगी।" },
      { shot: "offline", kicker: "ऑफ़लाइन पुस्तकालय", title: "रेल में पढ़ें या गाँव में", text: "रामायण, महाभारत, इतिहास और बहुत कुछ फ़ोन में सहेजिए, फिर बिना इंटरनेट के पढ़िए। डाउनलोड से पहले ऐप आकार बता देता है।", tip: "यात्रा से पहले Wi-Fi पर डाउनलोड कर लीजिए। चित्रों के बिना सारे ग्रंथ मिलाकर लगभग 30 MB हैं।", note: "भजन के वीडियो और श्री AI के लिए इंटरनेट चाहिए।" },
      { shot: "story", kicker: "इतिहास", title: "चित्रों में हमारा इतिहास", text: "हनुमान, कृष्ण, गणेश, देवी और संतों की 80 से अधिक कथाएँ, बच्चों के लिए सरल भाषा में। साथ बैठकर पन्ने पलटिए और अंत की सीख पर बात कीजिए।", tip: "पहले अपनी भाषा में पढ़िए, फिर अंग्रेज़ी में। बच्चे दोनों सीख जाते हैं।", note: "हर कथा पर पढ़ने का समय और उपयुक्त आयु लिखी है।" },
      { shot: "ai", kicker: "श्री AI", title: "प्रश्न पूछिए, श्लोक देखिए", text: "क्रोध, चिंता, कर्तव्य या किसी पर्व के बारे में अपने शब्दों में पूछिए, तीनों में से किसी भी भाषा में। उत्तर में उन श्लोकों के नाम होते हैं और आप उन्हें खोल सकते हैं।", tip: "एक बार में एक साफ़ प्रश्न पूछिए। “क्रोध कैसे शांत करूँ?” लंबे अनुच्छेद से बेहतर है।", note: "AI से भूल हो सकती है, इसलिए श्लोक खोलकर पढ़ लीजिए। हर खाते को रोज़ कुछ मुफ़्त प्रश्न मिलते हैं।" },
    ],
    startTitle: "पहले दिन के चार काम",
    start: [
      ["अपनी भाषा चुनिए", "हिन्दी, अंग्रेज़ी या बांग्ला। बाद में मेनू से बदल सकते हैं।"],
      ["Google से साइन इन कीजिए", "सदस्यता, पुस्तकें और जप की गिनती साथ आ जाती है।"],
      ["एक स्मरण लगाइए", "बस एक, ऐसे समय पर जो रोज़ निभ सके।"],
      ["एक ग्रंथ ऑफ़लाइन सहेजिए", "नेटवर्क न हो, तब भी पढ़ने को कुछ रहेगा।"],
    ],
    askTitle: "लोग जो पूछते हैं",
    ask: [
      ["क्या ऐप मुफ़्त है?", "हाँ। पढ़ना, इतिहास, जप और स्मरण मुफ़्त हैं। सदस्यता और सशुल्क पुस्तकें आपकी इच्छा पर हैं।"],
      ["क्या पुराने फ़ोन पर चलेगा?", "Android 7 या नया चाहिए। धीमे फ़ोन पर ऐप अपने-आप एनिमेशन कम कर देता है।"],
      ["क्या बहुत डेटा लगेगा?", "पढ़ने में बहुत कम। भजन के वीडियो YouTube से चलते हैं और किसी भी वीडियो जितना डेटा लेते हैं।"],
      ["वेबसाइट पर सदस्यता ले चुका हूँ। फिर से देना होगा?", "नहीं। उसी Google खाते से साइन इन कीजिए, ऐप में सब खुल जाएगा।"],
    ],
    endTitle: "अपना मंदिर साथ रखिए",
    endSub: "Android के लिए मुफ़्त। इंस्टॉल में एक-दो मिनट लगते हैं।",
  },
  bn: {
    film: { title: "৫৬ সেকেন্ডে দেখুন অ্যাপটি", sub: "মনের কথা, জপ, স্মরণ, গীতা, ইতিহাস আর আরও অনেক কিছু, সবই আসল অ্যাপ থেকে নেওয়া।", play: "ভিডিও চালান", more: "অ্যাপে কী কী আছে দেখুন", length: "০:৫৬ · সঙ্গীত সহ" },
    whyTitle: "ওয়েবসাইট না অ্যাপ?",
    whySub: "দুটোই বিনামূল্যে শুরু করা যায়, অ্যাকাউন্টও একটাই। রোজের সাধনার জন্য অ্যাপে সুবিধা বেশি।",
    colApp: "অ্যাপ", colWeb: "ওয়েবসাইট", yes: "হ্যাঁ",
    why: [
      ["ইন্টারনেট ছাড়া পড়া", "হ্যাঁ, গ্রন্থ ফোনে রেখে দিন", "ইন্টারনেট লাগে"],
      ["স্মরণ", "অ্যালার্মের মতো বাজে, বা মৃদু বিজ্ঞপ্তি আসে", "ফোনের ক্যালেন্ডারের জন্য ফাইল"],
      ["জপ", "পুঁতির ধ্বনি, ১০৮-এ ঘণ্টা, যেখানে খুশি ছুঁন", "ছুঁয়ে গোনা, ধ্বনি নেই"],
      ["খোলা", "হোম স্ক্রিন থেকে এক ট্যাপ", "ব্রাউজার খুলে পাতা খোঁজা"],
      ["সদস্যপদ আর বই", "একই অ্যাকাউন্ট", "একই অ্যাকাউন্ট"],
    ],
    whyNote: "কম্পিউটারে বা অন্যের ফোনে পড়ছেন? তাহলে ওয়েবসাইটই সবচেয়ে সহজ।",
    tourTitle: "অ্যাপটি ঘুরে দেখুন",
    tourSub: "নিচের প্রতিটি ছবি অ্যাপের আসল স্ক্রিন।",
    tip: "পরামর্শ", note: "জেনে রাখুন",
    tour: [
      { shot: "home", kicker: "প্রতিদিন", title: "দর্শন দিয়ে দিন শুরু", text: "অ্যাপ খুললেই মন্দিরের দরজা খুলে যায়। ভেতরে আজকের দর্শন, একটি পবিত্র শব্দ আর গীতার শ্লোক। পেছনের আকাশ সময়ের সঙ্গে বদলায়, প্রাতঃকাল থেকে রাত পর্যন্ত।", tip: "হোম পাতার চার প্রদীপ জ্বালান: শ্লোক পড়ুন, একটু জপ করুন, নীতির একটি কথা পড়ুন আর আরতি দিয়ে শেষ করুন।", note: "তাড়া আছে? দরজায় ট্যাপ করুন, সঙ্গে সঙ্গে খুলে যাবে।" },
      { shot: "japa", kicker: "জপ", title: "স্ক্রিন না দেখেই জপ", text: "মন্ত্র বেছে নিন আর যেখানে খুশি ছুঁন। প্রতিবার পুঁতির মৃদু ধ্বনি শোনা যায়, ১০৮-এর মালা পূর্ণ হলে ঘণ্টা বাজে। আপনার মালা অ্যাকাউন্টে জমা থাকে।", tip: "চোখ বন্ধ করে বুড়ো আঙুল স্ক্রিনে রাখুন। ১০৮ হলে ঘণ্টাই জানিয়ে দেবে।", note: "ভুল করে ছুঁয়ে ফেলেছেন? উপরের তীর একটি পুঁতি ফিরিয়ে নেয়। ধ্বনি আর কম্পন মেনু থেকে বন্ধ করা যায়।" },
      { shot: "alarm", kicker: "স্মরণ", title: "যে স্মরণ বাদ যাবে না", text: "জপ, চালিসা, ব্রত বা রোজের পাঠের সময় ঠিক করুন। সাড়া না দেওয়া পর্যন্ত বাজা অ্যালার্ম, মৃদু বিজ্ঞপ্তি বা একেবারে নীরব, যেটা ভালো লাগে বেছে নিন।", tip: "এমন সময় বাছুন যখন আপনি এমনিতেই ফাঁকা, যেমন সকালের স্নানের পরে। নির্দিষ্ট সময়ের ছোট অভ্যাস বেশি দিন থাকে।", note: "Android “Alarms & reminders”-এর অনুমতি চায়। অনুমতি দিন, না হলে স্মরণ কয়েক মিনিট দেরিতে আসতে পারে।" },
      { shot: "gita", kicker: "ভগবদ্গীতা", title: "৭০০ শ্লোক, একটি একটি করে", text: "প্রতিটি শ্লোকের নিজের পাতা, সংস্কৃত আর আপনার ভাষায় অর্থ সহ। এগোতে পাতা সরান। কোথায় থেমেছিলেন, অ্যাপ মনে রাখে।", tip: "রোজ তিনটি শ্লোকে মিনিট পাঁচেক লাগে, আট মাসের আগেই গোটা গীতা শেষ হয়।", note: "উপরের “Tt” বোতামে অক্ষর বড় হয়। বাবা-মা আর দাদু-ঠাকুমার জন্য কাজের।" },
      { shot: "offline", kicker: "অফলাইন গ্রন্থাগার", title: "ট্রেনে পড়ুন, গ্রামেও পড়ুন", text: "রামায়ণ, মহাভারত, ইতিহাস আর আরও অনেক কিছু ফোনে রাখুন, তারপর ইন্টারনেট ছাড়াই পড়ুন। ডাউনলোডের আগে অ্যাপ মাপ জানিয়ে দেয়।", tip: "যাত্রার আগে Wi-Fi-তে ডাউনলোড করে নিন। ছবি ছাড়া সব গ্রন্থ মিলিয়ে প্রায় ৩০ MB।", note: "ভজনের ভিডিও আর শ্রী AI-এর জন্য ইন্টারনেট লাগে।" },
      { shot: "story", kicker: "ইতিহাস", title: "ছবিতে আমাদের ইতিহাস", text: "হনুমান, কৃষ্ণ, গণেশ, দেবী আর সাধুদের ৮০-র বেশি কাহিনি, ছোটদের জন্য সহজ ভাষায়। একসঙ্গে পাতা উল্টান আর শেষে শিক্ষাটি নিয়ে কথা বলুন।", tip: "আগে নিজের ভাষায় পড়ুন, তারপর ইংরেজিতে। ছোটরা দুটোই শিখে নেয়।", note: "প্রতিটি গল্পে পড়ার সময় আর উপযুক্ত বয়স লেখা থাকে।" },
      { shot: "ai", kicker: "শ্রী AI", title: "প্রশ্ন করুন, শ্লোক দেখুন", text: "রাগ, দুশ্চিন্তা, কর্তব্য বা কোনো উৎসব নিয়ে নিজের কথায় জিজ্ঞাসা করুন, তিন ভাষার যেকোনোটিতে। উত্তরে শ্লোকের নাম থাকে, সেগুলো খুলে পড়া যায়।", tip: "একবারে একটি স্পষ্ট প্রশ্ন করুন। লম্বা অনুচ্ছেদের চেয়ে “রাগ কীভাবে শান্ত করব?” ভালো কাজ করে।", note: "AI ভুল করতে পারে, তাই শ্লোকটি খুলে পড়ে নিন। প্রতিটি অ্যাকাউন্টে রোজ কিছু বিনামূল্যের প্রশ্ন থাকে।" },
    ],
    startTitle: "প্রথম দিনের চারটি কাজ",
    start: [
      ["নিজের ভাষা বাছুন", "বাংলা, হিন্দি বা ইংরেজি। পরে মেনু থেকে বদলানো যায়।"],
      ["Google দিয়ে সাইন ইন করুন", "সদস্যপদ, বই আর জপের গণনা সঙ্গে চলে আসে।"],
      ["একটি স্মরণ ঠিক করুন", "শুধু একটি, এমন সময়ে যা রোজ রাখা যায়।"],
      ["একটি গ্রন্থ অফলাইনে রাখুন", "নেটওয়ার্ক না থাকলেও পড়ার কিছু থাকবে।"],
    ],
    askTitle: "যা অনেকে জানতে চান",
    ask: [
      ["অ্যাপটি কি বিনামূল্যে?", "হ্যাঁ। পড়া, ইতিহাস, জপ আর স্মরণ বিনামূল্যে। সদস্যপদ আর কেনার বই আপনার ইচ্ছা।"],
      ["পুরোনো ফোনে চলবে?", "Android 7 বা নতুন লাগবে। ধীর ফোনে অ্যাপ নিজেই অ্যানিমেশন কমিয়ে নেয়।"],
      ["অনেক ডেটা লাগবে?", "পড়তে খুব কম। ভজনের ভিডিও YouTube থেকে চলে, যেকোনো ভিডিওর মতোই ডেটা নেয়।"],
      ["ওয়েবসাইটে সদস্যপদ নিয়েছি। আবার টাকা দিতে হবে?", "না। একই Google অ্যাকাউন্টে সাইন ইন করুন, অ্যাপে সব খুলে যাবে।"],
    ],
    endTitle: "আপনার মন্দির সঙ্গে রাখুন",
    endSub: "Android-এ বিনামূল্যে। ইনস্টল করতে এক-দুই মিনিট লাগে।",
  },
};

/** Without YouTube on the site (lib/switches.ts), the answers here do not speak of it either. */
const plain = (v: unknown): unknown =>
  typeof v === "string" ? (/YouTube/.test(v) ? v.split(/(?<=[.।])\s+/).filter((x) => !/YouTube/.test(x)).join(" ") : v)
  : Array.isArray(v) ? v.map(plain) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;
export const appPageT = (lang: Lang): AppPageText => (SHOW.youtube ? T[lang] : (plain(T[lang]) as AppPageText));
