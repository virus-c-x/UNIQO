-- ============================================================================
-- UNIQO — Complete Production Supabase Schema, RLS Policies, Storage & RPCs
-- Run this SQL inside your Supabase SQL Editor once when setting up your project.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Admin Authorization Table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'owner',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can verify own admin row" on public.admin_users;
create policy "Admins can verify own admin row"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 2. Website Settings & Content (Singleton row id = 1)
create table if not exists public.website_settings (
  id integer primary key check (id = 1),
  studio_name text not null default 'UNIQO',
  logo_url text not null default '/brand/uniqo-logo.webp',
  favicon_url text not null default '/brand/uniqo-favicon.png',
  meta_title text not null default 'UNIQO — Exclusive One-of-One Website Design Studio',
  meta_description text not null default 'Exclusive One-of-One website design studio offering limited ready-made editions and bespoke custom websites.',
  hero_badge text not null default 'One-of-One Web Studio',
  hero_headline text not null default 'Singular websites built to belong to one client alone.',
  hero_description text not null default 'UNIQO crafts exclusive ready-made website editions and bespoke custom builds. Every limited edition is sold once and permanently retired.',
  hero_banner_url text not null default '/src/assets/images/hero_studio_glass_1795877624082.jpg',
  hero_caption_kicker text not null default 'Studio Principle',
  hero_caption_text text not null default 'Released Once · Never Duplicated',
  featured_kicker text not null default 'Selected Editions',
  featured_heading text not null default 'Curated One-of-One releases',
  about_kicker text not null default 'About UNIQO',
  about_headline text not null default 'Design should not be sold twice.',
  about_intro text not null default 'UNIQO STUDIO is an independent website design studio built around permanence and singularity. Instead of licensing the same visual system to hundreds of brands, we release finite ready-made editions and bespoke custom builds.',
  about_pillars jsonb not null default '[
    {"number":"01","title":"One of One Rule","description":"Every ready-made design in our Limited collection is available to one client only. Once acquired, it is marked Sold and permanently locked."},
    {"number":"02","title":"Intentional Craft","description":"Each surface, typographic ratio, and motion curve is composed deliberately for clarity, speed, and restraint across desktop and mobile devices."},
    {"number":"03","title":"Bespoke Commissions","description":"When a project calls for original architecture from the ground up, we design and build directly around your brief and visual references."}
  ]'::jsonb,
  contact_headline text not null default 'Reach UNIQO Studio',
  contact_intro text not null default 'Connect directly via WhatsApp, Instagram, GitHub, or send a structured inquiry below.',
  whatsapp_display text not null default '0773393440',
  whatsapp_url text not null default 'https://wa.me/212773393440',
  instagram_handle text not null default '@othmane_c_x',
  instagram_url text not null default 'https://www.instagram.com/othmane_c_x/',
  github_url text not null default 'https://github.com/virus-c-x/VIRUS-',
  nav_labels jsonb not null default '{"home":"Home","limited":"Limited","selectedWorks":"Selected Works","custom":"Custom","about":"About","contact":"Contact"}'::jsonb,
  footer_description text not null default 'Independent website design studio. Ready-made editions sold strictly One of One, alongside bespoke custom builds.',
  footer_copyright text not null default 'UNIQO Studio. Every ready-made edition is sold once.',
  footer_tagline text not null default 'One of One Design Philosophy',
  updated_at timestamptz not null default now()
);

alter table public.website_settings enable row level security;

drop policy if exists "Public can read website settings" on public.website_settings;
create policy "Public can read website settings"
  on public.website_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only admin can update website settings" on public.website_settings;
create policy "Only admin can update website settings"
  on public.website_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Limited Designs (One-of-One Catalog)
create table if not exists public.limited_designs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  edition_number text not null default '01',
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  currency text not null default 'USD',
  status text not null default 'Available' check (status in ('Available', 'Sold')),
  featured boolean not null default false,
  short_description text not null,
  full_description text not null,
  deliverables text[] not null default '{}',
  architecture_notes text not null default '',
  preview_image_url text not null,
  demo_video_url text,
  preview_html text not null default '',
  sort_order integer not null default 0,
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.limited_designs enable row level security;

