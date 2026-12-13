-- Catálogo: exponer badge_label (el badge honesto que el tenant edita por card) en _public_get_landing_catalog.
-- Reescritura de la def viva (migr ..180) agregando alias explícitos + badge_label lang-aware a cada rama.
-- Aditivo: mismas claves que ya consume la app + 'badge_label'. Sin cambio de firma. Revoke+grant por gotcha.
create or replace function public._public_get_landing_catalog(_hostname text, _category_slug text default null, _type text default 'all', _page int default 1, _page_size int default 24, _lang text default 'es')
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $fn$
declare _t uuid; _cat uuid; _lim int := least(greatest(coalesce(_page_size,24),1),60); _off int := (greatest(coalesce(_page,1),1)-1)*_lim; _catj jsonb;
begin
  if not public._landing_rl(_hostname||':catalog',120) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  if _category_slug is not null then
    select id into _cat from public.tenant_landing_categories where tenant_id=_t and slug=_category_slug and is_active;
    select to_jsonb(c) into _catj from (select id,slug,
      case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
      icon_name,image_url,category_type from public.tenant_landing_categories where id=_cat) c;
  end if;
  return (with base as (
      select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end as name,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end as short_description,
        price,compare_at_price,currency,primary_image_url,is_featured,display_order,'product' as kind,category_id,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end as badge_label
        from public.tenant_landing_products where tenant_id=_t and is_active and is_published and _type in ('all','products')
      union all select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end,
        price,null,'USD',primary_image_url,is_featured,display_order,'service',category_id,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end
        from public.tenant_landing_services where tenant_id=_t and is_active and is_published and _type in ('all','services')
      union all select id,slug,
        case when _lang='en' then coalesce(nullif(name_en,''),name) else name end,
        case when _lang='en' then coalesce(nullif(short_description_en,''),short_description) else short_description end,
        price,compare_at_price,currency,primary_image_url,is_featured,display_order,'package',null,
        case when _lang='en' then coalesce(nullif(badge_label_en,''),badge_label) else badge_label end
        from public.tenant_landing_packages where tenant_id=_t and is_active and is_published and _type in ('all','packages')),
    filtered as (select * from base where _cat is null or category_id = _cat)
    select jsonb_build_object('items', coalesce((select jsonb_agg(to_jsonb(x)) from (select * from filtered order by is_featured desc, display_order limit _lim offset _off) x),'[]'::jsonb),
      'total',(select count(*) from filtered),'page',greatest(coalesce(_page,1),1),'page_size',_lim,'category',_catj));
end $fn$;
revoke all on function public._public_get_landing_catalog(text, text, text, int, int, text) from public;
grant execute on function public._public_get_landing_catalog(text, text, text, int, int, text) to anon, authenticated;
