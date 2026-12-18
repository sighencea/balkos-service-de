/* Contact form: AJAX submit to the mail endpoint (server/formular/index.php on the
   one.com webspace), then swap to a confirmation panel.
   A form without an action URL counts as misconfigured and shows the error with the
   email fallback instead of a fake confirmation, so no enquiry is silently dropped. */
(function () {
  const MSG = {
    sending: 'Wird gesendet …',
    error: 'Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns an info@balkos-service.de.'
  };

  function errorEl(form) {
    let el = form.querySelector('[data-form-error]');
    if (!el) {
      el = document.createElement('p');
      el.setAttribute('data-form-error', '');
      el.setAttribute('role', 'alert');
      el.hidden = true;
      el.style.cssText = 'margin:16px 0 0;font-size:13.5px;color:#b42318;line-height:1.6;';
      form.appendChild(el);
    }
    return el;
  }

  function showConfirm(form, wrap) {
    const confirmEl = wrap.querySelector('[data-confirm]');
    form.hidden = true;
    if (confirmEl) {
      confirmEl.hidden = false;
      confirmEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  async function submit(form, wrap) {
    const err = errorEl(form);
    err.hidden = true;
    if (!form.getAttribute('action')) {
      err.textContent = MSG.error;
      err.hidden = false;
      return;
    }
    const submitBtn = form.querySelector('[type="submit"]');
    const btnLabel = submitBtn ? submitBtn.querySelector('[data-label]') || submitBtn : null;
    const originalLabel = btnLabel ? btnLabel.textContent : '';
    if (submitBtn) submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = MSG.sending;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        form.reset();
        showConfirm(form, wrap);
        return;
      }
      throw new Error('Form endpoint responded ' + res.status);
    } catch (e) {
      err.textContent = MSG.error;
      err.hidden = false;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = originalLabel;
    }
  }

  function wire(form) {
    const wrap = form.closest('[data-form-wrap]');
    if (!wrap) return;
    const confirmEl = wrap.querySelector('[data-confirm]');

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      submit(form, wrap);
    });

    const reset = wrap.querySelector('[data-reset]');
    if (reset) reset.addEventListener('click', () => {
      if (confirmEl) confirmEl.hidden = true;
      form.hidden = false;
      form.reset();
    });
  }

  function init() { document.querySelectorAll('form[data-contact-form]').forEach(wire); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
