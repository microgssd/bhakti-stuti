"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";
import HinduIcon from "@/components/icons/HinduIcon";

const TABS: Record<Lang, [string, string, string][]> = {
  en: [["", "om", "Home"], ["vidhi", "thali", "Vidhi"], ["calendar", "moon", "Panchang"], ["vrat", "mala", "Vrat"], ["ask", "diya", "Shree AI"]],
  hi: [["", "om", "होम"], ["vidhi", "thali", "विधि"], ["calendar", "moon", "पंचांग"], ["vrat", "mala", "व्रत"], ["ask", "diya", "श्री AI"]],
  bn: [["", "om", "হোম"], ["vidhi", "thali", "বিধি"], ["calendar", "moon", "পঞ্জিকা"], ["vrat", "mala", "ব্রত"], ["ask", "diya", "শ্রী AI"]],
};

/** Phone-only bottom bar: the five places people open most, one thumb away. */
export default function MobileTabBar({ lang }: { lang: Lang }) {
  const path = usePathname() ?? "";
  if (path.endsWith("/mode")) return null; // puja mode has its own bar
  const seg = path.split("/")[2] ?? "";
  return (
    <nav className="tabbar" aria-label="Quick">
      {TABS[lang].map(([href, icon, label]) => (
        <Link key={href} href={`/${lang}${href ? `/${href}` : ""}`} className={seg === href ? "on" : ""} aria-current={seg === href ? "page" : undefined}>
          <HinduIcon name={icon} size={26} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
