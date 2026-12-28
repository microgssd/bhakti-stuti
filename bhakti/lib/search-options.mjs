// Shared between the index builder (scripts/build-search.mjs) and the runtime loader (lib/search.ts).
const STOP = new Set(
  "a an and are as at be but by for from had has have he her his i if in into is it its me my no not o of on or our she so such than that the thee their them then there these they thine this thou thus thy to unto upon us was we were what when which who whom will with ye you your said one also all does say says tell about how should could would kind many what why where explain meaning chanakya niti according".split(" ")
);

export function processTerm(term) {
  const t = term
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip diacritics: kāma -> kama
    .replace(/[^a-z0-9]/g, "");
  if (t.length < 3 || STOP.has(t)) return null;
  // light stemming so "fears"/"fearing" match "fear"
  return t.replace(/(ing|edly|ed|es|s)$/, "") || t;
}

export const SEARCH_OPTIONS = {
  fields: ["title", "text"],
  storeFields: ["cite", "type", "l0", "l1", "p0", "p1"],
  processTerm,
};
