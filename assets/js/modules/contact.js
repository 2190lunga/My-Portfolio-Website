/**
 * Contact form handling with graceful fallback.
 * The form sends to the configured endpoint when available and gives users a
 * reliable mail client fallback if the static site endpoint is unavailable.
 */
const BACKEND_URL = 'https://script.google.com/macros/s/AKfycbw94sQMiRNEFG3ik3dmYocwV4g4GQEIYeujcVIXvqF0q7sc3pX-kTHNrZn1TOL-JiO3/exec';
const RECIPIENT = 'lunganizungu2018@gmail.com';

export function initContactForm(analytics) {
  const form = document.getElementById('contactForm');
  if (!form || form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  const submitBtn = document.getElementById('submitBtn');
  const statusEl = document.getElementById('formStatus');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      type: 'contact',
      sessionId: analytics?.sessionId ?? '',
      name: document.getElementById('name')?.value.trim() ?? '',
      email: document.getElementById('email')?.value.trim() ?? '',
      subject: document.getElementById('subject')?.value.trim() ?? '',
      message: document.getElementById('message')?.value.trim() ?? '',
      website: document.getElementById('website')?.value.trim() ?? '',
      timestamp: new Date().toISOString(),
    };

    if (payload.website) return showStatus(statusEl, 'Please try again.', 'error');
    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      return showStatus(statusEl, 'Please complete all fields.', 'error');
    }

    setSubmitLoading(submitBtn, true);
    try {
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw new Error('Submission failed');

      analytics?.recordSubmission(payload);
      analytics?.trackAction('form_submit', payload.name);
      form.reset();
      showStatus(statusEl, 'Message sent — I’ll get back to you soon.', 'success');
    } catch (error) {
      // A static site should never leave a visitor with a dead button.
      const mailto = `mailto:${RECIPIENT}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`)}`;
      showStatus(statusEl, 'The form service is unavailable. Please use the email link below.', 'error');
      const fallback = document.createElement('a');
      fallback.href = mailto;
      fallback.textContent = 'Open your email app';
      fallback.className = 'form-fallback-link';
      statusEl?.append(' ', fallback);
      console.info('[Contact Form] Endpoint unavailable:', error);
    } finally {
      setSubmitLoading(submitBtn, false);
    }
  });
}

function setSubmitLoading(button, loading) {
  if (!button) return;
  button.disabled = loading;
  button.innerHTML = loading ? 'Sending… <span class="spinner" aria-hidden="true"></span>' : 'Send Message';
}

function showStatus(element, message, type) {
  if (!element) return;
  element.textContent = message;
  element.setAttribute('role', 'status');
  element.style.color = type === 'success' ? 'var(--color-success)' : '#f87171';
}
