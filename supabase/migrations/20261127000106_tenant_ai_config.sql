-- FEATURE · API de IA por-tenant (BYOK) — Capa 1 (BD). SSOT: docs-nucleo/AI-CREDENCIALES-BYOK-NUCLEO.md
-- Cada tenant trae su propia API key (hoy una key global → el dueño paga el consumo de todos = insostenible).
-- Espejo EXACTO del patrón Stripe: secreto cifrado en Supabase Vault (_vault_upsert), la tabla solo guarda
-- la referencia; auth is_ceo_or_above(); lectura del secreto solo por service_role (como get_stripe_secrets_for_webhook).
-- Decisión del dueño: tenants nuevos ARRANCAN APAGADOS (ai_enabled=false) hasta poner su key; mensaje guía en UI.

-- ── TABLA (provider-agnostic; v1 solo anthropic) ────────────────────────────
create table if not exists public.tenant_ai_config (
  id                uuid primary key default gen_random_uuid(),
  tenant_id         uuid not null unique references public.tenants(id) on delete cascade default current_tenant(),
  provider          text not null default 'anthropic' check (provider in ('anthropic','openai','google')),
  ai_key_vault_name text,
  model             text,
  ai_enabled        boolean not null default false,
  last_validated_at timestamptz,
  validation_error  text,
  key_hint          text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.tenant_ai_config enable row level security;
drop policy if exists tac_ceo on public.tenant_ai_config;
create policy tac_ceo on public.tenant_ai_config for all
  using (tenant_id = current_tenant() and is_ceo_or_above())
  with check (tenant_id = current_tenant() and is_ceo_or_above());

-- ── GUARDAR credenciales (cifra en Vault; nunca guarda la key en la tabla) ───
create or replace function public.save_ai_credentials(p_api_key text, p_provider text default 'anthropic', p_model text default null)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _t uuid := current_tenant(); _vn text := 'ai_key_'||current_tenant()::text; _model text;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(p_provider,'') <> 'anthropic' then
    return jsonb_build_object('saved',false,'error','Proveedor no soportado todavía (solo Anthropic/Claude por ahora)');
  end if;
  if coalesce(p_api_key,'') !~ '^sk-ant-' then
    return jsonb_build_object('saved',false,'error','API key inválida (debe empezar con sk-ant-)');
  end if;
  _model := coalesce(nullif(trim(p_model),''), 'claude-sonnet-5-5');
  perform public._vault_upsert(_vn, p_api_key);
  insert into public.tenant_ai_config (tenant_id, provider, ai_key_vault_name, model, ai_enabled, key_hint, validation_error, updated_at)
    values (_t, p_provider, _vn, _model, true, '••••'||right(p_api_key,4), null, now())
  on conflict (tenant_id) do update set
    provider=excluded.provider, ai_key_vault_name=excluded.ai_key_vault_name, model=excluded.model,
    ai_enabled=true, key_hint=excluded.key_hint, validation_error=null, updated_at=now();
  return jsonb_build_object('saved',true,'model',_model,'key_hint','••••'||right(p_api_key,4));
end $fn$;

-- ── BORRAR credenciales ─────────────────────────────────────────────────────
create or replace function public.clear_ai_credentials()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _t uuid := current_tenant(); _vn text;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select ai_key_vault_name into _vn from public.tenant_ai_config where tenant_id=_t;
  if _vn is not null then delete from vault.secrets where name=_vn; end if;
  update public.tenant_ai_config set ai_key_vault_name=null, ai_enabled=false, key_hint=null,
    validation_error=null, updated_at=now() where tenant_id=_t;
  return jsonb_build_object('cleared',true);
end $fn$;

-- ── ESTADO para la UI (nunca retorna la key; solo hint + flags) ──────────────
create or replace function public.get_ai_config_status()
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _t uuid := current_tenant(); _r record;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select provider, model, ai_enabled, key_hint, last_validated_at, validation_error
    into _r from public.tenant_ai_config where tenant_id=_t;
  if not found then
    return jsonb_build_object('provider','anthropic','model',null,'ai_enabled',false,'key_hint',null,'configured',false);
  end if;
  return jsonb_build_object('provider',_r.provider,'model',_r.model,'ai_enabled',_r.ai_enabled,
    'key_hint',_r.key_hint,'last_validated_at',_r.last_validated_at,'validation_error',_r.validation_error,
    'configured',_r.key_hint is not null);
end $fn$;

-- ── LECTURA del secreto para el Edge (solo service_role; audita; espejo Stripe) ──
create or replace function public.get_tenant_ai_key(p_tenant_id uuid)
 returns text language plpgsql security definer set search_path to 'public','vault'
as $fn$
declare _vn text; _key text;
begin
  select ai_key_vault_name into _vn from public.tenant_ai_config where tenant_id=p_tenant_id and ai_enabled=true;
  if _vn is null then return null; end if;
  select decrypted_secret into _key from vault.decrypted_secrets where name=_vn limit 1;
  insert into public.audit_log(tenant_id, action, entity_type, entity_id, risk_level)
    values(p_tenant_id, 'ai_key_access', 'tenant_ai_config', p_tenant_id, 'high');
  return _key;
end $fn$;

-- ── GRANTS (idénticos al patrón Stripe) ─────────────────────────────────────
revoke execute on function public.save_ai_credentials(text,text,text) from public;
revoke execute on function public.clear_ai_credentials()              from public;
revoke execute on function public.get_ai_config_status()              from public;
revoke execute on function public.get_tenant_ai_key(uuid)             from public;
grant  execute on function public.save_ai_credentials(text,text,text) to authenticated, service_role;
grant  execute on function public.clear_ai_credentials()              to authenticated, service_role;
grant  execute on function public.get_ai_config_status()              to authenticated, service_role;
-- get_tenant_ai_key: SOLO service_role (nunca authenticated — devuelve el secreto). Espejo de get_stripe_secrets_for_webhook.
grant  execute on function public.get_tenant_ai_key(uuid)             to service_role;
