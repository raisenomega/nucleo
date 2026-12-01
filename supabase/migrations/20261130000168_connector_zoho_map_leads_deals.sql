-- CONNECTOR HUB · Zoho Z2b/c — reparto de Leads y Deals (mapeado contra payloads reales). Recrea connector_map_run_zoho
-- sumando: Leads → leads (CRM), Deals/Negocios → leads como OPORTUNIDAD (el pipeline de núcleo es `leads` con status;
-- no hay tabla aparte de oportunidades). leads: attended_by/created_by toman su default auth.uid() (el CEO que llama);
-- call_date default CURRENT_DATE; solo proveemos contact_name/phone/temperature (NOT NULL sin default). Idempotente.

create or replace function public.connector_map_run_zoho(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _em text; _nm text; _status text;
        _na int := 0; _nc int := 0; _nl int := 0; _nd int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;

  -- Accounts (empresas) → customer_profiles business
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='crm.accounts' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='crm.accounts' and external_id=_r.external_id) then continue; end if;
    _nm := coalesce(nullif(_p->>'Account_Name',''), 'Zoho '||_r.external_id);
    insert into public.customer_profiles(tenant_id, full_name, display_name, company_name, phone, city, state, zip_code, source, customer_type)
      values(_t, _nm, _nm, _nm, _p->>'Phone', _p->>'Billing_City', _p->>'Billing_State', _p->>'Billing_Code', 'import', 'business')
      on conflict do nothing returning id into _tid;
    if _tid is null then select id into _tid from public.customer_profiles where tenant_id=_t and user_id is null and source='import' and company_name=_nm limit 1; end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'crm.accounts', _r.external_id, 'customer_profiles', _tid) on conflict do nothing;
      _na := _na + 1;
    end if;
  end loop;

  -- Contacts (personas) → customer_profiles individual
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='crm.contacts' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='crm.contacts' and external_id=_r.external_id) then continue; end if;
    _em := nullif(trim(coalesce(_p->>'Email','')),'');
    _nm := coalesce(nullif(_p->>'Full_Name',''), nullif(trim(coalesce(_p->>'First_Name','')||' '||coalesce(_p->>'Last_Name','')),''), 'Zoho '||_r.external_id);
    insert into public.customer_profiles(tenant_id, full_name, display_name, company_name, email, phone, address, city, state, zip_code, source, customer_type)
      values(_t, _nm, _nm, _p->'Account_Name'->>'name', _em, coalesce(nullif(_p->>'Phone',''), _p->>'Mobile'),
        _p->>'Mailing_Street', _p->>'Mailing_City', _p->>'Mailing_State', _p->>'Mailing_Zip', 'import', 'individual')
      on conflict do nothing returning id into _tid;
    if _tid is null and _em is not null then
      select id into _tid from public.customer_profiles where tenant_id=_t and user_id is null and source='import' and lower(trim(email))=lower(_em) limit 1;
    end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'crm.contacts', _r.external_id, 'customer_profiles', _tid) on conflict do nothing;
      _nc := _nc + 1;
    end if;
  end loop;

  -- Leads → leads (CRM). attended_by/created_by/call_date toman sus defaults; mapeamos status a valores válidos.
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='crm.leads' loop
    _p := _r.payload;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='crm.leads' and external_id=_r.external_id) then continue; end if;
    _nm := coalesce(nullif(_p->>'Full_Name',''), nullif(trim(coalesce(_p->>'First_Name','')||' '||coalesce(_p->>'Last_Name','')),''), 'Zoho '||_r.external_id);
    _status := case when (_p->>'Lead_Status') ilike '%lost%' or (_p->>'Lead_Status') ilike '%junk%' then 'lost'
                    when (_p->>'Lead_Status') ilike '%contact%' then 'contacted' else 'new' end;
    insert into public.leads(tenant_id, contact_name, phone, temperature, status, email, city, address, zip_code, lead_source, notes)
      values(_t, _nm, coalesce(nullif(_p->>'Phone',''), nullif(_p->>'Mobile',''), ''), 'warm', _status,
        nullif(_p->>'Email',''), _p->>'City', _p->>'Street', _p->>'Zip_Code', _p->>'Lead_Source', _p->>'Description')
      returning id into _tid;
    insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
      values(_t, p_key, 'crm.leads', _r.external_id, 'leads', _tid) on conflict do nothing;
    _nl := _nl + 1;
  end loop;

  -- Deals/Negocios → leads como OPORTUNIDAD (quoted_price=Amount, status por etapa, temperature por probabilidad).
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='crm.deals' loop
    _p := _r.payload;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='crm.deals' and external_id=_r.external_id) then continue; end if;
    _nm := coalesce(nullif(_p->>'Deal_Name',''), _p->'Contact_Name'->>'name', 'Zoho '||_r.external_id);
    _status := case when (_p->>'Stage') ilike '%won%' then 'converted' when (_p->>'Stage') ilike '%lost%' then 'lost' else 'quoted' end;
    insert into public.leads(tenant_id, contact_name, phone, temperature, status, quoted_price, lead_source, notes)
      values(_t, _nm, '',
        case when coalesce((_p->>'Probability')::int,0) >= 60 then 'hot' when coalesce((_p->>'Probability')::int,0) >= 30 then 'warm' else 'cold' end,
        _status, nullif(_p->>'Amount','')::numeric, 'Zoho Deal',
        'Negocio Zoho · Etapa: '||coalesce(_p->>'Stage','')||' · Empresa: '||coalesce(_p->'Account_Name'->>'name','')||' · Prob: '||coalesce(_p->>'Probability','0')||'%')
      returning id into _tid;
    insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
      values(_t, p_key, 'crm.deals', _r.external_id, 'leads', _tid) on conflict do nothing;
    _nd := _nd + 1;
  end loop;

  return jsonb_build_object('accounts', _na, 'contacts', _nc, 'leads', _nl, 'deals', _nd);
end $function$;
revoke all on function public.connector_map_run_zoho(text) from public, anon;
grant execute on function public.connector_map_run_zoho(text) to authenticated;
