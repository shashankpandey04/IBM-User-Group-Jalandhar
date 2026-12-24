-- ============================================================================
-- IBM User Group Jalandhar — Complete Supabase Schema, RLS, Storage & Grants
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Trigger Helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Profiles & RLS Helpers
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  avatar_url text,
  github_url text,
  linkedin_url text,
  role text not null default 'member'
    check (role in ('member', 'campus_lead', 'track_lead', 'admin')),
  assigned_track text
    check (assigned_track is null or assigned_track in ('ai', 'cloud', 'quantum', 'oss')),
  is_public_profile boolean not null default false,
  display_role text,
  institution text,
  tenure text,
  bio text,
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_track()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select assigned_track from public.profiles where id = auth.uid();
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Public can view featured organisers"
  on public.profiles for select
  using (is_public_profile = true and role in ('admin', 'track_lead'));

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.current_user_role() = 'admin');

create policy "Users can insert own profile as member"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'member');

create policy "Users can update own non-privileged profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
    and assigned_track is not distinct from public.current_user_track()
  );

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.current_user_role() = 'admin');

-- ----------------------------------------------------------------------------
-- 3. Leader Groups & Leadership Members
-- ----------------------------------------------------------------------------
create table public.leader_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.leader_groups enable row level security;

create policy "Public can read leader groups"
  on public.leader_groups for select
  using (true);

create policy "Admins can manage leader groups"
  on public.leader_groups for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create table public.leadership_members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  full_name text not null,
  role_category text not null default 'leadership'
    check (role_category in ('leadership', 'track_lead', 'campus_lead')),
  group_id uuid references public.leader_groups(id) on delete set null,
  track text check (track is null or track in ('ai', 'cloud', 'quantum', 'oss')),
  display_role text not null,
  institution text,
  tenure text,
  bio text,
  skills text[] not null default '{}',
  avatar_url text,
  linkedin_url text,
  github_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_leadership_category on public.leadership_members (role_category, sort_order);
create index idx_leadership_group on public.leadership_members (group_id);
create index idx_leadership_profile on public.leadership_members (profile_id);

create trigger leadership_members_updated_at
  before update on public.leadership_members
  for each row execute function public.set_updated_at();

alter table public.leadership_members enable row level security;

create policy "Public can read published leadership members"
  on public.leadership_members for select
  using (is_published = true or public.current_user_role() = 'admin');

create policy "Admins can manage leadership members"
  on public.leadership_members for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ----------------------------------------------------------------------------
-- 4. Speakers
-- ----------------------------------------------------------------------------
create table public.speakers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  headline text not null,
  company text,
  bio text,
  track text not null check (track in ('ai', 'cloud', 'quantum', 'oss')),
  photo_url text,
  github_url text,
  linkedin_url text,
  twitter_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger speakers_updated_at
  before update on public.speakers
  for each row execute function public.set_updated_at();

alter table public.speakers enable row level security;

create policy "Public can read speakers"
  on public.speakers for select
  using (true);

create policy "Admins and track leads can manage speakers"
  on public.speakers for all
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'track_lead' and track = public.current_user_track())
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'track_lead' and track = public.current_user_track())
  );

-- ----------------------------------------------------------------------------
-- 5. Events & Event Speakers
-- ----------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text not null default '',
  description text not null default '',
  track text not null check (track in ('ai', 'cloud', 'quantum', 'oss')),
  status text not null default 'upcoming' check (status in ('upcoming', 'past')),
  event_date timestamptz not null,
  end_date timestamptz,
  venue text not null,
  city text not null default 'Jalandhar',
  cover_image_url text,
  cuebase_event_url text not null,
  slides_url text,
  repo_url text,
  is_published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_events_status_date on public.events (status, event_date);
create index idx_events_track on public.events (track);

create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;

create policy "Public can read published events"
  on public.events for select
  using (is_published = true or public.current_user_role() in ('admin', 'track_lead'));

create policy "Admins and track leads can manage events"
  on public.events for all
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'track_lead' and track = public.current_user_track())
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'track_lead' and track = public.current_user_track())
  );

create table public.event_speakers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  speaker_id uuid not null references public.speakers(id) on delete cascade,
  session_title text,
  sort_order integer not null default 0,
  unique (event_id, speaker_id)
);

alter table public.event_speakers enable row level security;

create policy "Public can read event speakers"
  on public.event_speakers for select
  using (true);

