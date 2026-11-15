/**
 * Portfolio contact backend (Google Apps Script web app).
 * Deploy as: Web App, Execute as "Me", Who has access "Anyone".
 *
 * Script Properties (Project Settings > Script properties):
 *   SHEET_ID      ID of the Google Sheet that stores messages
 *   NOTIFY_EMAIL  address that receives a notification for each message
 *
 * POST accepts only { type: "contact", ... }. GET returns a static status and never any stored data.
 */

// ── Config ──────────────────────────────────────────────────
const SHEET_NAME_MESSAGES = 'Messages';
const MESSAGE_HEADERS     = ['Timestamp', 'Name', 'Email', 'Subject', 'Message', 'Notification'];

const MAX_BODY_CHARS = 20000;
const LIMITS = { name: 100, email: 254, subject: 150, messageMin: 10, messageMax: 5000 };

// Best-effort throttling: Apps Script does not expose visitor IP addresses.
const MAX_PER_HOUR_ALL   = 20;
const MAX_PER_HOUR_EMAIL = 3;
const RETENTION_MONTHS   = 12;

const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

// ── POST: contact messages only ──────────────────────────────
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_BODY_CHARS) {
      return jsonResponse({ ok: false, error: 'invalid' });
    }

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch (parseError) {
      return jsonResponse({ ok: false, error: 'invalid' });
    }

    if (!isPlainObject(payload) || payload.type !== 'contact') {
      return jsonResponse({ ok: false, error: 'invalid' });
    }

    // Honeypot: bots fill the hidden field. Report success without storing anything.
    if (payload.website) return jsonResponse({ ok: true });

    const message = validateContact(payload);
    if (!message) return jsonResponse({ ok: false, error: 'invalid' });

    return saveContact(message);

  } catch (err) {
    console.error('Contact request failed: ' + err.name + ': ' + err.message);
    return jsonResponse({ ok: false, error: 'server' });
  }
}

// ── GET: static status only ──────────────────────────────────
function doGet() {
  return jsonResponse({ ok: true });
}

// ── Storage and notification ─────────────────────────────────

// Store first so a message is never lost if the email step fails.
function saveContact(message) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return jsonResponse({ ok: false, error: 'busy' });

  try {
    if (isRateLimited(message.email)) return jsonResponse({ ok: false, error: 'rate_limited' });

    const sheet = getMessagesSheet();
    sheet.appendRow([
      new Date(),
      neutraliseFormula(message.name),
      neutraliseFormula(message.email),
      neutraliseFormula(message.subject),
      neutraliseFormula(message.message),
      'pending',
    ]);
    const row = sheet.getLastRow();

    sheet.getRange(row, MESSAGE_HEADERS.length).setValue(notify(message) ? 'sent' : 'failed');
    return jsonResponse({ ok: true });

  } finally {
    lock.releaseLock();
  }
}

// Returns false instead of throwing, so a mail problem cannot hide a stored message.
function notify(message) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return false;

    MailApp.sendEmail({
      to:      getConfig().notifyEmail,
      replyTo: message.email,
      name:    'Portfolio contact form',
      subject: '[Portfolio] ' + message.subject,
      body:    ['Name: ' + message.name, 'Email: ' + message.email, 'Subject: ' + message.subject, '', message.message].join('\n'),
    });
    return true;

  } catch (err) {
    console.error('Notification failed: ' + err.name + ': ' + err.message);
    return false;
  }
}

// Optional: attach to a monthly time-driven trigger to enforce the 12-month retention in privacy.html.
// It deletes every row older than the cutoff, so copy out anything still needed first.
function purgeExpiredMessages() {
  const sheet  = getMessagesSheet();
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS);

  const rows = sheet.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    if (rows[i][0] instanceof Date && rows[i][0] < cutoff) sheet.deleteRow(i + 1);
  }
}

// ── Validation ───────────────────────────────────────────────

function validateContact(payload) {
  const name    = cleanText(payload.name, false);
  const email   = cleanText(payload.email, false);
  const subject = cleanText(payload.subject, false);
  const message = cleanText(payload.message, true);

  if (name === null || email === null || subject === null || message === null) return null;
  if (!name || name.length > LIMITS.name) return null;
  if (!email || email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) return null;
  if (!subject || subject.length > LIMITS.subject) return null;
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) return null;

  return { name, email, subject, message };
}

// Strings only. Removes control and bidirectional/invisible characters; single-line fields also lose line breaks.
function cleanText(value, multiline) {
  if (typeof value !== 'string') return null;

  const controls = multiline
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;

  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(controls, multiline ? '' : ' ')
    .trim();
}

// A leading quote makes Sheets store the value as text instead of evaluating a formula.
function neutraliseFormula(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// ── Rate limiting ────────────────────────────────────────────
// Call only while holding the script lock. Emails are hashed so no address is kept in the cache.
function isRateLimited(email) {
  const cache = CacheService.getScriptCache();
  const hour  = Math.floor(Date.now() / 3600000);
  const keys  = ['rl:all:' + hour, 'rl:email:' + sha256(email.toLowerCase()) + ':' + hour];
  const caps  = [MAX_PER_HOUR_ALL, MAX_PER_HOUR_EMAIL];

  const counts = keys.map(key => Number(cache.get(key)) || 0);
  if (counts.some((count, i) => count >= caps[i])) return true;

  keys.forEach((key, i) => cache.put(key, String(counts[i] + 1), 7200));
  return false;
}

function sha256(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text)
    .map(byte => ('0' + (byte & 0xff).toString(16)).slice(-2))
    .join('')
    .slice(0, 32);
}

// ── Helpers ──────────────────────────────────────────────────

function getConfig() {
  const props       = PropertiesService.getScriptProperties();
  const sheetId     = props.getProperty('SHEET_ID');
  const notifyEmail = props.getProperty('NOTIFY_EMAIL');
  if (!sheetId || !notifyEmail) throw new Error('Script properties SHEET_ID and NOTIFY_EMAIL must be set');
  return { sheetId, notifyEmail };
}

function getMessagesSheet() {
  const ss    = SpreadsheetApp.openById(getConfig().sheetId);
  const sheet = ss.getSheetByName(SHEET_NAME_MESSAGES) || ss.insertSheet(SHEET_NAME_MESSAGES);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(MESSAGE_HEADERS);
    sheet.getRange(1, 1, 1, MESSAGE_HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
