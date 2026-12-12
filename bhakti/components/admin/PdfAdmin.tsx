"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type L3 = { en?: string; hi?: string; bn?: string };
type File = { lang: string; label?: string | null; file_name: string; bytes: number | null; version: number; uploaded_at: string };
type Book = {
  slug: string; name: L3; description: L3; price: number; mrp: number | null; tags: string[];
  active: boolean; member_included: boolean; sort: number; files: File[]; cover: string | null;
};
type Lang = { code: string; name: string };

const EMPTY: Book = { slug: "", name: {}, description: {}, price: 149, mrp: null, tags: [], active: true, member_included: true, sort: 100, files: [], cover: null };
const mb = (n: number | null) => (n ? `${(n / 1048576).toFixed(1)} MB` : "");
const when = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || j.error || `Request failed (${r.status})`);
  return j;
}

/** Upload straight to Supabase Storage with a one-time link from our server, then attach it to the book. */
async function uploadFile(slug: string, kind: "pdf" | "cover", file: globalThis.File, lang?: string, label?: string) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const link = await post("/api/admin/pdfs/upload-url", { slug, kind, lang, ext, bytes: file.size });
  const { error } = await supabaseBrowser().storage.from(link.bucket).uploadToSignedUrl(link.path, link.token, file, {
    contentType: kind === "pdf" ? "application/pdf" : file.type,
  });
  if (error) throw new Error(error.message);
  return post("/api/admin/pdfs/file", { slug, kind, lang, label, path: link.path, fileName: file.name, bytes: file.size });
}

