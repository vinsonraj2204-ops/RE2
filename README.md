# LANDORA — Premium 3D Real Estate Marketplace (Demo)

**Discover Land. Own Possibilities.**

A complete front-end showcase marketplace for agricultural lands, farm lands, residential plots,
plotted developments, luxury farmhouses, commercial and investment land around Hyderabad,
Telangana. Every listing, advisor, price and count is **illustrative demo data** generated locally —
nothing is verified and no payments are ever taken.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (custom emerald / champagne-gold / ivory design tokens)
- Framer Motion (reveals, tilt, modals, magnetic buttons, animated price counters)
- GSAP (bundled for timeline-driven interactions)
- React Three Fiber + Three.js (interactive Hyderabad location globe, lazy-loaded chunk)
- React Router (HashRouter — deploys to any static host)

## Run

```bash
npm install
npm run gen:images   # writes the 120 local SVG scene images into public/img
npm run dev          # local development server
npm run build        # typecheck + production build into dist/
npm run preview      # serve the production build
```

## Demo inventory

- 56 unique property listings (`LND-0001` … `LND-0056`) across 8 categories and 12 Hyderabad
  locations, generated deterministically in `src/data/properties.ts`.
- Property imagery is a locally generated SVG art library (two scenic variants per property) so the
  site never depends on network images.
- All counts (location cards, mega menus, legends) are computed live from the dataset.

## Feature map

- Cinematic homepage: layered parallax hero with crossfading scenes, animated headline, advanced
  search (location / category / budget), location marquee, stats with animated counters.
- Premium sticky header with animated mega menus (categories and locations), search suggestions,
  wishlist / compare / cart / account icon rails with live badges, mobile drawer navigation.
- Property explorer with working filters: keyword, category, location, budget, land size + unit,
  road width, water, electricity, gated, features; five sort modes; active filter chips with
  clear-all; live result counts.
- Category collections (`/category/:key`), location collections (`/locations/:key`), all-properties
  and all-locations pages.
- Property detail pages: gallery + keyboard-navigable lightbox, specs, amenities, unverified
  ownership/legal block, indicative SVG map with animated pin, landmarks, demo consultant card,
  similar properties, callback / site-visit / enquiry actions.
- Commerce interactions: wishlist, compare (up to 4, full comparison table), enquiry cart with
  bundled submission, quick-view modal, recently viewed, My Enquiries dashboard, demo
  sign-in/register account page, toast confirmations.
- Additional pages: About, Contact, List Your Property, Privacy Policy, Terms, 404.
- Accessibility/performance: `prefers-reduced-motion` support, lazy route chunks, lazy-loaded
  Three.js scene, lazy images, focus-visible styles.

## Data honesty

Listings are marked `DEMO` on cards, detail pages, mega menus and footers. Ownership documents,
approvals, availability and seller identities are explicitly labelled unverified. No purchase,
payment or booking flow exists anywhere in the app.
