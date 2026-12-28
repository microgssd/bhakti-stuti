import Link from "next/link";
import { num, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import HinduIcon from "@/components/icons/HinduIcon";
import { SHOW } from "@/lib/switches";
export type PeekBook = { key: string; name: string; price: number | null; img: string | null };

const T: Record<Lang, { title: string; shop: string; shopSub: string; shopMore: string; member: string; memberMore: string; adsSub: string }> = {
  en: {
    title: "More from Bhakti-Stuti",
    shop: "From the shop",
    shopSub: "Devotional PDF books in English, Hindi and Bengali.",
    shopMore: "Visit the shop",
    member: "Membership",
    memberMore: "See membership",
    adsSub: "No ads on any page, for members and non-members alike.",
  },
  hi: {
    title: "भक्ति-स्तुति पर और भी",
    shop: "दुकान से",
    shopSub: "अंग्रेज़ी, हिंदी और बांग्ला में भक्ति PDF पुस्तकें।",
    shopMore: "दुकान देखें",
    member: "सदस्यता",
    memberMore: "सदस्यता देखें",
    adsSub: "किसी भी पृष्ठ पर विज्ञापन नहीं — सदस्य हों या नहीं।",
  },
  bn: {
    title: "ভক্তি-স্তুতিতে আরও",
    shop: "দোকান থেকে",
    shopSub: "ইংরেজি, হিন্দি ও বাংলায় ভক্তিমূলক PDF বই।",
    shopMore: "দোকানে যান",
    member: "সদস্যপদ",
    memberMore: "সদস্যপদ দেখুন",
    adsSub: "কোনো পাতায় বিজ্ঞাপন নেই — সদস্য হোন বা না হোন।",
  },
};

/** A small three-part teaser: a few shop covers, the membership offer, and the "no ads" promise. */
export default function SitePeek({ lang, books }: { lang: Lang; books: PeekBook[] }) {
  const d = T[lang];
  const a = acc(lang);
  return (
    <section className="peek" aria-labelledby="peek-h">
      <h2 id="peek-h">{d.title}</h2>
      <div className={`peek-grid${SHOW.membership ? "" : " two"}`}>
        <div className="peek-card peek-shop">
          <span className="label">{d.shop}</span>
          <p className="muted">{d.shopSub}</p>
          {books.length > 0 && (
            <div className="peek-books">
              {books.map((b) => (
                <Link key={b.key} href={`/${lang}/shop`} className="book-card">
                  <span className="bc-cover">{b.img ? <img src={b.img} alt="" loading="lazy" /> : <HinduIcon name="book" size={44} />}</span>
                  <b>{b.name}</b>
                  {b.price != null && <span className="mono">₹{num(b.price.toLocaleString("en-IN"), lang)}</span>}
                </Link>
              ))}
            </div>
          )}
          <Link className="see-more" href={`/${lang}/shop`}>{d.shopMore} →</Link>
        </div>

        {SHOW.membership && <div className="peek-card peek-member">
          <span className="label">★ {d.member}</span>
          <div className="price">{a.mPrice}<small>{a.mPer}</small></div>
          <ul>
            {a.mBenefits.slice(0, 4).map(([title]) => <li key={title}><span aria-hidden="true">✓</span> {title}</li>)}
          </ul>
          <Link className="btn solid small" href={`/${lang}/membership`}>{d.memberMore} →</Link>
        </div>}

        <div className="peek-card peek-ads">
          <div className="seal" aria-hidden="true">No<br />Ads<br />ॐ</div>
          <b>{a.adFreeTitle}</b>
          <p className="muted">{d.adsSub}</p>
        </div>
      </div>
    </section>
  );
}
