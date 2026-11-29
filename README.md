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

Schema changes must be written as migrations in `supabase/migrations/`. Seed
data belongs in `supabase/seed.sql`.

```bash
npx supabase start
npx supabase db reset
npx supabase gen types typescript --local > src/types/database.ts
```

Never expose `SUPABASE_SERVICE_ROLE_KEY` or payment secrets in browser code.

## Scripts

- `npm run dev` - local development
- `npm run build` - production build
- `npm run lint` - lint
- `npm run format` - format with Prettier

## Project status

Phase 1 foundation is in progress. The database and full product experience
are implemented in subsequent phases.
