create type public.app_role as enum ('customer', 'agent', 'admin');
create type public.property_status as enum ('draft', 'published', 'archived');
create type public.property_availability as enum (
  'available',
  'limited',
  'reserved',
  'sold'
);
create type public.booking_status as enum (
  'requested',
  'confirmed',
  'reschedule_requested',
  'completed',
  'cancelled',
  'no_show'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create function public.is_agent()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'agent'
  );
$$;

create function public.is_valid_time_zone(value text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from pg_catalog.pg_timezone_names
    where name = value
  );
$$;

create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(trim(slug)) > 0),
  title text not null check (char_length(trim(title)) between 5 and 160),
  description text not null default '' check (char_length(description) <= 10000),
  property_type text not null check (
    property_type in ('Residential', 'Commercial', 'Agricultural')
  ),
  location text not null check (char_length(trim(location)) between 2 and 180),
  area_sqm numeric(12, 2) not null check (area_sqm > 0),
  price_ngn numeric(18, 2) not null check (price_ngn > 0),
  title_type text not null default '' check (char_length(title_type) <= 120),
  title_verified boolean not null default false,
  features text[] not null default '{}',
  status public.property_status not null default 'draft',
  availability public.property_availability not null default 'available',
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    status <> 'published'
    or char_length(trim(description)) >= 20
  )
);

create index properties_public_listing_idx
  on public.properties (status, availability, updated_at desc);
create index properties_location_idx on public.properties (location);

create trigger properties_set_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null default '',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now()
);

create index property_images_order_idx
  on public.property_images (property_id, sort_order);

create table public.property_events (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  event_type text not null check (event_type in ('created', 'updated')),
  changes jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index property_events_property_idx
  on public.property_events (property_id, created_at desc);

create function public.record_property_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_fields jsonb;
begin
  if tg_op = 'INSERT' then
    insert into public.property_events (property_id, actor_id, event_type, changes)
    values (new.id, (select auth.uid()), 'created', to_jsonb(new));
    return new;
  end if;

  changed_fields := jsonb_strip_nulls(jsonb_build_object(
    'title', case when old.title is distinct from new.title then jsonb_build_object('from', old.title, 'to', new.title) end,
    'description', case when old.description is distinct from new.description then jsonb_build_object('from', old.description, 'to', new.description) end,
    'property_type', case when old.property_type is distinct from new.property_type then jsonb_build_object('from', old.property_type, 'to', new.property_type) end,
    'location', case when old.location is distinct from new.location then jsonb_build_object('from', old.location, 'to', new.location) end,
    'area_sqm', case when old.area_sqm is distinct from new.area_sqm then jsonb_build_object('from', old.area_sqm, 'to', new.area_sqm) end,
    'price_ngn', case when old.price_ngn is distinct from new.price_ngn then jsonb_build_object('from', old.price_ngn, 'to', new.price_ngn) end,
    'title_type', case when old.title_type is distinct from new.title_type then jsonb_build_object('from', old.title_type, 'to', new.title_type) end,
    'title_verified', case when old.title_verified is distinct from new.title_verified then jsonb_build_object('from', old.title_verified, 'to', new.title_verified) end,
    'features', case when old.features is distinct from new.features then jsonb_build_object('from', old.features, 'to', new.features) end,
    'status', case when old.status is distinct from new.status then jsonb_build_object('from', old.status, 'to', new.status) end,
    'availability', case when old.availability is distinct from new.availability then jsonb_build_object('from', old.availability, 'to', new.availability) end
  ));

  if changed_fields <> '{}'::jsonb then
    insert into public.property_events (property_id, actor_id, event_type, changes)
    values (new.id, (select auth.uid()), 'updated', changed_fields);
  end if;
  return new;
end;
$$;

create trigger properties_record_event
after insert or update on public.properties
for each row execute function public.record_property_event();

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete restrict,
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 120),
  customer_email text not null check (
    char_length(customer_email) <= 254
    and customer_email = lower(trim(customer_email))
    and customer_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  customer_phone text not null check (char_length(trim(customer_phone)) between 7 and 40),
  appointment_at timestamptz not null,
  customer_timezone text not null default 'Africa/Lagos'
    check (public.is_valid_time_zone(customer_timezone)),
  customer_note text not null default '' check (char_length(customer_note) <= 2000),
  admin_notes text not null default '' check (char_length(admin_notes) <= 4000),
  status public.booking_status not null default 'requested',
  agent_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bookings_schedule_idx on public.bookings (appointment_at, status);
create index bookings_agent_schedule_idx
  on public.bookings (agent_id, appointment_at);
create index bookings_property_idx on public.bookings (property_id, created_at desc);
create index bookings_request_limit_idx
  on public.bookings (lower(customer_email), created_at desc);

create function public.limit_public_booking_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.bookings
    where lower(customer_email) = lower(new.customer_email)
      and created_at > now() - interval '15 minutes'
  ) >= 3 then
    raise exception 'Too many inspection requests. Try again later.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger bookings_limit_public_requests
