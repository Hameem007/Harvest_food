# Harvest Food Service — online grocery store

A complete e-commerce store for natural pantry food in Bangladesh: ghee and oils, raw honey, khejurer gur, dates, spices, pickles, nuts, whole grains and dry fish. Customers browse collections, pick sizes, apply coupons, unlock free gifts and check out as a guest with Cash on Delivery or bKash. Shop owners run everything from a built-in admin panel.

**Live demo:** https://harvest-food.onrender.com  (free hosting — the first visit after a quiet spell can take ~1 minute to wake up)

**Look inside the admin panel:** https://harvest-food.onrender.com/admin

| Email | Password |
|---|---|
| `demo@harvestfood.demo` | `demo1234` |

This is a **read-only demo account**: you can open every admin page — dashboard, products, orders, customers, settings — but saving, editing and deleting are disabled, and customer phone numbers, emails and addresses are masked.

**Try it as a customer:** browse, add to cart and check out with Cash on Delivery. To log in, enter any Bangladeshi mobile number (e.g. `01712345678`); the demo shows the one-time code on screen, so no SMS is needed.

### What customers get
- Home page with hero banners, category tabs, mega deals, brand spotlight and reviews
- Collections with filters (brand, price, stock), sorting and pagination; full-text search with suggestions
- Product pages with size options, reviews, related and frequently-bought-together items
- Cart with free-shipping progress and automatic free-gift tiers
- One-page checkout: 64 districts, Inside/Outside Dhaka delivery, COD or bKash, 5% prepaid discount, Bangla toggle
- Order tracking, mobile-OTP login, wishlist, saved addresses, order history
- Blog, careers, corporate orders, lab reports and certifications

### What the shop owner gets (`/admin`)
- Dashboard with orders, revenue, low-stock alerts
- Manage products, collections, brands, coupons, orders (status updates show on customer tracking), customers, blog, pages, jobs and enquiries
- Review moderation — new reviews stay hidden until approved
- Settings for store details, delivery fees, gifts, OTP/SMS, bKash, online payment, email, analytics — no code changes needed

The brand, copy and artwork are original demo content; replace them with your own before launch.

**Stack: Next.js 15.5 App Router + TypeScript + Tailwind 4 frontend · Python FastAPI + SQLAlchemy 2 backend · SQLite locally / PostgreSQL via `DATABASE_URL` — real deployable code.**

## Deploy on Render (free)
The repo includes a Render Blueprint (`render.yaml` + `Dockerfile`): one web service that runs the storefront and API together on a PostgreSQL database.

1. **Database.** `render.yaml` points at an existing Render Postgres named `natural-bazar-db` (Render allows one free database per workspace), and keeps every store table in its own `harvest` schema so it can share safely. To use your own database instead, change that name, or add a `databases:` block to `render.yaml`.
2. On [Render](https://render.com), choose **New → Blueprint**, pick this repository and click **Apply**. The first build takes about 5–10 minutes; the database seeds itself with the demo catalogue on first start only.
3. **Owner login:** `admin@harvestfood.demo` with the password in the service's **Settings → Environment → ADMIN_PASSWORD**. Change that value and redeploy to change the password.
4. **Public read-only login:** `demo@harvestfood.demo` / `demo1234` by default; change it with the `VIEWER_EMAIL` / `VIEWER_PASSWORD` environment variables.
5. **Updates:** after pushing to GitHub, use **Manual Deploy → Deploy latest commit** on the service.

Free-tier notes: the service sleeps after ~15 minutes idle (first visit then takes ~1 minute), and Render's free database expires after 30 days unless upgraded.

## Run — Windows one click
Double-click **`start.bat`** (checks Python 3.11+ / Node 20+, first run installs, copies env, seeds, starts both servers, opens http://localhost:3001). **`stop.bat`** stops ports 3001/8001. Keep server windows open.

## Run — manual
```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env          # set real JWT_SECRET
.venv/bin/python -m app.seed  # 169 products, 12 collections, 89 settings
.venv/bin/uvicorn app.main:app --reload --port 8001
```
```bash
cd frontend
npm install && cp .env.example .env.local
npm run dev                   # http://localhost:3001 · API docs :8001/docs
```
Local demo admin (your own machine only): `admin@harvestfood.demo` / `Admin1234!`. Customers log in by mobile OTP (demo code shown while DEBUG=true). Coupons `WELCOME10`, `FREEDEL`.

## Business rules (working)
Flat many-to-many collections · sizes as sibling products with Select Size chips · combos single SKU · vendor filter actually works · 12/page all, 16/page collection · cart reservation + gift tiers (free shipping ৳2,500, free mustard oil ৳3,000, oil+chilli ৳3,500 auto-added) · checkout **modal**, guest, 64 districts, Inside Dhaka ৳70 / Outside ৳130, free ≥৳2,500 · COD + bKash · **5% prepaid discount actually applied** · বাংলা checkout toggle · wishlist drawer · blog/careers/corporate/lab reports.

## Settings — set up later, no code changes
**Admin → Settings** (89 keys). Secrets masked, never in public API (verified).

### OTP (Settings → OTP)
Demo today. Go live: `provider` = `local_bd_sms`/`custom`/`twilio`; fill `api_key`, `api_secret`, `sender_id`, `base_url`; check `otp_length` 6, expiry, `template` contains `{code}`; set `DEBUG=false` in backend/.env. Local/custom does a real HTTP POST; Twilio is a marked stub in `backend/app/providers.py`.

### bKash (Settings → Payment bKash)
Manual works today: set `merchant_number`, customer enters TrxID. API/redirect fields present (app key/secret/username/password/sandbox) — tokenized redirect is a settings-ready stub, orders save payment-pending honestly.

### Online payment (SSLCommerz/Stripe)
Fields: enabled, provider, store_id/store_password or keys, sandbox, success/fail/cancel/IPN URLs. Redirect+IPN stub in providers.py until credentials are added. Prepaid % applies to bKash/online.

### Also configurable
Store details, announcement messages, delivery zones/free-shipping threshold, gift tiers, lead popup, COD, prepaid %, SMTP, Google (settings-only), chat, analytics, flagship store.

## Production checklist
DEBUG=false, strong JWT_SECRET, PostgreSQL, change admin password, real OTP/payment credentials, real photos/copy/store details, HTTPS/CORS, Alembic migrations before evolving live DB, rate limiting, media upload.
See `BUILD_REPORT.md`, `CONTRACT.md`, backend/frontend READMEs.

## License
MIT — see [LICENSE](LICENSE).
