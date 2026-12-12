-- STRIPE-GLOBAL R6b — Fuente única de stripe_enabled (plataforma). SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R6b).
-- El dueño aplica.
--
-- CLASE DE ERROR (H6): doble fuente de verdad. La columna legado tenants.stripe_enabled y la viva
-- tenant_payment_config.stripe_enabled divergen (Zafacones: legado=false, viva=true, confirmado en vivo).
-- El RPC público _public_resolve_tenant_by_host leia el LEGADO -> la cara pública del tenant creia Stripe
-- apagado aunque estuviera live. (El checkout funciona porque lee la viva; el drift era en la cara pública.)
--
-- FIX: el RPC público pasa a leer la fuente VIVA (tenant_payment_config.stripe_enabled). Único lector vivo del
-- legado (verificado: 1 función). Las 5 columnas tenants.stripe_* restantes tienen 0 lectores vivos.
-- Las columnas legado quedan DEPRECADAS (comentario); el drop físico va en R6c tras auditoría de datos/views/RLS.

create or replace function public._public_resolve_tenant_by_host(_hostname text)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':resolve',300) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  select jsonb_build_object('tenant_id',t.id,'slug',t.slug,'display_name',coalesce(nullif(trim(t.display_name),''),t.legal_name),
    'landing_enabled',t.landing_enabled,'stripe_enabled',coalesce(tpc.stripe_enabled,false),'default_language','es',
    'primary_color',th.primary_color,'accent_color',th.accent_color,'logo_url',th.logo_url,'favicon_url',th.favicon_url,
    'contact_phone',coalesce(cfg.public_phone,t.contact_phone),'contact_email',cfg.public_email,
    'social_links',jsonb_build_object('facebook',cfg.social_facebook,'instagram',cfg.social_instagram,'youtube',cfg.social_youtube,
      'tiktok',cfg.social_tiktok,'linkedin',cfg.social_linkedin,'x',cfg.social_x),
    'legal',jsonb_build_object(
      'terms',(coalesce(cfg.legal_terms_active,true) and coalesce(nullif(btrim(cfg.legal_terms_es),''),nullif(btrim(cfg.legal_terms_en),'')) is not null),
      'privacy',(coalesce(cfg.legal_privacy_active,true) and coalesce(nullif(btrim(cfg.legal_privacy_es),''),nullif(btrim(cfg.legal_privacy_en),'')) is not null),
      'data',(coalesce(cfg.legal_data_active,true) and coalesce(nullif(btrim(cfg.legal_data_es),''),nullif(btrim(cfg.legal_data_en),'')) is not null),
      'refund',(coalesce(cfg.legal_refund_active,true) and coalesce(nullif(btrim(cfg.legal_refund_es),''),nullif(btrim(cfg.legal_refund_en),'')) is not null)),
    'legal_extra',coalesce((select jsonb_agg(jsonb_build_object('slug',p.slug,'title_es',p.title_es,'title_en',p.title_en)
        order by p.display_order, p.created_at)
      from public.tenant_legal_pages p
      where p.tenant_id=t.id and p.is_active
        and coalesce(nullif(btrim(p.content_es),''),nullif(btrim(p.content_en),'')) is not null),'[]'::jsonb))
  into _r from public.tenants t
    left join public.tenant_themes th on th.tenant_id=t.id
    left join public.tenant_landing_config cfg on cfg.tenant_id=t.id
    left join public.tenant_payment_config tpc on tpc.tenant_id=t.id
  where t.id=_t;
  return _r;
end $function$;

-- Deprecación (el drop físico va en R6c tras auditar datos/views/RLS/frontend).
comment on column public.tenants.stripe_enabled is 'DEPRECATED (STRIPE-GLOBAL R6b): fuente viva = tenant_payment_config.stripe_enabled. No leer.';
comment on column public.tenants.stripe_test_mode is 'DEPRECATED (STRIPE-GLOBAL R6b): ver tenant_payment_config.stripe_test_mode.';
comment on column public.tenants.stripe_publishable_key is 'DEPRECATED (STRIPE-GLOBAL R6b): ver tenant_payment_config.stripe_publishable_key.';
comment on column public.tenants.stripe_secret_key_vault_name is 'DEPRECATED (STRIPE-GLOBAL R6b): ver tenant_payment_config.stripe_secret_vault_name.';
comment on column public.tenants.stripe_webhook_secret_vault_name is 'DEPRECATED (STRIPE-GLOBAL R6b): ver tenant_payment_config.stripe_webhook_vault_name.';
comment on column public.tenants.stripe_connect_account_id is 'DEPRECATED (STRIPE-GLOBAL R6b): ver tenant_payment_config.stripe_account_id.';
