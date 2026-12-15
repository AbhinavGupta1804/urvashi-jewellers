# Urvashi Jewellers

Luxury jewellery website with a live product catalogue and admin panel.

## Run locally

```bash
npm install
npm run dev
```

- Website: http://127.0.0.1:5173/
- Admin panel: http://127.0.0.1:5173/admin/login
- Default admin password: `urvashi2026`

## Supabase setup (one-time)

1. Put keys in `.env` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
2. Open Supabase → **SQL Editor**
3. Paste and run `supabase/schema.sql`
4. Seed products:

```bash
npm run seed
```

Images upload to the `product-images` storage bucket. Product data lives in the `products` table.

## Cart + checkout → Google Sheet

1. Create a Google Sheet
2. Extensions → Apps Script → paste `google-apps-script/Code.gs`
3. Deploy → New deployment → Web app
   - Execute as: Me
   - Who has access: Anyone
4. Copy the Web App URL into `.env`:

```bash
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/XXXX/exec
```

5. Restart the server (`npm run start` or `npm run dev`)

Flow: Add to cart → `/cart` → Proceed to checkout → `/checkout` → Checkout saves the order to Google Sheets.

## What the admin can do

- Add / edit / delete products
- Upload product photos
- Change name, category, price, discount, size, material, SKU
- Publish or unpublish items
- Changes appear on the website automatically


## Scripts

- `npm run dev` — API + website together
- `npm run seed` — seed Supabase products
- `npm run build` — production frontend build
- `npm run start` — API only
