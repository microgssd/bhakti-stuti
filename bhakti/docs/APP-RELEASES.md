# Publishing the Android app from the website

The app can be downloaded from the website at `/en/app` (also `/hi/app`, `/bn/app`).
You publish new versions from **Admin → App** on the website. No Google Play account is needed.

## One-time setup: your release key (do this once, keep it forever)

Android installs an update only if it is signed with **the same key** as the copy on the phone.
If you lose this key, nobody can update; they would have to uninstall the app and install it again.

1. Create the key on your own computer. `keytool` comes with Android Studio or Java:

   ```
   keytool -genkeypair -v -keystore bhakti-release.jks -keyalg RSA -keysize 4096 -validity 10000 -alias bhakti
   ```

   Choose a strong password and write it down somewhere safe.
2. Put `bhakti-release.jks` in `android/app/` and create `android/key.properties` with this content:

   ```
   storeFile=bhakti-release.jks
   storePassword=YOUR_PASSWORD
   keyAlias=bhakti
   keyPassword=YOUR_PASSWORD
   ```

   Both files are already ignored by git, so never commit or upload them.
3. Back up `bhakti-release.jks` and the password in two places (for example a USB drive and a password manager).

If you later also publish on Google Play, use the same key as the **upload key**. Then copies from the website
and from Play can update each other.

## Every release

1. Raise the version in `pubspec.yaml`: `version: 1.11.0+19` → `1.11.1+20`. The number after `+` (the
   version code) must always go up.
2. Build:

   ```
   flutter build apk --release --target-platform android-arm64
   ```

   The file is `build/app/outputs/flutter-apk/app-release.apk` (about 27 MB). The arm64 build runs on
   practically every Android phone sold since 2017. Storage takes up to 50 MB a file on the Supabase free plan.
3. Website → **Admin → App** → choose the APK, type the version name (`1.11.1`) and code (`20`), and write
   "What's new" in English, Hindi and Bengali. Tick **Required update** only for a fix that old versions
   must not miss. Then press **Upload and publish**.
4. That's it:
   - The download button on the website gives the new file at once.
   - Phones with the app show "A new version is ready" the next time it is opened. People can choose **Later**,
     which hides that version until the next one. A required update cannot be skipped.
   - Profile → App version → Check for updates lets people check by hand.

**Hide** takes a broken version back. The website then offers the previous one again; phones that already
installed the hidden version keep it. **Delete** also removes the file.

## Payments in the website copy

Google Play billing only works in a copy installed from Google Play. The app checks where it was installed from:

- **From the website:** membership and books are paid on the website's own pages, opened inside the app
  (Razorpay: UPI, card or netbanking), signed in as the same account. Membership turns on for the app and the
  website together.
- **From Google Play:** Google Play billing as before, and Play handles updates. The website update message
  never appears there.
- **iPhone:** App Store, as before.
