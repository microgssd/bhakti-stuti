import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Open to search engines and to AI search/answer crawlers (so the site can be found and cited in ChatGPT, Claude,
 * Gemini, Perplexity, Copilot and others). Private and functional areas are closed to every crawler.
 */
const PRIVATE = ["/api/", "/*/admin", "/*/profile", "/*/my-pdfs", "/*/devices", "/*/members", "/*/certificate/", "/*/sankalp/", "/*/practice", "/*/ramayana/*/v/"];

const AI_BOTS = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", // OpenAI: ChatGPT search, user fetches, training
  "Claude-SearchBot", "Claude-User", "ClaudeBot", // Anthropic
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", // Gemini (does not affect Google Search)
  "Applebot", "Applebot-Extended",
  "Bingbot", "DuckAssistBot", "Amazonbot", "meta-externalagent", "MistralAI-User", "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
