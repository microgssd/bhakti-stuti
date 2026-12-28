# Membership on every platform (app 1.10.0 · website v36)

Three plans, one membership. Since December 2026 they are sold **only in the app, through Google Play**; the website
column applies only if `membership` is switched on in `lib/switches.ts` (then first make a new ₹99 plan in Razorpay
and put its id in Vercel: the old plan still charges ₹199).

| Plan | Website | Android app | iPhone app |
|---|---|---|---|
| Monthly ₹99 | Razorpay subscription | Google Play subscription `bhakti_membership` | App Store subscription `bhakti_membership` |
| Yearly ₹799 | not sold | the same subscription, base plan `yearly` | App Store subscription `bhakti_membership_yearly` |
| Lifetime ₹1,999 | Razorpay one-time order | Google Play one-time product `bhakti_lifetime` | App Store non-consumable `bhakti_lifetime` |

Whatever is bought, wherever, the server checks the payment with Razorpay, Google or Apple and writes the
same `profiles.member_until` (Lifetime: 31 Dec 2999, status `lifetime`). Sign in with the same account and
membership is the same on the website, Android and iPhone.

**Upgrading to Lifetime** stops the monthly plan automatically on the website (Razorpay) and Google Play. Apple
lets no one but the person cancel an App Store subscription, so the app and website show a clear "cancel it in
the App Store" step for them.

## Already live on Supabase

- Tables `store_subscriptions` and `membership_purchases` (RLS on, no client access).
- Database functions `grant_lifetime` / `revoke_lifetime` (service role only), used by the website and the apps.
- `app-api` v12: `POST /membership/purchase {store: google|apple, token, productId}` for monthly and Lifetime;
  `/me` returns `membership_source` (`lifetime` / `google` / `apple` / `website`), `membership_lifetime`,
  `apple_renewing` and the product ids.
- `store-events` (new, JWT off): `/google` (Play notifications), `/apple` (App Store notifications),
  `/sync` (website → stop a Play renewal; caller must hold a Supabase secret key).
- The `play-rtdn` function from v35 is replaced by `store-events/google`. It is idle (refuses everything without
  its secret); you can delete it in Supabase → Edge Functions.

Nothing is sold in the apps until the store products below exist; until then the app says the plan
"is not available in Google Play / the App Store yet".

## 1 · Google Play (Android)

1. Play Console → Monetize → **Subscriptions** → create `bhakti_membership` with **two base plans**, both
   auto-renewing: id `monthly` (1 month, ₹99) and id `yearly` (1 year, ₹799). The ids must be exactly these: the app and
   the server use them to show the price and to give 20 or 30 questions a day. Activate both.
2. Play Console → Monetize → **In-app products** → create `bhakti_lifetime` (one-time), ₹1,999. Activate both.
3. Service account (the one used for books): in Users and permissions give it "View financial data" and
   "Manage orders and subscriptions". Its JSON key is the Supabase secret `GOOGLE_PLAY_SERVICE_ACCOUNT`.
4. Notifications:
   - Supabase → Edge Functions → Secrets: `PLAY_RTDN_SECRET` = a random string of 32+ characters.
   - Google Cloud (project linked to Play) → Pub/Sub → topic `play-rtdn`; give
     `google-play-developer-notifications@system.gserviceaccount.com` the **Pub/Sub Publisher** role on it.
   - Push subscription on the topic, endpoint:
     `https://jzcmcnissqntmcsyhuxt.supabase.co/functions/v1/store-events/google?k=<PLAY_RTDN_SECRET>`
   - Play Console → Monetize → Monetization setup → Real-time developer notifications: topic
     `projects/<gcp-project>/topics/play-rtdn`, notification content **"Subscriptions, voided purchases and all
     one-time products"**, then "Send test notification".

## 2 · App Store (iPhone)

1. App Store Connect → your app → **Subscriptions**: group "Membership", auto-renewable subscription
   `bhakti_membership`, 1 month, ₹99.
2. **In-App Purchases**: non-consumable `bhakti_lifetime`, ₹1,999.
3. In-App Purchase key (Users and Access → Integrations → In-App Purchase) — the same one used for books.
   Supabase secrets `APPLE_IAP_ISSUER_ID`, `APPLE_IAP_KEY_ID`, `APPLE_IAP_PRIVATE_KEY` (add them if not set yet).
4. Notifications: Supabase secret `APPLE_NOTIFY_SECRET` = a random string of 32+ characters. App Store Connect →
   App Information → App Store Server Notifications → **Version 2**, production and sandbox URL:
   `https://jzcmcnissqntmcsyhuxt.supabase.co/functions/v1/store-events/apple?k=<APPLE_NOTIFY_SECRET>`
5. Test with a Sandbox tester (Users and Access → Sandbox): subscriptions renew every few minutes.

## 3 · Website (Vercel + Razorpay)

- Razorpay → Settings → Webhooks (the existing one): also tick **payment.refunded** (Lifetime refunds).
- Optional Vercel env: `LIFETIME_PRICE_PAISE` (default 199900 = ₹1,999). Keep the store prices the same.
- Optional Supabase secret `SITE_URL` once you have the domain (default `https://bhaktistuti.vercel.app`): used to
  stop a website renewal when someone buys Lifetime in an app.
- Supabase and Vercel already share `SUPABASE_SERVICE_ROLE_KEY`; the two sides use it to call each other server to
  server. It never goes to a browser.

## Refunds

- Website: refund in the Razorpay dashboard → `payment.refunded` → Lifetime ends.
- Google Play / App Store: the store's notification → we ask the store to confirm → Lifetime ends.
- If a monthly store subscription is still paid up at that moment, membership continues until it ends.
