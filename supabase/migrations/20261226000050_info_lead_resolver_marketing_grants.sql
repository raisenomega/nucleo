-- =====================================================================
-- INFO-1 + INFO-2 · hardening SQL (re-auditoría)
-- INFO-1: _public_create_lead resolvía el tenant por host con lógica inline
--   IDÉNTICA a public._landing_resolve_tenant → reusar el resolver (DRY,
--   behavior-neutral: mismo regexp + allowed_origins + landing_enabled).
-- INFO-2: marketing_lead_form_config tenía policy mlfc_select qual=true para
--   {public} → anon leía TODAS las columnas, incluida notification_emails
--   (email interno). Revocar el SELECT de tabla a anon y re-grantear solo las
--   columnas de display (sin notification_emails). authenticated (editor
--   superadmin) conserva el SELECT completo. El front público ya lee columnas
--   explícitas (PR previo), así que no rompe.
-- NOTA: aplicar DESPUÉS de mergear el front de INFO-2 (getLeadFormConfigPublic).
-- =====================================================================

-- ---- INFO-1 ----
CREATE OR REPLACE FUNCTION public._public_create_lead(_hostname text, _payload jsonb, _client_ip text DEFAULT 'unknown'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare _tenant uuid; _ceo uuid; _ft text; _name text; _email text; _svc text; _hits int; _lead uuid;
begin
  _tenant := public._landing_resolve_tenant(_hostname);
  if _tenant is null then return jsonb_build_object('status','error','code','origin_not_allowed','message','Origen no autorizado'); end if;
  _ft := _payload->>'form_type'; _name := trim(coalesce(_payload->>'customer_name','')); _email := lower(trim(coalesce(_payload->>'customer_email','')));
  if _ft not in ('contact','quote','service_request') or _name='' or _email='' then
    return jsonb_build_object('status','error','code','invalid_payload','message','Datos incompletos'); end if;
  if _ft='contact' and coalesce(_payload->>'message','')='' then
    return jsonb_build_object('status','error','code','message_required','message','Falta el mensaje'); end if;
  if _ft='quote' and (coalesce(_payload->>'message','')='' or (_payload->>'service_id' is null and _payload->>'product_id' is null and _payload->>'package_id' is null)) then
    return jsonb_build_object('status','error','code','quote_incomplete','message','Cotizacion requiere mensaje y servicio/producto/paquete'); end if;
  if _ft='service_request' and (_payload->>'service_id' is null or _payload->>'preferred_date' is null) then
    return jsonb_build_object('status','error','code','service_incomplete','message','Falta servicio o fecha'); end if;
  _hits := public._public_rate_hit(encode(extensions.digest(coalesce(_hostname,'')||'|'||_email||'|'||coalesce(nullif(_client_ip,''),'unknown'),'sha256'),'hex'));
  if _hits > 5 then return jsonb_build_object('status','error','code','rate_limited','message','Demasiadas solicitudes'); end if;
  select id into _lead from public.leads where tenant_id=_tenant and email=_email and lead_source='web-landing'
    and created_at > now()-interval '60 seconds' limit 1;
  if _lead is not null then return jsonb_build_object('status','ok','lead_id',_lead,'confirmation_message','Gracias! Ya recibimos tu solicitud.'); end if;
  select user_id into _ceo from public.user_roles where tenant_id=_tenant and role in ('ceo','superadmin') order by role limit 1;
  _svc := concat_ws(' - ', nullif(_ft,''), _payload->>'service_id', _payload->>'product_id', _payload->>'package_id', _payload->>'preferred_date');
  insert into public.leads (tenant_id, contact_name, phone, email, address, service_requested, lead_source, temperature, status, notes, created_by, attended_by)
  values (_tenant, _name, coalesce(_payload->>'customer_phone',''), _email, nullif(trim(coalesce(_payload->>'address','')),''), nullif(_svc,''), 'web-landing', 'warm', 'Nuevo',
    concat_ws(E'\n', _payload->>'message', nullif('UTM: '||coalesce(_payload->'utm'->>'source',''),'UTM: ')), _ceo, _ceo)
  returning id into _lead;
  return jsonb_build_object('status','ok','lead_id',_lead,'confirmation_message','Gracias! Te contactaremos pronto.');
end $function$;

-- ---- INFO-2 ----
revoke select on public.marketing_lead_form_config from anon;
grant select (id, title_es, title_en, subtitle_es, subtitle_en, pill_business_es, pill_business_en,
  pill_partner_es, pill_partner_en, cta_label_es, cta_label_en, success_es, success_en,
  error_es, error_en, consent_es, consent_en, company_label_es, company_label_en, updated_at)
  on public.marketing_lead_form_config to anon;

-- =====================================================================
-- COMPROBACIÓN C (corré DESPUÉS, por separado)
-- =====================================================================
-- -- INFO-1: el RPC reusa el resolver (esperado: true)
-- select position('_landing_resolve_tenant' in pg_get_functiondef(p.oid)) > 0 as usa_resolver
-- from pg_proc p join pg_namespace n on n.oid=p.pronamespace
-- where n.nspname='public' and p.proname='_public_create_lead';
-- -- INFO-2: anon ya NO puede leer notification_emails (esperado: anon_lee_emails = f)
-- select exists (select 1 from information_schema.role_column_grants
--   where table_schema='public' and table_name='marketing_lead_form_config'
--   and grantee='anon' and column_name='notification_emails') as anon_lee_emails;
