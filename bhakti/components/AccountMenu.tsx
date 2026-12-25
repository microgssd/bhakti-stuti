"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { shopT } from "@/lib/i18n-shop";
import { signInWithGoogle } from "@/lib/signin";
import { pt } from "@/lib/i18n-practice";
import { st } from "@/lib/i18n-sankalp";
import { qt } from "@/lib/i18n-quiz";
import { joinWords } from "@/lib/app-only";
export type Me = {
  enabled: boolean;
  user?: { email: string; name: string; avatar: string | null } | null;
  member?: boolean; memberUntil?: string | null; memberSince?: string | null; status?: string | null; admin?: boolean;
  deviceLimit?: number; deviceRegistered?: boolean;
  /** Signed in with Google, but this browser is over the account's device limit: treated as signed out. */
  deviceBlocked?: { email: string; limit: number; count: number; member: boolean } | null;
};

let cached: Promise<Me> | null = null;
/** One /api/me call per page load, shared by every component that needs it. */
export function loadMe(force = false): Promise<Me> {
  if (!cached || force) cached = fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).catch(() => ({ enabled: false }));
  return cached;
}

export function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
    </svg>
  );
}

export default function AccountMenu({ lang }: { lang: Lang }) {
  const a = acc(lang);
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    loadMe().then((m) => {
      setMe(m);
      // First visit after this browser was registered as a device: server-rendered parts still show "signed out".
      if (m.deviceRegistered) router.refresh();
    });
  }, [router]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  if (!me?.enabled) return null;
  if (!me.user && me.deviceBlocked) {
    return (
      <Link className="account-blocked" href={`/${lang}/devices`} title={me.deviceBlocked.email}>⚠ {a.devBlockedShort}</Link>
    );
  }
  if (!me.user) {
    return (
      <button type="button" className="account-signin" onClick={() => signInWithGoogle()}>
        <GoogleMark /> {a.signIn}
      </button>
    );
  }
  const initial = (me.user.name || me.user.email || "?").trim()[0]?.toUpperCase();
  return (
    <div className="account" ref={box}>
      <button type="button" className="account-btn" aria-expanded={open} aria-label={a.account} onClick={() => setOpen((o) => !o)}>
        {me.user.avatar ? <img src={me.user.avatar} alt="" referrerPolicy="no-referrer" /> : <span className="initial">{initial}</span>}
        {me.member && <span className="member-dot" title={a.member}>★</span>}
      </button>
      {open && (
        <div className="account-pop" role="menu">
          <div className="who"><b>{me.user.name}</b><span>{me.user.email}</span>{me.member && <span className="member-chip">★ {pt(lang).memberBadge}</span>}</div>
          <Link role="menuitem" href={`/${lang}/profile`}>★ {qt(lang).profile}</Link>
          <Link role="menuitem" href={`/${lang}/pariksha`}>{qt(lang).title}</Link>
          <Link role="menuitem" href={`/${lang}/practice`}>{pt(lang).myPractice}</Link>
          <Link role="menuitem" href={`/${lang}/japa`}>{pt(lang).japa}</Link>
          <Link role="menuitem" href={`/${lang}/vrat`}>{st(lang).vrats}</Link>
          {me.member ? (
            <>
              <Link role="menuitem" href={`/${lang}/members`}>★ {a.membersArea}</Link>
              <Link role="menuitem" href={`/${lang}/membership`}>{a.member}</Link>
            </>
          ) : (
            <Link role="menuitem" href={`/${lang}/membership`} className="cta">{joinWords(lang, `${a.becomeMember} · ₹199`)}</Link>
          )}
          <Link role="menuitem" href={`/${lang}/my-pdfs`}>{shopT(lang).myPdfs}</Link>
          <Link role="menuitem" href={`/${lang}/devices`}>{a.devices}</Link>
          {me.admin && <Link role="menuitem" href={`/${lang}/admin`}>{a.admin}</Link>}
          {me.admin && <Link role="menuitem" href={`/${lang}/admin/pdfs`}>{a.admin} · PDF</Link>}
          {me.admin && <Link role="menuitem" href={`/${lang}/admin/orders`}>{a.admin} · Orders</Link>}
          <form method="post" action={`/api/auth/signout?next=/${lang}`}>
            <button type="submit" role="menuitem">{a.signOut}</button>
          </form>
        </div>
      )}
    </div>
  );
}
