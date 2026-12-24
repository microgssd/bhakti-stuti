import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/** pdf-lib's built-in Helvetica only covers Latin-1, so anything else in a name or email becomes "?". */
const latin = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF]/g, "?").trim();

/**
 * Personal copy: one small grey line at the foot of every page naming the buyer and the sale,
 * plus the same text in the file's metadata. Done in memory for each download; nothing is stored.
 */
export async function stampPdf(master: Uint8Array, line: string, saleId: string) {
  const doc = await PDFDocument.load(master, { updateMetadata: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const text = latin(line);
  for (const page of doc.getPages()) {
    const { width } = page.getSize();
    let size = 6.5;
    while (size > 4.5 && font.widthOfTextAtSize(text, size) > width - 40) size -= 0.25;
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (width - w) / 2, y: 9, size, font, color: rgb(0.55, 0.53, 0.5), opacity: 0.9 });
  }
  doc.setKeywords([latin(saleId), "Bhakti-Stuti"]);
  doc.setProducer("Bhakti-Stuti");
  doc.setModificationDate(new Date());
  return doc.save({ useObjectStreams: true });
}

/** Send bytes in 1 MB pieces, so even a large book streams instead of hitting the 4.5 MB single-response cap. */
export function pdfResponse(bytes: Uint8Array, fileName: string, disposition: "attachment" | "inline" = "attachment") {
  const CHUNK = 1 << 20;
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      if (i >= bytes.length) return c.close();
      c.enqueue(bytes.subarray(i, i + CHUNK));
      i += CHUNK;
    },
  });
  const ascii = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "");
  return new Response(body, {
    headers: {
      "content-type": "application/pdf",
      "content-length": String(bytes.length),
      "content-disposition": `${disposition}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
}
