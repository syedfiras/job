create table public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  email text unique not null check (email = lower(trim(email)))
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 200),
  content jsonb not null check (jsonb_typeof(content) = 'object' and content ? 'type' and content->>'type' = 'doc'),
  version integer not null default 1 check (version > 0),
  owner_id uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.document_shares (
  document_id uuid not null references public.documents(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  primary key (document_id, user_id)
);

create index documents_owner_updated on public.documents(owner_id, updated_at desc);
create index shares_by_user on public.document_shares(user_id);

alter table public.users enable row level security;
alter table public.documents enable row level security;
alter table public.document_shares enable row level security;

revoke all on public.users, public.documents, public.document_shares from public, anon, authenticated, service_role;
grant select on public.users to service_role;
grant select, insert, update, delete on public.documents to service_role;
grant select, insert, delete on public.document_shares to service_role;
