-- LANDING-LEGAL-3: interruptor "visible en footer" para las 4 políticas FIJAS (sin perder el texto).
-- (1) 4 columnas booleanas de estado (default true). (2) resolver: cada flag del footer = activo Y con texto.
-- Los términos ADICIONALES ya tienen is_active (migr 86); su toggle se maneja desde la app.

alter table public.tenant_landing_config
  add column if not exists legal_terms_active boolean not null default true,
  add column if not exists legal_privacy_active boolean not null default true,
  add column if not exists legal_data_active boolean not null default true,
  add column if not exists legal_refund_active boolean not null default true;

create or replace function public._public_resolve_tenant_by_host(_hostname text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':resolve',300) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  select jsonb_build_object('tenant_id',t.id,'slug',t.slug,'display_name',coalesce(nullif(trim(t.display_name),''),t.legal_name),
    'landing_enabled',t.landing_enabled,'stripe_enabled',t.stripe_enabled,'default_language','es',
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
  where t.id=_t;
  return _r;
end $function$;
