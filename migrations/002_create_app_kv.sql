create table if not exists app_kv (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists apply_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists apply_attempts_ip_created_idx on apply_attempts (ip_hash, created_at desc);

create table if not exists admin_login_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_login_attempts_ip_created_idx on admin_login_attempts (ip_hash, created_at desc);
