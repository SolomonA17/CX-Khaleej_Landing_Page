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
assets/js/main.js        Header, scroll, analytics, copy-address button
assets/img/              Logo, favicons, photos, link-preview image
assets/img/network/      Network logos in white (placeholders, see below)
backend/Code.gs          Not in use: the old form's Google Apps Script, kept in case a form returns
wordpress/, godaddy/     Older packages (WordPress theme, GoDaddy upload) from before the move to Vercel. They still contain the form.
```

## Preview locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## How invitation requests arrive

There is no form. The "Request an invitation" section shows raluca@cx-khaleej.org and lists what to include in the email: name, job title, organisation, country, mobile (WhatsApp), and interests (the Founding Evening, membership in 2027, becoming a Founding Partner). Its button opens a new email with the subject "Invitation request: CX Khaleej" and those headings already in the body. A "Copy address" button appears where the browser allows copying, for people with no email app set up. Requests land in Raluca's Microsoft 365 inbox.

To change the address, the subject or the headings, edit the `mailto:` link in the `#request` section of `index.html` (the body is URL-encoded).

## Settings in `assets/js/config.js`

| Setting | What to put there |
|---|---|
| `analytics` | `{ provider: 'plausible', domain: 'cx-khaleej.org' }` (no cookies, so no cookie notice) or `{ provider: 'ga4', measurementId: 'G-…' }` (shows Accept / Decline first and loads GA4 only after Accept) |
| `privacyPolicyUrl`, `termsUrl` | Links under the contact button and in the footer |

Tracked events: `Request invitation click` (with `location`: header, hero or evening), `Email click`, `Email copied`.

## Before launch

- [ ] Replace the network logos in `assets/img/network/` with the supplied SVGs (see the note below)
- [ ] Supply a higher-resolution copy of Raluca's podium photo if there is one. The brief asks for 1200 px wide; the copy provided is 1122 px, and the crop used on the page is 700 px, so it looks slightly soft on large high-resolution screens.
- [x] Privacy Policy and General Terms and Conditions added (both last updated 15 December 2026) and linked from the contact section and the footer.
- [ ] If the legal texts change, update the Word documents and regenerate both pages (and `wordpress/cx-khaleej/legal/`) rather than editing the HTML by hand, so the site and the signed documents never differ.
- [ ] Confirm the domain. The `og:url` and `og:image` tags in `index.html` assume `https://cx-khaleej.org/`.
- [ ] Get Raluca's approval for the four card texts and the founder text (marked in `index.html`)
- [ ] Add the Al Ghurair logo once permission is confirmed (a comment marks where)
- [ ] Add the legal entity name and address to the footer, if required (a comment marks where)
- [ ] Have the privacy note under the contact button checked against UAE data protection law
- [ ] Click "Request an invitation" in the contact section on a phone and a computer, and check that a new email to raluca@cx-khaleej.org opens with the subject and headings filled in
- [ ] Paste the link into WhatsApp and LinkedIn and check the preview
- [ ] Confirm no exact date, time or venue appears anywhere public (page, preview, analytics goals). Approved guests receive these privately from Raluca.
- [ ] Test on an iPhone and an Android phone

### Note on the network logos

The brief lists these logos among the assets the team will supply. Until then, the page uses the logos from the members deck, recoloured to a single white and set to the same height. They come from small images in the deck, so they look soft on high-resolution screens. Replace them with the supplied SVGs using the same file names.

### Link-preview image

`assets/img/og-image.png` (1200 × 630) is the full-quality version. The page links `og-image.jpg` (147 KB) instead, because WhatsApp may not show preview images over about 300 KB, and the PNG is 630 KB.

## Older packages: GoDaddy and WordPress

The site now runs on Vercel (see HANDOVER.md). The two packages below were made earlier, as other ways to host it. They still contain the old form, so they need updating before anyone uses them.

### GoDaddy web hosting

`godaddy/` holds everything needed to put the site live on GoDaddy Web Hosting (Linux, cPanel). No WordPress is needed.

- `cx-khaleej-site.zip`: only the public website files, plus an `.htaccess` that turns on compression and browser caching, blocks folder listings and keeps `config.js` always fresh. It also holds a ready HTTPS and no-www redirect, switched off until the SSL certificate is active. Tested on Apache 2.4. Extract it straight into `public_html`.
- `Code.gs`: the Google Apps Script for the form (the same as `backend/Code.gs`).
- `PROMPT-GODADDY-HOSTING.md`: the Claude in Chrome prompt covering the plan check, upload, form, domain, SSL, redirect, Turnstile, analytics and launch tests.

At launch, the only file that changes on the server is `assets/js/config.js` (form URL, Turnstile site key, analytics).

### WordPress version

`wordpress/cx-khaleej-theme.zip` is the same page packaged as a WordPress theme (upload it under Appearance → Themes → Add New Theme → Upload Theme). Activating it:

- shows the landing page as the homepage, with every link and the link-preview image following the WordPress site address;
- creates and publishes the Privacy Policy (`/privacy-policy/`) and General Terms and Conditions (`/terms-and-conditions/`) pages, and links them from the form and footer;
- adds **Settings → CX Khaleej**, which replaces `config.js`: form endpoint, Turnstile site key, analytics and legal links, a status overview, the Apps Script code with a Copy button, and an "Install legal pages" button that restores the theme's legal text.

No plugins are needed for the page itself. Two prompts for Claude in Chrome cover the rest:

1. `wordpress/PROMPT-1-BUILD-ON-WORDPRESS-COM.md` builds and tests the site on WordPress.com (a paid plan is needed to upload a theme) and connects the form to the Google Sheet. It ends with a handover note.
2. Then one of these two, to go live:
   - `wordpress/PROMPT-2-GO-LIVE-ON-WORDPRESS-COM.md` keeps the site on WordPress.com and points the GoDaddy domain at it with A and CNAME records. The DNS stays at GoDaddy, so email on the domain is untouched. It then adds Turnstile and analytics and launches. This is the simpler route: there's no second hosting plan.
   - `wordpress/PROMPT-2-GO-LIVE-ON-GODADDY.md` moves the site to GoDaddy hosting instead. It installs the theme fresh, reuses the same Sheet and script, adds Turnstile and analytics, connects the domain and launches.
