"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { booksT } from "@/lib/i18n-books";
import type { PDFDocumentProxy } from "pdfjs-dist";

type Props = { slug: string; title: string; lang: Lang; editions: { code: string; name: string }[]; initial: string; canDownload: boolean };

const ZOOMS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5];
const posKey = (slug: string, ed: string) => `bhakti-book-pos:${slug}:${ed}`;

/**
 * In-browser reader for a book the reader may open (checked on the server for the page and again for the file).
 * pdf.js draws each page into a canvas only when it comes near the screen, so even long books open quickly on phones.
 * The PDF is the reader's own stamped copy; it lives only in memory.
 */
export default function BookReader({ slug, title, lang, editions, initial, canDownload }: Props) {
  const s = booksT(lang);
  const [ed, setEd] = useState(initial);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414);
  const [err, setErr] = useState<string | null>(null);
  const [zi, setZi] = useState(3);
  const [cur, setCur] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const rendered = useRef(new Map<number, number>()); // page -> width it was drawn at

  // Load the chosen edition.
  useEffect(() => {
    let dead = false, loaded: PDFDocumentProxy | null = null;
    setDoc(null); setErr(null); rendered.current.clear();
    (async () => {
      try {
        const res = await fetch(`/api/books/file?slug=${encodeURIComponent(slug)}&lang=${encodeURIComponent(ed)}&mode=read`, { credentials: "same-origin" });
        if (!res.ok) throw new Error(res.status === 401 ? s.signIn : s.failed);
        const data = new Uint8Array(await res.arrayBuffer());
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
        loaded = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
        const p1 = await loaded.getPage(1);
        const v = p1.getViewport({ scale: 1 });
        if (dead) return void loaded.destroy();
        setRatio(v.height / v.width);
        setDoc(loaded);
      } catch (e) {
        if (!dead) setErr((e as Error).message || s.failed);
      }
    })();
    return () => { dead = true; loaded?.destroy(); };
  }, [slug, ed, s.failed, s.signIn]);

  const draw = useCallback(async (n: number, box: HTMLElement) => {
    if (!doc) return;
    const w = box.clientWidth;
    if (rendered.current.get(n) === w) return;
    rendered.current.set(n, w);
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const vp = page.getViewport({ scale: (w / base.width) * dpr });
    const c = document.createElement("canvas");
    c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    c.style.width = "100%"; c.style.height = "100%";
    await page.render({ canvasContext: c.getContext("2d")!, viewport: vp }).promise;
    if (rendered.current.get(n) !== w) return;
    box.replaceChildren(c);
  }, [doc]);

  // Draw pages near the screen; track the page in view; restore the last page read.
  useEffect(() => {
    const root = scroller.current;
    if (!doc || !root) return;
    const boxes = [...root.querySelectorAll<HTMLElement>(".br-page")];
    const near = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && draw(Number(e.target.getAttribute("data-n")), e.target as HTMLElement)), { root, rootMargin: "150% 0px" });
    const inView = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (vis) {
        const n = Number(vis.target.getAttribute("data-n"));
        setCur(n);
        try { localStorage.setItem(posKey(slug, ed), String(n)); } catch {}
      }
    }, { root, threshold: [0.25, 0.5, 0.75] });
    boxes.forEach((b) => { near.observe(b); inView.observe(b); });
    try {
      const last = Number(localStorage.getItem(posKey(slug, ed)) || 1);
      if (last > 1) boxes[last - 1]?.scrollIntoView();
    } catch {}
    return () => { near.disconnect(); inView.disconnect(); };
  }, [doc, draw, slug, ed]);

  // Re-draw sharp after zooming or resizing.
  useEffect(() => {
    const root = scroller.current;
    if (!doc || !root) return;
    const t = setTimeout(() => root.querySelectorAll<HTMLElement>(".br-page").forEach((b) => {
      const r = b.getBoundingClientRect(), rr = root.getBoundingClientRect();
      if (r.bottom > rr.top - rr.height && r.top < rr.bottom + rr.height) draw(Number(b.getAttribute("data-n")), b);
    }), 150);
    return () => clearTimeout(t);
  }, [zi, doc, draw]);

  const zoom = ZOOMS[zi];
  const pages = doc?.numPages ?? 0;
  return (
    <div className="br">
      <div className="br-top">
        <Link href={`/${lang}/my-pdfs`} className="br-back mono">← {s.back}</Link>
        <span className="br-title">{title}</span>
        {editions.length > 1 && (
          <div className="cn-seg br-ed" role="radiogroup" aria-label={title}>
            {editions.map((e) => <button key={e.code} type="button" role="radio" aria-checked={ed === e.code} className={ed === e.code ? "on" : ""} onClick={() => setEd(e.code)}>{e.name}</button>)}
          </div>
        )}
        {pages > 0 && <span className="br-pill mono" aria-live="polite">{s.page(cur, pages)}</span>}
        <span className="br-pill br-zoom mono">
          <button type="button" aria-label={s.zoomOut} disabled={zi === 0} onClick={() => setZi((z) => Math.max(0, z - 1))}>−</button>
          {Math.round(zoom * 100)}%
          <button type="button" aria-label={s.zoomIn} disabled={zi === ZOOMS.length - 1} onClick={() => setZi((z) => Math.min(ZOOMS.length - 1, z + 1))}>+</button>
        </span>
        {canDownload && <a className="br-pill mono" href={`/api/books/file?slug=${slug}&lang=${ed}&mode=download`}>↓ {s.download}</a>}
      </div>
      <div className="br-pages" ref={scroller}>
        {err ? <p className="br-msg">{err}</p> : !doc ? <p className="br-msg">{s.loading}</p> : (
          Array.from({ length: pages }, (_, i) => (
            <div key={`${ed}-${i}`} className="br-page" data-n={i + 1} style={{ width: `min(${Math.round(820 * zoom)}px, ${Math.round(96 * zoom)}%)`, aspectRatio: `1 / ${ratio}` }} />
          ))
        )}
      </div>
    </div>
  );
}
