"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

type L3 = { en: string; hi: string; bn: string };
type Page = L3 & { img?: string };
export type AdminStory = { slug: string; grp: string; ord: number; age: number; minutes: number; title: L3; summary: L3; lesson: L3; pages: Page[]; published?: boolean };

const LANGS = [["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]] as const;
type LK = (typeof LANGS)[number][0];
const GROUP_NAMES: Record<string, string> = { avatars: "Boons and avatars", ramayana: "Ramayana", mahabharata: "Mahabharata heroes", devotees: "Child devotees", "ganesha-krishna": "Ganesha and Krishna" };
const empty3 = (): L3 => ({ en: "", hi: "", bn: "" });
const pad = (k: number) => String(k + 1).padStart(3, "0");
/** Same limit as the server (app/api/admin/stories/route.ts). A blank line starts a new paragraph on the site. */
const PAGE_LIMIT = 20000;

async function post<T = Record<string, unknown>>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
  return j as T;
}

/** Admin editor for Katha stories: every field in all three languages, page pictures, order, hide/show, delete. */
export default function StoryAdmin({ stories, groups, artBase }: { stories: AdminStory[]; groups: string[]; artBase: string }) {
  const router = useRouter();
  const [edit, setEdit] = useState<{ s: AdminStory; isNew: boolean } | null>(null);
  const [lang, setLang] = useState<LK>("en");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [filter, setFilter] = useState("");

  const imgUrl = (slug: string, p: Page, k: number) => (p.img === "" ? "" : `${artBase}/${p.img || `katha/${slug}/${pad(k)}.svg`}`);
  const list = useMemo(() => stories.filter((s) => !filter || (s.title.en + s.title.hi + s.title.bn + s.slug).toLowerCase().includes(filter.toLowerCase())), [stories, filter]);

  const open = (s: AdminStory) => {
    // Pin each page's picture to an explicit path so moving pages keeps their pictures.
    const pages = s.pages.map((p, k) => ({ ...p, img: p.img === undefined ? `katha/${s.slug}/${pad(k)}.svg` : p.img }));
    setEdit({ s: { ...structuredClone(s), pages, published: s.published !== false }, isNew: false });
    setMsg(null);
  };
  const create = () => {
    setEdit({ s: { slug: "", grp: groups[0], ord: 99, age: 5, minutes: 6, title: empty3(), summary: empty3(), lesson: empty3(), pages: [{ ...empty3(), img: "" }], published: false }, isNew: true });
    setMsg(null);
  };
  const set = (patch: Partial<AdminStory>) => setEdit((e) => (e ? { ...e, s: { ...e.s, ...patch } } : e));
  const setL = (k: "title" | "summary" | "lesson", v: string) => setEdit((e) => (e ? { ...e, s: { ...e.s, [k]: { ...e.s[k], [lang]: v } } } : e));
  const setPage = (k: number, patch: Partial<Page>) => setEdit((e) => (e ? { ...e, s: { ...e.s, pages: e.s.pages.map((p, j) => (j === k ? { ...p, ...patch } : p)) } } : e));
  const movePage = (k: number, d: number) => setEdit((e) => {
    if (!e) return e;
    const pages = [...e.s.pages];
    const j = k + d;
    if (j < 0 || j >= pages.length) return e;
    [pages[k], pages[j]] = [pages[j], pages[k]];
    return { ...e, s: { ...e.s, pages } };
  });
  const addPage = (k: number) => setEdit((e) => (e ? { ...e, s: { ...e.s, pages: [...e.s.pages.slice(0, k + 1), { ...empty3(), img: "" }, ...e.s.pages.slice(k + 1)] } } : e));
  const removePage = (k: number) => { if (confirm("Remove this page?")) setEdit((e) => (e ? { ...e, s: { ...e.s, pages: e.s.pages.filter((_, j) => j !== k) } } : e)); };

  const upload = async (k: number, file: File) => {
    if (!edit) return;
    if (!/^[a-z0-9-]{2,60}$/.test(edit.s.slug)) { setMsg({ ok: false, text: "Set the web address (slug) first." }); return; }
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    setBusy(`img${k}`); setMsg(null);
    try {
      const link = await post<{ bucket: string; path: string; token: string; contentType: string }>("/api/admin/stories/upload-url", { slug: edit.s.slug, ext, bytes: file.size });
      const { error } = await supabaseBrowser().storage.from(link.bucket).uploadToSignedUrl(link.path, link.token, file, { contentType: link.contentType });
      if (error) throw new Error(error.message);
      setPage(k, { img: link.path });
      setMsg({ ok: true, text: "Picture uploaded. Click Save to keep it." });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };

  const save = async () => {
    if (!edit) return;
    setBusy("save"); setMsg(null);
    try {
      await post("/api/admin/stories", { story: edit.s, isNew: edit.isNew });
      setMsg({ ok: true, text: "Saved. The site shows the change within a few seconds." });
      setEdit((e) => (e ? { ...e, isNew: false } : e));
      router.refresh();
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };
  const remove = async (slug: string) => {
    if (!confirm(`Delete "${slug}" for good? This cannot be undone. (Tip: untick "Show on site" to hide it instead.)`)) return;
    setBusy("del"); setMsg(null);
    try { await post("/api/admin/stories", { action: "delete", slug }); setEdit(null); setMsg({ ok: true, text: "Story deleted." }); router.refresh(); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };
  const quickToggle = async (s: AdminStory) => {
    setBusy(s.slug);
    try { await post("/api/admin/stories", { story: { ...s, published: s.published === false } }); router.refresh(); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };

  const Msg = msg && <p role="status" className={msg.ok ? "notice" : "notice err-notice"}>{msg.text}</p>;

  if (!edit) return (
    <div className="sa">
      <div className="sa-bar">
        <button type="button" className="btn solid" onClick={create}>+ New story</button>
        <input type="search" placeholder="Search stories" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search stories" />
        <span className="muted">{stories.length} stories · {stories.filter((s) => s.published !== false).length} shown on site</span>
      </div>
      {Msg}
      <table className="admin-table sa-table">
        <thead><tr><th></th><th>Story</th><th>Group</th><th>Order</th><th>Pages</th><th>On site</th><th></th></tr></thead>
        <tbody>
          {list.map((s) => {
            const cover = s.pages.findIndex((p) => p.img !== "");
            return (
              <tr key={s.slug} className={s.published === false ? "sa-hidden" : ""}>
                <td>{cover >= 0 ? <img src={imgUrl(s.slug, s.pages[cover], cover)} alt="" width={84} height={49} /> : null}</td>
                <td><b>{s.title.en || s.title.hi || s.title.bn}</b><br /><span className="muted">{s.title.hi} · {s.title.bn}</span><br /><code>{s.slug}</code></td>
                <td>{GROUP_NAMES[s.grp] ?? s.grp}</td>
                <td>{s.ord}</td>
                <td>{s.pages.length}</td>
                <td><button type="button" className="btn small" disabled={busy === s.slug} onClick={() => quickToggle(s)}>{s.published === false ? "Hidden — show" : "Shown — hide"}</button></td>
                <td><button type="button" className="btn small solid" onClick={() => open(s)}>Edit</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const s = edit.s;
  return (
    <div className="sa sa-edit">
      <div className="sa-bar sa-sticky">
        <button type="button" className="btn" onClick={() => { if (confirm("Leave without saving?")) { setEdit(null); setMsg(null); } }}>← All stories</button>
        <div className="sa-langs" role="tablist" aria-label="Language">
          {LANGS.map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={lang === k} className={`btn small${lang === k ? " solid" : ""}`} onClick={() => setLang(k)}>{n}</button>)}
        </div>
        <button type="button" className="btn solid" onClick={save} disabled={busy === "save"}>{busy === "save" ? "Saving…" : "Save"}</button>
        {!edit.isNew && <button type="button" className="btn sa-del" onClick={() => remove(s.slug)} disabled={busy === "del"}>Delete</button>}
        {!edit.isNew && s.published !== false && <a className="btn small" href={`/${lang}/katha/${s.slug}`} target="_blank" rel="noreferrer">View ↗</a>}
      </div>
      {Msg}

      <fieldset className="sa-meta">
        <legend>Story details</legend>
        <label>Web address (slug)<input value={s.slug} disabled={!edit.isNew} placeholder="hanuman-and-the-sun" onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></label>
        <label>Group<select value={s.grp} onChange={(e) => set({ grp: e.target.value })}>{groups.map((g) => <option key={g} value={g}>{GROUP_NAMES[g] ?? g}</option>)}</select></label>
        <label>Order in group<input type="number" min={0} max={999} value={s.ord} onChange={(e) => set({ ord: Number(e.target.value) })} /></label>
        <label>Age (from)<input type="number" min={2} max={16} value={s.age} onChange={(e) => set({ age: Number(e.target.value) })} /></label>
        <label>Reading time (min)<input type="number" min={1} max={120} value={s.minutes} onChange={(e) => set({ minutes: Number(e.target.value) })} /></label>
        <label className="sa-check"><input type="checkbox" checked={s.published !== false} onChange={(e) => set({ published: e.target.checked })} /> Show on site</label>
      </fieldset>

      <fieldset className="sa-texts" lang={lang}>
        <legend>Title, summary and lesson · {LANGS.find((l) => l[0] === lang)?.[1]}</legend>
        <label>Title<input value={s.title[lang]} onChange={(e) => setL("title", e.target.value)} /></label>
        <label>Summary (shown on the story card)<textarea rows={2} value={s.summary[lang]} onChange={(e) => setL("summary", e.target.value)} /></label>
        <label>What this story teaches<textarea rows={2} value={s.lesson[lang]} onChange={(e) => setL("lesson", e.target.value)} /></label>
      </fieldset>

      <h3 className="sa-h">Pages ({s.pages.length})</h3>
      <ol className="sa-pages">
        {s.pages.map((p, k) => {
          const u = imgUrl(s.slug, p, k);
          return (
            <li key={k} className="sa-page">
              <div className="sa-pic">
                {u ? <img src={u} alt={`Page ${k + 1}`} /> : <div className="sa-nopic">No picture</div>}
                <div className="sa-pic-btns">
                  <label className={`btn small${busy === `img${k}` ? " busy" : ""}`}>
                    {busy === `img${k}` ? "Uploading…" : u ? "Replace picture" : "Upload picture"}
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(k, f); e.target.value = ""; }} />
                  </label>
                  {u && <button type="button" className="btn small" onClick={() => setPage(k, { img: "" })}>No picture</button>}
                </div>
              </div>
              <div className="sa-page-body">
                <div className="sa-page-head">
                  <b>Page {k + 1}</b>
                  <span className="muted">{["en", "hi", "bn"].map((l) => (p[l as LK].trim() ? "" : `missing ${l.toUpperCase()}`)).filter(Boolean).join(" · ")}</span>
                  <span className="sa-page-tools">
                    <button type="button" className="btn small" onClick={() => movePage(k, -1)} disabled={k === 0} aria-label="Move up">↑</button>
                    <button type="button" className="btn small" onClick={() => movePage(k, 1)} disabled={k === s.pages.length - 1} aria-label="Move down">↓</button>
                    <button type="button" className="btn small" onClick={() => addPage(k)}>+ Page after</button>
                    {s.pages.length > 1 && <button type="button" className="btn small sa-del" onClick={() => removePage(k)}>Remove</button>}
                  </span>
                </div>
                <textarea className="sa-page-text" rows={10} value={p[lang]} lang={lang} placeholder="Leave a blank line between paragraphs." onChange={(e) => setPage(k, { [lang]: e.target.value } as Partial<Page>)} aria-label={`Page ${k + 1} text`} />
                <span className={`muted sa-count${p[lang].length > PAGE_LIMIT ? " sa-over" : ""}`}>
                  {p[lang].trim().split(/\s+/).filter(Boolean).length} words · {p[lang].length.toLocaleString("en-IN")} / {PAGE_LIMIT.toLocaleString("en-IN")} characters
                  {p[lang].length > PAGE_LIMIT ? " — too long, split it into two pages" : ""}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="sa-bar"><button type="button" className="btn solid" onClick={save} disabled={busy === "save"}>{busy === "save" ? "Saving…" : "Save"}</button></div>
    </div>
  );
}
