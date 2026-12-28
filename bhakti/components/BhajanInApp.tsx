import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { ANDROID_APP_URL, androidAppHref } from "@/lib/app-links";

/** Shown where bhajans used to play, while `youtube` is off in lib/switches.ts: they play in the mobile app only. */
export const BHAJAN_APP: Record<Lang, { title: string; text: string; chalisa: string; btn: string; short: string }> = {
  en: { title: "Bhajans play only in the app", text: "Open Bhajans in the Bhakti-Stuti app for a playlist for every day of the week.", chalisa: "Listen to the Hanuman Chalisa in the Bhakti-Stuti app, and read along here.", btn: "Get the app", short: "Listen in the app" },
  hi: { title: "भजन केवल ऐप में बजते हैं", text: "भक्ति-स्तुति ऐप में ‘भजन’ खोलिए, सप्ताह के हर दिन की भजन सूची मिलेगी।", chalisa: "हनुमान चालीसा भक्ति-स्तुति ऐप में सुनिए और यहाँ साथ-साथ पढ़िए।", btn: "ऐप लें", short: "ऐप में सुनें" },
  bn: { title: "ভজন শুধু অ্যাপেই বাজে", text: "ভক্তি-স্তুতি অ্যাপে ‘ভজন’ খুলুন, সপ্তাহের প্রতিদিনের ভজনের তালিকা পাবেন।", chalisa: "হনুমান চালিশা ভক্তি-স্তুতি অ্যাপে শুনুন, আর এখানে সঙ্গে সঙ্গে পড়ুন।", btn: "অ্যাপটি নিন", short: "অ্যাপে শুনুন" },
};

export default function BhajanInApp({ lang, chalisa = false, page = false }: { lang: Lang; chalisa?: boolean; page?: boolean }) {
  const b = BHAJAN_APP[lang], href = androidAppHref(lang);
  const H = page ? "h1" : "h2";
  return (
    <section className="bia" aria-labelledby="bia-h">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" d="M9 18V6l10-2v12M4 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M14 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0" /></svg>
      <div><H id="bia-h">{b.title}</H><p>{chalisa ? b.chalisa : b.text}</p></div>
      {ANDROID_APP_URL ? <a className="ao-btn" href={href} target="_blank" rel="noreferrer">{b.btn} →</a> : <Link className="ao-btn" href={href}>{b.btn} →</Link>}
    </section>
  );
}
