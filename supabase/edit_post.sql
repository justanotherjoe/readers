alter table public.club_posts add column if not exists edited_at timestamptz;
create or replace function public.edit_post(p_post uuid, p_text text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t text := btrim(coalesce(p_text,'')); n timestamptz := now();
begin
  if auth.uid() is null then raise exception 'sign in required'; end if;
  if length(t) < 1 or length(t) > 2000 then raise exception 'bad length'; end if;
  update public.club_posts set text = t, edited_at = n where id = p_post and user_id = auth.uid();
  if not found then raise exception 'not your post'; end if;
  return n;
end $$;
revoke execute on function public.edit_post(uuid,text) from public, anon;
grant execute on function public.edit_post(uuid,text) to authenticated;
