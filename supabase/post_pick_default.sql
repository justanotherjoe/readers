-- Posts must carry the club's current pick_id; fill it in server side when the client leaves it out.
create or replace function public.set_post_pick() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.pick_id is null then
    select c.pick_id into new.pick_id from public.clubs c where c.id = new.club_id;
  end if;
  return new;
end $$;
revoke execute on function public.set_post_pick() from public, anon, authenticated;
drop trigger if exists club_posts_set_pick on public.club_posts;
create trigger club_posts_set_pick before insert on public.club_posts
for each row execute function public.set_post_pick();
