-- Applied 2026-11-28. Security hardening before opening testing to strangers.
-- 1. Club codes 6 -> 10 hex chars. 6 was 16.7M, brute forceable by script as
--    the club count grows. Existing codes keep working.
alter table public.clubs
  alter column code set default substr(md5((random())::text || (clock_timestamp())::text), 1, 10);

-- 2. "owner edits club" had WITH CHECK (true): an owner could reassign ownership
--    or rewrite the club code. Pinned to themselves.
drop policy if exists "owner edits club" on public.clubs;
create policy "owner edits club" on public.clubs
  for update using (owner = auth.uid()) with check (owner = auth.uid());

-- 3. Browser maxlength is advice, not a limit. Enforced server side.
alter table public.clubs
  add constraint clubs_name_len check (char_length(name) between 1 and 80) not valid;
alter table public.club_members
  add constraint club_members_name_len check (char_length(name) between 1 and 60) not valid;
alter table public.club_posts
  add constraint club_posts_text_len check (char_length(text) between 1 and 2000) not valid;
alter table public.clubs validate constraint clubs_name_len;
alter table public.club_members validate constraint club_members_name_len;
alter table public.club_posts validate constraint club_posts_text_len;

-- Applied 2026-11-28, second pass.
-- find_readers returned p.code, a permanent shareable secret, for every
-- discoverable profile matching a 2-character substring, so any signed-in user
-- could iterate short strings and harvest friend codes. It now returns user_id,
-- which is only actionable through request_friend_profile below.
drop function if exists public.find_readers(text);
create function public.find_readers(p_q text)
returns table(user_id uuid, name text, username text)
language sql stable security definer set search_path to 'public'
as $$
  select p.user_id, p.name, p.username from public.profiles p
  where auth.uid() is not null and p.discoverable and p.user_id <> auth.uid()
    and length(trim(p_q)) >= 2
    and (position(lower(trim(p_q)) in lower(p.name)) > 0
      or position(lower(ltrim(trim(p_q), '@')) in lower(coalesce(p.username, ''))) > 0)
  order by p.name limit 10
$$;
revoke all on function public.find_readers(text) from public;
grant execute on function public.find_readers(text) to authenticated;

-- Only works while the target is still discoverable, so leaving search also
-- removes the ability to be added this way. request_friend_user is unchanged
-- and still covers club co-members.
create or replace function public.request_friend_profile(p_user uuid)
returns jsonb language plpgsql security definer set search_path to 'public'
as $$
declare t public.profiles;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if p_user = auth.uid() then raise exception 'That is you'; end if;
  select * into t from public.profiles where user_id = p_user and discoverable;
  if not found then raise exception 'That reader is no longer listed in search'; end if;
  return public.request_friend(t.code);
end $$;
revoke all on function public.request_friend_profile(uuid) from public;
grant execute on function public.request_friend_profile(uuid) to authenticated;

-- Supabase grants EXECUTE to anon by default at the schema level. Each function
-- already checks auth.uid(), so nothing was exploitable, but anon has no reason
-- to reach them.
revoke execute on function public.find_readers(text) from anon;
revoke execute on function public.request_friend_profile(uuid) from anon;
revoke execute on function public.request_friend(text) from anon;
revoke execute on function public.request_friend_user(uuid) from anon;
revoke execute on function public.respond_friend(uuid, boolean) from anon;
revoke execute on function public.remove_friend(uuid) from anon;
revoke execute on function public.my_friends() from anon;
revoke execute on function public.join_club(text, text) from anon;
revoke execute on function public.are_friends(uuid, uuid) from anon;
revoke execute on function public.is_member(uuid) from anon;
revoke execute on function public.my_ch(uuid) from anon;
