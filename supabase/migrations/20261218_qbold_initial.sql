create extension if not exists pgcrypto;

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  label text not null,
  role text not null check (role in ('admin', 'user')) default 'user',
  password text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  account_id uuid not null references public.accounts(id) on delete cascade,
  expires bigint not null,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  email text not null,
  service text not null,
  message text not null,
  created_at timestamptz not null default now(),
  status text not null check (status in ('New', 'In progress', 'Resolved')) default 'New',
  reply text,
  replied_at timestamptz
);

create table if not exists public.password_resets (
  token text primary key,
  account_id uuid not null references public.accounts(id) on delete cascade,
  expires bigint not null
);

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null default 1,
  expires bigint not null
);

create table if not exists public.oauth_states (
  state text primary key,
  verifier text not null,
  destination text not null default '/dashboard',
  expires bigint not null
);

create table if not exists public.identities (
  subject text primary key,
  account_id uuid not null references public.accounts(id) on delete cascade
);

create index if not exists sessions_account_idx on public.sessions(account_id);
create index if not exists inquiries_account_idx on public.inquiries(account_id);
create index if not exists password_resets_account_idx on public.password_resets(account_id);

alter table public.accounts enable row level security;
alter table public.sessions enable row level security;
alter table public.inquiries enable row level security;
alter table public.password_resets enable row level security;
alter table public.rate_limits enable row level security;
alter table public.oauth_states enable row level security;
alter table public.identities enable row level security;

revoke all on public.accounts, public.sessions, public.inquiries, public.password_resets, public.rate_limits, public.oauth_states, public.identities from anon, authenticated;
