# Build Report — Harvest Food Service, all 8 parts (19 Dec 2026)

**Stack:** Next.js 15.5.31 + TypeScript + Tailwind 4 · Python FastAPI + SQLAlchemy 2 + Pydantic · SQLite seeded clean / PostgreSQL via DATABASE_URL. Original demo brand/copy/SVG pack art; no HF photos, logo, banners, descriptions, testimonials, lab PDFs or blog text. Replaceable image slots + manifest (`frontend/src/data/image-manifest.json`).

## Parts
1. Foundation — green/cream/yellow tokens, components, models, 169 products/12 collections/5 demo brands/348 reviews/89 settings, style guide
2. Shell — announcement carousel 3, header autocomplete, flat nav, dark-green footer, floating black cart, purple chat, lead popup, mobile, 404
3. Homepage — 15 sections exact order: hero 4, Popular Categories 12 tabs, Mega Deals countdown 12, tabbed 9, spices+brand sliders, New Arrivals, Daily Needs, Brands 5, Stories 5, Certifications, Reviews, Flagship
4. Catalog — flat collections, filters that work incl. vendor, 8 sorts, 12/16 per page, 3/4 grid, search
5. Product — Select Size sibling chips, FBT, SAVE ৳, yellow Add/dark Buy Now, spec table, reviews+modal, combos single SKU, sold out + Notify
6. Cart/checkout modal — reservation countdown, gift tiers 2500/3000/3500 auto-gifts, guest, 64 districts, 70/130, free ≥2500, coupon, COD/bKash, 5% prepaid applied, বাংলা toggle
7. OTP-only auth, account orders/addresses/wishlist/profile, tracking, wishlist drawer
8. Admin/CMS/settings, blog/careers/corporate/lab/about/contact/static, SEO/sitemap, start/stop.bat, zip

## Verified
- Backend: venv+pip, seed 169, ~70 scripted checks PASS: home shape, vendor filter exact, 8 sorts, shipping 70/130, ৳3,960 free shipping+2 gifts at ৳0, ৳3,060 oil only, prepaid bKash ৳1,980−99+70=৳1,951 in quote and order, coupons, COD 201+stock decrement, bad mobile 422, OTP→JWT→account, secret-leak check (admin secret absent from public, masked), admin CRUD/401.
- Frontend: npm install, tsc clean, **npm run build passes** (18/18 static, 23 routes), backend-down fallback works.
- Integration together (parent): health 169, home/collections/spices/search/PDP/blog/about/career/lab/corporate/track/admin/admin-settings/style-guide all **200**, unknown **404**, cart quote gift fields, COD order **201 ৳1,760 incl. ৳70**, tracking 200. DB then reset/re-seeded clean, servers stopped.
- start.bat adapted from the FIXED natural-bazar version (popd error-code, Python 3.11+/Node 20+ checks, completion markers). **Not tested on Windows from here.**

## Honest gaps
Real Twilio/bKash-API/SSLCommerz/Stripe redirect+IPN and Google are settings-ready stubs needing user credentials (COD, bKash manual TrxID, OTP demo, local SMS HTTP coded). No media upload, lab PDF files placeholder, rate limiting, Alembic not wired (create_all), PostgreSQL not live-tested (no server here), no screenshot visual QA, placeholder photos/store contact details, demo admin password must change. 64 districts included.

## Run
Windows: `start.bat` / `stop.bat`. Manual + demo accounts + OTP/payment setup: README.md.

## Visual fix pass (19 Dec 2026, screenshot-verified)
43 original photographic JPGs (hero/banners/products/story/store) replace flat SVG pack art; dense rebuild: Poppins, ~1500 container, badge logo, announcement left/orange, mint search, green nav with yellow active, photographic Bangla hero with red price seal + dots, huge category circles, exact card anatomy (SAVE pill, cream heart, orange category, stars, divider, stacked Add/Buy), black countdown boxes on cream, banded sections with eyebrow pills, tabbed range, brand tiles, portrait story cards, 12 certification seals, Bangla reviews, green flagship panel, watermark footer, collection banner+sidebar+mint toolbar, PDP size chips/FBT/orange Add+green Buy/sticky bar, 480px cart drawer with reservation strip, gift progress and black checkout. Demo/placeholder text removed from UI and visible seed copy.

QA (headless Chromium, production build, backend 8001/frontend 3001, popup cookie suppressed): home 1440×900 + full + 10 scrolls, collection, PDP, cart drawer (real Add-to-Cart click), mobile 390. Homepage 9,138px tall at 1440 (12,851px mobile); 0 broken images (92 on home), 0 demo/placeholder text, no horizontal overflow desktop or mobile. Fixes found by looking and re-screenshotted: centred story/cert headings (were pushed right), story photos matched to captions by collection (tapper/beekeeper/spice/rice/pickle), mustard oil no longer shows coconut photo and combos get distinct correct photos, PDP buy row above the 900px fold, chat pill hidden on PDP / raised on mobile so it never covers Buy Now, unreviewed cards show "Lab tested lot" instead of a blank row, mobile trust strip tightening, cart "1 item" spacing. Final `npm run build` passes; servers stopped.

Remaining honest differences vs the reference: original brand, logo, photos, prices, reviews and Bangla copy (not HF's); hero text is HTML over photography rather than baked into banner art, and 4 slides not their campaigns; 28 product photos shared across 169 SKUs with per-product crops, so sizes/siblings repeat a pack shot and PDP gallery is 4 crops of one photo; certification seals are generic marks, not real BSTI/BFSA logos; Beverage kept out of the top nav (would wrap at 1440); trust strip under hero is an addition; card/section px are estimated from screenshots, not measured from their CSS; no real videos behind story play buttons.
