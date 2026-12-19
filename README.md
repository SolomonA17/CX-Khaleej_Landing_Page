# CX Khaleej landing page

> Deploying this site? Start with [HANDOVER.md](HANDOVER.md).

A single static page: HTML, CSS and plain JavaScript, no build step and no frameworks. Total page weight on a phone is about 600 KB, and images below the fold load lazily.

```
index.html               The page (8 sections, in the order the brief sets)
site.webmanifest
privacy-policy/          Privacy Policy page (from the approved Word document)
terms-and-conditions/    General Terms and Conditions page (same)
assets/css/styles.css    All styles, mobile-first, brand tokens at the top
assets/css/pages.css     Layout for the Privacy Policy and Terms pages
assets/js/config.js      Settings the team changes before launch
assets/js/main.js        Header, scroll, analytics, form and validation
assets/img/              Logo, favicons, photos, link-preview image
assets/img/network/      Network logos in white (placeholders, see below)
backend/Code.gs          Google Apps Script: Sheet, team email, confirmation email
wordpress/               The same site as a WordPress theme, plus the Claude in Chrome setup prompt
```

## Preview locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. With no `endpoint` in `config.js` the form runs in preview mode: it validates and shows both thank-you messages, but stores nothing. Add `?demo=error` to the URL to see the error message.

## Connect the form (Google Sheet + email service)

Full steps are in [HANDOVER.md](HANDOVER.md), step 1. In short:

1. **Email service.** Postmark (recommended, no branding) or Brevo (free plan adds a "Sent with Brevo" footer), in CX Khaleej's name. Verify the domain cx-khaleej.org and the sender raluca@cx-khaleej.org by adding the service's DNS records in GoDaddy. Leave the Microsoft 365 records (MX, SPF, autodiscover, DMARC) as they are, and keep a single SPF and a single DMARC record. Create an API key.
2. **Google Sheet** in a Google account Raluca controls. Extensions → Apps Script → paste `backend/Code.gs` → save.
3. Project Settings → Script properties: `POSTMARK_SERVER_TOKEN` or `BREVO_API_KEY`, and later `TURNSTILE_SECRET`. Never put these keys in the repo.
4. Run `setup()` once (creates the **Requests** sheet with **Status** and **Notes**), then `testEmail()` to check the email route.
5. Deploy → New deployment → Web app. Execute as: *Me*. Who has access: *Anyone*. Paste the `/exec` URL into `endpoint` in `assets/js/config.js`.

Each submission adds one row, emails raluca@cx-khaleej.org ("New invitation request: [First name] [Last name], [Organisation]", every field listed, reply goes to the person), and sends the person "Your request to CX Khaleej" from Raluca Berchiu <raluca@cx-khaleej.org>. Both emails come from raluca@cx-khaleej.org through the email service; with no service key set, the script falls back to the Google account's own Gmail, which tends to land in spam. If an email fails, the row is still saved and its Notes column says which email failed. The server re-checks required fields, ignores honeypot submissions, records its own Dubai time, and escapes values so nothing typed into the form can run as a spreadsheet formula.

If the team chooses Airtable or HubSpot instead, only `send()` in `main.js` needs to change. The payload is already flat JSON with one key per column.

## Settings in `assets/js/config.js`

| Setting | What to put there |
|---|---|
| `endpoint` | Apps Script web app URL |
| `turnstileSiteKey` | Cloudflare Turnstile site key (create the widget in **Invisible** mode) |
| `analytics` | `{ provider: 'plausible', domain: 'cx-khaleej.org' }` (no cookies, so no cookie notice) or `{ provider: 'ga4', measurementId: 'G-…' }` (shows Accept / Decline first and loads GA4 only after Accept) |
| `privacyPolicyUrl`, `termsUrl` | Links for the form and the footer |

Tracked events: `Request invitation click` (with `location`: header, hero or evening), `Form started`, `Form submitted`.

## Before launch

