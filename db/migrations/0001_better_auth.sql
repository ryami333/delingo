-- The tables of better-auth. better-auth does not make them itself.
-- src/server/auth.ts maps its fields to these snake_case names.
--
-- Rollback: drop schema better_auth cascade;

create schema better_auth;

create table better_auth.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  email_verified boolean not null default false,
  image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table better_auth.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references better_auth.users (id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table better_auth.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references better_auth.users (id) on delete cascade,
  account_id text not null,
  provider_id text not null,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table better_auth.verifications (
  id uuid primary key default gen_random_uuid(),
  identifier text not null,
  value text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sessions_user_id_idx on better_auth.sessions (user_id);
create index accounts_user_id_idx on better_auth.accounts (user_id);
create index verifications_identifier_idx on better_auth.verifications (identifier);
