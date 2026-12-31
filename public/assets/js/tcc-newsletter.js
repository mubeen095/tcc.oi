/* ============================================================================
 * tcc-newsletter.js — handles the TCC Career Brief signup forms.
 *
 * Posts to /api/forms with form_type=newsletter so signups land in the same
 * submissions table as the rest of the site. Progressive: forms keep their
 * native validation and the endpoint can be overridden with data-endpoint.
 * ==========================================================================*/
(function () {
  'use strict';

  var forms = document.querySelectorAll('form[data-newsletter-form]');
  if (!forms.length) return;

  Array.prototype.forEach.call(forms, function (form) {
    var startedAt = Date.now();
    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('button[type="submit"]');
    var note = form.querySelector('[data-newsletter-note]') || document.querySelector('[data-newsletter-note]');
    var originalLabel = button ? button.textContent : '';

    function say(message, state) {
      if (!note) return;
      note.textContent = message;
      note.setAttribute('data-state', state || '');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!input || !String(input.value || '').trim()) {
        if (input) input.focus();
        return;
      }

      var formData = new FormData(form);
      var payload = {
        form_type: 'newsletter',
        email: String(formData.get('email') || '').trim(),
        _t: String(startedAt),
        _hp: String(formData.get('_hp') || ''),
        page_url: location.href
      };

      try {
        var params = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (key) {
          if (params.get(key)) payload[key] = params.get(key);
        });
      } catch (e) { /* URLSearchParams unavailable; signup still works */ }

      if (button) {
        button.disabled = true;
        button.textContent = 'Sending...';
      }
      say('Sending...', 'pending');

      fetch(form.getAttribute('data-endpoint') || '/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json().catch(function () { return {}; });
        })
        .then(function () {
          say('You are on the list. Unsubscribe any time by emailing hello@thecodingcompany.io.', 'ok');
          form.reset();
          if (window.gtag) {
            try {
              window.gtag('event', 'generate_lead', {
                event_category: 'newsletter',
                event_label: 'tcc-career-brief',
                value: 1
              });
            } catch (e) { /* analytics is best-effort */ }
          }
        })
        .catch(function () {
          say('That did not send. Email hello@thecodingcompany.io and we will add you.', 'err');
        })
        .then(function () {
          if (button) {
            button.disabled = false;
            button.textContent = originalLabel;
          }
        });
    });
  });
})();
