import { SITE_URL } from "@/lib/site";
import { gitaChapters } from "@/lib/content";

export const dynamic = "force-static";

/** llms.txt: a plain-text map of the site for AI assistants (https://llmstxt.org). */
export function GET() {
  const ch = gitaChapters().map((c) => `- [Bhagavad Gita Chapter ${c.n}: ${c.en}](${SITE_URL}/en/gita/${c.n}): ${c.verses} verses with Sanskrit, transliteration and meaning`).join("\n");
  const body = `# Bhakti-Stuti

> Bhakti-Stuti is a free devotional library for Sanatana Dharma in English, Hindi and Bangla: the Bhagavad Gita verse by verse (Sanskrit in Devanagari, Bengali and Roman letters, with meanings), Valmiki Ramayana, Ramcharitmanas, Krittibas Ramayana, the Mahabharata, Chanakya Niti, Hanuman Chalisa and aartis, puja vidhi, vrat kathas, and an Ekadashi / Purnima / festival calendar computed for the reader's city.

Every page exists in three languages: replace /en/ with /hi/ (Hindi) or /bn/ (Bangla). Verse URLs are /{lang}/gita/{chapter}/{verse}, e.g. ${SITE_URL}/en/gita/2/47.

## Scriptures
- [Bhagavad Gita](${SITE_URL}/en/gita): all 18 chapters, 700 verses
- [Ramayana](${SITE_URL}/en/ramayana): Valmiki (Sanskrit and Griffith's English), Ramcharitmanas, Krittibas
- [Mahabharata](${SITE_URL}/en/mahabharata): 18 parvas (Ganguli's English)
- [Chanakya Niti](${SITE_URL}/en/chanakya): 17 chapters, Sanskrit with meanings
- [Path: Chalisa, Aarti, Stotra](${SITE_URL}/en/path)
- [History: illustrated stories from the epics and Puranas](${SITE_URL}/en/katha)
- [The 18 Puranas explained](${SITE_URL}/en/katha/puranas): what each Purana teaches, its important chapters and events, and stories sorted by lesson

## Calendar and practice
- [Hindu calendar](${SITE_URL}/en/calendar): Ekadashi, Purnima, Amavasya with exact tithi times by city
- [Festivals](${SITE_URL}/en/festivals)
- [Vrat and katha](${SITE_URL}/en/vrat)
- [Puja vidhi](${SITE_URL}/en/vidhi)
- [Vastu](${SITE_URL}/en/vastu)

## Bhagavad Gita chapters
${ch}

## Optional
- [Sitemap](${SITE_URL}/sitemap.xml)
- [Shree AI](${SITE_URL}/en/ask): answers questions with citations to the verses
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
