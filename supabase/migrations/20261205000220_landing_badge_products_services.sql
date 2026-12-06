-- LANDING · Badge/pill editable por card en productos y servicios (antes solo en paquetes).
-- Decisión del dueño (2026-12-06): poder ponerle a CADA card el badge que él decida; el pill editable REEMPLAZA
-- al chip automático "Membresía" (vacío = sin badge). Front: ItemCardVertical deja de renderizar BillingBadge.
-- Aquí: +badge_label(+_en) en tenant_landing_products y tenant_landing_services, y _public_get_landing_home
-- devuelve badge_label traducido (_lang: badge_label_en→badge_label) en las ramas products/services.
-- Preserva TODO lo de ..210 (hero B, categorías E _lang, cta_label + is_recurring por ítem, testimonios, faqs). Supera a ..210.
begin;

alter table public.tenant_landing_products add column if not exists badge_label text;
alter table public.tenant_landing_products add column if not exists badge_label_en text;
alter table public.tenant_landing_services add column if not exists badge_label text;
alter table public.tenant_landing_services add column if not exists badge_label_en text;

create or replace function public._public_get_landing_home(_hostname text, _lang text default 'es')
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _t uuid;
begin
  if not public._landing_rl(_hostname||':home',120) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  return jsonb_build_object(
    'hero', (select to_jsonb(c) || jsonb_build_object(
        'hero_title', case when _lang='en' then coalesce(nullif(c.hero_title_en,''),c.hero_title) else c.hero_title end,
        'hero_subtitle', case when _lang='en' then coalesce(nullif(c.hero_subtitle_en,''),c.hero_subtitle) else c.hero_subtitle end,
        'hero_cta_label', case when _lang='en' then coalesce(nullif(c.hero_cta_label_en,''),c.hero_cta_label) else c.hero_cta_label end,
        'section_services_title', case when _lang='en' then coalesce(nullif(c.section_services_title_en,''),c.section_services_title) else c.section_services_title end,
        'section_services_subtitle', case when _lang='en' then coalesce(nullif(c.section_services_subtitle_en,''),c.section_services_subtitle) else c.section_services_subtitle end,
        'section_products_title', case when _lang='en' then coalesce(nullif(c.section_products_title_en,''),c.section_products_title) else c.section_products_title end,
        'section_products_subtitle', case when _lang='en' then coalesce(nullif(c.section_products_subtitle_en,''),c.section_products_subtitle) else c.section_products_subtitle end,
        'section_packages_title', case when _lang='en' then coalesce(nullif(c.section_packages_title_en,''),c.section_packages_title) else c.section_packages_title end,
        'section_packages_subtitle', case when _lang='en' then coalesce(nullif(c.section_packages_subtitle_en,''),c.section_packages_subtitle) else c.section_packages_subtitle end,
        'catalog_page_title', case when _lang='en' then coalesce(nullif(c.catalog_page_title_en,''),c.catalog_page_title) else c.catalog_page_title end,
        'catalog_page_subtitle', case when _lang='en' then coalesce(nullif(c.catalog_page_subtitle_en,''),c.catalog_page_subtitle) else c.catalog_page_subtitle end)
      from public.tenant_landing_config c where c.tenant_id=_t),
    'categories', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(c.name_en,''),c.name) else c.name end as name,
        icon_name,image_url,category_type,display_order from public.tenant_landing_categories c where c.tenant_id=_t and c.is_active and (exists (select 1 from public.tenant_landing_products p where p.tenant_id=_t and p.category_id=c.id and p.is_active and p.is_published) or exists (select 1 from public.tenant_landing_services s where s.tenant_id=_t and s.category_id=c.id and s.is_active and s.is_published)) order by display_order) x),'[]'::jsonb),
    'featured_products', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,cta_label,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label,
        exists(select 1 from public.tenant_order_form_fields fld where fld.form_id = coalesce(public.tenant_landing_products.form_id,(select f.id from public.tenant_order_forms f where f.tenant_id=_t and f.is_default and f.is_active limit 1)) and fld.field_key='frequency') as is_recurring
        from public.tenant_landing_products where tenant_id=_t and is_active and is_published order by is_featured desc, display_order limit 50) x),'[]'::jsonb),
    'featured_services', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        pricing_type,price,price_unit,primary_image_url,cta_label,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label,
        exists(select 1 from public.tenant_order_form_fields fld where fld.form_id = coalesce(public.tenant_landing_services.form_id,(select f.id from public.tenant_order_forms f where f.tenant_id=_t and f.is_default and f.is_active limit 1)) and fld.field_key='frequency') as is_recurring
        from public.tenant_landing_services where tenant_id=_t and is_active and is_published order by is_featured desc, display_order limit 50) x),'[]'::jsonb),
    'featured_packages', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label,
        cta_label,
        exists(select 1 from public.tenant_order_form_fields fld where fld.form_id = coalesce(public.tenant_landing_packages.form_id,(select f.id from public.tenant_order_forms f where f.tenant_id=_t and f.is_default and f.is_active limit 1)) and fld.field_key='frequency') as is_recurring
        from public.tenant_landing_packages where tenant_id=_t and is_active and is_published order by is_featured desc, display_order limit 50) x),'[]'::jsonb),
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
