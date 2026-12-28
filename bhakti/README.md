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
- **Shop**: Bhakti-Stuti's own PDF books, paid with Razorpay on the site (managed in Admin → PDF books). To switch to a new Razorpay account, change `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_PLAN_ID` and `RAZORPAY_WEBHOOK_SECRET` in Vercel.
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

## Google login, admin and ₹99 membership

Everything here switches on only when the Supabase variables are set. Without them the site works exactly as before, with no sign-in button.

### 1. Supabase (accounts and database), about 10 minutes
1. Create a free project at https://supabase.com. Choose the Mumbai region.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` → **Run**. This creates the `profiles`, `payments` and `ai_usage` tables and the private `member-pdfs` storage bucket.
3. **Project Settings → API**: copy the Project URL, the `anon` key and the `service_role` key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...     (secret: never share it, never put it in client code)
   ADMIN_EMAILS=your.gmail@gmail.com
   ```

### 2. Google sign-in
1. Google Cloud Console → **APIs & Services → OAuth consent screen**: set it up as External, with the app name Bhakti-Stuti and your logo and support email.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - Authorised redirect URI: `https://xxxx.supabase.co/auth/v1/callback` (shown in Supabase under Authentication → Providers → Google).
3. Copy the Client ID and Secret into **Supabase → Authentication → Providers → Google** and turn it on.
4. **Supabase → Authentication → URL Configuration**:
   - Site URL: `https://your-domain`
   - Redirect URLs: add `http://localhost:3000/**` and `https://your-domain/**`

### 3. Razorpay (₹99/month)
1. Activate your Razorpay account (KYC). Subscriptions must be enabled; ask Razorpay support if the menu is missing.
2. **Subscriptions → Plans → Create plan**: Monthly, every 1 month, ₹99. Copy the plan ID (`plan_...`).
3. **Account & Settings → API Keys**: generate keys. Start with **Test mode** keys.
4. **Account & Settings → Webhooks → Add**:
   - URL: `https://your-domain/api/razorpay/webhook`
   - Secret: any long random string
   - Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.halted`, `subscription.completed`, `subscription.paused`
5. `.env.local` (and Vercel → Settings → Environment Variables):
   ```
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   RAZORPAY_PLAN_ID=plan_...
   RAZORPAY_WEBHOOK_SECRET=the-same-random-string
   ```
   Webhooks can't reach `localhost`. Locally, a payment activates membership straight away through the checkout signature check. The webhook keeps it renewed once deployed.

### What members get
- **Shree AI · 20 questions a day monthly, 30 yearly or lifetime** (`lib/limits.ts`). Free accounts get `SHREE_AI_FREE_DAILY` (5); visitors who aren't signed in get `SHREE_AI_GUEST_DAILY` (3); all non-member questions from one network share `SHREE_AI_NETWORK_DAILY` (25).
- **Free PDFs.** Upload each PDF to Supabase **Storage → member-pdfs**, named as in `memberFile` in `data/products.json` (e.g. `home-vastu-guide.pdf`). Members get a 2-minute download link; everyone else is sent to the membership page.
- **Members-only content.** Add articles to `data/members.json`. They appear at `/members`.
- The site stays **ad-free for everyone**. The membership page says so.

### Admin
Sign in with an email listed in `ADMIN_EMAILS`, then open `/en/admin` (or use **Account menu → Admin**). It shows:
- total, member, new and active user counts, and this month's revenue
- top countries
- a searchable user list with IP address and approximate city/region/country
- a CSV export

Location comes from Vercel's free IP headers, so it is blank on localhost. Everyone else gets a "not found" page there.

**Privacy:** fill in `[CONTACT EMAIL]` in `app/[lang]/privacy/page.tsx`. Storing IP addresses is personal data under India's DPDP Act, so keep the privacy page accurate.

## Shree AI on the live site (Vercel)

If Shree AI works on your PC but not on the live site:

1. **localhost URLs don't work live.** `SHREE_AI_BASE_URL=http://localhost:…` (FreeLLMAPI on your PC) can only be reached from your PC. On Vercel use a hosted provider — `ANTHROPIC_API_KEY`, or the 100millionseek / OpenRouter block in `.env.example`.
2. **Every variable must be added in Vercel → Project → Settings → Environment Variables** (Production ticked). `.env.local` is never uploaded.
3. **Redeploy after changing variables** — running deployments keep the old values.
4. **Check it from the server:** open `/en/admin` (signed in with an `ADMIN_EMAILS` address) — the "Shree AI · live server check" box shows the provider, model, masked key and a real test call. Without login, set `SHREE_AI_STATUS_KEY=some-secret` and open `/api/shree/status?key=some-secret`.

