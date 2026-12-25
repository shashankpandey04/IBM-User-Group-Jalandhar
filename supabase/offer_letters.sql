-- Offer Letters & Digital Signatures table + strict RLS policies
-- Run this in the Supabase SQL Editor

create table if not exists public.offer_letters (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  recipient_profile_id uuid references public.profiles(id) on delete set null,
  recipient_name text not null,
  recipient_email text not null,
  role_category text not null check (
    role_category in ('leadership', 'track_lead', 'campus_lead', 'core_team', 'volunteer')
  ),
  role_title text not null,
  group_id uuid references public.leader_groups(id) on delete set null,
  institution text,
  tenure text not null default '2026-2027',
  description text,
  issued_by uuid not null references public.profiles(id) on delete restrict,
  issuer_name text not null,
  issuer_title text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  signature_data_url text,
  signed_name text,
  signed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_offer_letters_recipient_id
  on public.offer_letters(recipient_profile_id);
create index if not exists idx_offer_letters_recipient_email
  on public.offer_letters(lower(recipient_email));
create index if not exists idx_offer_letters_group_id
  on public.offer_letters(group_id);

alter table public.offer_letters enable row level security;

grant select, insert, update, delete on table public.offer_letters to authenticated;

-- 1. Recipients can view their own offer letters (by profile_id or email)
drop policy if exists "Recipients view own offer letters" on public.offer_letters;
create policy "Recipients view own offer letters"
on public.offer_letters for select
to authenticated
using (
  recipient_profile_id = auth.uid()
  or lower(recipient_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

-- 2. Recipients can accept and digitally sign their pending offer letters
drop policy if exists "Recipients accept own pending offer letters" on public.offer_letters;
create policy "Recipients accept own pending offer letters"
on public.offer_letters for update
to authenticated
using (
  status = 'pending'
  and (
    recipient_profile_id = auth.uid()
    or lower(recipient_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
)
with check (
  status = 'accepted'
  and recipient_profile_id = auth.uid()
  and signature_data_url is not null
  and signed_name is not null
  and signed_at is not null
);

-- 3a. Admins can VIEW all offer letters (including campus core_team & volunteer offers)
drop policy if exists "Admins view all offer letters" on public.offer_letters;
create policy "Admins view all offer letters"
on public.offer_letters for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

-- 3b. Admins & Track Leads can auto-issue/manage regional & campus_lead offers
--    (Campus group core_team & volunteer offers remain strictly managed by Campus Leads)
drop policy if exists "Admins manage campus_lead and regional offers" on public.offer_letters;
create policy "Admins manage campus_lead and regional offers"
on public.offer_letters for all
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'track_lead')
  )
  and (
    role_category in ('leadership', 'track_lead', 'campus_lead')
    or group_id is null
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'track_lead')
  )
  and (
    role_category in ('leadership', 'track_lead', 'campus_lead')
    or group_id is null
  )
);

-- 4. Campus Leads manage core_team & volunteer offers ONLY for their own assigned group
drop policy if exists "Campus leads manage own group core_team and volunteer offers" on public.offer_letters;
create policy "Campus leads manage own group core_team and volunteer offers"
on public.offer_letters for all
to authenticated
using (
  role_category in ('core_team', 'volunteer')
  and group_id is not null
  and exists (
    select 1 from public.leadership_members lm
    where lm.profile_id = auth.uid()
      and lm.role_category = 'campus_lead'
      and lm.group_id = offer_letters.group_id
  )
)
with check (
  role_category in ('core_team', 'volunteer')
  and group_id is not null
  and exists (
    select 1 from public.leadership_members lm
    where lm.profile_id = auth.uid()
      and lm.role_category = 'campus_lead'
      and lm.group_id = offer_letters.group_id
  )
);
