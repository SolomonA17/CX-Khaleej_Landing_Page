# CX Khaleej landing page: handover for the deployment team

The page is finished and tested. What's left is hosting it on GoDaddy and connecting the services it uses. Please don't redesign it or change its wording: the copy follows a brief approved by Raluca Berchiu, Founder of CX Khaleej. Contact: raluca@cx-khaleej.org.

## What it is

- A static site: HTML, CSS and plain JavaScript. There's no build step, framework, database or WordPress.
- Three pages: `/` (landing page), `/privacy-policy/` and `/terms-and-conditions/`.
- The request form posts to a **Google Apps Script** web app (`backend/Code.gs`). The script:
  - writes each request to a Google Sheet;
  - emails Raluca;
  - sends the person a confirmation.
  Both emails go out from raluca@cx-khaleej.org through an email service (Postmark or Brevo).
- Optional services: Cloudflare Turnstile (invisible spam check) and analytics (Plausible or GA4).
- All runtime settings live in **`assets/js/config.js`**.

## What gets published

Only these go into `public_html`: `index.html`, `site.webmanifest`, `.htaccess`, `assets/`, `privacy-policy/`, `terms-and-conditions/`.

Never publish `backend/`, `wordpress/`, `godaddy/`, `README.md` or this file. `.cpanel.yml` already copies only the public files.

## Content rules

These come from the brief and aren't optional:

- Never show the Founding Evening's exact date, time or venue, or who is attending. Approved guests get those details privately from Raluca.
- No prices, fees, seat counts or attendee numbers.
- The button always says "Request an invitation".
- Don't add "CXM" anywhere on the landing page. The legal pages name the legal entity on purpose.
- The Privacy Policy and Terms are legal documents (last updated 15 December 2026). Change them only from new approved Word documents, never by hand.
- Calm tone, no exclamation marks.

## Setup, in order

### 1. Form backend (email service + Google Sheet)

The form saves each request to a Google Sheet and sends two emails, both **from raluca@cx-khaleej.org**: a notification to Raluca, and a confirmation to the person. The emails go through an email service (Postmark or Brevo) that is verified for cx-khaleej.org, so they pass the domain's email checks and stay out of spam. Raluca's Microsoft 365 mailbox stays exactly as it is.

**1a. Email service.** Raluca creates the account in CX Khaleej's name. Pick one:

- **Postmark** (recommended): no branding in the emails, and strong delivery for this kind of email. The free Developer plan covers 100 emails a month (about 50 requests, two emails each); beyond that, a paid plan is needed. New accounts may need Postmark's approval before they can send to outside addresses.
- **Brevo**: the free plan allows 300 emails a day, but adds a "Sent with Brevo" footer to every email; removing it needs a paid plan.

Then:
1. Add the domain **cx-khaleej.org** and the sender **raluca@cx-khaleej.org** in the service.
2. The service shows a few DNS records (a DKIM record, plus a Return-Path CNAME for Postmark or a "brevo-code" TXT for Brevo). Add them in GoDaddy DNS and wait until the service shows the domain as verified.
   - **Don't change** the MX record, the existing SPF record, the autodiscover records, or the existing DMARC record. They run Raluca's Microsoft 365 email. The domain must keep only **one** SPF and **one** DMARC record: if the service asks for SPF or DMARC changes, edit the existing record rather than adding a second one.
3. Create the API key: Postmark → Servers → your server → **API Tokens** (Server API token), or Brevo → **SMTP & API → API keys**. Keep it private: it goes only into Apps Script (step 1b), never into GitHub, email or chat.

**1b. Google Sheet and script.** Use a Google account that **Raluca controls**: her Gmail, or a free Google account made on raluca@cx-khaleej.org. Not a personal account of anyone else: the Sheet holds applicants' personal data, which the Privacy Policy puts under CX Khaleej's responsibility. Raluca signs in and approves the permission screens.