Quotes or spaces around values in the Vercel dashboard are now ignored automatically, and the check warns about them.

## Bhajan playlists

`data/playlists.json` — each entry plays an exact list of YouTube video IDs (`videos`), so nothing unexpected plays. The Hanuman Chalisa page uses the `chalisa` entry (T-Series: Hariharan/Gulshan Kumar, then Hari Om Sharan). A video that can't be embedded is skipped automatically.

## Daily word and Today's Sloka

The home page changes at midnight India time: `data/daily-words.json` (40 words, with meaning and a thought in English/Hindi/Bengali) and a 44-verse Gita rotation in `lib/content.ts` (`DAILY`). Those 44 verses now have Hindi and Bengali meanings (machine-drafted — marked for review on the verse page).

## PDF books — managed in Supabase

The PDFs are sold and delivered by the site itself. Everything is controlled from **/en/admin/pdfs** (admins only):

| To… | Do this |
|---|---|
| Add a book | **+ Add a book** → names (EN/HI/BN), description, price, Save |
| Upload or update a language | In the book's table, **Upload PDF** / **Replace PDF** next to the language. Buyers get the new version at their next download. |
| Change the price | **Edit** → Price → Save (affects new orders only) |
| Take a book off the shop | **Hide** (keeps orders and files). **Delete** works only for books that were never sold. |
| Remove one language | **Remove** next to it |
| Cover image | **Add cover** under the book (JPG/PNG/WebP) |

A book shows in the shop once it has at least one PDF. Members download any language free when "Free for members" is ticked.

**How a sale works:** buyer picks language → Razorpay Checkout → `/api/shop/verify` checks the signature **and** asks Razorpay that the payment was captured for that order → download unlocked. The `order.paid` webhook does the same, so a buyer who closes the tab still gets the order marked paid. Download links (`/api/shop/download?t=…`) are personal, open the file through a 5-minute signed link, and work up to `PDF_MAX_DOWNLOADS` times. Signed-in buyers find them under **My PDFs**; with Brevo configured the link is also emailed.

**Supabase setup (once):** SQL Editor → run `supabase/schema.sql`, then `supabase/pdf-catalog.sql`, then (optional) `supabase/seed-pdf-books.sql`.

**Razorpay webhook events:** `subscription.authenticated`, `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`, `subscription.paused`, `order.paid`.

