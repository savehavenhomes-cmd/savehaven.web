create table public.estates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null default '' check (char_length(description) <= 10000),
  location text not null check (char_length(trim(location)) between 2 and 180),
  features text[] not null default '{}'
    check (cardinality(features) <= 30),
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger estates_set_updated_at
before update on public.estates
for each row execute function public.set_updated_at();

alter table public.properties
  add column estate_id uuid references public.estates (id) on delete set null;

alter table public.properties
  add constraint properties_estate_residential_check
  check (estate_id is null or property_type = 'Residential');

create index properties_estate_idx on public.properties (estate_id);

create or replace function public.record_property_event()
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
    'estate_id', case when old.estate_id is distinct from new.estate_id then jsonb_build_object('from', old.estate_id, 'to', new.estate_id) end,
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

grant select on public.estates to anon, authenticated;
grant insert, update on public.estates to authenticated;

alter table public.estates enable row level security;

create policy "Estates for visible property listings are public"
on public.estates for select to anon, authenticated
using (
  exists (
    select 1
    from public.properties
    where properties.estate_id = estates.id
      and properties.status = 'published'
      and properties.availability in ('available', 'limited')
  )
);

create policy "Admins can manage estates"
on public.estates for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
