# Bhakti-Stuti — Gita, Ramayana, Mahabharata, Ekadashi, Vastu & Shree AI

Next.js 14 (App Router) web app in English, हिंदी and বাংলা.

- **Bhagavad Gita**: 18 chapters, 700 verses, with Sanskrit, transliteration and meaning (2,100+ pages generated at build time)
- **Ramayana**: Griffith's English verse translation (Bala to Yuddha Kanda) + Sanskrit text for the first five kandas
- **Mahabharata**: Ganguli's complete English translation, all 18 parvas
- **Hanuman Chalisa**: Awadhi text with English meaning
- **Ekadashi calendar**: calculated from real sunrise and moon positions for 14 cities, Smarta and Vaishnava rules, parana windows
- **Vastu**: interactive direction map, room guides, PDF store placeholders
- **Shree AI**: answers questions in the user's language, citing the exact verses it used
- **Purnima & Amavasya**: next dates on the home page and calendar; one-tap **calendar reminders** (.ics file for the next 12 months, alert the evening before) for Ekadashi, Purnima and Amavasya
- **Shop**: PDF guides and jewellery, each "Buy" button opens the product on purnotashaj.shop (with utm tracking)
- **Mobile app — coming soon** band on the home page
- **First-visit language picker** (English / हिंदी / বাংলা); the choice is remembered and can be changed from the header
- Fully responsive: menu button, stacked layouts and 2-column shop grid on phones

## Run it

```bash
npm install
cp .env.example .env.local      # put your ANTHROPIC_API_KEY here
npm run dev                     # http://localhost:3000
```

`npm run build` also rebuilds the Shree AI search index (`data/search-index.json`) before compiling.

## Deploy (Vercel)

1. Push this folder to a GitHub repo and import it in Vercel.
2. Add `ANTHROPIC_API_KEY` in Project → Settings → Environment Variables.
3. Deploy. No database is needed: all scripture content ships as JSON in `data/`.

## How Shree AI works (`app/api/shree/route.ts`)

1. A fast model (Haiku) turns the question, in any language, into English search keywords.
2. The keywords are searched in a local index of every Gita verse, Ramayana canto, Mahabharata section, Vastu entry and Chalisa line (MiniSearch, no embeddings service needed). Direct references like "2.47" are looked up exactly. Ekadashi questions get the calculated dates for the visitor's city.
3. The main model (Sonnet) answers **only** from those passages, citing them as `[[BG 2.47]]`.
4. The browser turns each citation into a link and shows the cited verses underneath. Citations that weren't in the retrieved passages are dropped, so a made-up verse number can never appear as a link.

Built-in protections: 20 questions per visitor per hour (`SHREE_AI_RATE_LIMIT`), answers to repeated questions cached for 24 hours, 600-character question limit. Models can be changed with `SHREE_AI_MODEL` / `SHREE_AI_FAST_MODEL`.

## Bhajan playlists

