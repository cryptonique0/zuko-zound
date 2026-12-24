# Zuko Zound

AI music studio built with Next.js, Supabase and Treblo.

## Setup
1. Create a free project at supabase.com. In the SQL Editor, run `supabase/schema.sql`.
2. Create an API key at treblo.com/developers.
3. Copy `.env.example` to `.env.local` and fill it in.
4. `npm install`, then `npm run dev`.

## Deploy (Vercel)
Import this repo, add the same environment variables, and deploy.
Then in Supabase, under Authentication > URL Configuration, set the Site URL to your live address
and add `https://YOUR-DOMAIN/auth/callback` to the redirect URLs.

## Costs
`DAILY_SONGS_PER_USER` and `DAILY_SONGS_TOTAL` cap spending. Each song uses 100 Treblo credits.
