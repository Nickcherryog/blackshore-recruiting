create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  email text not null,
  social_handle text,
  background text not null,
  license_status text not null,
  why_join text,
  status text not null default 'new',
  admin_notes text not null default '',
  src text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  referrer text,
  landing_query text
);

create index if not exists applications_created_at_idx on applications (created_at desc);
create index if not exists applications_status_idx on applications (status);
create index if not exists applications_src_idx on applications (src);
create index if not exists applications_utm_source_idx on applications (utm_source);
