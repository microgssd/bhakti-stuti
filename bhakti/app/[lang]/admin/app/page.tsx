import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { allReleases, APK_MAX_BYTES, apkUrl } from "@/lib/app-release";
import { isLang, type Lang } from "@/lib/i18n";
import AppReleaseAdmin from "@/components/admin/AppReleaseAdmin";

export const metadata: Metadata = { title: "Admin · App", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminAppPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const releases = await allReleases();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">ADMIN · <Link href={`/${lang}/admin`}>Users</Link> · <Link href={`/${lang}/admin/pdfs`}>PDF books</Link> · <Link href={`/${lang}/admin/orders`}>Orders</Link> · App · <Link href={`/${lang}/admin/audio`}>Audio</Link> · <Link href={`/${lang}/admin/stories`}>Stories →</Link></span>
        <h1>Android app</h1>
        <p>Upload a new APK to publish it. The website&apos;s download button switches to it at once, and the app shows people an “update available” message the next time they open it. <Link href={`/${lang}/app`}>See the download page →</Link></p>
      </header>
      <AppReleaseAdmin
        maxBytes={APK_MAX_BYTES}
        releases={releases.map((r) => ({
          id: r.id, version_name: r.version_name, version_code: r.version_code, notes: r.notes, required: r.required, published: r.published,
          file_name: r.file_name, bytes: r.bytes, sha256: r.sha256, created_at: r.created_at, url: apkUrl(r),
        }))}
      />
    </div>
  );
}
