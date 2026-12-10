create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.owner_emails (
  email text primary key,
  created_at timestamptz not null default now()
);
grant all on public.owner_emails to service_role;
alter table public.owner_emails enable row level security;

create or replace function public.grant_owner_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.owner_emails o where lower(o.email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_owner_role() from public, anon, authenticated;
create trigger on_auth_user_grant_owner_role
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_role();

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_name text not null default '',
  email text not null default '',
  phone text not null default '',
  industry text not null default '',
  service text not null default '',
  description text not null default '',
  source text not null default 'website_form' check (source in ('website_form','aira','audit')),
  temperature text not null default 'Warm' check (temperature in ('Hot','Warm','Cold')),
  follow_up_status text not null default 'New' check (follow_up_status in ('New','Contacted','Pending','Completed')),
  responded boolean not null default false,
  checklist_done jsonb not null default '{}'::jsonb,
  notes jsonb not null default '[]'::jsonb,
  conversation_session_id text,
  aira_summary jsonb,
  original_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_created_at_idx on public.leads (created_at desc);
grant select, update on public.leads to authenticated;
grant all on public.leads to service_role;
alter table public.leads enable row level security;
create policy "Owner can view leads" on public.leads
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner can update leads" on public.leads
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  session_id text not null unique,
  messages jsonb not null default '[]'::jsonb,
  lead_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_lead_id_idx on public.conversations (lead_id);
grant select on public.conversations to authenticated;
grant all on public.conversations to service_role;
alter table public.conversations enable row level security;
create policy "Owner can view conversations" on public.conversations
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger conversations_set_updated_at before update on public.conversations
  for each row execute function public.set_updated_at();

create table public.briefs (
  id uuid primary key default gen_random_uuid(),
  snapshot text not null,
  priority_lead jsonb not null default '{}'::jsonb,
  recommended_action text not null default '',
  follow_up jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  mode text not null default 'ai',
  created_at timestamptz not null default now()
);
create index briefs_created_at_idx on public.briefs (created_at desc);
grant select, insert on public.briefs to authenticated;
grant all on public.briefs to service_role;
alter table public.briefs enable row level security;
create policy "Owner can view briefs" on public.briefs
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner can add briefs" on public.briefs
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));