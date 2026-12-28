"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["", "Overview", "M4 12l8-8 8 8v8h-5v-6H9v6H4z"],
  ["/users", "Users", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 4-6 8-6s8 2 8 6"],
  ["/pdfs", "PDF books", "M5 4h11l3 3v13H5zM9 11h6M9 15h6"],
  ["/orders", "Orders", "M5 7h14l-1 13H6zM9 7a3 3 0 0 1 6 0"],
  ["/app", "App", "M8 3h8v18H8zM11 18h2"],
  ["/audio", "Audio", "M4 10v4h4l5 4V6L8 10zM16 9c1.5 2 1.5 4 0 6M18.5 6.5c3 3.5 3 7.5 0 11"],
  ["/videos", "Videos", "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.500 9l4 3-4 3z"],
  ["/stories", "Stories", "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"],
] as const;

export default function AdminNav({ lang }: { lang: string }) {
  const at = usePathname().replace(/\/$/, "");
  return (
    <nav className="adm-nav" aria-label="Admin">
      {ITEMS.map(([p, name, d]) => {
        const href = `/${lang}/admin${p}`;
        return (
          <Link key={name} href={href} aria-current={at === href ? "page" : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
