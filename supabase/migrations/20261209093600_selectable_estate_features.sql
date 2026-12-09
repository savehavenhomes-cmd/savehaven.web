alter table public.properties
  add column estate_features text[] not null default '{}'
    check (cardinality(estate_features) <= 30);

update public.properties
set estate_features = estates.features
from public.estates
where properties.estate_id = estates.id;

alter table public.properties
  add constraint properties_selected_estate_features_check
  check (
    cardinality(estate_features) = 0
    or (estate_id is not null and property_type = 'Residential')
  );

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
    'estate_features', case when old.estate_features is distinct from new.estate_features then jsonb_build_object('from', old.estate_features, 'to', new.estate_features) end,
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
