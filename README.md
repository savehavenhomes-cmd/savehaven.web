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

### Admin dashboard

The admin area is available at `/admin`. Apply the dashboard migration to the
target Supabase project before using it:

```bash
npx supabase db push
```

Create administrator and agent accounts from Supabase Auth (self-service
registration is not enabled). New accounts receive a `customer` profile by
default. Promote an account from the Supabase SQL Editor using its Auth email:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@example.com'
);
```

To enable agent assignment, create the agent's Auth account and set its
`public.profiles.role` to `agent`. Agent accounts are selectable in booking
management; agent self-service dashboard access is not part of this release.
Do not grant roles based on user-editable metadata.

Property images use the private `property-images` Storage bucket created by
the migration. The application creates short-lived signed URLs only for images
belonging to published properties; public image URLs expire after 15 minutes.
An already-issued URL remains valid until it expires, even if a listing is
unpublished during that window.
The migration also creates the property, booking, audit-history, and RLS
policies used by the dashboard. Review and apply migrations through the
project's normal database change process before deploying application code.
Estates can be managed from `/admin/estates`. Add shared features to an estate's
feature list, then choose which features apply when linking a residential
property. Property-specific feature options are also reused among properties
in the same estate. Other property types and standalone residential properties
remain unlinked. Apply all migrations with `npx supabase db push` before using
estate management.

Booking status and assignment emails are sent through Resend when
`RESEND_API_KEY` and `RESEND_FROM_EMAIL` are configured. The sender address
must be verified with Resend. If email is not configured or delivery fails,
the booking change is still saved and the dashboard reports the notification
issue.

Public inspection requests are accepted only for published properties marked
available or limited. New requests are private to administrators until an
agent is assigned; assigned agents can read their own bookings through RLS.
The database limits each email address to three requests in a 15-minute
window. Admins can update an appointment in the customer's saved time zone;
agent assignments are checked for other active appointments within one hour.

## Scripts

- `npm run dev` - local development
- `npm run build` - production build
- `npm run lint` - lint
- `npm run format` - format with Prettier

## Project status

Phase 1 foundation is in progress. The database and full product experience
are implemented in subsequent phases.
