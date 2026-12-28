/**
 * Where "Get the app" points. NEXT_PUBLIC_ANDROID_APP_URL (e.g. a Google Play link) wins when set;
 * otherwise the site's own download page, which serves the newest APK uploaded in Admin → App.
 */
export const ANDROID_APP_URL = process.env.NEXT_PUBLIC_ANDROID_APP_URL || "";
export const androidAppHref = (lang: string) => ANDROID_APP_URL || `/${lang}/app`;
