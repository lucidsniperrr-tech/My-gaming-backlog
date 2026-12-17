# PlayStation Vault

A responsive, cloud-synced PlayStation game backlog built with Next.js, Supabase Auth and Postgres. Designed for PS5/PS4, with wishlist, backlog, status tracking, playtime, ratings, notes, artwork lookup, and JSON import/export.

## Requirements

- Node.js 20.9+
- A Supabase account/project
- A Vercel account
- Optional RAWG API key for game search/artwork lookup

## 1. Create the Supabase database

1. Create a project at https://supabase.com/dashboard.
2. Open **SQL Editor → New query**.
3. Paste and run `supabase/schema.sql`.
4. In **Project Settings → API**, copy the Project URL and anon/public key.
5. In **Authentication → URL Configuration**, set the Site URL to your eventual website URL (for local development use `http://localhost:3000`).
6. Add redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-DOMAIN.vercel.app/auth/callback`
   - `https://YOUR-CUSTOM-DOMAIN/auth/callback`

Email magic-link authentication is enabled through Supabase Auth. Configure an SMTP provider under Supabase Authentication settings before production use for reliable delivery and branded email.

## 2. Run locally

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
RAWG_API_KEY=
```

Then:

```bash
npm run dev
```

Visit http://localhost:3000.

## 3. Optional game search / cover lookup

1. Create a RAWG account and obtain an API key: https://rawg.io/apidocs.
2. Set `RAWG_API_KEY` in `.env.local`.
3. Restart the dev server.

The key is used only by the server-side API route. Game search is optional; manual entry and image URLs always work. Check RAWG's current API terms, attribution requirements, and commercial-use limits before public/commercial use.

## 4. Deploy to Vercel

1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the Next.js defaults.
3. In **Project → Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `RAWG_API_KEY` (optional)
4. Deploy.
5. Add your custom domain in **Project → Settings → Domains**.
6. Follow Vercel's DNS instructions at your domain registrar. DNS records vary by domain and Vercel's current instructions should be followed exactly.
7. Add your final custom domain and `www` variant (if used) to Supabase **Authentication → URL Configuration** and redirect URLs. Set the custom domain as the Site URL.
8. Redeploy after environment variable changes.

## 5. Security and production checklist

- The app uses Supabase Row Level Security. Each user can only read/write rows whose `user_id` matches their authenticated user ID.
- Never expose a Supabase `service_role` key in browser code or `NEXT_PUBLIC_` variables. This app only needs the anon/public key; RLS is mandatory.
- Configure production SMTP, email templates, rate limits and allowed auth URLs in Supabase.
- Add a privacy policy and terms before inviting the public.
- Set up Supabase backups/retention appropriate to your needs. Use Export library for personal backups.
- Artwork URLs and metadata are provided by third parties. Confirm API licensing/attribution and image-host permissions.
- No direct PlayStation Network account sync is implemented. Sony does not provide a general public consumer API for arbitrary library syncing; do not share PSN passwords or session cookies with unofficial services.

## Import format

Import JSON as an array of objects. Accepted keys include `title` (or `name`), `platform`, `genre`, `status`, `hours`, `rating`, `cover`, and `notes`. Export from the app creates a compatible JSON backup.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm start` — run production build locally
