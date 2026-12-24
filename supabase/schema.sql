-- Feltbook database setup. Run once in Supabase Dashboard > SQL Editor.

-- Books: one row per felt photobook. `data` holds { pages: [...] } exactly as the editor uses it
-- (layouts, photos URLs, optional crops, items).
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default '우리의 펠트북',
  data jsonb not null default '{"pages": []}'::jsonb,
  share_id text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_owner_idx on public.books (owner);

alter table public.books enable row level security;

-- Newer projects may not grant table access by default; RLS below still limits rows to the owner.
grant select, insert, update, delete on public.books to authenticated;

drop policy if exists "owners read own books" on public.books;
create policy "owners read own books" on public.books
  for select to authenticated using (owner = auth.uid());

drop policy if exists "owners insert own books" on public.books;
create policy "owners insert own books" on public.books
  for insert to authenticated with check (owner = auth.uid());

drop policy if exists "owners update own books" on public.books;
create policy "owners update own books" on public.books
  for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists "owners delete own books" on public.books;
create policy "owners delete own books" on public.books
  for delete to authenticated using (owner = auth.uid());

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists books_touch on public.books;
create trigger books_touch before update on public.books
  for each row execute function public.touch_updated_at();

-- Shared links: anyone with the share id can read that one book, nothing else.
-- A link closes one year after the book was made (the book stays in its owner's account);
-- then only expired = true comes back, without the title or pages.
drop function if exists public.get_shared_book(text);
create function public.get_shared_book(p_share_id text)
returns table (title text, data jsonb, expired boolean)
language sql stable security definer set search_path = public as $$
  select
    case when open then b.title end,
    case when open then b.data end,
    not open
  from public.books b,
    lateral (select b.created_at > now() - interval '1 year' as open) o
  where b.share_id = p_share_id;
$$;

grant execute on function public.get_shared_book(text) to anon, authenticated;

-- Photos: private bucket; each user writes only inside a folder named after their user id.
-- The app shows photos through signed addresses that stop working after a day.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do update set public = false;

drop policy if exists "users upload own photos" on storage.objects;
create policy "users upload own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Deleting needs the owner to be able to see their own objects.
drop policy if exists "users read own photos" on storage.objects;
create policy "users read own photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "users delete own photos" on storage.objects;
create policy "users delete own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Photos of a book whose share link is open may be opened by anyone who knows their exact path
-- (the shared page gets the paths from get_shared_book). Only making a signed address is
-- allowed this way: nobody can list or search other people's photos.
create or replace function public.photo_is_shared(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.books b
    where b.owner::text = split_part(p_name, '/', 1)
      and b.created_at > now() - interval '1 year'
      and position(p_name in b.data::text) > 0
  );
$$;

revoke execute on function public.photo_is_shared(text) from public;
grant execute on function public.photo_is_shared(text) to anon, authenticated;

drop policy if exists "anyone opens photos of shared books" on storage.objects;
create policy "anyone opens photos of shared books" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'photos'
    and storage.allow_any_operation(array['object.sign', 'object.sign_many'])
    and public.photo_is_shared(name)
  );

-- Templates: ready-made pages (layout, background, stickers, labels; no photos).
-- Everyone can read them, including logged-out visitors. Only people listed in
-- template_admins can add, change or delete them.
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  theme text not null,
  name text not null default '',
  page jsonb not null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.template_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.templates enable row level security;
alter table public.template_admins enable row level security;

grant select on public.templates to anon, authenticated;
grant insert, update, delete on public.templates to authenticated;
grant select on public.template_admins to authenticated;

create or replace function public.is_template_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.template_admins where user_id = auth.uid());
$$;

grant execute on function public.is_template_admin() to authenticated;

drop policy if exists "everyone reads templates" on public.templates;
create policy "everyone reads templates" on public.templates
  for select to anon, authenticated using (true);

drop policy if exists "admins insert templates" on public.templates;
create policy "admins insert templates" on public.templates
  for insert to authenticated with check (public.is_template_admin());

drop policy if exists "admins update templates" on public.templates;
create policy "admins update templates" on public.templates
  for update to authenticated using (public.is_template_admin()) with check (public.is_template_admin());

drop policy if exists "admins delete templates" on public.templates;
create policy "admins delete templates" on public.templates
  for delete to authenticated using (public.is_template_admin());

drop policy if exists "users see own admin row" on public.template_admins;
create policy "users see own admin row" on public.template_admins
  for select to authenticated using (user_id = auth.uid());

