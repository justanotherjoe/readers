-- Applied 2026-11-29. Clubs outlive their book.
-- A club was structurally one book: finish it and the club had nowhere to go.
-- Clubs now own a sequence of picks. clubs.book_* stays as a mirror of the
-- current pick so existing reads keep working; club_picks is the history,
-- and clubs.pick_id being null means the club is between books.
create table if not exists public.club_picks (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  book_title text not null check (char_length(book_title) between 1 and 200),
  book_author text not null default '' check (char_length(book_author) <= 200),
  pages int not null default 0,
  chapters jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists club_picks_club on public.club_picks(club_id, started_at desc);
alter table public.clubs add column if not exists pick_id uuid references public.club_picks(id) on delete set null;
alter table public.clubs alter column book_title drop not null;
alter table public.clubs alter column book_author drop not null;

-- A post belongs to the pick it was written under, so a new book does not drag
-- old chapter comments onto its chapters.
alter table public.club_posts add column if not exists pick_id uuid references public.club_picks(id) on delete cascade;

create table if not exists public.club_noms (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default 'Reader' check (char_length(name) between 1 and 60),
  title text not null check (char_length(title) between 1 and 200),
  author text not null default '' check (char_length(author) <= 200),
  pages int not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists club_noms_one_each on public.club_noms(club_id, user_id, lower(title));

-- Backfill (run once): each existing club's current book becomes its first pick.
insert into public.club_picks (club_id, book_title, book_author, pages, chapters)
select c.id, coalesce(c.book_title,'Untitled'), coalesce(c.book_author,''), coalesce(c.pages,0), coalesce(c.chapters,'[]'::jsonb)
from public.clubs c where c.pick_id is null and c.book_title is not null;
update public.clubs c set pick_id = p.id from public.club_picks p where p.club_id = c.id and c.pick_id is null;
update public.club_posts p set pick_id = c.pick_id from public.clubs c where c.id = p.club_id and p.pick_id is null;

alter table public.club_picks enable row level security;
alter table public.club_noms enable row level security;
create policy "see club picks" on public.club_picks for select using (public.is_member(club_id));
create policy "see club noms" on public.club_noms for select using (public.is_member(club_id));
create policy "nominate in my club" on public.club_noms for insert
  with check (user_id = auth.uid() and public.is_member(club_id));
create policy "drop my nomination" on public.club_noms for delete
  using (user_id = auth.uid() or exists (select 1 from public.clubs c where c.id = club_id and c.owner = auth.uid()));

-- Posts on a finished pick stay readable: that book is done, nothing to spoil.
-- Posts on the live pick keep the chapter gate.
drop policy if exists "read unlocked posts" on public.club_posts;
create policy "read unlocked posts" on public.club_posts for select using (
  public.is_member(club_id) and (
    user_id = auth.uid()
    or pick_id is distinct from (select c.pick_id from public.clubs c where c.id = club_posts.club_id)
    or ch <= public.my_ch(club_id)));
drop policy if exists "post in unlocked chapter" on public.club_posts;
create policy "post in unlocked chapter" on public.club_posts for insert with check (
  user_id = auth.uid() and public.is_member(club_id) and ch <= public.my_ch(club_id)
  and pick_id is not distinct from (select c.pick_id from public.clubs c where c.id = club_posts.club_id));

-- RPCs. finish_pick and start_pick are owner only; nominate is any member.
-- Function bodies are in the migration history; re-apply from there if restoring.
revoke execute on function public.finish_pick(uuid) from anon;
revoke execute on function public.start_pick(uuid, text, text, integer, jsonb) from anon;
revoke execute on function public.nominate(uuid, text, text, integer, text) from anon;