drop policy if exists "Public can read limited designs" on public.limited_designs;
create policy "Public can read limited designs"
  on public.limited_designs
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only admin can manage limited designs" on public.limited_designs;
create policy "Only admin can manage limited designs"
  on public.limited_designs
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Selected Works (Client Projects Portfolio)
create table if not exists public.selected_works (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  short_description text not null,
  website_url text not null,
  preview_image_url text not null,
  video_url text,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.selected_works enable row level security;

drop policy if exists "Public can read published selected works" on public.selected_works;
create policy "Public can read published selected works"
  on public.selected_works
  for select
  to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "Only admin can manage selected works" on public.selected_works;
create policy "Only admin can manage selected works"
  on public.selected_works
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Centralized Media Library Metadata
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  bucket text not null default 'uniqo-media',
  asset_kind text not null default 'general'
    check (asset_kind in ('logo', 'favicon', 'banner', 'design_preview', 'project_media', 'video', 'general')),
  mime_type text not null,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

drop policy if exists "Public can read media metadata" on public.media_assets;
create policy "Public can read media metadata"
  on public.media_assets
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only admin can manage media metadata" on public.media_assets;
create policy "Only admin can manage media metadata"
  on public.media_assets
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Private Customer Requests (Custom briefs, One-of-One purchases, Direct inquiries)
create table if not exists public.customer_requests (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  request_type text not null check (request_type in ('custom', 'purchase', 'inquiry')),
  status text not null default 'New'
    check (status in ('New', 'In Review', 'Approved', 'Completed', 'Archived')),
  client_name text not null,
  website_name text,
  website_type text,
  idea_description text,
  reference_websites text[] not null default '{}',
  attachments jsonb not null default '[]'::jsonb,
  expected_budget text,
  country text,
  contact_method text not null,
  contact_info text not null,
  payment_method text,
  design_id uuid references public.limited_designs(id) on delete set null,
  design_name text,
  subject text,
  message text,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.customer_requests enable row level security;

-- Zero public SELECT/UPDATE/DELETE policies on customer_requests
drop policy if exists "Only admin can view and manage customer requests" on public.customer_requests;
create policy "Only admin can view and manage customer requests"
  on public.customer_requests
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Atomic One-of-One Purchase RPC (Safe for public anon invocation without exposing customer_requests)
create or replace function public.submit_purchase_request(
  p_design_id uuid,
  p_client_name text,
  p_country text,
  p_contact_method text,
  p_contact_info text,
  p_payment_method text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_design public.limited_designs%rowtype;
  v_ref text;
begin
  if length(trim(coalesce(p_client_name, ''))) < 2 then
    raise exception 'Please enter your full name.';
  end if;
  if length(trim(coalesce(p_country, ''))) < 2 then
    raise exception 'Please enter your country.';
  end if;
  if length(trim(coalesce(p_contact_info, ''))) < 3 then
    raise exception 'Please enter your contact details.';
  end if;

  select * into v_design
  from public.limited_designs
  where id = p_design_id
  for update;

  if not found then
    raise exception 'Edition not found.';
  end if;

  if v_design.status = 'Sold' then
    raise exception 'This One-of-One edition has already been sold and is no longer purchasable.';
  end if;

  v_ref := 'UNQ-ORD-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));

  update public.limited_designs
  set status = 'Sold',
      sold_at = now(),
      updated_at = now()
  where id = v_design.id;

  insert into public.customer_requests (
    reference_id,
    request_type,
    status,
    client_name,
    country,
    contact_method,
    contact_info,
    payment_method,
    design_id,
    design_name,
    message
  ) values (
    v_ref,
    'purchase',
    'New',
    trim(p_client_name),
    trim(p_country),
    trim(p_contact_method),
    trim(p_contact_info),
    trim(p_payment_method),
    v_design.id,
    v_design.name,
    coalesce(nullif(trim(p_notes), ''), 'One-of-One purchase request')
  );

  return jsonb_build_object(
    'referenceId', v_ref,
    'designId', v_design.id,
    'designName', v_design.name,
    'status', 'Sold',
    'message', format('One-of-One acquisition confirmed for %s. This edition is now permanently retired.', v_design.name)
  );
end;
$$;

grant execute on function public.submit_purchase_request(uuid, text, text, text, text, text, text) to anon, authenticated;

-- Custom Request Submission RPC (Inserts privately, returns only referenceId)
create or replace function public.submit_custom_request(
  p_client_name text,
  p_website_name text,
  p_website_type text,
  p_idea_description text,
  p_reference_websites text[],
  p_attachments jsonb,
  p_expected_budget text,
  p_country text,
  p_contact_method text,
  p_contact_info text,
  p_payment_method text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
begin
  if length(trim(coalesce(p_client_name, ''))) < 2 then
    raise exception 'Please enter your name.';
  end if;
  if length(trim(coalesce(p_website_name, ''))) < 2 then
    raise exception 'Please enter a website name.';
  end if;
  if length(trim(coalesce(p_idea_description, ''))) < 20 then
    raise exception 'Please describe your website idea in at least 20 characters.';
  end if;

  v_ref := 'UNQ-CST-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));

  insert into public.customer_requests (
    reference_id,
    request_type,
    status,
    client_name,
    website_name,
    website_type,
    idea_description,
    reference_websites,
    attachments,
    expected_budget,
    country,
    contact_method,
    contact_info,
    payment_method
  ) values (
    v_ref,
    'custom',
    'New',
    trim(p_client_name),
    trim(p_website_name),
    trim(p_website_type),
    trim(p_idea_description),
    coalesce(p_reference_websites, '{}'),
    coalesce(p_attachments, '[]'::jsonb),
    nullif(trim(coalesce(p_expected_budget, '')), ''),
    trim(p_country),
    trim(p_contact_method),
    trim(p_contact_info),
    trim(p_payment_method)
  );

  return jsonb_build_object(
    'referenceId', v_ref,
    'receivedAt', now(),
    'uploadedFilesCount', coalesce(jsonb_array_length(p_attachments), 0),
    'message', 'Your custom website brief has been received securely by UNIQO.'
  );
end;
$$;

grant execute on function public.submit_custom_request(text, text, text, text, text[], jsonb, text, text, text, text, text) to anon, authenticated;

-- Direct Inquiry Submission RPC
create or replace function public.submit_contact_inquiry(
  p_name text,
  p_contact_method text,
  p_contact_info text,
  p_subject text,
  p_message text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
begin
  if length(trim(coalesce(p_name, ''))) < 2 then
    raise exception 'Please enter your name.';
  end if;
  if length(trim(coalesce(p_message, ''))) < 10 then
    raise exception 'Please enter a message (minimum 10 characters).';
  end if;

  v_ref := 'UNQ-MSG-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));

  insert into public.customer_requests (
    reference_id,
    request_type,
    status,
    client_name,
    contact_method,
    contact_info,
    subject,
    message
  ) values (
    v_ref,
    'inquiry',
    'New',
    trim(p_name),
    trim(p_contact_method),
    trim(p_contact_info),
    trim(p_subject),
    trim(p_message)
  );

  return jsonb_build_object(
    'referenceId', v_ref,
    'receivedAt', now(),
    'message', 'Your message has been logged with UNIQO Studio.'
  );
end;
$$;

grant execute on function public.submit_contact_inquiry(text, text, text, text, text) to anon, authenticated;

-- 7. Storage Buckets & Policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('uniqo-media', 'uniqo-media', true, 52428800, array['image/png','image/jpeg','image/webp','video/mp4','video/webm']),
  ('client-attachments', 'client-attachments', false, 5242880, array['image/png','image/jpeg','image/webp','application/pdf'])
on conflict (id) do nothing;

-- Public read for studio media, admin-only write/delete
drop policy if exists "Public can read uniqo-media" on storage.objects;
create policy "Public can read uniqo-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'uniqo-media');

drop policy if exists "Admin can upload/update/delete uniqo-media" on storage.objects;
create policy "Admin can upload/update/delete uniqo-media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'uniqo-media' and public.is_admin())
  with check (bucket_id = 'uniqo-media' and public.is_admin());

-- Client attachments: public upload only, admin-only read/delete
drop policy if exists "Public can upload client-attachments" on storage.objects;
create policy "Public can upload client-attachments"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'client-attachments');

drop policy if exists "Only admin can read/delete client-attachments" on storage.objects;
create policy "Only admin can read/delete client-attachments"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'client-attachments' and public.is_admin());

drop policy if exists "Only admin can delete client-attachments" on storage.objects;
create policy "Only admin can delete client-attachments"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'client-attachments' and public.is_admin());

-- 8. Seed Default Website Settings Row
insert into public.website_settings (id)
values (1)
on conflict (id) do nothing;