-- Make yourself a template admin (replace the email with the one you log in with):
-- insert into public.template_admins (user_id)
--   select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;

-- Likes on shared books. Anyone who opens a share link can like it once, logged in or not.
-- "Once" means once per visit: the page remembers it for the tab (a reload keeps it), and opening
-- the link again later is a new visit. Closed links do not count. likes_public is the owner's
-- choice for each book: when false, only the owner gets the number (others can still like).
-- The numbers live in their own table so they do not touch books.updated_at. Nobody reads or
-- writes the table directly; only the functions below do.
create table if not exists public.book_stats (
  book_id uuid primary key references public.books (id) on delete cascade,
  likes bigint not null default 0 check (likes >= 0)
);

alter table public.book_stats add column if not exists likes_public boolean not null default true;

-- Views are no longer counted: this deletes the numbers counted before.
alter table public.book_stats drop column if exists views;

alter table public.book_stats enable row level security;

-- The functions are dropped first because what they return has changed.
drop function if exists public.get_book_stats(text);
drop function if exists public.count_book(text, text);
drop function if exists public.my_book_stats();

-- Likes of a shared book (zero when nobody has liked it yet, no row when the link is wrong).
-- likes is null when the owner keeps the number private and someone else asks.
create function public.get_book_stats(p_share_id text)
returns table (likes bigint, likes_public boolean)
language sql stable security definer set search_path = public as $$
  select
    case when coalesce(s.likes_public, true) or b.owner = auth.uid() then coalesce(s.likes, 0) end,
    coalesce(s.likes_public, true)
  from public.books b
  left join public.book_stats s on s.book_id = b.id
  where b.share_id = p_share_id;
$$;

-- p_what = 'like': adds one and returns the same as get_book_stats.
-- A closed link (a year after the book was made, see get_shared_book) counts nothing.
create function public.count_book(p_share_id text, p_what text)
returns table (likes bigint, likes_public boolean)
language sql volatile security definer set search_path = public as $$
  insert into public.book_stats as s (book_id, likes)
  select b.id, 1
  from public.books b
  where b.share_id = p_share_id and p_what = 'like'
    and b.created_at > now() - interval '1 year'
  on conflict (book_id) do update set likes = s.likes + 1
  returning
    case when s.likes_public or auth.uid() = (select owner from public.books where id = s.book_id) then s.likes end,
    s.likes_public;
$$;

-- Likes of the caller's own books, for the book list.
create function public.my_book_stats()
returns table (book_id uuid, likes bigint, likes_public boolean)
language sql stable security definer set search_path = public as $$
  select s.book_id, s.likes, s.likes_public
  from public.book_stats s
  join public.books b on b.id = s.book_id
  where b.owner = auth.uid();
$$;

-- Shows or hides the number of likes of one of the caller's own books.
-- Returns the choice as saved (null when the book is not theirs).
create or replace function public.set_likes_public(p_book_id uuid, p_public boolean) returns boolean
language sql volatile security definer set search_path = public as $$
  insert into public.book_stats (book_id, likes_public)
  select b.id, p_public from public.books b where b.id = p_book_id and b.owner = auth.uid()
  on conflict (book_id) do update set likes_public = excluded.likes_public
  returning likes_public;
$$;

revoke execute on function public.get_book_stats(text) from public;
revoke execute on function public.count_book(text, text) from public;
revoke execute on function public.my_book_stats() from public;
revoke execute on function public.set_likes_public(uuid, boolean) from public, anon;
grant execute on function public.get_book_stats(text) to anon, authenticated;
grant execute on function public.count_book(text, text) to anon, authenticated;
grant execute on function public.my_book_stats() to authenticated;
grant execute on function public.set_likes_public(uuid, boolean) to authenticated;

-- Deleting one's own account ("탈퇴하기" on the book list). Books, likes and logins go with it
-- (on delete cascade). Files are deleted through the Storage API, not SQL, so while the user still has photo files
-- it does nothing and returns false; the page deletes them and asks again.
create or replace function public.delete_my_account() returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not logged in';
  end if;
  if exists (
    select 1 from storage.objects
    where bucket_id = 'photos' and name like me::text || '/%'
  ) then
    return false;
  end if;
  -- The login history table keeps the email address and is not linked to the user.
  begin
    delete from auth.audit_log_entries where payload->>'actor_id' = me::text;
  exception when insufficient_privilege or undefined_table then
    null;
  end;
  delete from auth.users where id = me;
  return true;
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
