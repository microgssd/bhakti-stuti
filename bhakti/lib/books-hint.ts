/** Download allowance shown in the shop (client-safe copy of lib/pdf-shop MAX_DOWNLOADS; both read PDF_MAX_DOWNLOADS). */
export const MAX_DOWNLOADS_HINT = Math.max(1, Number(process.env.NEXT_PUBLIC_PDF_MAX_DOWNLOADS ?? 20) || 20);
