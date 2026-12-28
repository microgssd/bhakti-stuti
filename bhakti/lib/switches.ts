/**
 * Parts of the website that can be turned off for a while without deleting them.
 * To bring one back: change `false` to `true`, upload this file and let Vercel deploy. Nothing else needs changing.
 *
 * Off since 25 Dec 2026: Razorpay does not support them for this account.
 */
export const SHOW = {
  /** Buying membership on the website (prices, plans, checkout). While off, the site says membership is in the app only.
   *  People who already are members keep everything, and can still see and cancel their plan. */
  membership: false as boolean,
  /** Everything that plays from, or links to, YouTube: bhajans, the Hanuman Chalisa video, the how-to videos.
   *  The how-to page then shows still pictures with directions. The videos keep playing in the mobile app. */
  youtube: false as boolean,
  /** Donations: the Seva page, its links and its payments. */
  seva: false as boolean,
};
