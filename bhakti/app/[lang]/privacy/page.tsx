import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, type Lang } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/privacy"][lang];
  return pageMeta(lang, "/privacy", { title: c.title, description: c.desc, image: c.image });
}

const TEXT: Record<Lang, { title: string; body: string[] }> = {
  en: {
    title: "Privacy",
    body: [
      "You can read everything on Bhakti-Stuti without an account.",
      "If you sign in with Google, we receive your name, email address and profile picture from Google. We use them only to run your account and membership.",
      "When you are signed in, we record when you last visited, your IP address and the approximate location (city, region, country) that our hosting provider derives from it. We use this to understand who uses the site and to prevent abuse. We do not sell or share it.",
      "To apply the device limit (1 device for free accounts, up to 3 for members), each browser you sign in on gets a random device id in a cookie, and we keep a list of your devices with the browser name (e.g. \"Chrome on Android\"), when it was added and when it was last used. You can see and remove them on the Your devices page; signing out removes that device.",
      "Gyan Pariksha and japa: we keep your test scores, your japa counts and your daily-question answers so we can show your rank, streaks and badges. The leaderboard shows only your first name and the initial of your last name (never your email); you can hide yourself from it at any time on the Gyan Pariksha page.",
      "Questions you ask Shree AI are sent to our AI provider to produce the answer. Please do not include personal details in your questions.",
      "Membership payments are handled by Razorpay. We never see or store your card or UPI details; we keep a record of the payment and its status.",
      "Bhakti-Stuti shows no advertising and uses no advertising trackers.",
      "To delete your account and its data, write to us from the email address you signed in with. Contact: [CONTACT EMAIL]",
    ],
  },
  hi: {
    title: "गोपनीयता",
    body: [
      "भक्ति-स्तुति पर सब कुछ बिना खाते के पढ़ा जा सकता है।",
      "Google से साइन इन करने पर हमें Google से आपका नाम, ईमेल पता और प्रोफ़ाइल चित्र मिलता है। इनका उपयोग केवल आपके खाते और सदस्यता के लिए होता है।",
      "साइन इन रहने पर हम आपकी पिछली विज़िट का समय, आपका IP पता और उससे अनुमानित स्थान (शहर, राज्य, देश) दर्ज करते हैं, जो हमारा होस्टिंग प्रदाता देता है। इसका उपयोग यह समझने और दुरुपयोग रोकने के लिए होता है कि साइट कौन इस्तेमाल करता है। हम इसे न बेचते हैं, न साझा करते हैं।",
      "डिवाइस सीमा (निःशुल्क खाते के लिए 1 डिवाइस, सदस्यों के लिए 3 तक) लागू करने के लिए जिस ब्राउज़र पर आप साइन इन करते हैं उसे कुकी में एक यादृच्छिक डिवाइस आईडी मिलती है, और हम आपके डिवाइसों की सूची ब्राउज़र के नाम (जैसे \"Chrome on Android\"), जोड़ने के समय और अंतिम उपयोग के साथ रखते हैं। इन्हें आप \"आपके डिवाइस\" पेज पर देख और हटा सकते हैं; साइन आउट करने पर वह डिवाइस हट जाता है।",
      "ज्ञान परीक्षा और जप: आपका पद, लय और बैज दिखाने के लिए हम आपके परीक्षा-अंक, जप की गिनती और रोज़ के प्रश्न के उत्तर रखते हैं। लीडरबोर्ड पर केवल आपका पहला नाम और उपनाम का पहला अक्षर दिखता है (ईमेल कभी नहीं); आप ज्ञान परीक्षा पृष्ठ पर कभी भी स्वयं को छिपा सकते हैं।",
      "श्री AI से पूछे गए प्रश्न उत्तर बनाने के लिए हमारे AI प्रदाता को भेजे जाते हैं। कृपया प्रश्नों में निजी जानकारी न लिखें।",
      "सदस्यता भुगतान Razorpay संभालता है। हम आपका कार्ड या UPI विवरण न देखते हैं, न रखते हैं; केवल भुगतान और उसकी स्थिति का रिकॉर्ड रखते हैं।",
      "भक्ति-स्तुति पर कोई विज्ञापन या विज्ञापन ट्रैकर नहीं है।",
      "खाता और उसका डेटा हटाने के लिए उसी ईमेल से हमें लिखें जिससे आपने साइन इन किया था। संपर्क: [CONTACT EMAIL]",
    ],
  },
  bn: {
    title: "গোপনীয়তা",
    body: [
      "ভক্তি-স্তুতির সবকিছু অ্যাকাউন্ট ছাড়াই পড়া যায়।",
      "Google দিয়ে সাইন ইন করলে আমরা Google থেকে আপনার নাম, ইমেল ঠিকানা আর প্রোফাইল ছবি পাই। এগুলো শুধু আপনার অ্যাকাউন্ট আর সদস্যপদের জন্য ব্যবহার হয়।",
      "সাইন ইন থাকলে আমরা আপনার শেষ ভিজিটের সময়, আপনার IP ঠিকানা আর তা থেকে আনুমানিক অবস্থান (শহর, রাজ্য, দেশ) রাখি, যা আমাদের হোস্টিং প্রদানকারী জানায়। সাইটটি কারা ব্যবহার করেন তা বোঝা আর অপব্যবহার ঠেকানোর জন্য এটি ব্যবহার হয়। আমরা এটি বিক্রি বা শেয়ার করি না।",
      "ডিভাইসের সীমা (বিনামূল্যের অ্যাকাউন্টে ১টি, সদস্যদের ৩টি পর্যন্ত) মানতে, যে ব্রাউজারে আপনি সাইন ইন করেন তাকে কুকিতে একটি এলোমেলো ডিভাইস আইডি দেওয়া হয়, আর আমরা আপনার ডিভাইসের তালিকা রাখি — ব্রাউজারের নাম (যেমন \"Chrome on Android\"), কবে যোগ হয়েছে আর শেষ কবে ব্যবহার হয়েছে। \"আপনার ডিভাইস\" পাতায় এগুলি দেখা ও সরানো যায়; সাইন আউট করলে সেই ডিভাইস সরে যায়।",
      "জ্ঞান পরীক্ষা ও জপ: আপনার পদ, ধারা ও ব্যাজ দেখাতে আমরা আপনার পরীক্ষার নম্বর, জপের হিসাব আর রোজকার প্রশ্নের উত্তর রাখি। লিডারবোর্ডে শুধু আপনার নামের প্রথম অংশ আর পদবির আদ্যক্ষর দেখা যায় (ইমেল কখনও নয়); জ্ঞান পরীক্ষার পাতায় যেকোনো সময় নিজেকে লুকাতে পারেন।",
      "শ্রী AI-কে করা প্রশ্ন উত্তর তৈরির জন্য আমাদের AI প্রদানকারীর কাছে পাঠানো হয়। প্রশ্নে ব্যক্তিগত তথ্য লিখবেন না।",
      "সদস্যপদের পেমেন্ট Razorpay সামলায়। আমরা আপনার কার্ড বা UPI-র তথ্য দেখি না, রাখিও না; শুধু পেমেন্ট আর তার অবস্থার রেকর্ড রাখি।",
      "ভক্তি-স্তুতিতে কোনো বিজ্ঞাপন বা বিজ্ঞাপন-ট্র্যাকার নেই।",
      "অ্যাকাউন্ট ও তার তথ্য মুছতে যে ইমেল দিয়ে সাইন ইন করেছিলেন, সেখান থেকে আমাদের লিখুন। যোগাযোগ: [CONTACT EMAIL]",
    ],
  },
};

export default function PrivacyPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const x = TEXT[lang];
  return (
    <div className="wrap">
      <header className="page-top"><h1>{x.title}</h1></header>
      <article className="reading" lang={lang}>{x.body.map((p, i) => <p key={i}>{p}</p>)}</article>
    </div>
  );
}
