import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/privacy"][lang];
  return pageMeta(lang, "/privacy", { title: c.title, description: c.desc, image: c.image });
}

type Section = { h: string; p: string[] };
type Doc = { title: string; updated: string; sections: Section[] };

const EMAIL = "sayandhar15@gmail.com";

const TEXT: Record<Lang, Doc> = {
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 21 December 2026. Applies to the Bhakti Stuti website and the Bhakti Stuti Android app.",
    sections: [
      {
        h: "Who we are",
        p: [
          "Bhakti Stuti is run by an independent developer in India. If you have any question about your privacy or your data, write to " + EMAIL + ".",
        ],
      },
      {
        h: "You can read without an account",
        p: [
          "The scriptures, Chanakya Niti, japa counter, reminders, vrat calendar and most other reading work without signing in. An account is only needed for things that must be tied to you: membership, purchased books, the live chat, and keeping your progress safe across devices.",
        ],
      },
      {
        h: "What stays on your phone",
        p: [
          "In the app, the reminders you set, your reminder sounds, your language, your japa history, bookmarks and reading position are kept on your phone. Reminders are scheduled by your phone itself; we never receive them.",
          "Your sign-in is kept in the phone's secure storage (Android Keystore). A book you have unlocked is kept on the phone in encrypted form so you can read it offline. It is removed when you sign out, if a purchase is refunded, or when your membership ends, and it stops opening if the phone has not been online for 30 days.",
        ],
      },
      {
        h: "If you sign in with Google",
        p: [
          "We receive your name, email address and profile picture from Google. We use them only to run your account, your membership and your purchases.",
        ],
      },
      {
        h: "What we keep on our servers when you are signed in",
        p: [
          "Your japa counts by day, your reading marks, bookmarks and notes, your test scores and daily-question answers, the vows (sankalp) you save, and your Shree AI conversations, so they are there when you come back and so we can show your streaks and progress. The Gyan Pariksha leaderboard shows only your first name and the initial of your last name, never your email, and you can hide yourself from it.",
        ],
      },
      {
        h: "Devices",
        p: [
          "To apply the device limit (1 device for free accounts, up to 3 for members) the app creates a random device id and sends it with a simple label (such as Bhakti Stuti app on Android), the date it was added and when it was last used. It does not send your phone's make, model or any other identifier. You can see and remove your devices on the Your devices screen.",
          "On the website, each browser you sign in on gets a random device id in a cookie, and we keep its browser name (such as Chrome on Android), when it was added and when it was last used. Signing out removes that device.",
        ],
      },
      {
        h: "Shree AI",
        p: [
          "The questions you ask Shree AI are sent through our servers to an AI service provider (Anthropic) to write the answer. Please do not put personal details in your questions.",
          "To answer common questions faster, an answer may be kept for up to 30 days and shown again to anyone who asks exactly the same thing. We keep the answer only, not your question.",
        ],
      },
      {
        h: "Live chat with us",
        p: [
          "Messages you send in the chat are saved on our servers and forwarded to the owner on Telegram so that we can reply. We delete messages from our servers after 7 days. A copy in the owner's own Telegram chat can remain until the owner deletes it.",
        ],
      },
      {
        h: "Payments",
        p: [
          "In the app, purchases are made through Google Play. We receive an order reference, the product bought and its status so that we can unlock it, and we check it with Google. We never see your card, UPI or bank details. On the website, payments are handled by Razorpay, and we keep only a record of the payment and its status. If you installed the app from our website instead of Google Play, membership and books are bought on our website (Razorpay), opened inside the app.",
          "Payment records are kept for tax and accounting. When you delete your account they are detached from you.",
        ],
      },
      {
        h: "Server records",
        p: [
          "Like any online service, our hosting providers receive your IP address when the app or website contacts our servers. On the website, when you are signed in, we also record when you last visited and the approximate place (city, region, country) derived from your IP address. We use this only to keep the service secure, to prevent abuse and to understand how it is used. We do not sell or share it.",
        ],
      },
      {
        h: "Permissions the app asks for",
        p: [
          "Notifications, so reminders can reach you. Exact alarms, so a reminder rings at the minute you chose. Run at startup, so your reminders come back after the phone restarts. Vibration, for the japa counter and reminders. Internet, to load your account and content. Google Play billing, for purchases. The app does not ask for your location, contacts, camera, microphone, photos or files.",
          "A copy of the app installed from our website asks our website now and then whether a newer version is out, sending only the version number it has. A new version is downloaded through your browser, and you choose whether to install it.",
        ],
      },
      {
        h: "No ads, no tracking, no selling",
        p: [
          "Bhakti Stuti shows no advertising and contains no advertising or analytics trackers. We do not sell your data. We share data only with the providers that run the service for us: Supabase (database, sign-in and hosting), Vercel (website), Google (sign-in and Play billing), Anthropic (Shree AI), Telegram (the live chat), and Razorpay (website payments).",
        ],
      },
      {
        h: "Security",
        p: [
          "Everything travels over encrypted HTTPS connections. Sign-in details are kept in secure storage, and unlocked books are encrypted on your phone. The app blocks screenshots and screen recording so that paid books cannot be copied.",
        ],
      },
      {
        h: "Children",
        p: [
          "Bhakti Stuti is for a general audience and is not directed at children under 13. We do not knowingly collect data from them.",
        ],
      },
      {
        h: "Delete your account and data",
        p: [
          "In the app, open Profile and choose Delete account. This removes your account and your data from our servers straight away: your profile, japa, marks, notes, conversations, devices and unlocks. Purchases made through Google Play stay in your Google account and can be managed there.",
          "You can also write to " + EMAIL + " from the email address you signed in with, and we will delete your account and its data. Payment records are kept for accounting but are detached from you.",
        ],
      },
      {
        h: "Changes",
        p: [
          "If we change this policy we will update the date at the top. If a change is important, we will tell you in the app.",
        ],
      },
      {
        h: "Contact",
        p: [EMAIL],
      },
    ],
  },
  hi: {
    title: "गोपनीयता नीति",
    updated: "अंतिम अद्यतन: 21 दिसंबर 2026। यह नीति भक्ति स्तुति वेबसाइट और भक्ति स्तुति Android ऐप दोनों पर लागू होती है।",
    sections: [
      {
        h: "हम कौन हैं",
        p: ["भक्ति स्तुति भारत में एक स्वतंत्र डेवलपर द्वारा चलाई जाती है। अपनी गोपनीयता या डेटा के बारे में कोई भी प्रश्न हो तो " + EMAIL + " पर लिखें।"],
      },
      {
        h: "बिना खाते के पढ़ें",
        p: [
          "शास्त्र, चाणक्य नीति, जप गिनती, स्मरण, व्रत पंचांग और अधिकांश पठन बिना साइन इन किए चलते हैं। खाता केवल उन चीज़ों के लिए चाहिए जो आपसे जुड़ी होनी चाहिए: सदस्यता, ख़रीदी हुई पुस्तकें, लाइव चैट और अलग-अलग डिवाइसों पर आपकी प्रगति सुरक्षित रखना।",
        ],
      },
      {
        h: "आपके फ़ोन में क्या रहता है",
        p: [
          "ऐप में आपके लगाए स्मरण, उनकी ध्वनि, आपकी भाषा, जप का इतिहास, बुकमार्क और पढ़ने की जगह आपके फ़ोन में ही रहते हैं। स्मरण आपका फ़ोन स्वयं लगाता है; वे हमें कभी नहीं मिलते।",
          "आपका साइन इन फ़ोन के सुरक्षित भंडार (Android Keystore) में रहता है। जो पुस्तक आपने खोली है वह ऑफ़लाइन पढ़ने के लिए फ़ोन में एन्क्रिप्टेड रूप में रहती है। साइन आउट करने पर, भुगतान लौटाए जाने पर या सदस्यता समाप्त होने पर वह हट जाती है, और फ़ोन 30 दिन ऑनलाइन न आए तो वह खुलना बंद हो जाती है।",
        ],
      },
      {
        h: "Google से साइन इन करने पर",
        p: ["हमें Google से आपका नाम, ईमेल पता और प्रोफ़ाइल चित्र मिलता है। इनका उपयोग केवल आपके खाते, सदस्यता और ख़रीदारी के लिए होता है।"],
      },
      {
        h: "साइन इन रहने पर हमारे सर्वर पर क्या रहता है",
        p: [
          "दिन के हिसाब से आपके जप की गिनती, पढ़ने के निशान, बुकमार्क और टिप्पणियाँ, परीक्षा के अंक और रोज़ के प्रश्नों के उत्तर, आपके सहेजे हुए संकल्प, और श्री AI से आपकी बातचीत, ताकि लौटने पर सब वहीं मिले और हम आपकी लय और प्रगति दिखा सकें। ज्ञान परीक्षा के लीडरबोर्ड पर केवल आपका पहला नाम और उपनाम का पहला अक्षर दिखता है, ईमेल कभी नहीं; आप स्वयं को वहाँ से छिपा सकते हैं।",
        ],
      },
      {
        h: "डिवाइस",
        p: [
          "डिवाइस सीमा (निःशुल्क खाते के लिए 1, सदस्यों के लिए 3 तक) लागू करने के लिए ऐप एक यादृच्छिक डिवाइस आईडी बनाता है और उसे एक सरल लेबल (जैसे Bhakti Stuti app on Android), जोड़ने की तिथि और अंतिम उपयोग के साथ भेजता है। यह आपके फ़ोन का मेक, मॉडल या कोई और पहचान नहीं भेजता। \"आपके डिवाइस\" स्क्रीन पर आप इन्हें देख और हटा सकते हैं।",
          "वेबसाइट पर जिस ब्राउज़र में आप साइन इन करते हैं उसे कुकी में एक यादृच्छिक डिवाइस आईडी मिलती है, और हम उसका ब्राउज़र नाम (जैसे Chrome on Android), जोड़ने की तिथि और अंतिम उपयोग रखते हैं। साइन आउट करने पर वह डिवाइस हट जाता है।",
        ],
      },
      {
        h: "श्री AI",
        p: ["श्री AI से पूछे गए प्रश्न हमारे सर्वर के माध्यम से उत्तर लिखने के लिए एक AI सेवा प्रदाता (Anthropic) को भेजे जाते हैं। कृपया प्रश्नों में निजी जानकारी न लिखें।", "आम प्रश्नों का उत्तर जल्दी देने के लिए कोई उत्तर 30 दिन तक रखा जा सकता है और ठीक वही प्रश्न पूछने वाले को फिर दिखाया जा सकता है। हम केवल उत्तर रखते हैं, आपका प्रश्न नहीं।"],
      },
      {
        h: "हमसे लाइव चैट",
        p: [
          "चैट में भेजे संदेश हमारे सर्वर पर सहेजे जाते हैं और उत्तर देने के लिए Telegram पर स्वामी को भेजे जाते हैं। हम संदेश 7 दिन बाद अपने सर्वर से हटा देते हैं। स्वामी की अपनी Telegram चैट में उसकी प्रति तब तक रह सकती है जब तक स्वामी उसे न हटाए।",
        ],
      },
      {
        h: "भुगतान",
        p: [
          "ऐप में ख़रीदारी Google Play के माध्यम से होती है। हमें ऑर्डर संदर्भ, ख़रीदा गया उत्पाद और उसकी स्थिति मिलती है ताकि हम उसे खोल सकें, और हम Google से उसकी जाँच करते हैं। हम आपका कार्ड, UPI या बैंक विवरण कभी नहीं देखते। वेबसाइट पर भुगतान Razorpay संभालता है और हम केवल भुगतान और उसकी स्थिति का रिकॉर्ड रखते हैं। यदि आपने ऐप Google Play के बजाय हमारी वेबसाइट से इंस्टॉल किया है, तो सदस्यता और पुस्तकें ऐप के भीतर खुलने वाली हमारी वेबसाइट पर (Razorpay से) ख़रीदी जाती हैं।",
          "भुगतान के रिकॉर्ड कर और लेखा के लिए रखे जाते हैं। खाता हटाने पर वे आपसे अलग कर दिए जाते हैं।",
        ],
      },
      {
        h: "सर्वर रिकॉर्ड",
        p: [
          "हर ऑनलाइन सेवा की तरह, जब ऐप या वेबसाइट हमारे सर्वर से जुड़ती है तो हमारे होस्टिंग प्रदाताओं को आपका IP पता मिलता है। वेबसाइट पर साइन इन रहने पर हम आपकी पिछली विज़िट और IP से अनुमानित स्थान (शहर, राज्य, देश) भी दर्ज करते हैं। इसका उपयोग केवल सेवा को सुरक्षित रखने, दुरुपयोग रोकने और यह समझने के लिए होता है कि वह कैसे इस्तेमाल होती है। हम इसे न बेचते हैं, न साझा करते हैं।",
        ],
      },
      {
        h: "ऐप कौन-सी अनुमतियाँ माँगता है",
        p: [
          "सूचनाएँ, ताकि स्मरण आप तक पहुँचे। सटीक अलार्म, ताकि स्मरण ठीक उसी मिनट बजे जो आपने चुना। स्टार्टअप पर चलना, ताकि फ़ोन दोबारा चालू होने पर स्मरण लौट आएँ। कंपन, जप गिनती और स्मरण के लिए। इंटरनेट, खाता और सामग्री लाने के लिए। Google Play बिलिंग, ख़रीदारी के लिए। ऐप आपका स्थान, संपर्क, कैमरा, माइक्रोफ़ोन, फ़ोटो या फ़ाइलें नहीं माँगता।",
          "हमारी वेबसाइट से इंस्टॉल की गई ऐप समय-समय पर हमारी वेबसाइट से पूछती है कि कोई नया संस्करण आया है या नहीं, और केवल अपना संस्करण क्रमांक भेजती है। नया संस्करण आपके ब्राउज़र से डाउनलोड होता है और उसे इंस्टॉल करना आपकी इच्छा पर है।",
        ],
      },
      {
        h: "कोई विज्ञापन नहीं, कोई ट्रैकिंग नहीं, कोई बिक्री नहीं",
        p: [
          "भक्ति स्तुति पर कोई विज्ञापन नहीं है और इसमें कोई विज्ञापन या विश्लेषण ट्रैकर नहीं है। हम आपका डेटा नहीं बेचते। हम डेटा केवल उन प्रदाताओं से साझा करते हैं जो हमारे लिए सेवा चलाते हैं: Supabase (डेटाबेस, साइन इन और होस्टिंग), Vercel (वेबसाइट), Google (साइन इन और Play बिलिंग), Anthropic (श्री AI), Telegram (लाइव चैट) और Razorpay (वेबसाइट के भुगतान)।",
        ],
      },
      {
        h: "सुरक्षा",
        p: [
          "सब कुछ एन्क्रिप्टेड HTTPS कनेक्शन से जाता है। साइन इन विवरण सुरक्षित भंडार में रहते हैं और खुली हुई पुस्तकें फ़ोन में एन्क्रिप्टेड रहती हैं। ऐप स्क्रीनशॉट और स्क्रीन रिकॉर्डिंग रोकता है ताकि ख़रीदी हुई पुस्तकों की नक़ल न हो सके।",
        ],
      },
      {
        h: "बच्चे",
        p: ["भक्ति स्तुति सामान्य पाठकों के लिए है और 13 वर्ष से छोटे बच्चों के लिए नहीं बनी। हम जानबूझकर उनसे डेटा नहीं लेते।"],
      },
      {
        h: "अपना खाता और डेटा हटाएँ",
        p: [
          "ऐप में प्रोफ़ाइल खोलकर खाता हटाएँ चुनें। इससे आपका खाता और आपका डेटा हमारे सर्वर से तुरंत हट जाता है: प्रोफ़ाइल, जप, निशान, टिप्पणियाँ, बातचीत, डिवाइस और खुली हुई चीज़ें। Google Play से की गई ख़रीदारी आपके Google खाते में रहती है और वहीं से संभाली जा सकती है।",
          "आप जिस ईमेल से साइन इन करते हैं उससे " + EMAIL + " पर लिखकर भी कह सकते हैं; हम आपका खाता और उसका डेटा हटा देंगे। भुगतान के रिकॉर्ड लेखा के लिए रखे जाते हैं पर आपसे अलग कर दिए जाते हैं।",
        ],
      },
      {
        h: "बदलाव",
        p: ["यदि हम यह नीति बदलें तो ऊपर की तिथि बदल देंगे। कोई बड़ा बदलाव हो तो ऐप में बताएँगे।"],
      },
      {
        h: "संपर्क",
        p: [EMAIL],
      },
    ],
  },
  bn: {
    title: "গোপনীয়তা নীতি",
    updated: "সর্বশেষ হালনাগাদ: ২১ ডিসেম্বর ২০২৬। এই নীতি ভক্তি স্তুতি ওয়েবসাইট আর ভক্তি স্তুতি Android অ্যাপ, দুটোর জন্যই প্রযোজ্য।",
    sections: [
      {
        h: "আমরা কারা",
        p: ["ভক্তি স্তুতি ভারতের একজন স্বাধীন ডেভেলপার চালান। আপনার গোপনীয়তা বা তথ্য নিয়ে কোনো প্রশ্ন থাকলে " + EMAIL + " ঠিকানায় লিখুন।"],
      },
      {
        h: "অ্যাকাউন্ট ছাড়াই পড়ুন",
        p: [
          "শাস্ত্র, চাণক্য নীতি, জপ গণনা, স্মরণ, ব্রত পঞ্জিকা আর বেশিরভাগ পাঠ সাইন ইন ছাড়াই চলে। অ্যাকাউন্ট লাগে শুধু সেই জিনিসের জন্য যা আপনার সঙ্গে যুক্ত থাকা দরকার: সদস্যপদ, কেনা বই, লাইভ চ্যাট আর বিভিন্ন ডিভাইসে আপনার অগ্রগতি সুরক্ষিত রাখা।",
        ],
      },
      {
        h: "আপনার ফোনে কী থাকে",
        p: [
          "অ্যাপে আপনার বসানো স্মরণ, তার আওয়াজ, আপনার ভাষা, জপের ইতিহাস, বুকমার্ক আর পড়ার জায়গা আপনার ফোনেই থাকে। স্মরণ আপনার ফোন নিজেই বসায়; আমরা তা কখনও পাই না।",
          "আপনার সাইন ইন ফোনের সুরক্ষিত ভান্ডারে (Android Keystore) থাকে। যে বই আপনি খুলেছেন তা অফলাইনে পড়ার জন্য ফোনে এনক্রিপ্ট করা অবস্থায় থাকে। সাইন আউট করলে, টাকা ফেরত হলে বা সদস্যপদ শেষ হলে তা সরে যায়, আর ফোন ৩০ দিন অনলাইনে না এলে তা খোলা বন্ধ হয়ে যায়।",
        ],
      },
      {
        h: "Google দিয়ে সাইন ইন করলে",
        p: ["আমরা Google থেকে আপনার নাম, ইমেল ঠিকানা আর প্রোফাইল ছবি পাই। এগুলো শুধু আপনার অ্যাকাউন্ট, সদস্যপদ আর কেনাকাটার জন্য ব্যবহার হয়।"],
      },
      {
        h: "সাইন ইন থাকলে আমাদের সার্ভারে কী থাকে",
        p: [
          "দিনের হিসাবে আপনার জপের গণনা, পড়ার চিহ্ন, বুকমার্ক আর টীকা, পরীক্ষার নম্বর আর রোজকার প্রশ্নের উত্তর, আপনার সংরক্ষিত সংকল্প, আর শ্রী AI-এর সঙ্গে আপনার কথোপকথন, যাতে ফিরে এলে সব আগের মতো পান আর আমরা আপনার ধারা ও অগ্রগতি দেখাতে পারি। জ্ঞান পরীক্ষার লিডারবোর্ডে শুধু আপনার নামের প্রথম অংশ আর পদবির আদ্যক্ষর দেখা যায়, ইমেল কখনও নয়; আপনি নিজেকে সেখান থেকে লুকাতে পারেন।",
        ],
      },
      {
        h: "ডিভাইস",
        p: [
          "ডিভাইসের সীমা (বিনামূল্যের অ্যাকাউন্টে ১টি, সদস্যদের ৩টি পর্যন্ত) মানতে অ্যাপ একটি এলোমেলো ডিভাইস আইডি বানায় এবং তা একটি সাধারণ লেবেল (যেমন Bhakti Stuti app on Android), কবে যোগ হয়েছে আর শেষ কবে ব্যবহার হয়েছে, সেই তথ্যসহ পাঠায়। এটি আপনার ফোনের মেক, মডেল বা অন্য কোনো পরিচয় পাঠায় না। \"আপনার ডিভাইস\" পর্দায় আপনি এগুলো দেখতে ও সরাতে পারেন।",
          "ওয়েবসাইটে যে ব্রাউজারে আপনি সাইন ইন করেন তাকে কুকিতে একটি এলোমেলো ডিভাইস আইডি দেওয়া হয়, আর আমরা তার ব্রাউজারের নাম (যেমন Chrome on Android), কবে যোগ হয়েছে আর শেষ কবে ব্যবহার হয়েছে তা রাখি। সাইন আউট করলে সেই ডিভাইস সরে যায়।",
        ],
      },
      {
        h: "শ্রী AI",
        p: ["শ্রী AI-কে করা প্রশ্ন আমাদের সার্ভারের মধ্য দিয়ে উত্তর লেখার জন্য একটি AI সেবা প্রদানকারীর (Anthropic) কাছে পাঠানো হয়। প্রশ্নে ব্যক্তিগত তথ্য লিখবেন না।", "সাধারণ প্রশ্নের উত্তর তাড়াতাড়ি দিতে কোনো উত্তর ৩০ দিন পর্যন্ত রাখা হতে পারে এবং হুবহু একই প্রশ্ন করলে আবার দেখানো হতে পারে। আমরা শুধু উত্তরটি রাখি, আপনার প্রশ্ন নয়।"],
      },
      {
        h: "আমাদের সঙ্গে লাইভ চ্যাট",
        p: [
          "চ্যাটে পাঠানো বার্তা আমাদের সার্ভারে সংরক্ষিত হয় এবং উত্তর দেওয়ার জন্য Telegram-এ মালিকের কাছে পাঠানো হয়। আমরা ৭ দিন পরে বার্তা আমাদের সার্ভার থেকে মুছে দিই। মালিকের নিজের Telegram চ্যাটে তার একটি কপি থেকে যেতে পারে, যতক্ষণ না মালিক তা মোছেন।",
        ],
      },
      {
        h: "পেমেন্ট",
        p: [
          "অ্যাপে কেনাকাটা Google Play-র মাধ্যমে হয়। আমরা অর্ডারের রেফারেন্স, কেনা জিনিস আর তার অবস্থা পাই যাতে তা খুলে দিতে পারি, এবং Google-এর কাছে তা যাচাই করি। আপনার কার্ড, UPI বা ব্যাংকের তথ্য আমরা কখনও দেখি না। ওয়েবসাইটে পেমেন্ট Razorpay সামলায়, আমরা শুধু পেমেন্ট আর তার অবস্থার রেকর্ড রাখি। আপনি যদি অ্যাপটি Google Play-র বদলে আমাদের ওয়েবসাইট থেকে ইনস্টল করে থাকেন, তবে সদস্যপদ আর বই অ্যাপের ভেতরে খোলা আমাদের ওয়েবসাইটে (Razorpay-তে) কেনা হয়।",
          "পেমেন্টের রেকর্ড কর ও হিসাবের জন্য রাখা হয়। অ্যাকাউন্ট মুছলে সেগুলো আপনার থেকে আলাদা করে দেওয়া হয়।",
        ],
      },
      {
        h: "সার্ভারের রেকর্ড",
        p: [
          "যেকোনো অনলাইন সেবার মতো, অ্যাপ বা ওয়েবসাইট আমাদের সার্ভারের সঙ্গে যুক্ত হলে আমাদের হোস্টিং প্রদানকারীরা আপনার IP ঠিকানা পান। ওয়েবসাইটে সাইন ইন থাকলে আমরা আপনার শেষ ভিজিট আর IP থেকে আনুমানিক জায়গাও (শহর, রাজ্য, দেশ) রাখি। এটি শুধু সেবাকে নিরাপদ রাখা, অপব্যবহার ঠেকানো আর সেবা কীভাবে ব্যবহার হয় তা বোঝার জন্য ব্যবহার হয়। আমরা এটি বিক্রি বা শেয়ার করি না।",
        ],
      },
      {
        h: "অ্যাপ কোন অনুমতিগুলো চায়",
        p: [
          "বিজ্ঞপ্তি, যাতে স্মরণ আপনার কাছে পৌঁছায়। নির্ভুল অ্যালার্ম, যাতে স্মরণ ঠিক আপনার বেছে নেওয়া মিনিটে বাজে। চালু হওয়ার সময় চলা, যাতে ফোন আবার চালু হলে স্মরণ ফিরে আসে। কম্পন, জপ গণনা আর স্মরণের জন্য। ইন্টারনেট, অ্যাকাউন্ট আর বিষয়বস্তু আনার জন্য। Google Play বিলিং, কেনাকাটার জন্য। অ্যাপ আপনার অবস্থান, যোগাযোগ, ক্যামেরা, মাইক্রোফোন, ছবি বা ফাইল চায় না।",
          "আমাদের ওয়েবসাইট থেকে ইনস্টল করা অ্যাপ মাঝে মাঝে আমাদের ওয়েবসাইটে জেনে নেয় নতুন সংস্করণ এসেছে কি না, আর শুধু নিজের সংস্করণ নম্বর পাঠায়। নতুন সংস্করণ আপনার ব্রাউজারে ডাউনলোড হয়, আর ইনস্টল করবেন কি না তা আপনার ইচ্ছা।",
        ],
      },
      {
        h: "বিজ্ঞাপন নেই, ট্র্যাকিং নেই, বিক্রি নেই",
        p: [
          "ভক্তি স্তুতিতে কোনো বিজ্ঞাপন নেই এবং এতে কোনো বিজ্ঞাপন বা বিশ্লেষণ ট্র্যাকার নেই। আমরা আপনার তথ্য বিক্রি করি না। যে প্রদানকারীরা আমাদের হয়ে সেবা চালান, শুধু তাঁদের সঙ্গে তথ্য ভাগ করি: Supabase (ডেটাবেস, সাইন ইন ও হোস্টিং), Vercel (ওয়েবসাইট), Google (সাইন ইন ও Play বিলিং), Anthropic (শ্রী AI), Telegram (লাইভ চ্যাট) আর Razorpay (ওয়েবসাইটের পেমেন্ট)।",
        ],
      },
      {
        h: "নিরাপত্তা",
        p: [
          "সবকিছু এনক্রিপ্ট করা HTTPS সংযোগে যায়। সাইন ইনের তথ্য সুরক্ষিত ভান্ডারে থাকে আর খোলা বই ফোনে এনক্রিপ্ট করা থাকে। অ্যাপ স্ক্রিনশট ও স্ক্রিন রেকর্ডিং আটকায়, যাতে কেনা বইয়ের নকল না হয়।",
        ],
      },
      {
        h: "শিশু",
        p: ["ভক্তি স্তুতি সাধারণ পাঠকদের জন্য এবং ১৩ বছরের কম বয়সী শিশুদের জন্য তৈরি নয়। আমরা জেনেশুনে তাদের তথ্য নিই না।"],
      },
      {
        h: "আপনার অ্যাকাউন্ট ও তথ্য মুছুন",
        p: [
          "অ্যাপে প্রোফাইল খুলে অ্যাকাউন্ট মুছুন বেছে নিন। এতে আপনার অ্যাকাউন্ট আর তথ্য আমাদের সার্ভার থেকে সঙ্গে সঙ্গে মুছে যায়: প্রোফাইল, জপ, চিহ্ন, টীকা, কথোপকথন, ডিভাইস আর খুলে দেওয়া জিনিস। Google Play-র মাধ্যমে করা কেনাকাটা আপনার Google অ্যাকাউন্টে থাকে এবং সেখান থেকেই সামলানো যায়।",
          "আপনি যে ইমেল দিয়ে সাইন ইন করেন সেখান থেকে " + EMAIL + " ঠিকানায় লিখেও জানাতে পারেন; আমরা আপনার অ্যাকাউন্ট আর তার তথ্য মুছে দেব। পেমেন্টের রেকর্ড হিসাবের জন্য রাখা হয়, তবে আপনার থেকে আলাদা করে দেওয়া হয়।",
        ],
      },
      {
        h: "পরিবর্তন",
        p: ["আমরা এই নীতি বদলালে ওপরের তারিখ বদলে দেব। বড় কোনো পরিবর্তন হলে অ্যাপে জানাব।"],
      },
      {
        h: "যোগাযোগ",
        p: [EMAIL],
      },
    ],
  },
};

export default async function PrivacyPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const x = TEXT[lang];
  return (
    <div className="wrap">
      <header className="page-top">
        <h1>{x.title}</h1>
        <p className="muted">{x.updated}</p>
      </header>
      <article className="reading" lang={lang}>
        {x.sections.map((s, i) => (
          <section key={i}>
            <h2>{s.h}</h2>
            {s.p.map((t, j) => (
              <p key={j}>{t}</p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