export default function PdfAdmin({ books, langs }: { books: Book[]; langs: Lang[]; supabaseUrl: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ book: Book; original: string | null } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [q, setQ] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const match = (b: Book) => !q.trim() || [b.slug, b.name.en, b.name.hi, b.name.bn, ...b.tags].join(" ").toLowerCase().includes(q.trim().toLowerCase());
  const isArch = (b: Book) => b.tags.includes("archived");
  const live = books.filter((b) => !isArch(b) && match(b));
  const archived = books.filter((b) => isArch(b) && match(b));

  const run = async (label: string, fn: () => Promise<unknown>, done?: string) => {
    setBusy(label);
    setMsg(null);
    try {
      await fn();
      if (done) setMsg({ ok: true, text: done });
      router.refresh();
      return true;
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
      return false;
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="pdf-admin">
      <div className="pdf-admin-bar">
        <button className="btn solid" type="button" onClick={() => setEditing({ book: { ...EMPTY }, original: null })}>+ Add a book</button>
        {busy && <span className="mono">Working: {busy}…</span>}
        {msg && <span className={`mono ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}</span>}
      </div>
      <div className="pdf-admin-bar">
        <input className="admin-input" type="search" placeholder="Search books by name, slug or tag…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 260px", minHeight: 44, padding: "8px 12px", border: "2px solid var(--ink)" }} />
        <span className="mono muted">{live.length} books{archived.length ? ` · ${archived.length} archived` : ""}</span>
      </div>

      {editing && (
        <BookForm
          key={editing.original ?? "new"}
          initial={editing.book}
          isNew={!editing.original}
          busy={Boolean(busy)}
          onCancel={() => setEditing(null)}
          onSave={async (b) => {
            const ok = await run("saving", () => post("/api/admin/pdfs", { product: { ...b, tags: b.tags.join(",") }, originalSlug: editing.original }), `Saved “${b.name.en || b.name.hi || b.slug}”.`);
            if (ok) setEditing(null);
          }}
        />
      )}

      {books.length === 0 && !editing && <p className="notice">No books yet. Click “Add a book”, then upload a PDF for each language.</p>}

      <div className="pdf-books">
        {[...live, ...(showArchived ? archived : [])].map((b) => (
          <article key={b.slug} className={`pdf-book ${b.active ? "" : "hidden"}`}>
            <header>
              <div className="cover">
                {b.cover ? <img src={b.cover} alt="" /> : <span className="mono muted">no cover</span>}
                <label className="mono link-like">
                  {b.cover ? "Change" : "Add"} cover
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={Boolean(busy)}
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) run("uploading cover", () => uploadFile(b.slug, "cover", f), "Cover updated."); }} />
                </label>
              </div>
              <div className="meta">
                <span className="label">{b.slug}{b.active ? "" : " · HIDDEN"}{b.member_included ? " · free for members" : ""}</span>
                <h3>{b.name.en || b.name.hi || b.name.bn}</h3>
                <p className="muted" style={{ margin: 0 }}>{[b.name.hi, b.name.bn].filter(Boolean).join(" · ")}</p>
                <p className="price">₹{b.price}{b.mrp ? <s className="muted"> ₹{b.mrp}</s> : null}</p>
              </div>
              <div className="actions">
                <button className="btn" type="button" disabled={Boolean(busy)} onClick={() => setEditing({ book: b, original: b.slug })}>Edit</button>
                <button className="btn" type="button" disabled={Boolean(busy)}
                  onClick={() => run(b.active ? "hiding" : "showing", () => post("/api/admin/pdfs", { product: { ...b, active: !b.active, tags: b.tags.join(",") }, originalSlug: b.slug }), b.active ? "Hidden from the shop." : "Back in the shop.")}>
                  {b.active ? "Hide" : "Show"}
                </button>
                {isArch(b) ? (
                  <button className="btn" type="button" disabled={Boolean(busy)} onClick={() => run("restoring", () => post("/api/admin/pdfs", { action: "restore", slug: b.slug }), "Restored — tick Show to put it back in the shop.")}>Restore</button>
                ) : (
                  <button className="btn danger" type="button" disabled={Boolean(busy)}
                    onClick={() => { if (confirm(`Delete “${b.name.en || b.slug}”?\n\nIf it was never sold, the book and all its files are deleted for good.\nIf it has been sold, it is archived instead: hidden from the shop, while past buyers can still download.`)) run("deleting", () => post("/api/admin/pdfs", { action: "delete", slug: b.slug }).then((r) => { if (r.archived) setMsg({ ok: true, text: "This book has sales, so it was archived (hidden) — buyers keep their downloads." }); }), "Done."); }}>
                    Delete
                  </button>
                )}
              </div>
            </header>

            <table className="admin-table files">
              <thead><tr><th>Language</th><th>File</th><th>Uploaded</th><th></th></tr></thead>
              <tbody>
                {b.files.map((f) => {
                  const l = langs.find((x) => x.code === f.lang) ?? { code: f.lang, name: f.lang };
                  return (
                    <tr key={l.code}>
                      <td><b>{l.name}</b>{f.label ? <><br /><span className="label">{f.label}</span></> : null}</td>
                      <td>{f.file_name} <span className="muted">· {mb(f.bytes)} · v{f.version}</span></td>
                      <td>{when(f.uploaded_at)}</td>
                      <td className="row-actions">
                        <label className="btn small">
                          Replace PDF
                          <input type="file" accept="application/pdf" hidden disabled={Boolean(busy)}
                            onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) run(`uploading ${l.name}`, () => uploadFile(b.slug, "pdf", file, l.code, f.label ?? undefined), `${l.name} PDF replaced.`); }} />
                        </label>
                        <button className="btn small" type="button" disabled={Boolean(busy)}
                          onClick={() => { const v = prompt("Edition label shown to buyers (e.g. Large print, With pictures, 2nd edition). Leave empty to remove.", f.label ?? ""); if (v !== null) run("saving label", () => post("/api/admin/pdfs/file", { slug: b.slug, lang: l.code, action: "label", label: v }), "Label saved."); }}>
                          Label
                        </button>
                        <button className="btn small" type="button" disabled={Boolean(busy)}
                          onClick={() => { if (confirm(`Remove the ${l.name} PDF? Buyers of it will not be able to download it.`)) run("removing", () => post("/api/admin/pdfs/file", { slug: b.slug, lang: l.code, action: "remove" }), "Removed."); }}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
                <AddLanguage langs={langs.filter((l) => !b.files.some((f) => f.lang === l.code))} busy={Boolean(busy)}
                  onUpload={(code, label, file) => run(`uploading ${code}`, () => uploadFile(b.slug, "pdf", file, code, label || undefined), "PDF uploaded.")} />
              </tbody>
            </table>
          </article>
        ))}
      </div>
      {archived.length > 0 && (
        <p><button className="btn small" type="button" onClick={() => setShowArchived((x) => !x)}>{showArchived ? "Hide" : "Show"} archived books ({archived.length})</button></p>
      )}
    </section>
  );
}

/** Add another language edition: pick a language, an optional label, then the PDF. */
function AddLanguage({ langs, busy, onUpload }: { langs: Lang[]; busy: boolean; onUpload: (code: string, label: string, file: globalThis.File) => void }) {
  const [code, setCode] = useState(langs[0]?.code ?? "");
  const [label, setLabel] = useState("");
  if (!langs.length) return null;
  const cur = langs.some((l) => l.code === code) ? code : langs[0].code;
  return (
    <tr className="add-lang">
      <td>
        <select value={cur} onChange={(e) => setCode(e.target.value)} style={{ minHeight: 36 }}>
          {langs.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
      </td>
      <td colSpan={2}><input placeholder="Edition label (optional) — e.g. Large print" value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} style={{ width: "100%", minHeight: 36 }} /></td>
      <td className="row-actions">
        <label className="btn small solid">
          + Upload PDF
          <input type="file" accept="application/pdf" hidden disabled={busy}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { onUpload(cur, label, f); setLabel(""); } }} />
        </label>
      </td>
    </tr>
  );
}

function BookForm({ initial, isNew, busy, onSave, onCancel }: { initial: Book; isNew: boolean; busy: boolean; onSave: (b: Book) => void; onCancel: () => void }) {
  const [b, setB] = useState<Book>(initial);
  const set = (patch: Partial<Book>) => setB((x) => ({ ...x, ...patch }));
  const setL = (field: "name" | "description", l: keyof L3, v: string) => setB((x) => ({ ...x, [field]: { ...x[field], [l]: v } }));
  const autoSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return (
    <form className="pdf-form" onSubmit={(e) => { e.preventDefault(); onSave(b); }}>
      <h3>{isNew ? "New book" : `Edit · ${initial.slug}`}</h3>
      <div className="grid3">
        {(["en", "hi", "bn"] as const).map((l) => (
          <label key={l}>Name ({l === "en" ? "English" : l === "hi" ? "हिंदी" : "বাংলা"})
            <input value={b.name[l] ?? ""} onChange={(e) => setL("name", l, e.target.value)}
              onBlur={(e) => { if (isNew && l === "en" && !b.slug) set({ slug: autoSlug(e.target.value) }); }} />
          </label>
        ))}
        {(["en", "hi", "bn"] as const).map((l) => (
          <label key={`d${l}`}>Short description ({l.toUpperCase()})
            <textarea rows={2} value={b.description[l] ?? ""} onChange={(e) => setL("description", l, e.target.value)} />
          </label>
        ))}
      </div>
      <div className="grid4">
        <label>Slug (web address)<input value={b.slug} required pattern="[a-z0-9-]{2,80}" onChange={(e) => set({ slug: e.target.value.toLowerCase() })} /></label>
        <label>Price ₹<input type="number" min={0} step={1} required value={b.price} onChange={(e) => set({ price: Number(e.target.value) })} /></label>
        <label>MRP ₹ (optional, shown struck out)<input type="number" min={0} step={1} value={b.mrp ?? ""} onChange={(e) => set({ mrp: e.target.value === "" ? null : Number(e.target.value) })} /></label>
        <label>Order in shop (lower first)<input type="number" value={b.sort} onChange={(e) => set({ sort: Number(e.target.value) })} /></label>
        <label>Tags (comma separated)<input value={b.tags.join(", ")} onChange={(e) => set({ tags: e.target.value.split(",").map((s) => s.trim()) })} /></label>
        <label className="check"><input type="checkbox" checked={b.active} onChange={(e) => set({ active: e.target.checked })} /> Active (shown in the shop)</label>
        <label className="check"><input type="checkbox" checked={b.member_included} onChange={(e) => set({ member_included: e.target.checked })} /> Free for members</label>
      </div>
      {!isNew && b.slug !== initial.slug && <p className="notice">Changing the slug changes the book's web address. Existing orders follow automatically.</p>}
      <div className="pdf-admin-bar">
        <button className="btn solid" type="submit" disabled={busy}>Save</button>
        <button className="btn" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