`/bhajan` lists devotional YouTube playlists; the player at the bottom of the screen keeps playing while visitors move between pages (it uses the official YouTube IFrame API, so the 200×200 player stays visible as YouTube's terms require; ads and availability are up to YouTube). The home page suggests a playlist for the day of the week (Mon Shiv, Tue/Sat Hanuman, Wed Ganesh, Thu Krishna, Fri Devi, Sun Ram/Aarti), and the Chalisa page has a Hanuman play button.

Playlists live in `data/playlists.json` — `list` is the ID after `list=` in a YouTube link. Every included playlist was checked with YouTube's oEmbed lookup (title + owning channel):

| Playlist | Channel |
|---|---|
| Hanuman Bhajans By Hari Om Sharan | T-Series Bhakti Sagar |
| Top Shiv Bhajans | T-Series Bhakti Sagar |
| Morning Shiv Bhajans | T-Series Bhakti Sagar |
| Classic Ganesh Bhajans | T-Series Bhakti Sagar |
| Mata Ki Bhetein By Narendra Chanchal | T-Series Bhakti Sagar |
| Krishna Bhajans | ISKCON Bangalore |
| Ram Ji ke Bhajan | Ambey Bhakti |
| Best Aarti collection | Ambey Bhakti |
| Bhagavad Gita in Sanskrit [Complete] | sacredverses |
| Dayamoyee Maa · Shyama Sangeet | Angel Bengali Songs |
| Krishna Krishna Boliye (Bengali) | Atlantis Music |

If a video in a playlist can't be embedded, the player skips to the next one automatically.

## Managing the shop

Edit `data/products.json`:

- `price`: number in rupees (`null` shows ₹[PRICE])
- `image`: put the file in `public/products/` and write `"/products/your-file.jpg"`
- `url`: the product's page on purnotashaj.shop
- `category`: `"pdf"` or `"jewelry"`; `tags: ["vastu"]` also shows a PDF on the Vastu page, `["ekadashi"]` on the calendar page
- `name` / `desc`: give `en`, `hi` and `bn`

## Adding your own translations

```bash
npm run import:translations -- gita hi my-hindi-gita.txt
npm run import:translations -- chalisa bn chalisa-bangla.csv
npm run import:translations -- ramayana hi sundara-hindi.txt
npm run import:translations -- mahabharata bn udyoga.json
```

Each line (or CSV row / JSON key) starts with the reference: Gita `2.47`, Chalisa `1`–`40` (`d1`, `d2` opening dohas, `d3` closing), Ramayana `book.canto` (`5.15`), Mahabharata `book.section` (`5.33`). Hindi/Bengali digits work too (`२.४७`). Text can run over several lines until the next reference. Pages switch to the translation automatically; anything not yet translated shows English with a notice.

## Hindi and Bangla verse meanings

The Gita dataset is English only. Draft Hindi and Bangla meanings with:

```bash
ANTHROPIC_API_KEY=... npm run translate:gita        # all chapters (resumable)
ANTHROPIC_API_KEY=... npm run translate:gita -- 2   # one chapter
```

Drafts are translated from the Sanskrit and stored with `origin: "generated"`, so verse pages show a **"needs review"** badge. After a reviewer checks a verse, set its `origin` to `"human"` in `data/gita/ch-XX.json` and the badge disappears. Until a verse has a translation, the page shows English with a notice.

## Content sources and licences

| Content | Source | Status |
|---|---|---|
| Gita Sanskrit + transliteration | anvaya-gita | Public domain |
| Gita English | anvaya-gita (cancelei-org) | CC0. **All 700 are unreviewed machine drafts** — known errors e.g. 2.46, 2.47, 6.5 |
| Ramayana English | Ralph T. H. Griffith (1870–74), via ramayana-online.github.io | Public domain. 21 cantos that site filled with GPT-generated verse were **excluded** and are shown as "not in Griffith's translation". Uttara Kanda is not included |
| Ramayana Sanskrit | cltk/sanskrit_parallel_gitasupersite (Bala–Sundara Kanda) | Repo labels it public domain; it was scraped from IIT Kanpur's Valmiki site. No sarga numbers, so verses are numbered per kanda |
| Mahabharata English | K. M. Ganguli (1883–96), via rahulnyk/mahabharata | Public domain. Drona Parva has 196 of Ganguli's sections (a few headings missing in the source) |
| Hanuman Chalisa | Tulsidas (16th c.) | Public domain. English meanings written for this site — please review |
| Vastu text | Written for this site | Yours |

The original import script is in `scripts/import/import_all.py`.

## Ekadashi accuracy

`lib/panchang.ts` uses astronomy-engine (MIT). The 2026 New Delhi Smarta dates were checked against Drik Panchang: all 24 dates match, and parana times match to within a minute on the days checked. Vaishnava dates use the dashami-viddha (arunodaya) rule and may still differ from ISKCON's GCAL in rare cases. The page tells visitors to confirm with their local panchang.

## Still to do before launch

- Run `translate:gita` and have someone review the Hindi/Bangla (and fix the English drafts).
- Connect a payment provider (e.g. Razorpay) for the Vastu/Ekadashi PDFs — buttons are disabled placeholders with `₹[PRICE]`.
- Add audio for verses / Chalisa if you want the play buttons from the designs.
- Mahabharata Sanskrit: on hold until BORI permission or a clean public-domain edition.

## Krittibasi Ramayan (Bangla)

The Krittibasi Ramayan has its own structure (palas), so it is shown as a separate **কৃত্তিবাসী (বাংলা)** view in each kanda, not mixed into Griffith's cantos. Put the text in a UTF-8 `.txt` file:

```
# আদিকাণ্ড
## (section / pala title)
...poem lines...
# অযোধ্যাকাণ্ড
...
```

Then run `npm run import:krittibas -- path/to/krittibas.txt` and restart. Kandas without `##` headings are split into sections of 40 lines. Importing again replaces only the kandas in the new file.

## Shree AI on every page

"Explain with Shree AI" buttons on Gita verses, Ramayana cantos, Mahabharata sections, Chalisa chaupais, the Vastu compass and the home page open the answer in place. The page sends its own passage (`refs`, e.g. `RAM 5.15`) so it is always the first source.
