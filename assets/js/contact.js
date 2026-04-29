/* contact.js — form submission via Formspree */

document.addEventListener('DOMContentLoaded', () => {
  const form    = document.getElementById('contactForm');
  const msg     = document.getElementById('formMessage');
  const submit  = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!msg || !submit) return;

    submit.disabled = true;
    submit.textContent = 'Sending…';
    msg.style.display = 'none';
    msg.className = 'form-message';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        msg.textContent = "Thanks! I'll be in touch soon.";
        msg.classList.add('success');
        form.reset();
      } else {
        const data = await res.json().catch(() => ({}));
        const errText = data.errors ? data.errors.map(e => e.message).join(', ') : 'Something went wrong. Try emailing me directly.';
        msg.textContent = errText;
        msg.classList.add('error');
      }
    } catch {
      msg.textContent = 'Network error. Please try emailing me directly.';
      msg.classList.add('error');
    }

    msg.style.display = 'block';
    submit.disabled = false;
    submit.textContent = 'Send message';
  });
});
