# DreamDrape.pk

Premium Next.js storefront and admin workspace for DreamDrape Pakistan.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/` — storefront
- `/shop` — catalogue
- `/product/[slug]` — product details
- `/cart` — shopping bag
- `/checkout` — checkout
- `/track` — order tracking
- `/about`, `/contact`, `/privacy`, `/returns`, `/terms`
- `/admin` — admin workspace
- `/admin/login` — Supabase authentication

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Run `supabase/schema.sql` in the Supabase SQL editor.
5. Create admin authentication users and corresponding `admin_users` rows.

Never place Supabase service-role credentials or other secrets in `NEXT_PUBLIC_*` variables or frontend code.

The included storefront/admin currently contain local/demo interactions. Connect the UI's product, order, customer, coupon, settings and file-upload actions to Supabase and server-side RPCs for production use.
