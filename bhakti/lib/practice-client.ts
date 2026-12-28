"use client";
/** POST JSON to one of our own member routes. Never throws; returns {ok} or {ok:false,error}. */
export async function post<T = Record<string, unknown>>(url: string, body: unknown, method = "POST"): Promise<({ ok: true } & T) | { ok: false; error: string }> {
  try {
    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: method === "DELETE" ? undefined : JSON.stringify(body), keepalive: true });
    const j = await res.json().catch(() => ({}));
    return res.ok ? ({ ok: true, ...j } as { ok: true } & T) : { ok: false, error: String(j.error ?? res.status) };
  } catch {
    return { ok: false, error: "network" };
  }
}
