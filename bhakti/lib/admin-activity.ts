import { readFileSync } from "node:fs";
import path from "node:path";
import { readAudioId } from "./audio-books";
import { chanakyaChapter } from "./chanakya";
import { istDay } from "./member";
import { supabaseAdmin } from "./supabase/server";

export type Activity = {
  downloads: { total: number; today: number; week: number; monthBytes: number };
  listens: { total: number; today: number; week: number; people: number };
  month: { plays: number; member: number; app: number };
  days: { day: string; dl: number; ls: number }[];
  top: { ref: string; n: number }[];
  versions: { version_name: string; n: number }[];
};

/** Counted since v42: app downloads from the website's download button, and shlokas played on the site and in the app. */
export async function activity(): Promise<Activity | null> {
  const { data, error } = await supabaseAdmin().rpc("admin_activity", { p_today: istDay() });
  if (error) { console.error("activity:", error.message); return null; }
  return data as Activity;
}

/** The first words of a shloka in Roman letters, to recognise it in the list. */
export function shlokaStart(id: string) {
  const { book, ref } = readAudioId(id);
  try {
    if (book === "chanakya") {
      const [ch, n] = ref.split(".").map(Number);
      return chanakyaChapter(ch)?.verses.find((v) => v.n === n)?.latn.split(/[\n।|]/)[0].trim() ?? "";
    }
    const [c, v] = ref.split(".");
    const ch = JSON.parse(readFileSync(path.join(process.cwd(), "data/gita", `ch-${c.padStart(2, "0")}.json`), "utf8"));
    const x = ch.verses.find((y: { verse: number }) => String(y.verse) === v);
    return String(x?.iast ?? "").replace(/^[^|]*uvāca\s*\|\s*/, "").split("|")[0].trim();
  } catch { return ""; }
}
