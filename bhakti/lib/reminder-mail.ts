import crypto from "node:crypto";
import { env } from "./llm";
import type { Lang } from "./i18n";

/** Secret for unsubscribe links: REMINDER_SECRET, or CRON_SECRET if that is all that is set. */
const secret = () => env("REMINDER_SECRET") || env("CRON_SECRET");
export const unsubToken = (userId: string) => crypto.createHmac("sha256", secret()).update(`unsub:${userId}`).digest("base64url").slice(0, 32);
export const unsubOk = (userId: string, token: string) => {
  if (!secret() || !/^[0-9a-f-]{36}$/.test(userId) || token.length !== 32) return false;
  const want = unsubToken(userId);
  return crypto.timingSafeEqual(Buffer.from(want), Buffer.from(token));
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const T = {
  en: { subject: "Tomorrow", hello: "Namaste", intro: "A reminder for tomorrow", for: "for", stop: "Stop these emails", open: "Open my practice", note: "Dates are calculated for your city; please confirm with your local panchang.", sign: "Bhakti-Stuti", today: "Today", japa: "Open the japa counter" },
  hi: { subject: "कल", hello: "नमस्ते", intro: "कल के लिए स्मरण", for: "—", stop: "ये ईमेल बंद करें", open: "मेरी साधना खोलें", note: "तिथियाँ आपके शहर के अनुसार गणना की गई हैं; कृपया स्थानीय पंचांग से पुष्टि करें।", sign: "भक्ति-स्तुति", today: "आज", japa: "जप काउंटर खोलें" },
  bn: { subject: "আগামীকাল", hello: "নমস্কার", intro: "আগামীকালের জন্য স্মরণ", for: "—", stop: "এই ইমেল বন্ধ করুন", open: "আমার সাধনা খুলুন", note: "তারিখগুলি আপনার শহরের জন্য গণনা করা; স্থানীয় পঞ্জিকায় মিলিয়ে নিন।", sign: "ভক্তি-স্তুতি", today: "আজ", japa: "জপ কাউন্টার খুলুন" },
} as const;

export type MailItem = { title: string; detail?: string };

/** One reminder email (sent the evening before). Plain, small, with a one-click unsubscribe. */
export async function sendReminder(opts: { to: string; name?: string | null; lang: Lang; city: string; items: MailItem[]; today?: MailItem[]; userId: string }) {
  const key = env("BREVO_API_KEY"), from = env("BREVO_SENDER_EMAIL"), site = env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
  if (!key || !from || !site) throw new Error("email not configured");
  const t = T[opts.lang];
  const unsub = `${site}/api/practice/unsubscribe?u=${opts.userId}&t=${unsubToken(opts.userId)}`;
  const li = (i: MailItem) => `<li style="margin:0 0 10px"><b>${esc(i.title)}</b>${i.detail ? `<br><span style="color:#555">${esc(i.detail)}</span>` : ""}</li>`;
  const list = opts.items.map(li).join("");
  const today = opts.today ?? [];
  const todayHtml = today.length
    ? `<p><b>${t.today}</b></p><ul style="padding-left:18px">${today.map(li).join("")}</ul><p><a href="${site}/${opts.lang}/japa" style="color:#c4211a">${t.japa}</a></p>`
    : "";
  const html =
    `<div style="font:16px/1.55 system-ui,sans-serif;color:#0e0e0e;max-width:520px">` +
    `<p>${t.hello}${opts.name ? ` ${esc(opts.name.split(" ")[0])}` : ""} 🙏</p>` +
    todayHtml +
    (list ? `<p>${t.intro} · ${esc(opts.city)}</p><ul style="padding-left:18px">${list}</ul>` : "") +
    `<p><a href="${site}/${opts.lang}/practice" style="color:#c4211a">${t.open}</a></p>` +
    `<p style="color:#777;font-size:13px">${t.note}</p>` +
    `<p style="color:#777;font-size:13px">॥ ${t.sign} ॥ · <a href="${unsub}" style="color:#777">${t.stop}</a></p></div>`;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: from, name: "Bhakti-Stuti" },
      to: [{ email: opts.to }],
      subject: (opts.items.length ? `${t.subject}: ${opts.items.map((i) => i.title).join(" · ")}` : today.map((i) => i.title).join(" · ")).slice(0, 150),
      htmlContent: html,
      headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      tags: ["reminder"],
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`brevo ${res.status}: ${(await res.text()).slice(0, 160)}`);
}
