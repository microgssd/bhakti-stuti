import { configProblem, env, isLocalUrl, llmConfig } from "./llm";

export type AiHealth = {
  provider: string;
  endpoint: string;
  model: string;
  fastModel: string;
  key: string;
  problem: string | null;
  warnings: string[];
  test?: { ok: boolean; status: number | null; ms: number; detail: string };
};

const mask = (k?: string) => (!k ? "(not set)" : k.length <= 14 ? "(set, very short)" : `${k.slice(0, 6)}…${k.slice(-4)} (${k.length} chars)`);

/** Reads the AI settings the live server really sees and makes one tiny test call. Never returns the full key. */
export async function aiHealth(opts: { test?: boolean } = {}): Promise<AiHealth> {
  const c = llmConfig();
  const warnings: string[] = [];
  for (const n of ["SHREE_AI_PROVIDER", "SHREE_AI_BASE_URL", "SHREE_AI_API_KEY", "SHREE_AI_MODEL", "ANTHROPIC_API_KEY"]) {
    const raw = process.env[n];
    if (raw && raw !== env(n)) warnings.push(`${n} has quotes or spaces around it in the hosting settings — they are ignored now, but remove them.`);
  }
  if (c.provider === "anthropic" && process.env.SHREE_AI_BASE_URL) warnings.push("SHREE_AI_BASE_URL is set but SHREE_AI_PROVIDER is not \"openai\" — the base URL is being ignored and Anthropic is used.");
  if (c.provider === "anthropic" && c.apiKey && !c.apiKey.startsWith("sk-ant-")) warnings.push("ANTHROPIC_API_KEY does not start with sk-ant- — it looks like another provider's key.");
  if (c.provider === "openai" && isLocalUrl(c.baseUrl)) warnings.push("SHREE_AI_BASE_URL is a localhost / home-network address. That only works on your own PC — the live site cannot reach it.");

  const h: AiHealth = {
    provider: c.provider,
    endpoint: c.provider === "anthropic" ? "api.anthropic.com" : c.baseUrl || "(not set)",
    model: c.model || "(not set)",
    fastModel: c.fastModel || "(not set)",
    key: mask(c.apiKey),
    problem: configProblem(c),
    warnings,
  };
  if (opts.test === false) return h;
  if (h.problem && !(c.provider === "openai" && c.baseUrl && c.model && c.apiKey)) return h;

  const t0 = Date.now();
  try {
    const res =
      c.provider === "anthropic"
        ? await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            signal: AbortSignal.timeout(15_000),
            headers: { "x-api-key": c.apiKey!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
            body: JSON.stringify({ model: c.fastModel, max_tokens: 5, messages: [{ role: "user", content: "Say OK" }] }),
          })
        : await fetch(`${c.baseUrl}/chat/completions`, {
            method: "POST",
            signal: AbortSignal.timeout(15_000),
            headers: { authorization: `Bearer ${c.apiKey}`, "content-type": "application/json" },
            body: JSON.stringify({ model: c.model, max_tokens: 5, messages: [{ role: "user", content: "Say OK" }] }),
          });
    const body = (await res.text()).slice(0, 300);
    h.test = { ok: res.ok, status: res.status, ms: Date.now() - t0, detail: res.ok ? "The provider answered." : body };
  } catch (e) {
    const msg = String((e as Error)?.cause ?? (e as Error)?.message ?? e).slice(0, 300);
    h.test = { ok: false, status: null, ms: Date.now() - t0, detail: `Could not reach the AI server: ${msg}` };
  }
  return h;
}
