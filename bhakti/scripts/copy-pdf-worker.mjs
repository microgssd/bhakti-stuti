// The in-browser book reader (components/books/BookReader.tsx) loads pdf.js's worker from /pdfjs/. Copy it from the
// installed package at build time so the worker always matches the library version exactly.
import fs from "node:fs";
fs.mkdirSync("public/pdfjs", { recursive: true });
fs.copyFileSync("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/pdfjs/pdf.worker.min.mjs");
console.log("pdf.js worker copied");
