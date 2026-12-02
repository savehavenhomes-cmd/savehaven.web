# Save Haven Homes

A Nigerian real estate ecommerce platform built with Next.js, Supabase,
Tailwind CSS, and ALATPay.

## Requirements

- Node.js 22+ recommended
- npm
- Supabase CLI

## Local setup

1. Copy `.env.example` to `.env.local` and add the Supabase and payment
   configuration.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the application:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

## Supabase

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from
your Supabase project. The browser and cookie-based server clients use the
publishable key; the server client keeps requests scoped to the signed-in user
and subject to Row Level Security (RLS).

`SUPABASE_SECRET_KEY` is optional and must remain server-only. It bypasses RLS
and is not used by the current browser or user-session clients. Only use it
for server operations that explicitly require elevated access and perform
their own authorization checks. The clients temporarily accept the legacy
`NEXT_PUBLIC_SUPABASE_ANON_KEY` as a fallback while existing local
configurations are migrated.

Schema changes must be written as migrations in `supabase/migrations/`. Seed
data belongs in `supabase/seed.sql`.

```bash
npx supabase start
npx supabase db reset
npx supabase gen types typescript --local > src/types/database.ts
```

Never expose `SUPABASE_SECRET_KEY` or payment secrets in browser code.

## Scripts

- `npm run dev` - local development
- `npm run build` - production build
- `npm run lint` - lint
- `npm run format` - format with Prettier

## Project status

Phase 1 foundation is in progress. The database and full product experience
are implemented in subsequent phases.
