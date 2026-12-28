/**
 * One small interface over two kinds of AI provider:
 *  - "anthropic" (default): Claude via the official SDK, key in ANTHROPIC_API_KEY.
 *  - "openai": any OpenAI-compatible /chat/completions API (100millionseek, NVIDIA NIM, DeepSeek, OpenRouter…),
 *    configured with SHREE_AI_BASE_URL + SHREE_AI_API_KEY + model names.
 */
import Anthropic from "@anthropic-ai/sdk";

export type Msg = { role: "user" | "assistant"; content: string };
export type LlmConfig = { provider: "anthropic" | "openai"; model: string; fastModel: string; baseUrl?: string; apiKey?: string };

/** Hosting dashboards (Vercel etc.) keep quotes and stray spaces literally — .env.local files don't. Clean both. */
export function env(name: string): string {
  return (process.env[name] ?? "").replace(/^\uFEFF/, "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
}

export function llmConfig(): LlmConfig {
  const provider = env("SHREE_AI_PROVIDER").toLowerCase() === "openai" ? "openai" : "anthropic";
  if (provider === "openai") {
    return {
      provider,
      baseUrl: env("SHREE_AI_BASE_URL").replace(/\/+$/, "").replace(/\/chat\/completions$/, ""),
      apiKey: env("SHREE_AI_API_KEY") || undefined,
      model: env("SHREE_AI_MODEL"),
      fastModel: env("SHREE_AI_FAST_MODEL") || env("SHREE_AI_MODEL"),
    };
  }
  return { provider, apiKey: env("ANTHROPIC_API_KEY") || undefined, model: env("SHREE_AI_MODEL") || "claude-sonnet-5-5", fastModel: env("SHREE_AI_FAST_MODEL") || "claude-haiku-5-5" };
}

/** True when the URL points at the developer's own computer or home network — unreachable from a hosting server. */
export function isLocalUrl(u?: string) {
  if (!u) return false;
  try {
    const h = new URL(u).hostname;
    return h === "localhost" || h.endsWith(".local") || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[?::1\]?$)/.test(h);
  } catch { return false; }
}

/** Returns a human-readable reason if the configuration is incomplete. */
export function configProblem(c = llmConfig()): string | null {
  if (!c.apiKey) return c.provider === "anthropic" ? "missing ANTHROPIC_API_KEY" : "missing SHREE_AI_API_KEY";
  if (c.provider === "openai" && !c.baseUrl) return "missing SHREE_AI_BASE_URL";
  if (c.provider === "openai" && !/^https?:\/\//.test(c.baseUrl!)) return "SHREE_AI_BASE_URL must start with https://";
  if (c.provider === "openai" && isLocalUrl(c.baseUrl) && process.env.VERCEL) return "SHREE_AI_BASE_URL points to localhost / your own computer, which the live server cannot reach — use a hosted provider URL";
  if (c.provider === "openai" && !c.model) return "missing SHREE_AI_MODEL";
  return null;
}

/**
 * Reasoning models (e.g. gpt-oss on Groq) spend hidden "thinking" tokens before answering; with a small
 * max_tokens the visible answer gets cut off. Ask them to think briefly. Override with SHREE_AI_REASONING_EFFORT
 * (low / medium / high, or "off" to never send it).
 */
export function reasoningExtras(model: string): Record<string, string> {
  const e = env("SHREE_AI_REASONING_EFFORT").toLowerCase();
  if (e === "off") return {};
  if (e) return { reasoning_effort: e };
  return /gpt-oss/i.test(model) ? { reasoning_effort: "low" } : {};
}

export async function complete(c: LlmConfig, opts: { system: string; messages: Msg[]; maxTokens: number; fast?: boolean }): Promise<string> {
  const model = opts.fast ? c.fastModel : c.model;
  if (c.provider === "anthropic") {
    const client = new Anthropic({ apiKey: c.apiKey });
    const r = await client.messages.create({ model, max_tokens: opts.maxTokens, system: opts.system, messages: opts.messages });
    return r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  }
  const res = await fetch(`${c.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${c.apiKey}` },
    signal: AbortSignal.timeout(opts.fast ? 12_000 : 45_000),
    body: JSON.stringify({ model, max_tokens: opts.maxTokens, ...reasoningExtras(model), messages: [{ role: "system", content: opts.system }, ...opts.messages] }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const j = await res.json();
  return j.choices?.[0]?.message?.content ?? "";
}

export async function* stream(c: LlmConfig, opts: { system: string; messages: Msg[]; maxTokens: number }): AsyncGenerator<string> {
  if (c.provider === "anthropic") {
    const client = new Anthropic({ apiKey: c.apiKey });
    const s = client.messages.stream({ model: c.model, max_tokens: opts.maxTokens, system: opts.system, messages: opts.messages });
    for await (const ev of s) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") yield ev.delta.text;
    }
    return;
  }
  const res = await fetch(`${c.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${c.apiKey}` },
    signal: AbortSignal.timeout(55_000),
    body: JSON.stringify({ model: c.model, max_tokens: opts.maxTokens, stream: true, ...reasoningExtras(c.model), messages: [{ role: "system", content: opts.system }, ...opts.messages] }),
  });
  if (!res.ok || !res.body) throw new Error(`${res.status} ${await res.text()}`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch { /* keep-alive or partial line */ }
    }
  }
}
