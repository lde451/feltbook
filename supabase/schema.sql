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
create or replace function public.get_shared_book(p_share_id text)
returns table (title text, data jsonb)
language sql stable security definer set search_path = public as $$
  select b.title, b.data from public.books b where b.share_id = p_share_id;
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
