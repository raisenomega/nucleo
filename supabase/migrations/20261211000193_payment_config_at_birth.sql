-- STRIPE-GLOBAL R6-nacimiento — tenant_payment_config coherente desde el nacimiento (plataforma). El dueño aplica.
-- SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R6-nacimiento).
--
-- CLASE DE ERROR: la fila de config de pagos se creaba TARDE (al guardar credenciales) -> un tenant nuevo nacía
-- SIN fila (estado seguro pero ambiguo; 1 tenant así hoy). "Tenant nace listo": que TODO tenant, por cualquier vía
-- de creación (trial, demo, onboarding, futura), nazca con una fila OFF coherente, imposible de "cobrar" sin el
-- flujo completo (keys+webhook+validación, ya forzado por R6a). Patrón agnóstico a la vía, estilo AV-GLOBAL.
--
-- DISENO: trigger AFTER INSERT ON tenants que inserta una fila OFF (defaults: stripe_enabled=false, mode='api_keys',
-- currency='usd') si no existe. ON CONFLICT DO NOTHING -> idempotente, nunca pisa una config real. Fail-safe.

create or replace function public._tenant_payment_config_at_birth()
 returns trigger language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.tenant_payment_config (tenant_id, stripe_enabled)
  values (new.id, false)
  on conflict (tenant_id) do nothing;
  return new;
end $fn$;

-- Fail-safe: función definer no ejecutable directamente (el trigger la dispara igual, sin EXECUTE).
revoke execute on function public._tenant_payment_config_at_birth() from public, anon, authenticated;

drop trigger if exists trg_tenant_payment_config_at_birth on public.tenants;
create trigger trg_tenant_payment_config_at_birth
  after insert on public.tenants
  for each row execute function public._tenant_payment_config_at_birth();

-- Backfill: todo tenant existente sin fila nace listo también (idempotente, estado OFF seguro).
insert into public.tenant_payment_config (tenant_id, stripe_enabled)
select t.id, false from public.tenants t
left join public.tenant_payment_config tpc on tpc.tenant_id = t.id
where tpc.tenant_id is null
on conflict (tenant_id) do nothing;
