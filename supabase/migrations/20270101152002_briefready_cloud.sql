create schema br_internal;
revoke all on schema br_internal from public,anon;
grant usage on schema br_internal to authenticated;
create table br_internal.access(user_id uuid primary key references auth.users on delete cascade,
 admin boolean not null default false, suspended boolean not null default false, check(not (admin and suspended)));
alter table br_internal.access enable row level security;
revoke all on br_internal.access from public,anon,authenticated;

create function br_internal.active() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select from auth.sessions where id=(auth.jwt()->>'session_id')::uuid and user_id=auth.uid())
 and not exists(select from br_internal.access where user_id=auth.uid() and suspended)
$$;

create table public.br_projects(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null check(length(btrim(title)) between 1 and 100),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=2000000),
 archived boolean not null default false,
 version int not null default 1,
 updated_at timestamptz not null default now());
create index br_owner on public.br_projects(owner_id,updated_at desc);
alter table public.br_projects enable row level security;
revoke all on public.br_projects from public,anon,authenticated;
grant select,delete,insert(title,snapshot),update(title,snapshot,archived) on public.br_projects to authenticated;
create policy own on public.br_projects for all to authenticated
 using (owner_id=(select auth.uid()) and (select br_internal.active()))
 with check (owner_id=(select auth.uid()) and (select br_internal.active()));

create table public.br_history(
 project_id uuid references public.br_projects on delete cascade,version int, title text not null,
 snapshot jsonb not null,updated_at timestamptz not null,primary key(project_id,version));
alter table public.br_history enable row level security;
revoke all on public.br_history from public,anon,authenticated;
grant select on public.br_history to authenticated;
create policy own_versions on public.br_history for select to authenticated using
 (exists(select from public.br_projects p where p.id=project_id));
create function br_internal.record_version() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is distinct from old.owner_id or auth.uid() is null then raise exception 'Invalid owner'; end if;
 insert into public.br_history values(old.id,old.version,old.title,old.snapshot,old.updated_at);
 delete from public.br_history where project_id=old.id and version<=old.version-10;
 new.version:=old.version+1; new.updated_at:=now(); return new;
end $$;
create trigger br_revision before update on public.br_projects for each row execute function br_internal.record_version();

create function br_internal.manage(target uuid,locked boolean) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not br_internal.active() or not exists(select from br_internal.access where user_id=auth.uid() and admin) then raise exception 'Administrator required'; end if;
 if target is not null then
   if locked is null or exists(select from br_internal.access where user_id=target and admin) then raise exception 'Protected role';end if;
   insert into br_internal.access(user_id,suspended) values(target,locked) on conflict(user_id) do update set suspended=excluded.suspended;
 end if;
 return (select jsonb_build_object('users',count(*),'projects',(select count(*) from public.br_projects),
 'members',coalesce(jsonb_agg(jsonb_build_object('id',u.id,'admin',coalesce(a.admin,false),'locked',coalesce(a.suspended,false),'joined',u.created_at) order by u.created_at desc),'[]')) from auth.users u left join br_internal.access a on a.user_id=u.id);
end $$;
create function public.br_manage(target uuid default null,locked boolean default null) returns jsonb language sql security invoker set search_path='' as $$select br_internal.manage(target,locked)$$;

create function br_internal.erase(confirmation uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if me is null or confirmation is distinct from me or not exists(select from auth.sessions where user_id=me and id=(auth.jwt()->>'session_id')::uuid and created_at>now()-interval '10 minutes') then raise exception 'Sign in again before deletion';end if;
 delete from auth.sessions where user_id=me;
 delete from auth.users where id=me;
 return found;
end $$;
create function public.br_erase(confirmation uuid) returns boolean language sql security invoker set search_path='' as $$select br_internal.erase(confirmation)$$;
revoke all on all functions in schema br_internal from public,anon,authenticated;
grant execute on function br_internal.active(),br_internal.manage(uuid,boolean),br_internal.erase(uuid) to authenticated;
revoke all on function public.br_manage(uuid,boolean),public.br_erase(uuid) from public,anon;
grant execute on function public.br_manage(uuid,boolean),public.br_erase(uuid) to authenticated;
