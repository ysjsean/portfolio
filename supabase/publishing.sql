-- Apply after schema.sql. Only published rows and their referenced media are readable by visitors.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-files','portfolio-files',false,52428800,array['application/pdf','image/png','video/mp4'])
on conflict(id) do nothing;

create table if not exists public.portfolio_files (
  id text primary key check(id='live'),
  files jsonb not null check(jsonb_typeof(files)='object')
);
alter table public.portfolio_files enable row level security;
revoke all on public.portfolio_files from public,anon,authenticated;
grant select on public.portfolio_files to anon,authenticated;
grant insert,update on public.portfolio_files to authenticated;
drop policy if exists read_release_files on public.portfolio_files;
create policy read_release_files on public.portfolio_files for select using(id='live');
drop policy if exists manage_release_files on public.portfolio_files;
create policy manage_release_files on public.portfolio_files for all to authenticated
using(public.is_editor()) with check(public.is_editor());

grant select on public.portfolio to anon;
drop policy if exists published_snapshot on public.portfolio;
create policy published_snapshot on public.portfolio for select to anon using(
 id='live' and not exists (
   select 1 from jsonb_array_elements(entries) item where item->'visible' is distinct from 'true'::jsonb
 )
);

drop policy if exists release_upload on storage.objects;
create policy release_upload on storage.objects for insert to authenticated with check(
 bucket_id='portfolio-files' and public.is_editor() and name ~ '^[a-f0-9]{64}[.](pdf|mp4|png)$'
);
drop policy if exists release_editor_read on storage.objects;
create policy release_editor_read on storage.objects for select to authenticated
using(bucket_id='portfolio-files' and public.is_editor());

-- RLS on portfolio restricts this lookup to the live snapshot.
drop policy if exists published_download on storage.objects;
create policy published_download on storage.objects for select to anon using(
 (bucket_id='portfolio-media' and exists (
   select 1 from public.portfolio p cross join lateral jsonb_array_elements(p.entries) item
   where p.id='live' and item->'images' @> jsonb_build_array(jsonb_build_object('path',storage.objects.name))
 )) or
 (bucket_id='portfolio-files' and exists (
   select 1 from public.portfolio_files f cross join lateral jsonb_each_text(f.files) asset
   where f.id='live' and asset.value=storage.objects.name
 ))
);
commit;
