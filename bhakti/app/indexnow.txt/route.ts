export const dynamic = "force-static";

/** IndexNow key file (Bing, Yandex, Seznam, Naver…). Set INDEXNOW_KEY in Vercel to any 32-character hex string. */
export function GET() {
  const key = process.env.INDEXNOW_KEY ?? "";
  if (!/^[a-f0-9-]{8,128}$/i.test(key)) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
