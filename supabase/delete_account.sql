-- Self service account deletion. Called from Profile > Delete account.
-- Everything tied to the user cascades from auth.users (shelves, profile,
-- club memberships, posts, nominations, friendships, recommendations, invites,
-- feedback). The one exception is clubs.owner, which has no cascade, so owned
-- clubs are handled first: ownership moves to the longest standing other
-- member, or the club is deleted if nobody else is in it.
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); c record; nxt uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  for c in select id from public.clubs where owner = uid loop
    select user_id into nxt from public.club_members
      where club_id = c.id and user_id <> uid order by joined_at limit 1;
    if nxt is not null then
      update public.clubs set owner = nxt where id = c.id;
    else
      update public.clubs set pick_id = null where id = c.id;
      delete from public.club_posts where club_id = c.id;
      delete from public.club_noms where club_id = c.id;
      delete from public.club_members where club_id = c.id;
      delete from public.club_picks where club_id = c.id;
      delete from public.clubs where id = c.id;
    end if;
  end loop;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