create policy "Admins and track leads can manage event speakers"
  on public.event_speakers for all
  using (public.current_user_role() in ('admin', 'track_lead'))
  with check (public.current_user_role() in ('admin', 'track_lead'));

-- ----------------------------------------------------------------------------
-- 6. Dynamic Application Forms & Submissions
-- ----------------------------------------------------------------------------
create table public.application_forms (
  type text primary key,
  title text not null,
  description text not null,
  is_open boolean not null default false,
  show_on_public boolean not null default true,
  show_on_dashboard boolean not null default false,
  include_track boolean not null default true,
  allowed_roles text[] not null default array['member', 'campus_lead', 'track_lead', 'admin'],
  fields jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger application_forms_updated_at
  before update on public.application_forms
  for each row execute function public.set_updated_at();

alter table public.application_forms enable row level security;

create policy "Public can read application forms"
  on public.application_forms for select
  using (true);

create policy "Admins can manage application forms"
  on public.application_forms for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

insert into public.application_forms (
  type, title, description, is_open, show_on_public, show_on_dashboard, include_track, allowed_roles, fields
)
values
  (
    'campus_lead',
    'Campus Lead Application',
    'Apply to represent IBM User Group Jalandhar as a volunteer student lead on your campus in Punjab.',
    false,
    true,
    false,
    true,
    array['member', 'admin'],
    '[
      {"name":"college","label":"College / University Name","type":"text","placeholder":"e.g. NIT Jalandhar / LPU / GNDU","required":true},
      {"name":"degree_year","label":"Degree & Current Year","type":"text","placeholder":"e.g. B.Tech CSE, 3rd Year","required":true},
      {"name":"linkedin_url","label":"LinkedIn Profile URL","type":"url","placeholder":"https://linkedin.com/in/...","required":true},
      {"name":"motivation","label":"Why do you want to lead IBM UG on your campus?","type":"textarea","placeholder":"Share your prior community or club experience.","required":true}
    ]'::jsonb
  ),
  (
    'event_pitch',
    'Campus Event Idea Pitch',
    'Campus Leads can pitch technical workshops, study jams, or practitioner talks with attendee food costs covered.',
    true,
    false,
    true,
    true,
    array['campus_lead', 'admin'],
    '[
      {"name":"event_title","label":"Proposed Event Title","type":"text","placeholder":"e.g. Hands-on RAG Workshop with watsonx","required":true},
      {"name":"campus_name","label":"Host Campus & Expected Attendees","type":"text","placeholder":"e.g. NIT Jalandhar — 80 students","required":true},
      {"name":"proposed_date","label":"Preferred Date / Week","type":"text","placeholder":"e.g. Mid-February 2027","required":true},
      {"name":"food_estimate","label":"Estimated Refreshment / Food Notes","type":"text","placeholder":"e.g. Snacks & tea for ~80 attendees","required":true},
      {"name":"agenda","label":"Session Format & Agenda","type":"textarea","placeholder":"Outline the hands-on lab or talk flow.","required":true}
    ]'::jsonb
  ),
  (
    'cfp',
    'Call for Speakers (CFP)',
    'Propose a hands-on lab, architecture deep-dive, or lightning talk for an upcoming IBM User Group Jalandhar meetup.',
    true,
    true,
    true,
    true,
    array['member', 'campus_lead', 'track_lead', 'admin'],
    '[
      {"name":"talk_title","label":"Session / Talk Title","type":"text","placeholder":"e.g. Production Observability on Red Hat OpenShift","required":true},
      {"name":"format","label":"Session Format","type":"select","placeholder":"Choose format","required":true,"options":["Hands-on Lab (60m)","Deep-Dive Talk (35m)","Lightning Talk (15m)"]},
      {"name":"abstract","label":"Abstract & Key Takeaways","type":"textarea","placeholder":"Describe what attendees will learn.","required":true},
      {"name":"speaker_bio","label":"Your Bio & Relevant Links","type":"textarea","placeholder":"Current role, past talks, or GitHub/LinkedIn links","required":true}
    ]'::jsonb
  ),
  (
    'volunteer',
    'Chapter Volunteer Application',
    'Join the core operations, design, community, or developer relations volunteer crew in Jalandhar.',
    true,
    true,
    false,
    false,
    array['member', 'campus_lead', 'admin'],
    '[
      {"name":"area","label":"Area of Interest","type":"select","placeholder":"Choose area","required":true,"options":["Event Operations","Design & Media","Content & Social","Campus Outreach"]},
      {"name":"city","label":"City / Institution","type":"text","placeholder":"e.g. Jalandhar","required":true},
      {"name":"availability","label":"Weekly Availability & Background","type":"textarea","placeholder":"Tell us how you would like to help.","required":true}
    ]'::jsonb
  );

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  form_type text not null references public.application_forms(type) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  track text check (track is null or track in ('ai', 'cloud', 'quantum', 'oss')),
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'approved', 'rejected')),
  payload jsonb not null default '{}',
  reviewer_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_applications_user on public.applications (user_id, created_at desc);
