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

## Google login, admin and ₹199 membership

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

### 3. Razorpay (₹199/month)
1. Activate your Razorpay account (KYC). Subscriptions must be enabled; ask Razorpay support if the menu is missing.
2. **Subscriptions → Plans → Create plan**: Monthly, every 1 month, ₹199. Copy the plan ID (`plan_...`).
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
- **Shree AI · 50 questions a day** (`SHREE_AI_MEMBER_DAILY`). Free accounts get `SHREE_AI_FREE_DAILY` (5); visitors who aren't signed in get `SHREE_AI_GUEST_DAILY` (3); all non-member questions from one network share `SHREE_AI_NETWORK_DAILY` (25).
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
