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

-- Photos: public-read bucket; each user writes only inside a folder named after their user id.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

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
