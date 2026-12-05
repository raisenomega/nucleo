-- LANDING i18n · R2 FAQs bilingüe. Gemelos EN + fallback a ES, mismo patrón que R1. El dueño pega este SQL.
-- Toca dos RPC públicos: _public_get_faqs (página /preguntas-frecuentes) y el faqs_preview de _public_get_landing_home.

begin;

alter table public.tenant_landing_faqs add column if not exists question_en text;
alter table public.tenant_landing_faqs add column if not exists answer_en text;
alter table public.tenant_landing_faqs add column if not exists category_en text;

-- (1) Página dedicada de FAQs: _lang-aware con fallback a ES.
drop function if exists public._public_get_faqs(text);
create or replace function public._public_get_faqs(_hostname text, _lang text default 'es')
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':faqs',120) then return jsonb_build_object('status','rate_limited'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','landing_disabled'); end if;
  select jsonb_build_object('status','valid',
    'tenant', jsonb_build_object('display_name',coalesce(nullif(trim(t.display_name),''),t.legal_name),
      'logo_url',th.logo_url,'primary_color',th.primary_color),
    'faqs', coalesce((select jsonb_agg(to_jsonb(x)) from (select
        case when _lang='en' then coalesce(nullif(question_en,''),question) else question end as question,
        case when _lang='en' then coalesce(nullif(answer_en,''),answer) else answer end as answer,
        case when _lang='en' then coalesce(nullif(category_en,''),category) else category end as category
      from public.tenant_landing_faqs where tenant_id=_t and is_active order by display_order) x),'[]'::jsonb))
  into _r from public.tenants t left join public.tenant_themes th on th.tenant_id=t.id where t.id=_t;
  return _r;
end $function$;
revoke all on function public._public_get_faqs(text, text) from public;
grant execute on function public._public_get_faqs(text, text) to anon, authenticated;

-- (2) Home: faqs_preview también _lang-aware (se recrea la función completa; testimonios R1 se mantiene).
create or replace function public._public_get_landing_home(_hostname text, _lang text default 'es')
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _t uuid;
begin
  if not public._landing_rl(_hostname||':home',120) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  return jsonb_build_object(
    'hero', (select to_jsonb(c) from public.tenant_landing_config c where c.tenant_id=_t),
    'categories', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,name,icon_name,image_url,category_type,display_order from public.tenant_landing_categories c where c.tenant_id=_t and c.is_active and (exists (select 1 from public.tenant_landing_products p where p.tenant_id=_t and p.category_id=c.id and p.is_active and p.is_published) or exists (select 1 from public.tenant_landing_services s where s.tenant_id=_t and s.category_id=c.id and s.is_active and s.is_published)) order by display_order) x),'[]'::jsonb),
    'featured_products', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,name,short_description,price,compare_at_price,currency,primary_image_url from public.tenant_landing_products where tenant_id=_t and is_active and is_published and is_featured order by display_order limit 8) x),'[]'::jsonb),
    'featured_services', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,name,short_description,pricing_type,price,price_unit,primary_image_url from public.tenant_landing_services where tenant_id=_t and is_active and is_published and is_featured order by display_order limit 6) x),'[]'::jsonb),
    'featured_packages', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,name,short_description,price,compare_at_price,currency,primary_image_url,badge_label from public.tenant_landing_packages where tenant_id=_t and is_active and is_published and is_featured order by display_order) x),'[]'::jsonb),
    'testimonials', coalesce((select jsonb_agg(to_jsonb(x)) from (select client_name,
        case when _lang='en' then coalesce(nullif(client_title_en,''),client_title) else client_title end as client_title,
        client_avatar_url,
        case when _lang='en' then coalesce(nullif(content_en,''),content) else content end as content,
        rating from public.tenant_landing_testimonials where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'faqs_preview', coalesce((select jsonb_agg(to_jsonb(x)) from (select
        case when _lang='en' then coalesce(nullif(question_en,''),question) else question end as question,
        case when _lang='en' then coalesce(nullif(answer_en,''),answer) else answer end as answer,
        case when _lang='en' then coalesce(nullif(category_en,''),category) else category end as category
      from public.tenant_landing_faqs where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'is_demo', coalesce((select is_demo_tenant from public.tenants where id=_t),false));
end $function$;
revoke all on function public._public_get_landing_home(text, text) from public;
grant execute on function public._public_get_landing_home(text, text) to anon, authenticated;

commit;
