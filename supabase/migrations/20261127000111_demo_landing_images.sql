-- DEMO · Cablea las imágenes de la landing de Wudy (logo SVG + hero + 11 fotos de categoría, subidas al
-- Storage del demo) y expone `is_demo` en el home RPC para el botón "Ver el sistema" de la landing.
-- Parte A: redefine _public_get_landing_home añadiendo is_demo (genérico, backward-compatible para TODOS
--   los tenants → los no-demo reciben is_demo=false, sin regresión).
-- Parte B: setea las URLs de imágenes SOLO en el tenant demo (is_demo_tenant). Idempotente. Impersona
--   superadmin en la txn para pasar _demo_write_guard (gotcha G8). Productos/servicios heredan la foto de su
--   categoría; paquetes usan el hero.

-- ── PARTE A · home RPC con is_demo ──────────────────────────────────────────
create or replace function public._public_get_landing_home(_hostname text)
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
    'testimonials', coalesce((select jsonb_agg(to_jsonb(x)) from (select client_name,client_title,client_avatar_url,content,rating from public.tenant_landing_testimonials where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'faqs_preview', coalesce((select jsonb_agg(to_jsonb(x)) from (select question,answer,category from public.tenant_landing_faqs where tenant_id=_t and is_active order by display_order limit 6) x),'[]'::jsonb),
    'is_demo', coalesce((select is_demo_tenant from public.tenants where id=_t),false));
end $function$;

-- ── PARTE B · URLs de imágenes SOLO en el tenant demo ───────────────────────
do $$
declare _t uuid; _base text; _la text; _logo text; _hero text;
begin
  perform set_config('request.jwt.claims',
    json_build_object('user_role','superadmin','role','superadmin')::text, true);  -- gotcha G8

  select id into _t from public.tenants where is_demo_tenant = true limit 1;
  if _t is null then raise exception 'ABORT: no hay tenant demo.'; end if;

  _base := 'https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/';
  _la   := _base || 'landing-assets/' || _t::text || '/';
  _logo := _base || 'brand/' || _t::text || '/logo.svg';
  _hero := _la || 'hero.jpg';

  -- Branding (nav + favicon)
  update public.tenant_themes set logo_url = _logo, favicon_url = _logo where tenant_id = _t;

  -- Hero + imagen social
  update public.tenant_landing_config set hero_image_url = _hero, meta_og_image_url = _hero where tenant_id = _t;

  -- Imagen por categoría (archivo cat-<slug>.jpg)
  update public.tenant_landing_categories set image_url = _la || 'cat-' || slug || '.jpg' where tenant_id = _t;

  -- Productos heredan la foto de su categoría
  update public.tenant_landing_products p
     set primary_image_url = c.image_url
    from public.tenant_landing_categories c
   where c.id = p.category_id and p.tenant_id = _t;

  -- Servicios heredan su categoría (o la de servicios como respaldo)
  update public.tenant_landing_services s
     set primary_image_url = coalesce(
           (select image_url from public.tenant_landing_categories c where c.id = s.category_id),
           _la || 'cat-servicios.jpg')
   where s.tenant_id = _t;

  -- Paquetes: hero
  update public.tenant_landing_packages set primary_image_url = _hero where tenant_id = _t;

  raise notice 'OK: imágenes de landing cableadas en el tenant demo %.', _t;
end $$;
