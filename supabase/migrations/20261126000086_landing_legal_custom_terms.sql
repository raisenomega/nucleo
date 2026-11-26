-- LANDING-LEGAL-2: términos legales ADICIONALES por-tenant (lista dinámica). NO toca las 4 fijas de migr 85.
-- El dueño agrega cuantos términos quiera (título+contenido ES/EN); cada uno activo con contenido se ve en el
-- footer como link propio a /legales/<slug>. Tenant nuevo o Zafacones pueden sumar los que necesiten.

create table if not exists public.tenant_legal_pages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  slug text not null,
  title_es text, title_en text,
  content_es text, content_en text,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug)
);
create index if not exists idx_tenant_legal_pages_tenant on public.tenant_legal_pages(tenant_id);

alter table public.tenant_legal_pages enable row level security;
create policy tlp_ceo on public.tenant_legal_pages for all to authenticated
  using (tenant_id = public.current_tenant() and public.is_ceo_or_above())
  with check (tenant_id = public.current_tenant() and public.is_ceo_or_above());

-- Resolver de marca: mantiene 'legal' (4 fijas) y agrega 'legal_extra' = términos adicionales activos con texto.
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
      'terms',(coalesce(nullif(btrim(cfg.legal_terms_es),''),nullif(btrim(cfg.legal_terms_en),'')) is not null),
      'privacy',(coalesce(nullif(btrim(cfg.legal_privacy_es),''),nullif(btrim(cfg.legal_privacy_en),'')) is not null),
      'data',(coalesce(nullif(btrim(cfg.legal_data_es),''),nullif(btrim(cfg.legal_data_en),'')) is not null),
      'refund',(coalesce(nullif(btrim(cfg.legal_refund_es),''),nullif(btrim(cfg.legal_refund_en),'')) is not null)),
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

-- Página pública de un término adicional por slug (markdown ES/EN).
create or replace function public._public_get_legal_page(_hostname text, _slug text)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':legalpage',120) then return jsonb_build_object('status','rate_limited'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','landing_disabled'); end if;
  select jsonb_build_object('status','valid','title_es',p.title_es,'title_en',p.title_en,
    'content_es',p.content_es,'content_en',p.content_en)
  into _r from public.tenant_legal_pages p where p.tenant_id=_t and p.slug=_slug and p.is_active;
  return coalesce(_r, jsonb_build_object('status','not_found'));
end $function$;
revoke execute on function public._public_get_legal_page(text,text) from public;
grant execute on function public._public_get_legal_page(text,text) to anon, authenticated;