create index idx_applications_form_status on public.applications (form_type, status);

create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

alter table public.applications enable row level security;

create policy "Users can view their own applications"
  on public.applications for select
  using (auth.uid() = user_id);

create policy "Admins and track leads can view relevant applications"
  on public.applications for select
  using (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'track_lead'
      and track = public.current_user_track()
    )
  );

create policy "Eligible users can submit to open forms"
  on public.applications for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.application_forms f
      where f.type = form_type
        and f.is_open = true
        and public.current_user_role() = any(f.allowed_roles)
    )
  );

create policy "Admins and track leads can review relevant applications"
  on public.applications for update
  using (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'track_lead'
      and track = public.current_user_track()
    )
  );

-- ----------------------------------------------------------------------------
-- 7. Admin-Only Vendor & Reimbursement Tracking
-- ----------------------------------------------------------------------------
create table public.vendor_expenses (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  vendor_name text not null,
  category text not null check (category in ('Food', 'Catering', 'Swag', 'Printing', 'AV', 'Other')),
  amount_inr numeric(12,2) not null check (amount_inr >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  paid_date date,
  notes text,
  bill_path text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vendor_expenses_updated_at
  before update on public.vendor_expenses
  for each row execute function public.set_updated_at();

alter table public.vendor_expenses enable row level security;

create policy "Strictly admins can manage vendor expenses"
  on public.vendor_expenses for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ----------------------------------------------------------------------------
-- 8. Site Settings & Audit Logs
-- ----------------------------------------------------------------------------
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

insert into public.site_settings (key, value)
values (
  'announcement_banner',
  '{"enabled": false, "message": "IBM User Group Jalandhar — Inaugural meetup details coming soon.", "link_text": "Explore Events", "link_url": "/events"}'::jsonb
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Admins can read audit logs"
  on public.audit_logs for select
  using (public.current_user_role() = 'admin');

create policy "Admins and track leads can insert audit logs"
  on public.audit_logs for insert
  with check (public.current_user_role() in ('admin', 'track_lead'));

-- ----------------------------------------------------------------------------
-- 9. Storage Buckets & Policies
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('vendor-bills', 'vendor-bills', false)
on conflict (id) do nothing;

create policy "Public read access for public-assets"
  on storage.objects for select
  using (bucket_id = 'public-assets');

create policy "Admins and track leads can upload public-assets"
  on storage.objects for insert
  with check (
    bucket_id = 'public-assets'
    and public.current_user_role() in ('admin', 'track_lead')
  );

create policy "Admins and track leads can update public-assets"
  on storage.objects for update
  using (
    bucket_id = 'public-assets'
    and public.current_user_role() in ('admin', 'track_lead')
  );

create policy "Admins and track leads can delete public-assets"
  on storage.objects for delete
  using (
    bucket_id = 'public-assets'
    and public.current_user_role() in ('admin', 'track_lead')
  );

create policy "Users can upload own avatar in public-assets"
  on storage.objects for insert
  with check (
    bucket_id = 'public-assets'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = 'avatars'
  );

create policy "Users can update own avatar in public-assets"
  on storage.objects for update
  using (
    bucket_id = 'public-assets'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = 'avatars'
  );

create policy "Admins can manage vendor-bills"
  on storage.objects for all
  using (
    bucket_id = 'vendor-bills'
    and public.current_user_role() = 'admin'
  )
  with check (
    bucket_id = 'vendor-bills'
    and public.current_user_role() = 'admin'
  );

-- ----------------------------------------------------------------------------
-- 10. Role Grants
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.profiles, public.leader_groups, public.leadership_members,
  public.speakers, public.events, public.event_speakers,
  public.application_forms, public.site_settings
  to anon, authenticated;

grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.leader_groups, public.leadership_members,
  public.speakers, public.events, public.event_speakers
  to authenticated;
grant insert, update on public.applications to authenticated;
grant select, insert, update, delete on public.application_forms,
  public.vendor_expenses, public.site_settings to authenticated;
grant select, insert on public.audit_logs to authenticated;

-- ----------------------------------------------------------------------------
-- 13. Group Thumbnails, Maps URL & Event Host Group
-- ----------------------------------------------------------------------------
alter table public.leader_groups
  add column if not exists thumbnail_url text,
  add column if not exists maps_url text;

alter table public.events
  add column if not exists host_group_id uuid references public.leader_groups(id) on delete set null;

create index if not exists idx_events_host_group on public.events (host_group_id);

-- ----------------------------------------------------------------------------
-- 14. Multi-Stage Applications, Timeline & Duplicate Submission Prevention
-- ----------------------------------------------------------------------------
alter table public.applications
  drop constraint if exists applications_status_check;

alter table public.applications
  add constraint applications_status_check
  check (
    status in (
      'submitted',
      'under_review',
      'technical',
      'interview',
      'shortlisted',
      'approved',
      'rejected'
    )
  );

alter table public.applications
  add column if not exists timeline jsonb not null default '[]'::jsonb;

alter table public.applications
  drop constraint if exists applications_form_type_user_id_key;

alter table public.applications
  add constraint applications_form_type_user_id_key unique (form_type, user_id);

-- ----------------------------------------------------------------------------
-- 15. Campus Lead Group Management & Group-Based Volunteers/Core Team
-- ----------------------------------------------------------------------------
-- Remove regional volunteer form (moved to group-based volunteers)
delete from public.application_forms where type = 'volunteer';

-- Expand leadership_members categories to include core_team & volunteer
alter table public.leadership_members
  drop constraint if exists leadership_members_role_category_check;

alter table public.leadership_members
  add constraint leadership_members_role_category_check
  check (
    role_category in (
      'leadership',
      'track_lead',
      'campus_lead',
      'core_team',
      'volunteer'
    )
  );

-- Helper: resolve the campus_lead's assigned group_id
create or replace function public.current_user_group_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select group_id
  from public.leadership_members
  where profile_id = auth.uid()
    and role_category = 'campus_lead'
    and group_id is not null
  limit 1;
$$;

-- Allow campus_lead to update their own group
create policy "Campus leads can update their own group"
  on public.leader_groups for update
  using (id = public.current_user_group_id())
  with check (id = public.current_user_group_id());

-- Allow campus_lead to manage core_team & volunteer members in their own group
create policy "Campus leads can manage their group team"
  on public.leadership_members for all
  using (
    public.current_user_role() = 'campus_lead'
    and group_id = public.current_user_group_id()
    and role_category in ('core_team', 'volunteer')
  )
  with check (
    public.current_user_role() = 'campus_lead'
    and group_id = public.current_user_group_id()
    and role_category in ('core_team', 'volunteer')
  );

-- Group-scoped application forms
alter table public.application_forms
  add column if not exists group_id uuid references public.leader_groups(id) on delete cascade;

create index if not exists idx_application_forms_group on public.application_forms (group_id);

create policy "Campus leads can manage their group forms"
  on public.application_forms for all
  using (
    public.current_user_role() = 'campus_lead'
    and group_id = public.current_user_group_id()
  )
  with check (
    public.current_user_role() = 'campus_lead'
    and group_id = public.current_user_group_id()
  );

-- Allow campus_lead to view and review applications for their group's forms
create policy "Campus leads can view their group applications"
  on public.applications for select
  using (
    public.current_user_role() = 'campus_lead'
    and exists (
      select 1 from public.application_forms f
      where f.type = form_type
        and f.group_id = public.current_user_group_id()
    )
  );

create policy "Campus leads can review their group applications"
  on public.applications for update
  using (
    public.current_user_role() = 'campus_lead'
    and exists (
      select 1 from public.application_forms f
      where f.type = form_type
        and f.group_id = public.current_user_group_id()
    )
  );

-- Allow campus_lead to upload images in public-assets
create policy "Campus leads can upload public-assets"
  on storage.objects for insert
  with check (
    bucket_id = 'public-assets'
    and public.current_user_role() = 'campus_lead'
  );

create policy "Campus leads can update public-assets"
  on storage.objects for update
  using (
    bucket_id = 'public-assets'
    and public.current_user_role() = 'campus_lead'
  );
