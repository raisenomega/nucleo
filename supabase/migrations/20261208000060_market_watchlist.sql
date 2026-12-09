-- TV-T3 — Watchlist (mi portafolio) del dashboard. El usuario elige símbolos (acciones/cripto) que persisten
-- por usuario: cruzan dispositivos y sobreviven limpiar el navegador. tenant_id + RLS de solo-dueño (cada quien
-- ve/edita SOLO su watchlist, en su tenant). CRUD directo por RLS (add/remove), sin definer. Solo símbolos
-- públicos de mercado, ningún dato sensible. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.market_watchlist (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  symbol text not null,
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id, symbol)
);

create index if not exists market_watchlist_owner on public.market_watchlist (tenant_id, user_id);

alter table public.market_watchlist enable row level security;

drop policy if exists market_watchlist_select on public.market_watchlist;
create policy market_watchlist_select on public.market_watchlist for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists market_watchlist_insert on public.market_watchlist;
create policy market_watchlist_insert on public.market_watchlist for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists market_watchlist_delete on public.market_watchlist;
create policy market_watchlist_delete on public.market_watchlist for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
