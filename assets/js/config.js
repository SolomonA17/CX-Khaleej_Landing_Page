/*
 * CX Khaleej landing page — site settings.
 * Everything the team needs to change before launch lives here.
 */
window.CXK_CONFIG = {
  /*
   * Where submissions are sent.
   * Paste the Google Apps Script web app URL (see backend/README.md).
   * Left empty, the page runs in preview mode: the form validates and shows the
   * thank-you messages, but nothing is stored. Add ?demo=error to the URL to
   * preview the error message.
   */
  endpoint: 'https://script.google.com/macros/s/AKfycbzKiQQIsnldB3GROtGVuuww6VKM6qUPwHGldkrW-O7taDBqd9-tBSGXxHnBmvpbxHLo/exec',

  /*
   * Spam protection: Cloudflare Turnstile, invisible mode.
   * Paste the site key here and the secret key in the Apps Script properties.
   * Left empty, only the honeypot field is used.
   */
  turnstileSiteKey: '',

  /*
   * Analytics. Plausible is recommended: it sets no cookies, so no cookie
   * notice is needed. GA4 sets cookies, so the page shows Accept / Decline
   * first and only loads GA4 after Accept.
   *   { provider: 'plausible', domain: 'cx-khaleej.org' }
   *   { provider: 'ga4', measurementId: 'G-XXXXXXX' }
   */
  analytics: { provider: '', domain: '', measurementId: '' },

  /* Links supplied by the team (URLs or PDFs). */
  privacyPolicyUrl: 'privacy-policy/',
  termsUrl: 'terms-and-conditions/'
};