- [ ] Replace the network logos in `assets/img/network/` with the supplied SVGs (see the note below)
- [ ] Supply a higher-resolution copy of Raluca's podium photo if there is one. The brief asks for 1200 px wide; the copy provided is 1122 px, and the crop used on the page is 700 px, so it looks slightly soft on large high-resolution screens.
- [x] Privacy Policy and General Terms and Conditions added (both last updated 15 December 2026) and linked from the consent box and the footer.
- [ ] If the legal texts change, update the Word documents and regenerate both pages (and `wordpress/cx-khaleej/legal/`) rather than editing the HTML by hand, so the site and the signed documents never differ.
- [ ] Confirm the domain. The `og:url` and `og:image` tags in `index.html` assume `https://cx-khaleej.org/`.
- [ ] Get Raluca's approval for the four card texts and the founder text (marked in `index.html`)
- [ ] Add the Al Ghurair logo once permission is confirmed (a comment marks where)
- [ ] Add the legal entity name and address to the footer, if required (a comment marks where)
- [ ] Have the consent wording checked against UAE data protection law
- [ ] Submit one test as "invited" and one as "not invited". Check both thank-you messages, the Sheet row (including UTM values), the team email, and that the confirmation email does not land in spam.
- [ ] Paste the link into WhatsApp and LinkedIn and check the preview
- [ ] Confirm no exact date, time or venue appears anywhere public (page, preview, analytics goals). Approved guests receive these privately from Raluca.
- [ ] Test on an iPhone and an Android phone

### Note on the network logos

The brief lists these logos among the assets the team will supply. Until then, the page uses the logos from the members deck, recoloured to a single white and set to the same height. They come from small images in the deck, so they look soft on high-resolution screens. Replace them with the supplied SVGs using the same file names.

### Link-preview image

`assets/img/og-image.png` (1200 × 630) is the full-quality version. The page links `og-image.jpg` (147 KB) instead, because WhatsApp may not show preview images over about 300 KB, and the PNG is 630 KB.

## GoDaddy web hosting (recommended)

`godaddy/` holds everything needed to put the site live on GoDaddy Web Hosting (Linux, cPanel). No WordPress is needed.

- `cx-khaleej-site.zip`: only the public website files, plus an `.htaccess` that turns on compression and browser caching, blocks folder listings and keeps `config.js` always fresh. It also holds a ready HTTPS and no-www redirect, switched off until the SSL certificate is active. Tested on Apache 2.4. Extract it straight into `public_html`.
- `Code.gs`: the Google Apps Script for the form (the same as `backend/Code.gs`).
- `PROMPT-GODADDY-HOSTING.md`: the Claude in Chrome prompt covering the plan check, upload, form, domain, SSL, redirect, Turnstile, analytics and launch tests.

At launch, the only file that changes on the server is `assets/js/config.js` (form URL, Turnstile site key, analytics).

## WordPress version

`wordpress/cx-khaleej-theme.zip` is the same page packaged as a WordPress theme (upload it under Appearance → Themes → Add New Theme → Upload Theme). Activating it:

- shows the landing page as the homepage, with every link and the link-preview image following the WordPress site address;
- creates and publishes the Privacy Policy (`/privacy-policy/`) and General Terms and Conditions (`/terms-and-conditions/`) pages, and links them from the form and footer;
- adds **Settings → CX Khaleej**, which replaces `config.js`: form endpoint, Turnstile site key, analytics and legal links, a status overview, the Apps Script code with a Copy button, and an "Install legal pages" button that restores the theme's legal text.

No plugins are needed for the page itself. Two prompts for Claude in Chrome cover the rest:

1. `wordpress/PROMPT-1-BUILD-ON-WORDPRESS-COM.md` builds and tests the site on WordPress.com (a paid plan is needed to upload a theme) and connects the form to the Google Sheet. It ends with a handover note.
2. Then one of these two, to go live:
   - `wordpress/PROMPT-2-GO-LIVE-ON-WORDPRESS-COM.md` keeps the site on WordPress.com and points the GoDaddy domain at it with A and CNAME records. The DNS stays at GoDaddy, so email on the domain is untouched. It then adds Turnstile and analytics and launches. This is the simpler route: there's no second hosting plan.
   - `wordpress/PROMPT-2-GO-LIVE-ON-GODADDY.md` moves the site to GoDaddy hosting instead. It installs the theme fresh, reuses the same Sheet and script, adds Turnstile and analytics, connects the domain and launches.
