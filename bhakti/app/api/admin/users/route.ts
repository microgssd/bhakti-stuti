import { NextRequest } from "next/server";
import { listUsers, place, requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** CSV of all users (admins only). */
export async function GET(req: NextRequest) {
  if (!authEnabled() || !(await requireAdmin())) return new Response("Not found", { status: 404 });
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const rows: string[] = ["name,email,joined,last_seen,ip,location,member_until,subscription_status"];
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  for (let page = 1; page <= 200; page++) {
    const { users } = await listUsers({ q, page, size: 1000 });
    for (const u of users) rows.push([u.name, u.email, u.created_at, u.last_seen, u.last_ip, place(u), u.member_until, u.subscription_status].map(cell).join(","));
    if (users.length < 1000) break;
  }
  return new Response("﻿" + rows.join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="bhakti-stuti-users.csv"` },
  });
}
