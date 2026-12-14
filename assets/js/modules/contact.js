/**
 * modules/contact.js
 * ─────────────────────────────────────────────────────────
 * Purpose : Contact form submission — validates input,
 *           enforces honeypot anti-spam, and posts to the
 *           Google Apps Script backend.
 *
 * Why Google Apps Script? Free, no server required, and
 * emails land directly in the owner's Gmail inbox.
 *
 * Author  : Lungani Zungu
 * ─────────────────────────────────────────────────────────
 */

const BACKEND_URL =
  'https://script.google.com/macros/s/AKfycbw94sQMiRNEFG3ik3dmYocwV4g4GQEIYeujcVIXvqF0q7sc3pX-kTHNrZn1TOL-JiO3/exec';

const LIMITS = { name: 100, email: 254, subject: 150, messageMin: 10, messageMax: 5000 };

const ERROR_MESSAGES = {
  rate_limited: 'Too many messages have been sent recently. Please try again later or email me directly.',
  default:      'Could not send your message. Please email me directly.',
};

/**
 * Initialise the contact form submit handler.
 * Nothing is stored in the browser; the Apps Script backend validates again.
 */
export function initContactForm() {
  const form      = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const statusEl  = document.getElementById('formStatus');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      type:    'contact',
      name:    document.getElementById('name')?.value.trim()    ?? '',
      email:   document.getElementById('email')?.value.trim()   ?? '',
      subject: document.getElementById('subject')?.value.trim() ?? '',
      message: document.getElementById('message')?.value.trim() ?? '',
      // Honeypot: bots fill hidden fields; real users leave it blank
      website: document.getElementById('website')?.value.trim() ?? '',
    };

    // If honeypot triggered, pretend success without sending anything
    if (payload.website) {
      showStatus(statusEl, 'Message sent. I\'ll get back to you soon.', 'success');
      form.reset();
      return;
    }

    const problem = validate(payload);
    if (problem) {
      showStatus(statusEl, problem, 'error');
      return;
    }

    setSubmitLoading(submitBtn, true);

    try {
      const res    = await fetch(BACKEND_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body:    JSON.stringify(payload),
      });
      const result = await res.json().catch(() => null);

      if (result?.ok !== true) throw new Error(result?.error ?? 'failed');

      showStatus(statusEl, 'Message sent. I\'ll get back to you soon.', 'success');
      form.reset();

    } catch (err) {
      showStatus(statusEl, ERROR_MESSAGES[err.message] ?? ERROR_MESSAGES.default, 'error');

    } finally {
      setSubmitLoading(submitBtn, false);
    }
  });
}

/* ── Private helpers ─────────────────────────────────────── */

// Returns a user-facing problem description, or null when the payload is acceptable.
function validate({ name, email, subject, message }) {
  if (!name || name.length > LIMITS.name) {
    return `Please enter your name (up to ${LIMITS.name} characters).`;
  }
  if (!email || email.length > LIMITS.email || !/^\S+@\S+\.\S+$/.test(email)) {
    return 'Please enter a valid email address.';
  }
  if (!subject || subject.length > LIMITS.subject) {
    return `Please enter a subject (up to ${LIMITS.subject} characters).`;
  }
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) {
    return `Your message must be between ${LIMITS.messageMin} and ${LIMITS.messageMax} characters.`;
  }
  return null;
}

function setSubmitLoading(btn, isLoading) {
  if (!btn) return;
  btn.textContent = isLoading ? 'Sending… ' : 'Send Message';
  if (isLoading) {
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    btn.append(spinner);
  }
  btn.disabled = isLoading;
}

function showStatus(el, message, type) {
  if (!el) return;
  el.textContent = message;
  el.dataset.state = type;
}
