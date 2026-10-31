/* ============================================================
   Partial includes (single-source nav/footer) + UI wiring
   Usage: <div data-include="/partials/nav.html" data-active="leistungen"></div>
   NOTE: fetch() of partials requires http(s); use a local server
   in dev (e.g. `python -m http.server`). Works as-is on GitHub Pages.
   ============================================================ */
(function () {
  async function loadInclude(node) {
    const url = node.getAttribute('data-include');
    const active = node.getAttribute('data-active');
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      const html = await res.text();
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      if (active) {
        const link = tpl.content.querySelector('.nav-link[data-key="' + active + '"]');
        if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'page'); }
      }
      node.replaceWith(tpl.content);
    } catch (e) {
      console.error('Include failed for', url, e);
    }
  }

  function initMenu() {
    const toggle = document.querySelector('[data-nav-toggle]');
    const nav = document.querySelector('[data-nav]');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  function initBackToTop() {
    const btn = document.querySelector('[data-back-to-top]');
    if (!btn) return;
    const toggle = () => btn.classList.toggle('is-visible', window.scrollY > 300);
    window.addEventListener('scroll', toggle, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    toggle();
  }

  async function boot() {
    const nodes = [...document.querySelectorAll('[data-include]')];
    await Promise.all(nodes.map(loadInclude));
    initMenu();
    initBackToTop();
    // dynamic copyright year (falls back to the hard-coded year without JS)
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
    document.dispatchEvent(new Event('partials:loaded'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
