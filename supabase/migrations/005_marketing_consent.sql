alter table public.profiles
  add column if not exists marketing_opt_in boolean not null default false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, locale, roles, marketing_opt_in)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    case when new.raw_user_meta_data->>'locale' = 'en' then 'en' else 'ro' end,
    array['user']::text[],
    case
      when lower(coalesce(new.raw_user_meta_data->>'marketing_opt_in', '')) in ('true', '1', 't', 'yes') then true
      else false
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
