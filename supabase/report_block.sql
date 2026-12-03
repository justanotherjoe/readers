-- Report and block for club posts (Google Play user generated content rules).
-- Reports land in the existing feedback inbox with page = 'report:<post id>'.
create table if not exists public.blocks(
  blocker uuid not null references auth.users on delete cascade,
  blocked uuid not null references auth.users on delete cascade,
  name text not null default 'Reader' check (char_length(name) <= 60),
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked));
alter table public.blocks enable row level security;
drop policy if exists "see my blocks" on public.blocks;
create policy "see my blocks" on public.blocks for select using (blocker = auth.uid());

create or replace function public.block_user(p_user uuid, p_name text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_user = auth.uid() then raise exception 'cannot block yourself'; end if;
  insert into public.blocks(blocker, blocked, name) values (auth.uid(), p_user, left(coalesce(nullif(trim(p_name),''),'Reader'),60))
    on conflict do nothing;
  delete from public.friendships
    where (requester = auth.uid() and addressee = p_user) or (requester = p_user and addressee = auth.uid());
end $$;

create or replace function public.unblock_user(p_user uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.blocks where blocker = auth.uid() and blocked = p_user;
end $$;

-- Hide posts by people I blocked.
drop policy if exists "read unlocked posts" on public.club_posts;
create policy "read unlocked posts" on public.club_posts for select using (
  is_member(club_id)
  and not exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = club_posts.user_id)
  and (user_id = auth.uid()
       or pick_id is distinct from (select c.pick_id from public.clubs c where c.id = club_posts.club_id)
       or ch <= my_ch(club_id)));

create or replace function public.report_post(p_post uuid, p_reason text, p_note text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare p record; who text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.club_posts where id = p_post and public.is_member(club_id);
  if not found then raise exception 'post not found'; end if;
  if p.user_id = auth.uid() then raise exception 'cannot report your own post'; end if;
  if exists (select 1 from public.feedback where user_id = auth.uid() and page = 'report:' || p_post::text) then return; end if;
  insert into public.feedback(user_id, text, page)
  values (auth.uid(),
    left('[report] ' || left(coalesce(p_reason,'Other'),40) || ' | by ' || coalesce(p.name,'Reader') || ': "' || p.text || '"'
      || case when coalesce(trim(p_note),'') <> '' then ' | note: ' || left(trim(p_note),300) else '' end, 2000),
    'report:' || p_post::text);
end $$;

create or replace function public.admin_remove_post(p_post uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  delete from public.club_posts where id = p_post;
end $$;

revoke all on function public.block_user(uuid,text), public.unblock_user(uuid), public.report_post(uuid,text,text), public.admin_remove_post(uuid) from public, anon;
grant execute on function public.block_user(uuid,text), public.unblock_user(uuid), public.report_post(uuid,text,text), public.admin_remove_post(uuid) to authenticated;
