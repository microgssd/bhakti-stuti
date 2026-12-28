import { allVastu, directGitaRefs, isVastuQuestion, search, sourceFor, type Source } from "./search";
import { asksChanakya, chanakyaFallback, chanakyaSourcesFor } from "./chanakya";
import { pathSourcesFor } from "./path-texts";
import { asksGita, topicRefs } from "./shree-topics";
import { trimSources } from "./shree-excerpt";

export type Plan = { query: string; focus: string[] };

const STRONG_VASTU = /vaa?stu|kitchen|bed ?room|bathroom|toilet|main door|which direction|facing|वास्तु|रसोई|शयन|दिशा|मुख्य द्वार|বাস্তু|রান্নাঘর|শোবার|প্রধান দরজা|কোন দিক/i;

/** Chooses the passages Shree AI may answer from, best first. */
export function pickSources(question: string, plan: Plan, pageRefs: string[] = [], extra: Source[] = []): Source[] {
  const get = (c: string) => sourceFor(c);
  const pinned = [...pageRefs, ...(pageRefs.length ? [] : directGitaRefs(question))].map(get).filter(Boolean) as Source[];
  const focus = [...plan.focus];
  if (asksChanakya(question) && !focus.includes("chanakya")) focus.push("chanakya");
  const gitaQ = asksGita(question);
  if (gitaQ && !focus.includes("gita")) focus.push("gita");
  // "Puja", "mandir" or "east" alone do not make a Vastu question when it is plainly about something else.
  const about = topicRefs(question);
  const vastuQ = focus.includes("vastu") || STRONG_VASTU.test(question) || (!about.length && (isVastuQuestion(question) || isVastuQuestion(plan.query)));
  const chanakyaQ = focus.includes("chanakya");

  // Page questions already have their passage; questions about a named epic or Chanakya get only a couple of topic verses.
  const topics = (pageRefs.length || vastuQ ? [] : about).map(get).filter(Boolean) as Source[];
  const elsewhere = !gitaQ && (chanakyaQ || /ramayan|mahabharat|\brama\b|hanuman|रामायण|महाभारत|हनुमान|রামায়ণ|মহাভারত|হনুমান/i.test(question));
  const topicPart = elsewhere ? topics.slice(0, 2) : topics;
  const named = [...pathSourcesFor(question), ...chanakyaSourcesFor(question)] as Source[];
  const chan = chanakyaQ ? search(plan.query, focus, "chanakya").slice(0, 6) : [];
  const gita = gitaQ ? search(plan.query, focus, "gita").slice(0, 5) : [];
  const found = search(plan.query, focus);

  let list = [...extra, ...pinned, ...named, ...(elsewhere ? [] : topicPart), ...chan, ...gita, ...(vastuQ ? allVastu() : []), ...found, ...(elsewhere ? topicPart : [])];
  if (asksChanakya(question) && !list.some((s) => s.cite.startsWith("CHANAKYA "))) list = [...chanakyaFallback(question), ...list];
  const seen = new Set<string>();
  list = list.filter((s) => (seen.has(s.cite) ? false : (seen.add(s.cite), true)));
  // With the right verses already in hand, a few epic passages are company enough.
  const sure = topicPart.length > 0 || gitaQ || pinned.length > 0;
  if (sure && !elsewhere) {
    let epic = 0;
    list = list.filter((s) => (!/^(RAM|MBH|DUTT) /.test(s.cite) || pinned.includes(s) ? true : ++epic <= 3));
  }
  return trimSources(list.slice(0, vastuQ ? 20 : sure ? 10 : 12), plan.query, sure ? 700 : 1300, new Set(pinned.map((s) => s.cite)));
}
