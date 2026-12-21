begin;
-- Run once in a new Supabase project. Only the SQL editor grants admin access.
create table public.editors(user_id uuid primary key references auth.users on delete cascade);
alter table public.editors enable row level security;
revoke all on public.editors from anon,authenticated;
grant select on public.editors to authenticated;
create policy own_editor on public.editors for select to authenticated using(user_id=(select auth.uid()));
create function public.is_editor() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.editors where user_id=auth.uid())
$$;
revoke execute on function public.is_editor() from public, anon;
grant execute on function public.is_editor() to authenticated;

create table public.portfolio(
  id text primary key check(id in ('live','draft')),
  revision integer not null default 1,
  entries jsonb not null check(jsonb_typeof(entries)='array')
);
alter table public.portfolio enable row level security;
revoke all on public.portfolio from public, anon, authenticated;
grant select on public.portfolio to authenticated;
create policy portfolio_read on public.portfolio for select to authenticated using(public.is_editor());

-- Zero is reserved for the first import. Concurrent edits fail instead of overwriting a draft.
create function public.save_portfolio(items jsonb, expected integer, publish boolean, initial_live jsonb default null)
returns integer language plpgsql security definer set search_path='' as $$
declare next_revision integer;
begin
  if not public.is_editor() then raise exception 'Editor access required'; end if;
  if expected=0 then
    insert into public.portfolio(id,entries) values ('draft',items) returning revision into next_revision;
  else
    update public.portfolio set entries=items,revision=revision+1
    where id='draft' and revision=expected returning revision into next_revision;
    if not found then raise exception 'Draft changed. Reload before saving.'; end if;
  end if;
  if publish then
    if expected=0 and initial_live is not null then items:=initial_live; end if;
    select coalesce(jsonb_agg(e order by n),'[]'::jsonb) into items
    from jsonb_array_elements(items) with ordinality as t(e,n) where e->'visible'='true'::jsonb;
    if exists(select from jsonb_array_elements(items) e cross join lateral jsonb_array_elements(e->'images') i
              where coalesce(trim(i->>'alt'),'')='') then raise exception 'Add image alt text before publishing.'; end if;
    if expected=0 then
      insert into public.portfolio(id,entries) values ('live',items);
    else
      insert into public.portfolio(id,entries,revision) values ('live',items,next_revision)
      on conflict(id) do update set entries=excluded.entries,revision=excluded.revision;
    end if;
  end if;
  return next_revision;
end $$;
revoke execute on function public.save_portfolio(jsonb,integer,boolean,jsonb) from public, anon;
grant execute on function public.save_portfolio(jsonb,integer,boolean,jsonb) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-media','portfolio-media',false,15728640,array['image/webp','image/jpeg','image/png']);
create policy portfolio_images_read on storage.objects for select to authenticated
using(bucket_id='portfolio-media' and public.is_editor());
create policy portfolio_images_add on storage.objects for insert to authenticated
with check(bucket_id='portfolio-media' and public.is_editor() and name ~ '^[a-f0-9]{64}[.](webp|jpg|png)$');
commit;

-- Separately, after checking your Auth user ID, run the following with your UUID:
-- insert into public.editors(user_id) values ('YOUR-AUTH-USER-UUID');
