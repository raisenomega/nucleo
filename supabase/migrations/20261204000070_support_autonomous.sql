-- CENTRO DE AYUDA · S3.1 · Flag GLOBAL de plataforma "Modo autónomo (Sophia)".
-- ON = Sophia (anfitriona) atiende a todos los tenants · OFF = humanos atienden (flujo de tickets).
-- Singleton (una fila, id=true). RLS: solo superadmin lee/escribe la tabla; los tenants leen el flag
-- vía el getter definer (inocuo). Patrón igual que demo_config / help_* (is_superadmin + definer RPCs).
begin;

create table if not exists public.support_platform_config (
  id boolean primary key default true,
  autonomous boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint support_platform_config_singleton check (id)
);
alter table public.support_platform_config enable row level security;
drop policy if exists spc_sa on public.support_platform_config;
create policy spc_sa on public.support_platform_config for all using (public.is_superadmin()) with check (public.is_superadmin());
insert into public.support_platform_config (id) values (true) on conflict (id) do nothing;

-- Getter: lo lee cualquier usuario autenticado (para saber qué modo mostrar). Definer → salta RLS.
create or replace function public.support_autonomous_get()
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select coalesce((select autonomous from public.support_platform_config where id), false) $$;

-- Setter: solo superadmin.
create or replace function public.support_autonomous_set(p_on boolean)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  update public.support_platform_config set autonomous = p_on, updated_at = now() where id;
end $$;

revoke execute on function public.support_autonomous_set(boolean) from public, anon;
grant  execute on function public.support_autonomous_set(boolean) to authenticated;
grant  execute on function public.support_autonomous_get() to authenticated;

commit;
