-- L1 — Identités Better Auth (migration Neon).
--
-- Tables générées à l'identique par Better Auth 1.7.31 (getMigrations) pour
-- la configuration de lib/auth/auth-options.ts : schéma « auth »,
-- identifiants UUID, colonnes en snake_case. Better Auth vérifie au premier
-- usage que la base correspond exactement à sa configuration.
--
-- La table auth.users garde le nom utilisé par le schéma Supabase actuel :
-- les clés étrangères des futures tables métier (L2) pourront y pointer sans
-- changement.

create schema if not exists auth;

create table auth.users (
  id uuid default pg_catalog.gen_random_uuid() not null primary key,
  name text not null,
  email text not null unique,
  email_verified boolean not null,
  image text,
  created_at timestamptz default current_timestamp not null,
  updated_at timestamptz default current_timestamp not null
);

create table auth.sessions (
  id uuid default pg_catalog.gen_random_uuid() not null primary key,
  expires_at timestamptz not null,
  token text not null unique,
  created_at timestamptz default current_timestamp not null,
  updated_at timestamptz not null,
  ip_address text,
  user_agent text,
  user_id uuid not null references auth.users (id) on delete cascade
);

create table auth.accounts (
  id uuid default pg_catalog.gen_random_uuid() not null primary key,
  account_id text not null,
  provider_id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz default current_timestamp not null,
  updated_at timestamptz not null
);

create table auth.verifications (
  id uuid default pg_catalog.gen_random_uuid() not null primary key,
  identifier text not null,
  value text not null,
  expires_at timestamptz not null,
  created_at timestamptz default current_timestamp not null,
  updated_at timestamptz default current_timestamp not null
);

-- Limitation des tentatives de connexion partagée entre toutes les instances
-- serveur (une mémoire locale ne suffit pas sur Netlify).
create table auth.rate_limits (
  id uuid default pg_catalog.gen_random_uuid() not null primary key,
  key text not null unique,
  count integer not null,
  last_request bigint not null
);

create index sessions_user_id_idx on auth.sessions (user_id);
create index accounts_user_id_idx on auth.accounts (user_id);
create index verifications_identifier_idx on auth.verifications (identifier);
