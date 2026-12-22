-- Welcome screen for friend invites: returns only the first name for a friend code.
-- Callable before sign in so the invited person sees "Joe invited you".
create or replace function public.inviter_first_name(p_code text) returns text
language sql stable security definer set search_path = public as $$
  select nullif(left(split_part(btrim(name), ' ', 1), 30), '')
  from public.profiles
  where code = lower(regexp_replace(coalesce(p_code, ''), '[^a-zA-Z0-9]', '', 'g'))
    and btrim(name) <> '' and name <> 'Reader'
  limit 1
$$;
revoke all on function public.inviter_first_name(text) from public;
grant execute on function public.inviter_first_name(text) to anon, authenticated;
