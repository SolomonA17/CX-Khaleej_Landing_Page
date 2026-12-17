/**
 * CX Khaleej — invitation requests
 * Google Apps Script web app, bound to a private Google Sheet.
 *
 * What it does for every submission:
 *   1. Checks the honeypot and the Cloudflare Turnstile token (if configured).
 *   2. Validates the required fields again on the server.
 *   3. Adds one row to the "Requests" sheet (Status = New).
 *   4. Emails the team:  "New invitation request: [First] [Last], [Organisation]"
 *   5. Emails the person: "Your request to CX Khaleej"
 *
 * Setup: see backend/README.md. Run setup() once before deploying.
 */

var SHEET_NAME = 'Requests';
var TEAM_EMAIL = 'raluca@cx-khaleej.org';
var SENDER_NAME = 'Raluca Berchiu';
var TIMEZONE = 'Asia/Dubai';
var STATUSES = ['New', 'Approved', 'Invited', 'Confirmed', 'Declined'];

// [column header, payload key]. Order = sheet column order.
var COLUMNS = [
  ['Submitted (Dubai time)', 'submitted_at'],
  ['Status', '_status'],
  ['Notes', '_notes'],
  ['Received an invitation from Raluca', 'invited'],
  ['First name', 'first_name'],
  ['Last name', 'last_name'],
  ['Job title', 'job_title'],
  ['Organisation', 'organisation'],
  ['Industry', 'industry'],
  ['Country', 'country'],
  ['Work email', 'email'],
  ['Mobile (WhatsApp)', 'mobile'],
  ['Interested in', 'interests'],
  ['Experience challenge', 'challenge'],
  ['Consent: Privacy Policy and contact', 'consent_privacy'],
  ['Consent: Privacy ticked at', 'consent_privacy_at'],
  ['Consent: future gatherings', 'consent_updates'],
  ['Consent: future gatherings ticked at', 'consent_updates_at'],
  ['Page URL', 'page_url'],
  ['Referrer', 'referrer'],
  ['utm_source', 'utm_source'],
  ['utm_medium', 'utm_medium'],
  ['utm_campaign', 'utm_campaign'],
  ['Browser time (as sent)', 'client_submitted_at']
];

var REQUIRED = ['invited', 'first_name', 'last_name', 'job_title', 'organisation', 'industry', 'country', 'email', 'mobile', 'interests'];

/** Run once from the editor: creates the sheet, headers, Status dropdown and protection. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  var headers = COLUMNS.map(function (c) { return c[0]; });
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setBackground('#0E1A3D').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);

  var statusCol = indexOf('_status') + 1;
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sh.getRange(2, statusCol, sh.getMaxRows() - 1, 1).setDataValidation(rule);
  sh.autoResizeColumns(1, headers.length);
}

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: bots fill hidden fields. Answer OK, store nothing.
    if (data.company_website) return json({ ok: true });

    if (!verifyTurnstile(data.turnstile_token)) return json({ ok: false, error: 'verification' });

    for (var i = 0; i < REQUIRED.length; i++) {
      if (!String(data[REQUIRED[i]] || '').trim()) return json({ ok: false, error: 'missing ' + REQUIRED[i] });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(data.email).trim())) return json({ ok: false, error: 'email' });
    if (data.consent_privacy !== 'Yes') return json({ ok: false, error: 'consent' });

    // Trusted server time, in Dubai time
    data.client_submitted_at = data.submitted_at || '';
    data.submitted_at = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
    data._status = 'New';
    data._notes = '';
    data.challenge = String(data.challenge || '').slice(0, 500);

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
      if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME); }
      sh.appendRow(COLUMNS.map(function (c) { return safeCell(data[c[1]]); }));
    } finally {
      lock.releaseLock();
    }

    notifyTeam(data);
    confirmToPerson(data);

    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'server' });
  }
}

function doGet() {
  return json({ ok: true, service: 'CX Khaleej invitation requests' });
}

/* ---------------- Emails ---------------- */

function notifyTeam(d) {
  var subject = 'New invitation request: ' + d.first_name + ' ' + d.last_name + ', ' + d.organisation;
  var lines = COLUMNS
    .filter(function (c) { return c[1].charAt(0) !== '_'; })
    .map(function (c) { return '• ' + c[0] + ': ' + (d[c[1]] || '—'); });
  var body = lines.join('\n');
  var html = '<ul style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#0E1A3D">' +
    COLUMNS.filter(function (c) { return c[1].charAt(0) !== '_'; }).map(function (c) {
      return '<li><strong>' + esc(c[0]) + ':</strong> ' + esc(d[c[1]] || '—') + '</li>';
    }).join('') + '</ul>';
  MailApp.sendEmail({ to: TEAM_EMAIL, subject: subject, body: body, htmlBody: html, replyTo: d.email, name: 'CX Khaleej website' });
}

function confirmToPerson(d) {
  var subject = 'Your request to CX Khaleej';
  var body =
    'Dear ' + d.first_name + ',\n\n' +
    'Thank you for your interest in CX Khaleej. I’ve received your request and will be in touch personally.\n\n' +
    'Warm regards,\nRaluca Berchiu\nFounder, CX Khaleej';
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0E1A3D">' +
    '<p>Dear ' + esc(d.first_name) + ',</p>' +
    '<p>Thank you for your interest in CX Khaleej. I’ve received your request and will be in touch personally.</p>' +
    '<p>Warm regards,<br>Raluca Berchiu<br>Founder, CX Khaleej</p></div>';
  // Sent from the Google account that deploys the script, shown as "Raluca Berchiu".
  // Replies go to raluca@cx-khaleej.org. Use a Gmail or Google Workspace address,
  // not a Google account made on raluca@cx-khaleej.org: that domain's email security
  // (SPF/DMARC) only authorises Microsoft 365, so mail sent by Google "from" it
  // would land in spam (see README).
  MailApp.sendEmail({ to: d.email, subject: subject, body: body, htmlBody: html, name: SENDER_NAME, replyTo: TEAM_EMAIL });
}

/* ---------------- Helpers ---------------- */

function verifyTurnstile(token) {
  var secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true; // Turnstile not configured
  if (!token) return false;
  var res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'post',
    payload: { secret: secret, response: token },
    muteHttpExceptions: true
  });
  try { return JSON.parse(res.getContentText()).success === true; } catch (e) { return false; }
}

/** Stops spreadsheet formula injection (values starting with = + - @). */
function safeCell(v) {
  var s = v === undefined || v === null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function indexOf(key) {
  for (var i = 0; i < COLUMNS.length; i++) if (COLUMNS[i][1] === key) return i;
  return -1;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
