# Balkos Service — Website

Static website for **Balkos Industrieservice Germany GmbH** (Burghausen):
Personalleasing, Instandhaltung, Rohrleitungsbau und Fertigung, Shutdown.

Built with plain **HTML, CSS and JavaScript**, with no build step and no framework.
The design system is derived from the group site `balkos-montage.com`; the accent
colour is the Balkos SERVICE logo blue (`--accent:#007DC5`) instead of the .com orange.
Deployed via **GitHub Pages**; currently previewed at
`https://sighencea.github.io/balkos-service-de/`, later `www.balkos-service.de`.
The site is German only.

## Local development

Every page has `<base href="/balkos-service-de/">` and all internal paths are
relative to it, so the site runs under the GitHub project sub-path. Partials are
loaded with `fetch()`, so preview through a local web server started in the
**parent folder** (the one containing `balkos-service-de/`):

```bash
cd ..
python -m http.server 8099
# then open http://localhost:8099/balkos-service-de/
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
            forms.js    ← contact form → Formspree → confirmation panel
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

`kontakt/index.html` posts to Formspree. Set the form's `action` to the endpoint
of a Formspree form that delivers to `info@balkos-service.de`
(e.g. `https://formspree.io/f/xxxxxxx`). Without an action, the form shows an
error with the email address instead of pretending to send.

## Certificates

Public PDFs live in `assets/docs/`. Documents without a current public file are
listed on `/unsere-zertifikate/` as "Auf Anfrage". To publish a renewed
certificate, add the PDF to `assets/docs/` and turn its row into a `dl-row` link.

## Deployment (GitHub Pages)

1. Push to the default branch; Settings → Pages → deploy from branch (root).
2. **Preview (current):** no custom domain; the site is served at
   `https://sighencea.github.io/balkos-service-de/`. The old site stays on `www`.
3. **Launch:** in every `.html` file change `<base href="/balkos-service-de/">` to
   `<base href="/">`, and add a `CNAME` file containing `www.balkos-service.de`.
   At the DNS provider,
   point `www` (CNAME) to `<user>.github.io` and the apex `balkos-service.de` to
   the GitHub Pages `A`/`AAAA` records, then enable
   "Enforce HTTPS". Canonical URLs and `sitemap.xml` already use `www`.
4. **Launch:** remove `<meta name="robots" content="noindex, nofollow">` from every
   page except `404.html` (it keeps the preview out of search engines), e.g.
   `grep -rl 'content="noindex, nofollow"' --include=*.html .`
