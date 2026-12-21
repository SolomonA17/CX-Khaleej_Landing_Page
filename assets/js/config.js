/*
 * CX Khaleej landing page — site settings.
 * Everything the team needs to change before launch lives here.
 */
window.CXK_CONFIG = {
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
