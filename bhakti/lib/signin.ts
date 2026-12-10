"use client";
import { supabaseBrowser } from "./supabase/client";

/** Opens Google sign-in and comes back to the current page (or `next`). */
export async function signInWithGoogle(next?: string) {
  const back = next ?? window.location.pathname + window.location.search;
  await supabaseBrowser().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(back)}` },
  });
}
