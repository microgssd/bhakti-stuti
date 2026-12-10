// Diagnoses Shree AI's AI-provider setup: which key the app will really use, and whether it works.
// Usage: npm run check:ai      (never prints the full key)
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const fileVars = {};
const files = [".env", ".env.development", ".env.local", ".env.development.local"];
for (const f of files) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const raw of fs.readFileSync(p, "utf8").replace(/^﻿/, "").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) fileVars[m[1]] = { value: m[2], file: f, raw };
  }
}
// Next.js never overrides variables that already exist in the system environment.
const pick = (name) => (process.env[name] !== undefined ? { value: process.env[name], from: "Windows/system environment (this overrides your .env files!)" } : fileVars[name] ? { value: fileVars[name].value, from: fileVars[name].file } : null);
const strip = (v) => v.trim().replace(/^["']|["']$/g, "");
const mask = (v) => (v.length <= 16 ? "(too short)" : `${v.slice(0, 12)}…${v.slice(-4)}`);

console.log("\nEnv files found:", files.filter((f) => fs.existsSync(path.join(root, f))).join(", ") || "none");
for (const f of fs.readdirSync(root).filter((f) => /^\.env.*\.txt$/i.test(f))) console.log(`⚠  Found "${f}" — Windows added .txt. Rename it to "${f.replace(/\.txt$/i, "")}".`);

const provider = (pick("SHREE_AI_PROVIDER")?.value ?? "anthropic").trim() === "openai" ? "openai" : "anthropic";
const keyName = provider === "anthropic" ? "ANTHROPIC_API_KEY" : "SHREE_AI_API_KEY";
const k = pick(keyName);
console.log(`Provider: ${provider}`);
if (!k) { console.log(`✗ ${keyName} is not set anywhere.`); process.exit(1); }
const v = k.value;
console.log(`${keyName}: ${mask(strip(v))}  (length ${strip(v).length})  from ${k.from}`);
if (v !== v.trim()) console.log("⚠  The value has spaces before/after it. Remove them.");
if (/\s/.test(v.trim())) console.log("⚠  The value contains a space or line break in the middle.");
if (/[^\x21-\x7e]/.test(v.trim())) console.log("⚠  The value contains invisible/non-standard characters (often from copying out of a PDF or chat). Re-copy it.");
if (provider === "anthropic" && !strip(v).startsWith("sk-ant-")) console.log("⚠  Anthropic keys start with sk-ant-. This looks like a different provider's key.");

const key = strip(v);
try {
  let res;
  if (provider === "anthropic") {
    const model = strip(pick("SHREE_AI_FAST_MODEL")?.value ?? "claude-haiku-5-5");
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 5, messages: [{ role: "user", content: "Say OK" }] }),
    });
    console.log(`Test call to Anthropic with model ${model}: HTTP ${res.status}`);
  } else {
    const base = strip(pick("SHREE_AI_BASE_URL")?.value ?? "").replace(/\/+$/, "");
    const model = strip(pick("SHREE_AI_MODEL")?.value ?? "");
    if (!base || !model) { console.log("✗ Set SHREE_AI_BASE_URL and SHREE_AI_MODEL too."); process.exit(1); }
    if (/^https?:\/\/(localhost|127\.|10\.|192\.168\.|0\.0\.0\.0)/.test(base)) console.log("⚠  SHREE_AI_BASE_URL is on your own computer. It works here, but the LIVE site (Vercel) cannot reach it — use a hosted provider URL there.");
    res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 5, messages: [{ role: "user", content: "Say OK" }] }),
    });
    console.log(`Test call to ${base} with model ${model}: HTTP ${res.status}`);
  }
  const body = await res.text();
  if (res.ok) console.log("✓ Works. Restart `npm run dev` and Shree AI will answer.");
  else console.log("✗ Provider said:", body.slice(0, 400));
} catch (e) {
  console.log("✗ Could not reach the provider:", e.message, "(network, VPN, firewall or antivirus?)");
}
