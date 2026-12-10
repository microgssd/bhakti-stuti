import ExcelJS from "exceljs";
import { ist, langName, rupees, type OrderRow } from "./admin-orders";

/** Purchase history workbook: title, one row per sale, totals with live SUM formulas, filters on the header. */
export async function salesWorkbook(rows: OrderRow[], label: string) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Bhakti-Stuti";
  wb.created = new Date();
  const ws = wb.addWorksheet(label.slice(0, 31), { views: [{ state: "frozen", ySplit: 3 }] });

  ws.mergeCells("A1:R1");
  ws.getCell("A1").value = `Bhakti-Stuti · PDF sales · ${label}`;
  ws.getCell("A1").font = { bold: true, size: 14, color: { argb: "FFC4211A" } };
  ws.getCell("A2").value = `Downloaded ${ist(new Date().toISOString())} (India time) · ${rows.length} sale${rows.length === 1 ? "" : "s"}`;
  ws.getCell("A2").font = { italic: true, color: { argb: "FF666666" } };

  const cols: { header: string; key: string; width: number; money?: boolean }[] = [
    { header: "Sale ID", key: "sale", width: 18 },
    { header: "Date", key: "date", width: 13 },
    { header: "Time (IST)", key: "time", width: 11 },
    { header: "Customer ID", key: "cust", width: 13 },
    { header: "Name", key: "name", width: 18 },
    { header: "Email", key: "email", width: 28 },
    { header: "Phone", key: "phone", width: 15 },
    { header: "Product", key: "product", width: 32 },
    { header: "Language", key: "lang", width: 11 },
    { header: "Amount paid (₹)", key: "amount", width: 14, money: true },
    { header: "Razorpay fee incl. GST (₹)", key: "fee", width: 14, money: true },
    { header: "GST on fee (₹)", key: "tax", width: 11, money: true },
    { header: "You receive (₹)", key: "net", width: 14, money: true },
    { header: "Paid by", key: "method", width: 11 },
    { header: "Status", key: "status", width: 10 },
    { header: "Downloads", key: "dl", width: 10 },
    { header: "Razorpay payment ID", key: "pay", width: 22 },
    { header: "Razorpay order ID", key: "order", width: 22 },
  ];
  ws.columns = cols.map((c) => ({ key: c.key, width: c.width }));
  const head = ws.getRow(3);
  cols.forEach((c, i) => (head.getCell(i + 1).value = c.header));
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E0E0E" } };
  head.alignment = { vertical: "middle", wrapText: true };
  head.height = 30;

  for (const o of rows) {
    const amount = rupees(o.amount) ?? 0, fee = rupees(o.fee);
    ws.addRow({
      sale: o.sale_id ?? "", date: ist(o.paid_at, "date"), time: ist(o.paid_at, "time"), cust: o.customer_id ?? "",
      name: o.buyer_name ?? "", email: o.email ?? "", phone: o.phone ?? "", product: o.product_name ?? o.product_slug,
      lang: langName(o.lang), amount, fee, tax: rupees(o.tax), net: fee == null ? amount : amount - fee,
      method: o.pay_method ?? "", status: o.status, dl: o.downloads, pay: o.razorpay_payment_id ?? "", order: o.razorpay_order_id ?? "",
    });
  }

  const first = 4, last = 3 + rows.length;
  if (rows.length) {
    const total = ws.addRow({ sale: "TOTAL" });
    for (const key of ["amount", "fee", "tax", "net"]) {
      const col = ws.getColumn(key).letter;
      total.getCell(key).value = { formula: `SUM(${col}${first}:${col}${last})` };
    }
    total.font = { bold: true };
    total.border = { top: { style: "thin" } };
  }
  for (const c of cols.filter((c) => c.money)) ws.getColumn(c.key).numFmt = "#,##0.00";
  ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: Math.max(3, last), column: cols.length } };

  return wb.xlsx.writeBuffer();
}
