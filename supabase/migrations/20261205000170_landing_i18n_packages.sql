-- LANDING i18n · Fase D (R5) Catálogo·Paquetes bilingüe. Gemelos EN + fallback a ES. El dueño pega este SQL.
-- Cierra el catálogo completo. Toca 3 RPC: detalle de paquete (nuevo _lang), catálogo (rama paquetes), featured_packages.
-- features_list es text[] → gemelo features_list_en text[]; el fallback usa array_length (no nullif, que es para texto).

begin;

alter table public.tenant_landing_packages add column if not exists name_en text;
alter table public.tenant_landing_packages add column if not exists short_description_en text;
alter table public.tenant_landing_packages add column if not exists long_description_en text;
alter table public.tenant_landing_packages add column if not exists meta_title_en text;
alter table public.tenant_landing_packages add column if not exists meta_description_en text;
alter table public.tenant_landing_packages add column if not exists badge_label_en text;
alter table public.tenant_landing_packages add column if not exists features_list_en text[];

-- (1) Detalle de paquete: _lang-aware (package 7 campos + related name/short/badge). Se alinea al patrón (revoke+grant a anon, authenticated).
drop function if exists public._public_get_landing_package(text, text);
create or replace function public._public_get_landing_package(_hostname text, _package_slug text, _lang text default 'es')
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $fn$
declare _t uuid; _pk record; _prods jsonb; _svcs jsonb;
begin
  if not public._landing_rl(_hostname||':package',240) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  select * into _pk from public.tenant_landing_packages where tenant_id=_t and slug=_package_slug and is_active and is_published;
  if not found then return jsonb_build_object('status','error','code','not_found','message','Paquete no encontrado'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('quantity',(e->>'quantity')::int,'name',p.name,'slug',p.slug,'primary_image_url',p.primary_image_url)),'[]'::jsonb) into _prods
    from jsonb_array_elements(coalesce(_pk.included_products,'[]'::jsonb)) e join public.tenant_landing_products p on p.id=(e->>'product_id')::uuid;
  select coalesce(jsonb_agg(jsonb_build_object('quantity',(e->>'quantity')::int,'name',s.name,'slug',s.slug,'primary_image_url',s.primary_image_url)),'[]'::jsonb) into _svcs
    from jsonb_array_elements(coalesce(_pk.included_services,'[]'::jsonb)) e join public.tenant_landing_services s on s.id=(e->>'service_id')::uuid;
  return jsonb_build_object('package', to_jsonb(_pk) || jsonb_build_object(
      'included_products_expanded',_prods,'included_services_expanded',_svcs,
      'name', case when _lang='en' then coalesce(nullif(_pk.name_en,''),_pk.name) else _pk.name end,
      'short_description', case when _lang='en' then coalesce(nullif(_pk.short_description_en,''),_pk.short_description) else _pk.short_description end,
      'long_description', case when _lang='en' then coalesce(nullif(_pk.long_description_en,''),_pk.long_description) else _pk.long_description end,
      'meta_title', case when _lang='en' then coalesce(nullif(_pk.meta_title_en,''),_pk.meta_title) else _pk.meta_title end,
      'meta_description', case when _lang='en' then coalesce(nullif(_pk.meta_description_en,''),_pk.meta_description) else _pk.meta_description end,
      'badge_label', case when _lang='en' then coalesce(nullif(_pk.badge_label_en,''),_pk.badge_label) else _pk.badge_label end,
      'features_list', case when _lang='en' and coalesce(array_length(_pk.features_list_en,1),0) > 0 then _pk.features_list_en else _pk.features_list end),
    'related', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label
      from public.tenant_landing_packages where tenant_id=_t and is_active and is_published and id<>_pk.id order by display_order limit 4) x),'[]'::jsonb));
end $fn$;
revoke all on function public._public_get_landing_package(text, text, text) from public;
grant execute on function public._public_get_landing_package(text, text, text) to anon, authenticated;

-- (2) Catálogo: rama de paquetes ahora _lang-aware (productos/servicios ya lo estaban). Firma 6-arg intacta.
create or replace function public._public_get_landing_catalog(_hostname text, _category_slug text default null, _type text default 'all', _page int default 1, _page_size int default 24, _lang text default 'es')
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $fn$
declare _t uuid; _cat uuid; _lim int := least(greatest(coalesce(_page_size,24),1),60); _off int := (greatest(coalesce(_page,1),1)-1)*_lim; _catj jsonb;
begin
  if not public._landing_rl(_hostname||':catalog',120) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  if _category_slug is not null then
    select id into _cat from public.tenant_landing_categories where tenant_id=_t and slug=_category_slug and is_active;
    select to_jsonb(c) into _catj from (select id,slug,name,icon_name,image_url,category_type from public.tenant_landing_categories where id=_cat) c;
  end if;
  return (with base as (
      select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end,
        price,compare_at_price,currency,primary_image_url,is_featured,display_order,'product' kind,category_id from public.tenant_landing_products where tenant_id=_t and is_active and is_published and _type in ('all','products')
      union all select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end,
        price,null,'USD',primary_image_url,is_featured,display_order,'service',category_id from public.tenant_landing_services where tenant_id=_t and is_active and is_published and _type in ('all','services')
      union all select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end,
        price,compare_at_price,currency,primary_image_url,is_featured,display_order,'package',null from public.tenant_landing_packages where tenant_id=_t and is_active and is_published and _type in ('all','packages')),
    filtered as (select * from base where _cat is null or category_id = _cat)
    select jsonb_build_object('items', coalesce((select jsonb_agg(to_jsonb(x)) from (select * from filtered order by is_featured desc, display_order limit _lim offset _off) x),'[]'::jsonb),
      'total',(select count(*) from filtered),'page',greatest(coalesce(_page,1),1),'page_size',_lim,'category',_catj));
end $fn$;
revoke all on function public._public_get_landing_catalog(text, text, text, int, int, text) from public;
grant execute on function public._public_get_landing_catalog(text, text, text, int, int, text) to anon, authenticated;

-- (3) Home: featured_packages ahora _lang-aware (name+short_description+badge_label). Mantiene hero B, featured_products/services/testimonios/faqs.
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
    'categories', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,name,icon_name,image_url,category_type,display_order from public.tenant_landing_categories c where c.tenant_id=_t and c.is_active and (exists (select 1 from public.tenant_landing_products p where p.tenant_id=_t and p.category_id=c.id and p.is_active and p.is_published) or exists (select 1 from public.tenant_landing_services s where s.tenant_id=_t and s.category_id=c.id and s.is_active and s.is_published)) order by display_order) x),'[]'::jsonb),
    'featured_products', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url from public.tenant_landing_products where tenant_id=_t and is_active and is_published and is_featured order by display_order limit 8) x),'[]'::jsonb),
    'featured_services', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        pricing_type,price,price_unit,primary_image_url from public.tenant_landing_services where tenant_id=_t and is_active and is_published and is_featured order by display_order limit 6) x),'[]'::jsonb),
    'featured_packages', coalesce((select jsonb_agg(to_jsonb(x)) from (select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label
      from public.tenant_landing_packages where tenant_id=_t and is_active and is_published and is_featured order by display_order) x),'[]'::jsonb),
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
