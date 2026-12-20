-- WAVE DISTRIBUTION: role-safe release review workflow.
-- Run in Supabase SQL Editor after the existing profiles/releases/tracks tables exist.

alter table public.profiles
  add column if not exists role text not null default 'artist';

alter table public.releases
  add column if not exists admin_note text;

create or replace function public.is_wave_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_wave_admin() from public;
grant execute on function public.is_wave_admin() to authenticated;

-- Prevent users from granting themselves admin privileges or editing manager notes.
create or replace function public.guard_wave_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    if auth.uid() is not null and new.role <> 'artist' then
      raise exception 'New accounts must start with the artist role';
    end if;
  elsif new.role is distinct from old.role and auth.uid() is not null and not public.is_wave_admin() then
    raise exception 'Only an administrator can change account roles';
  end if;
  return new;
end;
$$;

drop trigger if exists wave_guard_profile_role on public.profiles;
create trigger wave_guard_profile_role
before insert or update on public.profiles
for each row execute function public.guard_wave_profile_role();

-- Artists can submit a draft or a corrected release for review, but cannot approve it.
create or replace function public.guard_wave_release_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    if not public.is_wave_admin() and (new.status <> 'Черновик' or new.admin_note is not null) then
      raise exception 'Artists can only create draft releases without manager notes';
    end if;
    return new;
  end if;

  if not public.is_wave_admin() then
    if new.admin_note is distinct from old.admin_note then
      raise exception 'Only an administrator can write review notes';
    end if;

    if new.status is distinct from old.status then
      if not (
        (old.status = 'Черновик' and new.status = 'На проверке')
        or (old.status = 'Нужны исправления' and new.status = 'На проверке')
      ) then
        raise exception 'This release status transition is not allowed for artists';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists wave_guard_release_review on public.releases;
create trigger wave_guard_release_review
before insert or update on public.releases
for each row execute function public.guard_wave_release_review();

-- Manager read access across releases and their tracks.
drop policy if exists "Wave admins can read all releases" on public.releases;
create policy "Wave admins can read all releases"
on public.releases for select to authenticated
using (public.is_wave_admin());

drop policy if exists "Wave admins can update all releases" on public.releases;
create policy "Wave admins can update all releases"
on public.releases for update to authenticated
using (public.is_wave_admin())
with check (public.is_wave_admin());

drop policy if exists "Wave admins can read all tracks" on public.tracks;
create policy "Wave admins can read all tracks"
on public.tracks for select to authenticated
using (public.is_wave_admin());

-- Lightweight immutable status history for the manager's audit trail.
create table if not exists public.release_status_history (
  id uuid primary key default gen_random_uuid(),
  release_id uuid not null references public.releases(id) on delete cascade,
  changed_by uuid references auth.users(id) on delete set null,
  old_status text,
  new_status text not null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.release_status_history enable row level security;

drop policy if exists "Artists can read own release status history" on public.release_status_history;
create policy "Artists can read own release status history"
on public.release_status_history for select to authenticated
using (
  exists (
    select 1 from public.releases r
    where r.id = release_id and r.user_id = auth.uid()
  )
);

drop policy if exists "Wave admins can read all status history" on public.release_status_history;
create policy "Wave admins can read all status history"
on public.release_status_history for select to authenticated
using (public.is_wave_admin());

create or replace function public.log_wave_release_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.release_status_history
      (release_id, changed_by, old_status, new_status, note)
    values
      (new.id, auth.uid(), old.status, new.status, new.admin_note);
  end if;
  return new;
end;
$$;

drop trigger if exists wave_log_release_status on public.releases;
create trigger wave_log_release_status
after update of status on public.releases
for each row execute function public.log_wave_release_status();

-- IMPORTANT: promote the intended manager manually after confirming their auth user ID:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
