import type { ReactNode } from "react";

/** The gold-foil app download button with a slow light sweep (still for people who ask for less motion). */
export default function AppDownloadButton({ href, top, label, download, external, size = "md", icon }: {
  href: string; top?: string; label: string; download?: boolean; external?: boolean; size?: "md" | "lg"; icon?: ReactNode;
}) {
  return (
    <a className={`dlb dlb-${size}`} href={href} {...(download ? { download: true } : {})} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      <span className="dlb-ic" aria-hidden="true">
        {icon ?? (
          <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M17.6 9.48l1.84-3.18a.4.4 0 0 0-.7-.4l-1.86 3.22a11.4 11.4 0 0 0-9.76 0L5.26 5.9a.4.4 0 0 0-.7.4L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" /></svg>
        )}
      </span>
      <span className="dlb-tx">{top && <small>{top}</small>}<b>{label}</b></span>
    </a>
  );
}
