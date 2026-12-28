"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { loadMe } from "@/components/AccountMenu";
import HinduIcon from "@/components/icons/HinduIcon";
import { SHOW } from "@/lib/switches";
type B = [string, string, string]; // icon, title, line
const T: Record<Lang, { badge: string; title: string; btn: string; also: string; ctx: Record<string, B>; base: B[] }> = {
  en: {
    badge: "Membership",
    title: "Become a member — go deeper every day",
    btn: "Become a member · ₹99/mo",
    also: "Also included",
    ctx: {
      vidhi: ["thali", "Puja mode & samagri checklist", "Every vidhi step by step in big text with Listen, and a tickable list you can send to family."],
      vrat: ["mala", "Vrat sankalp tracker", "Keep count of Solah Somvar, Ekadashi and more, with pro tips, reminders and a certificate."],
      gita: ["book", "Bookmarks, notes & Listen", "Mark what you've read, save verses, keep private notes and hear any chapter read aloud."],
      ramayana: ["book", "Bookmarks, notes & Listen", "Pick up where you left off in every kanda, with notes and read-aloud."],
      mahabharata: ["book", "Bookmarks, notes & Listen", "Pick up where you left off, with notes and read-aloud."],
      ask: ["om", "20 to 30 Shree AI questions a day", "Saved chats, a personal sadhana plan and a Vastu check for your home."],
      shop: ["book", "New PDF books as they arrive", "Members get access to new member PDFs — vrat kathas, panchalis and guides."],
      calendar: ["moon", "Tithi & vrat reminders", "An email the evening before every Ekadashi, vrat and family tithi you choose."],
      festivals: ["flame", "Festival kits", "Dates for your city, samagri and simple steps for every major festival."],
      vastu: ["home", "Vastu check", "Describe your home and get room-by-room Vastu guidance with simple remedies."],
      japa: ["mala", "Japa medals & daily reminder", "Earn medals up to sava lakh and get a gentle email each evening if you haven't done japa yet."],
      chalisa: ["bell", "Listen & bookmarks", "Hear every chalisa and aarti read aloud and save your favourites."],
      bhajan: ["bell", "Guided paths", "21-day paths for daily puja, Gita and Hanuman Chalisa — with a certificate."],
      katha: ["bell", "Read aloud & storybooks", "Let your phone read each story aloud in English, Hindi or Bengali, and print any story as a picture book."],
      pariksha: ["star", "Ranks 4–9 of Gyan Pariksha", "Upasak to Brahmarshi: 30 harder tests, premium badges and the higher japa medals."],
      profile: ["star", "Premium badges", "Silver and gold rank badges, japa medals up to sava lakh, and a daily japa reminder."],
    },
    base: [["diya", "Guided paths & certificates", "Build a daily practice step by step."], ["moon", "Reminders", "Never miss an Ekadashi or vrat."], ["star", "Up to 3 devices", "Phone, tablet and computer together — free accounts work on 1 device."]],
  },
  hi: {
    badge: "सदस्यता",
    title: "सदस्य बनें — हर दिन और गहराई",
    btn: "सदस्य बनें · ₹99/माह",
    also: "साथ में",
    ctx: {
      vidhi: ["thali", "पूजा मोड और सामग्री सूची", "हर विधि बड़े अक्षरों में, सुनें बटन के साथ, और परिवार को भेजने योग्य टिक-सूची।"],
      vrat: ["mala", "व्रत संकल्प ट्रैकर", "सोलह सोमवार, एकादशी आदि की गिनती, विशेष सुझाव, स्मरण और प्रमाणपत्र।"],
      gita: ["book", "बुकमार्क, नोट्स और सुनें", "पढ़ा हुआ चिह्नित करें, श्लोक सहेजें, निजी नोट्स रखें और अध्याय सुनें।"],
      ramayana: ["book", "बुकमार्क, नोट्स और सुनें", "हर कांड में जहाँ छोड़ा वहीं से आगे, नोट्स और पाठ-श्रवण के साथ।"],
      mahabharata: ["book", "बुकमार्क, नोट्स और सुनें", "जहाँ छोड़ा वहीं से आगे, नोट्स और पाठ-श्रवण के साथ।"],
      ask: ["om", "रोज़ 20 से 30 श्री AI प्रश्न", "सहेजी बातचीत, निजी साधना योजना और घर की वास्तु जाँच।"],
      shop: ["book", "नई PDF पुस्तकें", "सदस्यों को नई सदस्य PDFs मिलती हैं — व्रत कथाएँ, पांचाली और मार्गदर्शिकाएँ।"],
      calendar: ["moon", "तिथि और व्रत स्मरण", "हर एकादशी, व्रत और पारिवारिक तिथि से एक शाम पहले ईमेल।"],
      festivals: ["flame", "पर्व किट", "आपके नगर की तिथि, सामग्री और हर बड़े पर्व की सरल विधि।"],
      vastu: ["home", "वास्तु जाँच", "अपने घर का विवरण दें और कमरे-दर-कमरे वास्तु सुझाव व सरल उपाय पाएँ।"],
      japa: ["mala", "जप पदक और रोज़ का स्मरण", "सवा लाख तक के पदक पाएँ, और जप न हुआ हो तो हर शाम एक ईमेल स्मरण।"],
      chalisa: ["bell", "सुनें और बुकमार्क", "हर चालीसा और आरती सुनें और पसंदीदा सहेजें।"],
      bhajan: ["bell", "मार्गदर्शित पथ", "नित्य पूजा, गीता और हनुमान चालीसा के 21 दिन के पथ — प्रमाणपत्र सहित।"],
      katha: ["bell", "पढ़कर सुनाना और कहानी-पुस्तिका", "हर कहानी फ़ोन से हिंदी, अंग्रेज़ी या बांग्ला में पढ़कर सुनें, और किसी भी कहानी को चित्र-पुस्तिका की तरह छापें।"],
      pariksha: ["star", "ज्ञान परीक्षा के पद ४–९", "उपासक से ब्रह्मर्षि: ३० कठिन परीक्षाएँ, विशेष बैज और ऊँचे जप पदक।"],
      profile: ["star", "विशेष बैज", "रजत और स्वर्ण पद बैज, सवा लाख तक के जप पदक और रोज़ का जप-स्मरण।"],
    },
    base: [["diya", "मार्गदर्शित पथ और प्रमाणपत्र", "धीरे-धीरे नित्य साधना बनाएँ।"], ["moon", "स्मरण", "कोई एकादशी या व्रत न छूटे।"], ["star", "3 डिवाइस तक", "फ़ोन, टैबलेट और कंप्यूटर एक साथ — निःशुल्क खाता 1 डिवाइस पर।"]],
  },
  bn: {
    badge: "সদস্যপদ",
    title: "সদস্য হন — প্রতিদিন আরও গভীরে",
    btn: "সদস্য হন · ₹৯৯/মাস",
    also: "সঙ্গে থাকছে",
    ctx: {
      vidhi: ["thali", "পুজো মোড ও ফর্দ", "প্রতিটি বিধি বড় অক্ষরে, শুনুন বোতামসহ, আর পরিবারকে পাঠানোর মতো টিক-ফর্দ।"],
      vrat: ["mala", "ব্রত সংকল্প ট্র্যাকার", "ষোলো সোমবার, একাদশী ইত্যাদির হিসেব, বিশেষ পরামর্শ, স্মরণ আর সার্টিফিকেট।"],
      gita: ["book", "বুকমার্ক, নোট ও শুনুন", "পড়া চিহ্নিত করুন, শ্লোক রাখুন, নিজের নোট লিখুন আর অধ্যায় শুনুন।"],
      ramayana: ["book", "বুকমার্ক, নোট ও শুনুন", "প্রতিটি কাণ্ডে যেখানে থেমেছিলেন সেখান থেকে, নোট ও পাঠ শোনার সঙ্গে।"],
      mahabharata: ["book", "বুকমার্ক, নোট ও শুনুন", "যেখানে থেমেছিলেন সেখান থেকে, নোট ও পাঠ শোনার সঙ্গে।"],
      ask: ["om", "রোজ ২০ থেকে ৩০টি শ্রী AI প্রশ্ন", "সংরক্ষিত কথোপকথন, নিজস্ব সাধনা পরিকল্পনা আর বাড়ির বাস্তু যাচাই।"],
      shop: ["book", "নতুন PDF বই", "সদস্যরা নতুন সদস্য-PDF পান — ব্রতকথা, পাঁচালী ও নির্দেশিকা।"],
      calendar: ["moon", "তিথি ও ব্রত স্মরণ", "প্রতিটি একাদশী, ব্রত ও পারিবারিক তিথির আগের সন্ধ্যায় ইমেল।"],
      festivals: ["flame", "উৎসব কিট", "আপনার শহরের তারিখ, ফর্দ আর প্রতিটি বড় পার্বণের সহজ নিয়ম।"],
      vastu: ["home", "বাস্তু যাচাই", "বাড়ির বিবরণ দিন, ঘর ধরে ধরে বাস্তু পরামর্শ ও সহজ প্রতিকার পান।"],
      japa: ["mala", "জপ পদক ও রোজকার স্মরণ", "সোয়া লাখ পর্যন্ত পদক পান, আর জপ না হলে প্রতি সন্ধ্যায় একটি ইমেল স্মরণ।"],
      chalisa: ["bell", "শুনুন ও বুকমার্ক", "প্রতিটি চালিশা ও আরতি শুনুন, প্রিয়গুলি রাখুন।"],
      bhajan: ["bell", "নির্দেশিত পথ", "নিত্যপূজা, গীতা ও হনুমান চালিসার ২১ দিনের পথ — সার্টিফিকেট সহ।"],
      katha: ["bell", "পড়ে শোনানো ও গল্পের বই", "প্রতিটি গল্প ফোনে বাংলা, হিন্দি বা ইংরেজিতে পড়ে শুনুন, আর যে কোনো গল্প ছবির বইয়ের মতো ছাপুন।"],
      pariksha: ["star", "জ্ঞান পরীক্ষার পদ ৪–৯", "উপাসক থেকে ব্রহ্মর্ষি: ৩০টি কঠিন পরীক্ষা, বিশেষ ব্যাজ আর উঁচু জপ পদক।"],
      profile: ["star", "বিশেষ ব্যাজ", "রুপো ও সোনার পদ ব্যাজ, সোয়া লাখ পর্যন্ত জপ পদক আর রোজকার জপ-স্মরণ।"],
    },
    base: [["diya", "নির্দেশিত পথ ও সার্টিফিকেট", "ধাপে ধাপে নিত্যসাধনা গড়ুন।"], ["moon", "স্মরণ", "কোনো একাদশী বা ব্রত বাদ যাবে না।"], ["star", "৩টি পর্যন্ত ডিভাইস", "ফোন, ট্যাবলেট আর কম্পিউটার একসঙ্গে — বিনামূল্যের অ্যাকাউন্ট ১টি ডিভাইসে।"]],
  },
};
const HIDE = ["membership", "admin", "members", "practice", "certificate", "privacy", "sankalp", "my-pdfs"];

