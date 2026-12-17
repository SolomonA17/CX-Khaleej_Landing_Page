# CX Khaleej landing page

A single static page: HTML, CSS and plain JavaScript, no build step and no frameworks. Total page weight on a phone is about 600 KB, and images below the fold load lazily.

```
index.html               The page (8 sections, in the order the brief sets)
site.webmanifest
assets/css/styles.css    All styles, mobile-first, brand tokens at the top
assets/js/config.js      Settings the team changes before launch
assets/js/main.js        Header, scroll, analytics, form and validation
assets/img/              Logo, favicons, photos, link-preview image
assets/img/network/      Network logos in white (placeholders, see below)
backend/Code.gs          Google Apps Script: Sheet, team email, confirmation email
```

## Preview locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. With no `endpoint` in `config.js` the form runs in preview mode: it validates and shows both thank-you messages, but stores nothing. Add `?demo=error` to the URL to see the error message.

## Connect the form (Google Sheet)

1. Sign in as **raluca@cx-khaleej.org** (so the confirmation email comes from her address) and create a private Google Sheet.
2. Extensions → Apps Script. Paste `backend/Code.gs`. Save.
3. Run `setup()` once. It creates the **Requests** sheet with one column per field and hidden field, plus **Status** (dropdown: New / Approved / Invited / Confirmed / Declined) and **Notes**.
4. Optional, for spam protection: Project Settings → Script properties → add `TURNSTILE_SECRET`.
5. Deploy → New deployment → Web app. Execute as: *Me*. Who has access: *Anyone*. Copy the URL.
6. Paste the URL into `endpoint` in `assets/js/config.js`.

Each submission adds one row, emails raluca@cx-khaleej.org ("New invitation request: [First name] [Last name], [Organisation]", every field listed), and sends the person the "Your request to CX Khaleej" email. The server re-checks required fields, ignores honeypot submissions, records its own Dubai time, and escapes values so nothing typed into the form can run as a spreadsheet formula.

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
- [ ] Add Privacy Policy and Terms URLs in `config.js`. Until then those links do nothing.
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
