# Harvest Food Service — Backend (FastAPI)

Python FastAPI + SQLAlchemy 2 + Pydantic. SQLite by default (`harvest_food.db`),
PostgreSQL via `DATABASE_URL`. Schema is created with `create_all` (Alembic is in
requirements but not wired — add migrations before evolving a live production DB).

## Run
```bash
python -m venv .venv
.venv/bin/pip install -r requirements.txt   # Windows: .venv\Scripts\pip
.venv/bin/python -m app.seed                # clean demo seed (169 products)
.venv/bin/uvicorn app.main:app --port 8001
```
API: http://localhost:8001/api/health · docs http://localhost:8001/docs
Demo admin (change immediately): `admin@harvestfood.demo` / `Admin1234!`

`python -m app.seed` RESETS demo data: it clears products/content/orders/leads/customers
and reseeds. Settings are seeded only if missing, so owner edits survive.

## Rules implemented
- Flat collections (many-to-many), brand collections, sizes as sibling products, combos as single SKUs.
- All products 12/page, collections 16/page, 8 sorts (+relevance), working vendor/price/availability/tag filters + facets.
- Shipping: Dhaka ৳70, outside ৳130, free at ৳2,500+. Gifts auto-added at ৳0: ৳3,000 mustard oil, ৳3,500 oil + chilli (cumulative tiers, settings-driven).
- Prepaid discount (default 5%, settings) actually applied for bKash/online in quote and order.
- Coupons `WELCOME10` (10%), `FREEDEL` (free shipping). Guest checkout, BD mobile validation, stock decrement.
- OTP login (+88, 6-digit). Demo provider returns `demo_code` only when DEBUG=true.

## Settings (Admin > Settings, no code edits)
Store, announcement, delivery zones/free shipping, gift tiers, lead popup, prepaid %,
OTP/SMS (demo / local_bd_sms / custom HTTP / Twilio stub), COD, bKash manual TrxID +
API/redirect fields, online SSLCommerz/Stripe fields, SMTP, Google (optional), chat,
analytics, flagship. Secrets are masked as `***` in admin, masked values are ignored on
save, and `/api/settings/public` is an explicit allow-list (secrets cannot leak).

Working today: demo OTP, local/custom SMS HTTP call, COD, bKash manual TrxID, SMTP send.
Stubs with the seam marked in `app/providers.py`: Twilio, bKash tokenized API redirect,
SSLCommerz/Stripe redirect + IPN/webhook — orders save as payment-pending with an honest
message; no money is pretended to be taken. Google sign-in is settings-only (not wired).

## Production checklist
DEBUG=false, strong JWT_SECRET, PostgreSQL, change admin password, real OTP/payment
credentials, real store details/photos/copy, Alembic migrations, HTTPS + CORS_ORIGINS.
All seeded copy/brands are original demo placeholders.