/** Site-wide: a small "become a member" card for visitors who aren't members, with benefits for the page they're on. */
export default function MemberPitch({ lang }: { lang: Lang }) {
  const path = usePathname() ?? "";
  const [show, setShow] = useState(false);
  const seg = path.split("/")[2] ?? "";
  const hidden = !SHOW.membership || HIDE.includes(seg) || path.endsWith("/mode");
  useEffect(() => {
    if (hidden) return;
    let live = true;
    loadMe().then((me) => { if (live) setShow(Boolean(me.enabled) && !me.member); });
    return () => { live = false; };
  }, [hidden]);
  if (hidden || !show) return null;
  const d = T[lang];
  const main = d.ctx[seg];
  const rest = d.base.slice(0, main ? 2 : 3);
  return (
    <aside className="wrap member-pitch-wrap" aria-label={d.title}>
      <div className="member-pitch members-only">
        <span className="mo-badge">★ {d.badge}</span>
        <b className="mp-title">{d.title}</b>
        {main && (
          <div className="mp-main">
            <HinduIcon name={main[0]} size={44} />
            <div><b>{main[1]}</b><span>{main[2]}</span></div>
          </div>
        )}
        <ul className="mp-list">
          {rest.map((b) => <li key={b[1]}><HinduIcon name={b[0]} size={24} /><span><b>{b[1]}</b> — {b[2]}</span></li>)}
        </ul>
        <Link className="btn solid small" href={`/${lang}/membership`}>{d.btn} →</Link>
      </div>
    </aside>
  );
}
