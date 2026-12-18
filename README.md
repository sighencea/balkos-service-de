# Balkos Service — Website

Static website for **Balkos Industrieservice Germany GmbH** (Burghausen):
Personalleasing, Instandhaltung, Rohrleitungsbau und Fertigung, Shutdown.

Built with plain **HTML, CSS and JavaScript**, with no build step and no framework.
The design system is derived from the group site `balkos-montage.com`; the accent
colour is the Balkos SERVICE logo blue (`--accent:#007DC5`) instead of the .com orange.
Deployed via **GitHub Pages** on the custom domain `balkos-service.de`.
The site is German only.

## Local development

Every page has `<base href="/">` and all internal paths are relative to it, so
the site must be served from the root of a host (as GitHub Pages does with the
custom domain). Partials are loaded with `fetch()`, so preview through a local
web server started in **this folder**:

```bash
python -m http.server 8099
# then open http://localhost:8099/
```

## Structure

```
index.html                       Startseite
leistungen/  personalleasing/  instandhaltung/
rohrleitungsbau-und-fertigung/  shutdown/
unsere-projekte/  unsere-zertifikate/  kontakt/
impressum/  datenschutz/  404.html
partials/   nav.html, footer.html     ← single-source header/footer
css/        styles.css (+ fonts.css)   ← design tokens as CSS variables
js/         include.js  ← loads partials, active nav, mobile menu, back-to-top
            forms.js    ← contact form → mail endpoint → confirmation panel
server/     formular/index.php  ← PHP mail handler, deployed on the one.com webspace (not on Pages)
assets/     img/ (logo.svg, logo-footer.svg, photos, favicons, og-image)
            fonts/ (self-hosted IBM Plex), docs/ (certificate PDFs)
CNAME, .nojekyll, robots.txt, sitemap.xml
```

Every page lives in its own folder (`/shutdown/index.html`) so the URLs of the
previous WordPress site keep working; GitHub Pages cannot do server-side redirects.

Header/footer are included on every page via
`<div data-include="/partials/nav.html" data-active="shutdown"></div>`; the
`data-active` value matches a `data-key` in `partials/nav.html`.

## Contact form

GitHub Pages is static and cannot send mail, so `kontakt/index.html` posts
(via `js/forms.js`) to a small PHP handler on the one.com webspace at
`https://formular.balkos-service.de/`. The handler is `server/formular/index.php`;
it is versioned here but must be uploaded to one.com by hand, it does nothing on
Pages. Without a form `action`, the form shows an error with the email address
instead of pretending to send.

Setup on one.com (one-time):

1. Create the subdomain `formular.balkos-service.de` in the one.com control panel
   and point it to a webspace folder (e.g. `/formular`). Enable HTTPS for it.
2. Upload `server/formular/index.php` into that folder as `index.php`.
3. Create the mailbox `noreply@balkos-service.de` in one.com and select it as the
   subdomain's "Outgoing Site Email". one.com's `mail()` only sends from that
   address; it must equal `SENDER` in the handler. Incoming mail is unaffected
   (MX points to Microsoft 365), so the mailbox never receives anything.
4. Add `include:_custspf.one.com` to the domain's SPF TXT record, so Microsoft 365
   accepts mail sent by the webspace from `noreply@balkos-service.de`:
   `v=spf1 include:spf.protection.outlook.com include:_custspf.one.com include:_spf-e.cegedim.fr include:_spf-i.cegedim.fr -all`

The handler only accepts POSTs whose `Origin` is `https://balkos-service.de` or
`https://www.balkos-service.de`; add further origins to `ALLOWED_ORIGINS` if the
site ever moves. Recipient and sender addresses are constants at the top of the file.

## Certificates

Public PDFs live in `assets/docs/`. Documents without a current public file are
listed on `/unsere-zertifikate/` as "Auf Anfrage". To publish a renewed
certificate, add the PDF to `assets/docs/` and turn its row into a `dl-row` link.

## Deployment (GitHub Pages)

1. Push to the default branch; Settings → Pages → deploy from branch (root).
2. `CNAME` holds the custom domain. The `<base href="/">` in every page relies on
   the site being served from the domain root, so a project sub-path preview
   (`<user>.github.io/<repo>/`) no longer works without changing it back.
   At the DNS provider, point the apex `balkos-service.de` to the GitHub Pages
   `A`/`AAAA` records and `www` (CNAME) to `<user>.github.io`, then enable
   "Enforce HTTPS". GitHub redirects `www` to the apex; canonical URLs,
   `robots.txt` and `sitemap.xml` all use the apex.
3. `404.html` is the only page with a `robots` meta tag (`noindex, follow`); all
   other pages are indexable.
