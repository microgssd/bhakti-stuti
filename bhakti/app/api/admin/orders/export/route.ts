import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { monthBounds, salesForExport } from "@/lib/admin-orders";
import { salesWorkbook } from "@/lib/orders-xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** Admin only: purchase history as an Excel file. ?month=2026-12 for one month (India time), ?month=all for everything. */
export async function GET(req: NextRequest) {
  if (!authEnabled() || !(await requireAdmin())) return new Response("Not found", { status: 404 });
  const m = req.nextUrl.searchParams.get("month") ?? "";
  const month = m === "all" ? null : m;
  if (month && !monthBounds(month)) return new Response("Use ?month=YYYY-MM", { status: 400 });

  const { rows, label } = await salesForExport(month);

  const buf = await salesWorkbook(rows, label);
  const name = `Bhakti-Stuti-sales-${month ?? "all-time"}.xlsx`;
  return new Response(buf as ArrayBuffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
    },
  });
}
