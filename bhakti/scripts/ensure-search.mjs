// Builds data/search-index.json if it doesn't exist yet (used before `npm run dev` / `npm start`).
import fs from "node:fs";
import path from "node:path";
if (!fs.existsSync(path.join(process.cwd(), "data", "search-index.json"))) {
  await import("./build-search.mjs");
}
