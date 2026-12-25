-- Durable, fail-closed fulfillment claims. Never automatically expire/release them.
create table public.toptik_order_handoffs (
  shop_domain text not null check (shop_domain ~ '^[a-z0-9][a-z0-9-]*\.myshopify\.com$'),
  order_gid text not null check (order_gid ~ '^gid://shopify/Order/[1-9][0-9]*$'),
  claim_id uuid not null,
  state text not null default 'processing' check (state in ('processing', 'complete', 'uncertain')),
  fulfillment_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (shop_domain, order_gid)
);
alter table public.toptik_order_handoffs enable row level security;
-- Supabase may grant service_role ALL via default privileges: remove DELETE too.
revoke all on table public.toptik_order_handoffs from public, anon, authenticated, service_role;
grant select, insert, update on table public.toptik_order_handoffs to service_role;
comment on table public.toptik_order_handoffs is 'Postal handoff claims: no automatic retry or deletion after an ambiguous Shopify response. Reconcile with Shopify manually.';
