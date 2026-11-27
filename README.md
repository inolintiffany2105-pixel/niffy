# ThreadMix storefront

A responsive Next.js App Router storefront based on the ThreadMix frames in Figma. Routes cover home, shop, product detail, outfit builder, cart, checkout, confirmation, account, and studio dashboard screens. It uses Tailwind CSS 4 alongside the page stylesheet, with the exported Figma photography stored locally in `public/images`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key from Supabase.
2. Apply the SQL files in `supabase/migrations/` in timestamp order. They create the catalog, customer profiles, orders, order items, and saved outfits with row-level security, then seed the six ThreadMix products and restrict the admin-check helper to the private schema.
3. Sign in at `/login` with the admin email. After the auth profile is created, promote it from the Supabase SQL Editor with the commented statement at the end of the migration.

The catalog and admin dashboard read from Supabase once configured. Admin inventory changes and product creation require an authenticated profile with the `admin` role. Order and payment creation is intentionally not enabled in this integration; payment fields are never sent to Supabase.

## Production build

```bash
npm run build
npm start
```