1. Create a Google Sheet, then open Extensions → Apps Script. Paste `backend/Code.gs` and save.
2. Project Settings → **Script properties** → add `POSTMARK_SERVER_TOKEN` (or `BREVO_API_KEY`) with the key from 1a. Add `TURNSTILE_SECRET` here too once Turnstile is set up (step 5).
3. Run `setup()` once and approve the permissions. It creates the **Requests** sheet with all columns, including **Status** (a dropdown) and **Notes**.
4. Run `testEmail()`. Raluca should receive "CX Khaleej website: test email (postmark)" (or "brevo") from raluca@cx-khaleej.org. If it says "mailapp", the script property is missing. If it fails, the error under **Executions** says why (usually: the domain or sender isn't verified yet).
5. Deploy → New deployment → Web app. Set **Execute as: Me** and **Who has access: Anyone**. Copy the `/exec` URL.
6. Put that URL in `endpoint` in `assets/js/config.js`, **commit it to the repo**, and deploy.

If an email ever fails, the request is still saved and the person still sees the thank-you message (so they don't submit twice). The row's **Notes** column then says which email failed; **Executions** in Apps Script shows the reason.

**1c. Moving from the first test setup.** The first test setup was made in a personal Google account and sent emails through Gmail. After 1b is done and the new URL is live in `config.js`, the owner of that account:
1. opens the old script → Deploy → **Manage deployments** → **Archive**;
2. deletes the old Sheet (it only holds test requests).

Put the settings in the repo, not only on the server: every deploy overwrites the server's files. Everything in `config.js` is public anyway, because browsers can see it. **Secret keys never go in the repo**: the email service key and the Turnstile secret belong only in Apps Script → Project Settings → Script properties (`POSTMARK_SERVER_TOKEN` or `BREVO_API_KEY`, and `TURNSTILE_SECRET`).

When `Code.gs` changes later: Deploy → Manage deployments → Edit → Version: New version. The URL stays the same.

### 2. Hosting

**Current setup: Vercel.** The project `cx-khaleej-landing-page` deploys from this repo's `main` branch. The DNS stays at GoDaddy: an A record for `@` and a CNAME for `www` point to Vercel, and the Microsoft 365 email records are unchanged. Any commit to `main` (for example `config.js` settings) goes live automatically. `vercel.json` publishes only the website files (it copies them into `dist/` at build time), so this guide, `backend/`, `wordpress/`, `godaddy/` and the server files never go online. `.vercelignore` is a second safeguard. It also sets security headers, and makes browsers always re-check `config.js`. On Vercel, `.htaccess` and `.cpanel.yml` are not used; Vercel handles HTTPS, caching and the www redirect, which is set under Settings → Domains.

Vercel's free Hobby plan is for personal, non-commercial use only. CX Khaleej charges membership fees, so the project should be on a paid Vercel plan.

**Alternative: GoDaddy Web Hosting (cPanel).** A Linux plan is enough. Don't use Managed WordPress or Website Builder.

- **Option A, deploy from GitHub (recommended).** In cPanel → Git Version Control, clone this repository. For a private repo, add the server's SSH key to GitHub as a read-only deploy key. Then click **Deploy HEAD Commit**, which runs `.cpanel.yml`. Future updates: push to GitHub, then Update from Remote → Deploy.
- **Option B, upload by hand.** Upload the public files listed above into `public_html` with File Manager or SFTP. `godaddy/cx-khaleej-site.zip` is a ready snapshot, but it doesn't contain the `config.js` values, so edit `config.js` after uploading.

### 3. Domain and email

- Keep the domain's nameservers as they are. Change only the website records:
  - the **A record for `@`**, to the hosting's IP address;
  - **`www`**, as GoDaddy tells you (usually a CNAME to `@`).
- **Don't touch MX, TXT (SPF/DKIM/DMARC), autodiscover or other email records.** raluca@cx-khaleej.org must keep working.
- The link-preview tags in `index.html` use `https://cx-khaleej.org/`. If the domain is different, update those URLs.

### 4. SSL and redirect

1. Make sure the certificate covers both `cx-khaleej.org` and `www`.
2. Once `https://` works, uncomment the four `Rewrite` lines at the top of `.htaccess`, commit and deploy. They send http and www visitors to `https://cx-khaleej.org`. This was tested on Apache 2.4.

### 5. Turnstile and analytics

- **Turnstile:** create an **Invisible** widget with hostnames `cx-khaleej.org` and `www.cx-khaleej.org`. Put the site key in `config.js` → `turnstileSiteKey`, and the secret key in the Apps Script property `TURNSTILE_SECRET`.
- **Analytics:** Raluca decides which. The examples are in the comments in `config.js`.
  - **Plausible** sets no cookies, so no notice is needed.
  - **GA4** makes the page show an Accept/Decline notice first and loads only after Accept.

## Test before sharing the link

- [ ] All three pages load on mobile and desktop, with no console errors.
- [ ] Every "Request an invitation" button scrolls to the form. An empty submit shows the error messages.
- [ ] A real test request does all of these:
  - shows the personal thank-you message;
  - adds a Sheet row with Status "New";
  - emails raluca@cx-khaleej.org;
  - sends the confirmation to the test address, from raluca@cx-khaleej.org, **in the inbox, not spam**. Test with a Gmail, an Outlook and a company address.
  Afterwards, delete the test row.
- [ ] The Privacy Policy link in the consent box and both footer links open the right pages.
- [ ] `https://cx-khaleej.org/assets/img/` shows "Forbidden", not a file list.
- [ ] The LinkedIn Post Inspector preview shows the logo, the slogan and "Request an invitation".
- [ ] PageSpeed Insights on mobile: the brief's target is under 2 seconds.

## Changing files later

- After editing CSS or JS, raise the `?v=` number on its link in all three HTML pages, so browsers fetch the new file.
- More detail (structure, form fields, Sheet columns): `README.md`.

## Still waiting on Raluca

- Permission to show the network logos (Volvo, Carrefour, AXA, ENGIE, Luxair, BIL). The images in `assets/img/network/` are taken from the members deck.
- The Al Ghurair logo: add it only once permission is confirmed. A comment in `index.html` marks the spot.
- Sign-off on the texts marked "to be confirmed" in the brief.
- Two questions about the legal pages:
  - Is she happy for "CXM FZE LLC" to appear on them?
  - Terms 5.7 says the Privacy Policy is "available on request", but it's now published on the site. Should that line change?
