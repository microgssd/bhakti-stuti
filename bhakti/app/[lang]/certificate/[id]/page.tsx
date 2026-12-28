import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { authEnabled, supabaseAdmin } from "@/lib/supabase/server";
import { isPath, PATHS } from "@/lib/practice";
import { isTracked, trackInfo } from "@/lib/sankalp";
import { env } from "@/lib/llm";
import PrintButton from "@/components/practice/PrintButton";

export const metadata: Metadata = { title: "Certificate", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Public, so anyone given the link can check it is genuine. Shows only the printed name, the path and the date. */
export default async function CertificatePage(props: { params: Promise<{ lang: string; id: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !/^[A-Z0-9]{10}$/.test(params.id)) notFound();
  const db = supabaseAdmin();
  const [{ data: pathRow }, { data: webVow }, { data: appVow }] = await Promise.all([
    db.from("practice_paths").select("path, cert_name, cert_at, completed_at").eq("cert_id", params.id).maybeSingle(),
    db.from("vrat_sankalps").select("vrat, target, cert_name, cert_at, completed_at").eq("cert_id", params.id).maybeSingle(),
    db.from("app_vrat_sankalps").select("vrat, target, cert_name, cert_at, completed_at").eq("cert_id", params.id).maybeSingle(),
  ]);
  const vow = webVow ?? appVow;
  const p = pt(lang);
  let path: { name: Record<Lang, string>; about: Record<Lang, string> } | null = null;
  let data: { cert_name: string | null; cert_at: string | null; completed_at: string | null } | null = null;
  if (pathRow?.cert_name && isPath(pathRow.path)) { path = PATHS[pathRow.path]; data = pathRow; }
  else if (vow?.cert_name && isTracked(vow.vrat)) {
    const v = trackInfo(vow.vrat);
    path = { name: v.name, about: { en: `Kept ${vow.target} times · ${v.deity.en}`, hi: `${vow.target} बार पूर्ण · ${v.deity.hi}`, bn: `${vow.target} বার সম্পূর্ণ · ${v.deity.bn}` } };
    data = vow;
  }
  if (!path || !data?.cert_name) notFound();
  const date = new Date(data.completed_at ?? data.cert_at ?? Date.now()).toLocaleDateString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  const site = (env("NEXT_PUBLIC_SITE_URL") || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return (
    <div className="wrap cert-wrap">
      <article className="certificate">
        <div className="cert-om" aria-hidden="true">ॐ</div>
        <p className="label">Bhakti-Stuti</p>
        <h1>{p.certTitle}</h1>
        <p>{p.certPresented}</p>
        <p className="cert-name">{data.cert_name}</p>
        <p>{p.certCompleted}</p>
        <p className="cert-path">{path.name[lang]}</p>
        <p className="muted">{path.about[lang]}</p>
        <p>{p.certOn} {date}</p>
        <div className="cert-foot mono">
          <span>{p.certId}: {params.id}</span>
          {site && <span>{p.certVerify}: {site}/{lang}/certificate/{params.id}</span>}
        </div>
        <p className="cert-blessing" lang="sa">॥ श्री हरि शरणम् ॥</p>
      </article>
      <p className="no-print" style={{ textAlign: "center" }}><PrintButton label={p.certPrint} /></p>
    </div>
  );
}
