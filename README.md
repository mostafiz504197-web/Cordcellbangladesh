# Cordcell IT Limited — Corporate Website

A professional, bilingual (English / বাংলা) static website for **Cordcell IT Limited**, a full-service IT, software, business intelligence, digital marketing, and branding company based in Dhaka, Bangladesh.

## Structure

```
index.html          Home
about.html           Vision, mission, positioning, target customers, MD message
services.html        All 10 core service areas in detail
packages.html        Startup / Business Growth / Enterprise packages
contact.html         Address, email, phone, map, contact form
assets/
  css/style.css       Design system (colors, layout, components, responsive rules)
  js/main.js          Language toggle, mobile nav, scroll reveal, contact form
  img/                Logo (SVG + PNG favicons)
  vendor/fontawesome/ Self-hosted Font Awesome icon font (no external CDN dependency)
```

## Features

- **Bilingual** — every page ships English and Bangla copy together; a nav toggle (EN / বাং) swaps the visible language instantly and remembers the choice via `localStorage`.
- **No build step** — plain HTML/CSS/JS, works by opening the files directly or serving the folder with any static host (GitHub Pages, Netlify, Vercel, cPanel, etc.).
- **Self-hosted icon font** — Font Awesome is bundled locally under `assets/vendor/fontawesome/` so the site has no runtime dependency on a third-party icon CDN.
- **Google Fonts** (Inter, Poppins, Hind Siliguri) loaded via CDN for English/Bangla typography.
- Fully responsive, with a mobile nav drawer and language-aware fonts.

## Brand

- **Logo:** `assets/img/logo-icon.svg` — a network/circuit-styled "C" monogram in navy-to-teal gradient, symbolizing connectivity and technology.
- **Colors:** Deep navy (`#0B2A5B`), teal/emerald accent (`#0FBFA0`), mint highlight (`#7CFFD6`).
- **Tagline:** Technology • Intelligence • Digital Growth

## Contact Information Used

- Address: বাড়ি নং ২৩ (৩য় তলা), রোড নং ১৩, ব্লক জি, নিকেতন, গুলশান ১, ঢাকা ১২১২
- Email: cordcellbangladeshltd@gmail.com
- Phone: +880 1312-178911
- Website: it.codcellbd.com

## Local preview

```
python3 -m http.server 8080
# then open http://localhost:8080
```
