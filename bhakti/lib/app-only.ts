import type { Lang } from "./i18n";
import { SHOW } from "./switches";

/** What the site says about membership while it is not sold here (lib/switches.ts). */
export const APP_ONLY: Record<Lang, { short: string; badge: string; title: string; text: string; free: string; get: string; soon: string; benefits: string }> = {
  en: { short: "Membership: only in the app", badge: "MEMBERSHIP", title: "Membership is only in the app", text: "Membership cannot be bought on this website. It will be available in the Bhakti-Stuti app, through Google Play.", soon: "Opening soon", free: "Reading, japa, the calendar and reminders stay free here, for everyone.", get: "See the app", benefits: "What members get" },
  hi: { short: "सदस्यता: केवल ऐप में", badge: "सदस्यता", title: "सदस्यता केवल ऐप में है", text: "इस वेबसाइट पर सदस्यता नहीं ली जा सकती। यह भक्ति-स्तुति ऐप में, Google Play के ज़रिए मिलेगी।", soon: "जल्द शुरू होगी", free: "पढ़ना, जप, पंचांग और स्मरण यहाँ सबके लिए निःशुल्क रहेंगे।", get: "ऐप देखें", benefits: "सदस्यों को क्या मिलता है" },
  bn: { short: "সদস্যপদ: শুধু অ্যাপে", badge: "সদস্যপদ", title: "সদস্যপদ শুধু অ্যাপে", text: "এই ওয়েবসাইটে সদস্যপদ নেওয়া যায় না। ভক্তি-স্তুতি অ্যাপে, Google Play-এর মাধ্যমে তা পাওয়া যাবে।", soon: "শিগগিরই চালু হবে", free: "পড়া, জপ, পঞ্জিকা আর স্মরণ এখানে সবার জন্য বিনামূল্যেই থাকবে।", get: "অ্যাপটি দেখুন", benefits: "সদস্যরা যা পান" },
};
/** The words of a "become a member" button: as written, or "only in the app" while the website does not sell it. */
export const joinWords = (lang: Lang, usual: string) => (SHOW.membership ? usual : APP_ONLY[lang].short);
