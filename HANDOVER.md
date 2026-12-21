# CX Khaleej landing page: handover for the deployment team

The page is finished and tested. What's left is hosting it on GoDaddy and connecting the services it uses. Please don't redesign it or change its wording: the copy follows a brief approved by Raluca Berchiu, Founder of CX Khaleej. Contact: raluca@cx-khaleej.org.

## What it is

- A static site: HTML, CSS and plain JavaScript. There's no build step, framework, database or WordPress.
- Three pages: `/` (landing page), `/privacy-policy/` and `/terms-and-conditions/`.
- **There is no form.** The "Request an invitation" section asks people to email **raluca@cx-khaleej.org** and lists what to include (name, job title, organisation, country, mobile, interests). Its "Request an invitation" button opens a new email to Raluca with the subject and those headings filled in. The address is also shown as text, with a "Copy address" button, for people whose computer has no email app set up. Requests arrive in Raluca's normal Microsoft 365 inbox, and she replies from it.
- No Google Sheet, Apps Script, email service or Turnstile is used. `backend/Code.gs` is kept only in case a form is added back later (see "If the form comes back" below).
- Optional service: analytics (Plausible or GA4).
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

### 1. Switch off the old form setup

The site used to have a form that saved requests to a Google Sheet and sent emails through Postmark. It was removed in December 2026. Nothing on the site uses those services any more, so whoever owns them can switch them off:

1. In each Apps Script project made for the form: Deploy → **Manage deployments** → **Archive**.
2. Delete the Google Sheets made for the form, once nothing in them is needed. They hold only test requests.
3. Postmark: close the account, or leave it unused. Its DNS record (`pm-bounces` CNAME) can be removed from GoDaddy, or left in place, where it does no harm. Don't touch any other DNS record.

### 2. Hosting

**Current setup: Vercel.** The project `cx-khaleej-landing-page` deploys from this repo's `main` branch. The DNS stays at GoDaddy: an A record for `@` and a CNAME for `www` point to Vercel, and the Microsoft 365 email records are unchanged. Any commit to `main` goes live automatically. `vercel.json` publishes only the website files (it copies them into `dist/` at build time), so this guide, `backend/`, `wordpress/`, `godaddy/` and the server files never go online. `.vercelignore` is a second safeguard. It also sets security headers, and makes browsers always re-check `config.js`. On Vercel, `.htaccess` and `.cpanel.yml` are not used; Vercel handles HTTPS, caching and the www redirect, which is set under Settings → Domains.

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

### 5. Analytics

- Raluca decides which, if any. The examples are in the comments in `config.js`.
  - **Plausible** sets no cookies, so no notice is needed.
  - **GA4** makes the page show an Accept/Decline notice first and loads only after Accept.

## Test before sharing the link

- [ ] All three pages load on mobile and desktop, with no console errors.
- [ ] Every "Request an invitation" button scrolls to the "Request an invitation" section.
- [ ] In that section:
  - the "Request an invitation" button opens a new email to raluca@cx-khaleej.org, with the subject and headings filled in;
  - "Copy address" copies the address;
  - a test email sent from a Gmail and an Outlook address reaches Raluca's inbox.
- [ ] The Privacy Policy link under the button and both footer links open the right pages.
- [ ] `https://cx-khaleej.org/assets/img/` shows "Forbidden", not a file list.
- [ ] The LinkedIn Post Inspector preview shows the logo, the slogan and "Request an invitation".
- [ ] PageSpeed Insights on mobile: the brief's target is under 2 seconds.

## Changing files later

- After editing CSS or JS, raise the `?v=` number on its link in all three HTML pages, so browsers fetch the new file.
- More detail (file structure, settings): `README.md`.

## Still waiting on Raluca

- Permission to show the network logos (Volvo, Carrefour, AXA, ENGIE, Luxair, BIL). The images in `assets/img/network/` are taken from the members deck.
- The Al Ghurair logo: add it only once permission is confirmed. A comment in `index.html` marks the spot.
- Sign-off on the texts marked "to be confirmed" in the brief.
- Two questions about the legal pages:
  - Is she happy for "CXM FZE LLC" to appear on them?
  - Terms 5.7 says the Privacy Policy is "available on request", but it's now published on the site. Should that line change?

## If the form comes back

The form, its script (`backend/Code.gs`) and its setup steps are in the Git history: see the commits before "Replace the form with an email contact". Restore `index.html`, `assets/js/main.js`, `assets/js/config.js` and `assets/css/styles.css` from there, and follow step 1 of this guide as it was then. Use a Google account that Raluca controls, and send the emails through an email service such as Postmark, so they come from raluca@cx-khaleej.org and stay out of spam.
