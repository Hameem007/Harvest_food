# Harvest Food Service — Frontend

Next.js 15 App Router + TypeScript + Tailwind 4. Inter + Hind Siliguri.
Original brand, copy and generated SVG pack art only; every image slot is
replaceable (see `src/data/image-manifest.json` and `/style-guide`).

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8001/api
npm install
npm run dev                  # http://localhost:3001
npm run build && npm start
```

Coded to `../CONTRACT.md`. All fetches are try/catch: the build and the
storefront render with original demo fallback data when the backend is
offline, and real API data replaces it automatically when the backend is up
(checkout/order/admin actions need the backend and say so clearly if it is down).

Checkout is a modal (guest, 64 districts, COD/bKash, prepaid discount shown
in totals, বাংলা toggle); `/checkout` just opens it. Admin at `/admin`
(demo credentials in the project contract — change before launch), including
the full Settings page for OTP/SMS, bKash manual-or-API, online payment,
delivery, gift tiers, popup, chat and analytics.