before insert on public.bookings
for each row execute function public.limit_public_booking_requests();

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create table public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  event_type text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index booking_events_booking_idx
  on public.booking_events (booking_id, created_at desc);

create function public.record_booking_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.booking_events (booking_id, actor_id, event_type, details)
    values (new.id, (select auth.uid()), 'requested', jsonb_build_object('status', new.status));
    return new;
  end if;

  if old.status is distinct from new.status then
    insert into public.booking_events (booking_id, actor_id, event_type, details)
    values (
      new.id,
      (select auth.uid()),
      'status_changed',
      jsonb_build_object('from', old.status, 'to', new.status)
    );
  end if;

  if old.agent_id is distinct from new.agent_id then
    insert into public.booking_events (booking_id, actor_id, event_type, details)
    values (
      new.id,
      (select auth.uid()),
      'agent_assigned',
      jsonb_build_object('from', old.agent_id, 'to', new.agent_id)
    );
  end if;

  if old.appointment_at is distinct from new.appointment_at then
    insert into public.booking_events (booking_id, actor_id, event_type, details)
    values (
      new.id,
      (select auth.uid()),
      'appointment_rescheduled',
      jsonb_build_object('from', old.appointment_at, 'to', new.appointment_at)
    );
  end if;
  return new;
end;
$$;

create trigger bookings_record_event
after insert or update on public.bookings
for each row execute function public.record_booking_event();

grant select, update on public.profiles to authenticated;
grant select on public.properties to anon, authenticated;
grant insert, update on public.properties to authenticated;
grant select on public.property_images to anon, authenticated;
grant insert, update, delete on public.property_images to authenticated;
grant select on public.property_events to authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.booking_events to authenticated;

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.property_events enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_events enable row level security;

create policy "Profiles are visible to their owner or admins"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Admins can update profiles"
on public.profiles for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Published available properties are public"
on public.properties for select to anon, authenticated
using (
  status = 'published'
  and availability in ('available', 'limited')
);

create policy "Admins can manage properties"
on public.properties for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Published property images are public"
on public.property_images for select to anon, authenticated
using (
  exists (
    select 1
    from public.properties
    where properties.id = property_images.property_id
      and properties.status = 'published'
      and properties.availability in ('available', 'limited')
  )
);

create policy "Admins can manage property images"
on public.property_images for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Admins can read property events"
on public.property_events for select to authenticated
using ((select public.is_admin()));

create policy "Public can request an inspection"
on public.bookings for insert to anon, authenticated
with check (
  status = 'requested'
  and agent_id is null
  and admin_notes = ''
  and appointment_at > now()
  and created_at between now() - interval '1 minute' and now() + interval '1 minute'
  and exists (
    select 1
    from public.properties
    where properties.id = bookings.property_id
      and properties.status = 'published'
      and properties.availability in ('available', 'limited')
  )
);

create policy "Admins can manage bookings"
on public.bookings for all to authenticated
using ((select public.is_admin()))
with check (
  (select public.is_admin())
  and (
    agent_id is null
    or exists (
      select 1
      from public.profiles
      where profiles.id = bookings.agent_id
        and profiles.role = 'agent'
    )
  )
);

create policy "Assigned agents can read their bookings"
on public.bookings for select to authenticated
using (
  agent_id = (select auth.uid())
  and (select public.is_agent())
);

create policy "Admins can read booking events"
on public.booking_events for select to authenticated
using ((select public.is_admin()));

create policy "Assigned agents can read booking events"
on public.booking_events for select to authenticated
using (
  (select public.is_agent())
  and exists (
    select 1 from public.bookings
    where bookings.id = booking_events.booking_id
      and bookings.agent_id = (select auth.uid())
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Published property images can be signed"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'property-images'
  and (
    (select public.is_admin())
    or exists (
      select 1
      from public.property_images
      join public.properties
        on properties.id = property_images.property_id
      where property_images.storage_path = objects.name
        and properties.status = 'published'
        and properties.availability in ('available', 'limited')
    )
  )
);

create policy "Admins can upload property images to their own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'property-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.is_admin())
);

create policy "Admins can update property images"
on storage.objects for update to authenticated
using (
  bucket_id = 'property-images'
  and (select public.is_admin())
)
with check (
  bucket_id = 'property-images'
  and (select public.is_admin())
);

create policy "Admins can delete property images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'property-images'
  and (select public.is_admin())
);
