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