**Membership rules:** access is extended only by a charge Razorpay reports as captured (checked with Razorpay's API on checkout, and on `subscription.charged`). Halted → access ends after `MEMBERSHIP_GRACE_DAYS`. Cancelled/completed/paused → access kept until the paid period ends.

## Ramayana editions

| Edition | Data | Source and licence |
|---|---|---|
| English (Griffith) | `data/ramayana/<kanda>.json` | Griffith 1870–74, public domain |
| Sanskrit (Valmiki, every sarga) | `data/ramayana/sa/<kanda>.json` — 645 sargas, 23,578 shlokas | Sanskrit Wikisource transcription, **CC BY-SA 4.0**, via csy20/valmiki-ramayana. Keep the credit line. |
| Hindi · Ramcharitmanas (Tulsidas, Awadhi) | `data/ramayana/manas/<kanda>.json` — 1,074 dohas | WirelessAlien/Ramcharitmanas, Unlicense (public domain) |
| Bengali · Krittibasi | `data/ramayana/krittibas.json` | Add with `npm run import:krittibas -- file.txt` (public-domain edition only) |

Readers start in their language's edition (Hindi → Manas, Bengali → Krittibasi once added, English → Griffith) and switch with the "Read in" bar. Rebuild the data with
`node scripts/import-valmiki-sa.mjs <valmiki-ramayana>/data` and `node scripts/import-manas.mjs <Ramcharitmanas>/main/data/verses`.
Shree AI can explain a sarga (`VAL kanda.sarga`) or a Manas doha (`RCM kanda.doha`) in place.

## Orders, Sale IDs and buyer-stamped PDFs

- Run `supabase/pdf-order-records.sql` once (already applied to the live project). It adds Sale ID, Customer ID, phone, payment method, product name and Razorpay fee/GST to `pdf_orders`.
- When Razorpay confirms a payment, the order gets a Sale ID (`BS-YYMMDD-XXXXXX`, India date) and a Customer ID (`C-XXXXXXXX`, the same for every purchase by the same email).
- Every download (`/api/shop/download`, `/api/members/pdf`) makes the buyer's own copy in memory, with "Licensed to <email> · Sale <id> · <date>" at the foot of every page, and sends it straight to them. Stamped copies are never stored. Only the master file lives in the private `pdfs` bucket.
- Admin → Orders (`/en/admin/orders`): search by Sale ID, Customer ID, email, phone, name, book or Razorpay ID; 20 per page; "Download Excel" for any month (India time) or all time.
- Master PDFs carry a faint diagonal "Bhakti Stuti" on every page. The PDF builder adds it automatically (`watermark.py`).


## Member features

Run `supabase/member-features.sql` once. Every table is server-only (RLS on, no policies, no rights for the public roles); the browser only talks to `/api/practice/*` and `/api/shree/*`, which check the session, the membership (from `member_until` in the database) and that the request came from this site.

| Feature | Where | Limits |
|---|---|---|
| Japa counter, streak, lifetime malas | `/japa` (free on-device; members synced) | batches ≤ 5,000, ≤ 1,00,000 a day, only today/yesterday |
| Mark read, bookmark, private note, listen | Gita and Ramayana pages | 3,000 marks, 300 notes (2,000 chars) |
| Guided paths + certificate | `/practice` | day n opens n−1 days after the start; certificate only after every day is ticked; public verify page `/certificate/<id>` |
| Vrat & family reminders | `/practice` | email the evening before (Vercel Cron, `CRON_SECRET`), ≤ `REMINDER_DAILY_CAP` a day, one-click unsubscribe |
| Family tithi calendar | `/practice` | 30 dates; next date worked out once a year |
| Saved Shree AI chats | `/ask?thread=` | newest 20, kept 90 days, ≤ 36 KB each |
| Sadhana plan | `/practice` | 3 a month, counts as 2 questions |
| Vastu check | `/practice/vastu` | 5 a day, counts as 2 questions |
| Festival kits | `/festivals` | dates public; samagri and steps for members |
| Member PDFs | `/members` | every book with "members included" (new books default to included) |

Every member write also counts against `MEMBER_WRITE_BUDGET` (1,500 a day). A monthly job (`member-data-cleanup`) removes chats older than 90 days, japa days older than 400 days (lifetime totals stay) and checkouts left unpaid for 30 days.

**Vercel:** add `CRON_SECRET` (and optionally `REMINDER_SECRET`) as Secret environment variables; `vercel.json` schedules the reminder job. Brevo (`BREVO_API_KEY`, `BREVO_SENDER_EMAIL`) must be set for emails.

## Vrat sankalp tracker

Run `supabase/sankalp.sql` once (table `vrat_sankalps`, server-only like the other member tables).

- Public pages: `/vrat` (list) and `/vrat/<slug>` — about, katha, vidhi, food, udyapan in EN/HI/BN. Content is in `lib/vrats.ts` (written for Bhakti-Stuti; mantras traditional).
- Members: take a sankalp (count, city, tradition for Ekadashi, private wish) → `/sankalp/<id>` tracker with pro tips, udyapan and certificate.
- Dates: weekly vrats by weekday; Ekadashi from the panchang for the member's city and tradition; Sawan Somvar = Mondays of purnimanta Shravan for the city.
- Rules: a day can be marked on the day and up to 7 days later, never ahead; skipped days don't count and extend the grid; at most 5 active and 40 total sankalps; stopped ones are removed after 180 days.
- Reminders: the evening email includes tomorrow's sankalp days when "My sankalps" is ticked in reminder settings.

## Vidhi (puja guides) — added Dec 2026

- `/[lang]/vidhi` — 55 vidhis in 6 groups (foundations, weekly & monthly, Bengali pujas, festivals, life events, ancestors), with search and category chips.
- `/[lang]/vidhi/[slug]` — banner art, next date for the visitor's city, samagri with icons, step-by-step guide with mantras (Roman for English, Bengali script for Bengali), bhog, do's and don'ts, related links.
- **Members only** (marked with the gold ★ badge): Puja mode (`/[lang]/vidhi/[slug]/mode`, checked on the server), a tickable samagri checklist with WhatsApp sharing, and pro tips.
- Content lives in `lib/vidhi/` (`data-a…d.ts`, shared `samagri.ts` and `common.ts` steps, `translit.ts`). All text is written for Bhakti-Stuti; mantras are traditional.
- Dates: `nextDate()` in `lib/vidhi/index.ts` (tithi + key time, Ekadashi, weekly, and Sankranti by the sun's sidereal ingress). New key time `pratah` (first third of the day) is used for Navratri ghatasthapana.

## Site-wide additions

- `components/MemberPitch.tsx` — a "become a member" card on every page for signed-in non-members, with benefits for the page they are on (hidden on membership/admin/practice pages).
- `components/MobileTabBar.tsx` — phone bottom bar (Home, Vidhi, Panchang, Vrat, Shree AI) and a marigold toran under the header.
- Homepage: upcoming puja guides, an "Explore" grid of every section, a Vastu glimpse and PDF books, each linking to its page.
- Shop: jewellery removed; PDF books only, with a filter by language.

## Admin → PDF books

- Add any number of books; upload one PDF per language in 15 languages (EN, HI, Hinglish, BN, OR, TA, TE, MR, GU, KN, ML, PA, AS, NE, SA) and give each an optional edition label ("Large print", "2nd edition").
- Delete: a book never sold is deleted with its files; a sold book is archived (hidden) so past buyers keep their downloads. Archived books can be restored.
- Database change for this: `supabase/vidhi-pdf-variants.sql` (already applied to the live project).

## Ramayana vector paintings — added Dec 2026

- 645 original vector paintings, one for every Valmiki sarga of all 7 kandas: `ramayana/<kanda>/NNN.svg` in the Supabase `art` bucket (1200×700, sharp at any size), with small WebP versions for chapter lists in `thumb/NNN.webp`.
- `data/ramayana/vectors.json` holds each sarga's picture title, and a map from Griffith's English canto numbers to sarga numbers for the kandas where the two numberings differ (Aranya, Sundara, Yuddha). `ramayanaImage(kanda, n, "sa" | "en")` in `lib/content.ts` picks the right picture.
- `data/ramayana/images-bala.json` (old Bala Kanda photos) is no longer used and can be deleted.
- The source that draws the pictures (characters, settings, one-line scene per sarga) is in `tools/ramayana-art/`. To redraw: `python3 build.py <kanda>` there, then upload the new `svg/<kanda>/*.svg` (see “Where the paintings live”).

## Mahabharata vector paintings — added Dec 2026

- 2,101 original vector paintings, one for every section of all 18 parvas (Ganguli numbering): `mahabharata/<parva>/NNN.svg` in the Supabase `art` bucket (1200×700) plus list thumbnails in `thumb/NNN.webp`. About 139 MB on disk; each SVG is ~70 KB but ~9 KB gzipped as served.
- `data/mahabharata/vectors.json` holds each section's picture title; `mahabharataImage(parva, n)` in `lib/content.ts` returns it. The section page shows the picture under the heading; the parva page shows a thumbnail and title per section.
- About 50 famous sections are hand-composed (`overrides.py`: the dice game, Draupadi's disrobing, the Gita, the Vishvarupa, Bhishma on the arrow bed, Abhimanyu, Karna's death, the great journey…). The rest are composed automatically from who speaks and is named in the section, and what kind of scene it is (battle, court, forest, grief, river, mountain, sacrifice). Heroes who have already fallen are kept out of later battle scenes.
- Source: `tools/mahabharata-art/`. To redraw: `PYTHONHASHSEED=0 python3 buildmb.py`, `python3 thumbs.py`, then upload the new files (see “Where the paintings live”). Keep `PYTHONHASHSEED=0` so the same pictures come out each time. Change any section by adding it to `overrides.py`.

## Where the paintings live — Supabase Storage (Dec 2026)

The 645 Ramayana and 2,101 Mahabharata paintings (about 180 MB, 5,500 files) are **not** in the code package or the repo. They are served from the public Storage bucket `art` of your Supabase project:

`<NEXT_PUBLIC_SUPABASE_URL>/storage/v1/object/public/art/<ramayana|mahabharata>/<book>/NNN.svg` and `.../thumb/NNN.webp`

**One-time upload (from your computer):**
1. Unzip `bhakti-art-images.zip` anywhere, e.g. `D:\bhakti-art` (it holds `ramayana\` and `mahabharata\`).
2. Make sure `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. In the project folder run `npm run upload:art -- D:\bhakti-art`.

The script creates the bucket (public read, SVG/WebP only, 2 MB per file), uploads with the right content types and a 30-day cache, skips files already uploaded (run it again if it is interrupted), and checks one file at the end. The service-role key is only used by this script on your machine — never put it in a `NEXT_PUBLIC_*` variable.

The bucket is public on purpose: these are free pictures shown to every visitor. It is separate from the private `member-pdfs` bucket, whose rules are unchanged.

**After redrawing pictures** (`tools/ramayana-art`, `tools/mahabharata-art`): copy the new files into the same folder layout, run `npm run upload:art -- <folder> --force`, then set `NEXT_PUBLIC_ART_VERSION` to a new value in Vercel so browsers fetch the new pictures.

**Serving locally instead:** put the folders in `public/img/` and set `NEXT_PUBLIC_ART_BASE_URL=/img`. `public/img/ramayana/` and `public/img/mahabharata/` are in `.gitignore`.

## Device limit (Dec 2026)

- Free accounts can be signed in on **1 device** at a time; members on **3** (admins 10). Change with `DEVICE_LIMIT_FREE` / `DEVICE_LIMIT_MEMBER` in Vercel.
- Each browser gets a random id in the httpOnly cookie `bs_device`. `public.user_devices` (migration `supabase/user-devices.sql`, already applied) lists each account's devices; only the server can read or write it (RLS on, no policies).
- `currentUser()` returns the visitor only when this browser is one of the account's devices, so every members-only feature follows the limit automatically. `sessionUser()` is the raw Google session, used only by `/api/me`, `/api/devices` and sign-out.
- A browser is registered at Google sign-in or on its first `/api/me` call when there is room. Over the limit, the header shows "Device limit reached" and `/[lang]/devices` lets the person remove another device. Signing out frees the device's place. When membership ends, the least recently used extra devices are removed.

## Festival kits & calendar (Dec 2026)

- `/[lang]/festivals?city=…&from=YYYY-MM-DD&to=YYYY-MM-DD` shows a month calendar of every festival in the range (up to 13 months) and a kit for each one: about, dates and tithi window, and for members samagri, steps with mantras, bhog, dos and don'ts and tips.
- Kits come from the dated festival, Bengali and ancestor vidhis (`lib/vidhi`) plus `lib/festival-kits-extra.ts` (Chaitra Navratri, Hanuman Jayanti, Durga Puja, Vijayadashami, Guru Purnima, Rath Yatra, Poila Baishakh). Multi-day festivals are set in `SPAN` in `lib/festival-kits.ts`.

## Ramayana: Dutt's English edition (Dec 2026)

- A second, complete English edition: Manmatha Nath Dutt's prose translation (Calcutta, 1891–94, public domain), all seven kandas, 658 sections — including the cantos Griffith left out and the whole Uttara Kanda. Text taken from Pustakālaya's "Classics in Translation" edition.
- Data: `data/ramayana/dutt/<kanda>.json` — each section has `sargas` (the Valmiki sargas it matches; empty for passages that are not in the Sanskrit edition here) and `art` (`NNN` = that sarga's painting, `xNNN` = a painting drawn for an extra section).
- Pages: `/[lang]/ramayana/<kanda>?ed=dutt` and `/[lang]/ramayana/<kanda>/dutt/<n>`. Griffith's omitted cantos now link to Dutt's text of the same passage. Shree AI can cite Dutt as `DUTT <book>.<n>`.
- Dutt's sections are numbered in order here; a few of the site's printed labels had OCR errors, and Bala 42 contains sargas 42–43 together.
- How sections were matched to sargas: `tools/ramayana-art/dutt/` (names in Dutt's English against the Sanskrit, plus Griffith's English where the numbering is known; hand fixes listed in the README of that folder's scripts).
- New pictures: 15 for Dutt-only sections (Aranya 57, Yuddha 88 and 107, Uttara 24–28, 42–45, 69–71), plus redrawn Yuddha sargas 108–127 and Uttara 59, whose earlier pictures were one sarga off. Upload them with `npm run upload:art -- <folder> --force`.

## Gyan Pariksha (quiz, ranks, badges) and japa medals

- **Ranks:** 9 ranks × 5 tests × 10 questions (450 questions in English, Hindi and Bengali), from Jijnasu to Brahmarshi. Pass mark 7/10; each test opens the next. A failed test can be retried after 5 minutes.
- **Free vs members:** ranks 1–3 are free for signed-in users; ranks 4–9 need membership.
- **Badges:** rank badges are SVG (`components/RankBadge.tsx`), with no images to host. They show on `/profile`, `/pariksha` and the homepage teaser.
- **Japa:** japa now saves for every signed-in account. There are 7 japa medals (1 mala, 7/21/40-day streaks, 108 malas, 1,008 malas, sava lakh); the first two are free.
- **Japa reminder (members):** turn on "Daily japa" under My practice → Reminders. The evening email is sent only on days with no japa yet.
- **Leaderboard:** shows first name + last initial only; anyone can hide themselves.
- **Where the data lives:** questions live only in Supabase (`quiz_questions`, RLS on, no client access). Tests are served shuffled with a signed token, and scoring happens on the server.

**Setup (once):**
1. Apply `supabase/gyan-pariksha.sql` (already applied on the live project).
2. Load the questions: `npm run seed:quiz` (uses `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`). Or paste `supabase/quiz/seed.sql` into the SQL Editor.
3. Optional: set `QUIZ_SECRET` in Vercel (any long random string) to sign test tokens. If it isn't set, a key derived from the service-role key is used.

**Editing questions:**
1. Edit `supabase/quiz/src/r1.json` … `r9.json`. Write the correct option first; the build script shuffles them.
2. Run `python3 scripts/quiz-build.py supabase/quiz/seed.sql`. It checks all three languages: matching numbers, script, no duplicates.
3. Run `npm run seed:quiz`.

## Katha: children's stories

- **What's there:** 32 picture stories in five groups: boons and avatars, Ramayana, Mahabharata heroes, child devotees, Ganesha and Krishna. Each has 6 pages with a painting and a "What this story teaches" line, in English, Hindi and Bengali.
- **Pages:**
  - `/katha` is the library.
  - `/katha/<slug>` is the reader: one page at a time, bigger-text toggle, all-pages view.
- **Free and paid:** stories are free to read. Members also get read-aloud (the device's own voice) and a printable storybook (print view with one page per sheet).
- **Where the data lives:** text is in Supabase (`katha_stories`, RLS on, read by the server only, cached for 1 hour). Paintings are in the `art` bucket at `katha/<slug>/NNN.svg` with `thumb/NNN.webp`. Pictures you upload from the admin go to `katha/<slug>/custom/`.
- **Sources:** retold in our own words for children. Two well-loved tales are later traditions rather than Valmiki's text, and the stories say so: the squirrel at Rama Setu, and Shabari tasting the berries.

**Setup (once):**
1. The table is already created on the live project; `supabase/katha.sql` has the same SQL.
2. Run `npm run seed:katha` to load the stories (or `npm run seed` for quiz + stories). It only **adds** stories that are not in the database yet, so it never overwrites fixes you made in the admin. `npm run seed:katha -- --force` overwrites every story with the files.
3. Upload the paintings: unzip `bhakti-katha-art.zip` (first 12) and `bhakti-katha-art-2.zip` (20 more) into one folder and run `npm run upload:art -- <that folder>`. The folder must contain `katha/`.

**Editing stories — Admin → Stories (`/admin/stories`):**
- Fix any word in English, Hindi or Bengali: title, summary, lesson and every page.
- Upload your own picture for any page (JPG, PNG, WebP or SVG, up to 3 MB), or set "No picture". Pages keep their pictures when you move them up or down.
- Add or remove pages, change the group, order, age and reading time.
- "Shown / hidden" takes a story off the site without deleting it. Delete removes it for good (and any pictures you uploaded for it).
- Changes show on the site within a few seconds.

**Adding a story with painted pictures (developer route):**
1. Write `supabase/katha/src/<slug>.json`, then run `python3 scripts/katha-build.py`, which checks all three languages.
2. Add picture specs in `tools/katha-art/specs2.py` and render them with `tools/katha-art/kart2.py`. It needs the epic engine in `tools/mahabharata-art`.
3. Upload the art, then run `npm run seed:katha`.
Or simply click "New story" in the admin and upload your own pictures.

## Big texts moved to Supabase (Dec 2026)

The Ramayana and Mahabharata texts (`data/ramayana/`, `data/mahabharata/`, about 30 MB) and the 12 MB search index are no longer in the package.

- The texts live in the private Storage bucket `content`, with a `manifest.json` checklist.
- Every build (and `npm run dev`) downloads them first (`scripts/fetch-data.mjs`), checking each file, then builds the search index (`scripts/build-search.mjs`).
- Pages are still built from files, so visitors never wait on the database.
- Uploading: `npm run upload:data -- <folder that has data/ramayana and data/mahabharata>`. Run it again whenever you change those texts.
- Vercel needs `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set (already the case for login and payments). Without the texts in the bucket, the build stops with a clear message.

## Fast server functions (Dec 2026)

After every build, `scripts/trim-traces.mjs` (npm `postbuild`) keeps the big texts only in the server functions that read them:
- The Ramayana pages get `data/ramayana`.
- The Mahabharata pages get `data/mahabharata`.
- Shree AI gets both texts plus the search index.

Every other function is now about 2–3 MB instead of about 45 MB, so it starts faster on Vercel. If you add a new page that reads the epic texts on the server, add its route to the list at the top of that script.

## Faster Ramayana, Mahabharata and Vrat pages (Dec 2026)

- **Server in Mumbai:** `vercel.json` sets `"regions": ["bom1"]`, next to the Supabase database (`ap-south-1`).
- **Chapters cached on the CDN:** every Ramayana/Mahabharata chapter is built on its first visit, then served from Vercel's CDN for a week (and rebuilt on every deploy).
- **Pre-built at deploy:** the 18 parva lists and 7 kanda pages, in 3 languages.
- **Edition links:** `?ed=`, `?view=` and `?s=` links on kanda pages are rewritten by `middleware.ts` to `/<lang>/ramayana/<kanda>/v/<ed>(/<s>)`, so they are cached too. Old links still work.
- **Vrat pages:** fully static. The sankalp box and pro tips load in the browser from `/api/vrat-me`, with a parchment skeleton while they load.
