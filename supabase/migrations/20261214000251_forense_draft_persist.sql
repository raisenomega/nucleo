-- FF-11b.1 · Persistencia del borrador (cédula 480.2). El llenado determinista corre en TS (downstream,
-- testeable, sin IA); aquí SOLO el guardado gated y la lectura. La escritura directa de forense_form_drafts
-- es service_role; esta RPC DEFINER deja que el PROPIO tenant guarde su borrador si el año está desbloqueado
-- (entitlement unlocked en el año O subsidia de plataforma) — mismo candado que el paquete. Motor intacto.

create or replace function public.forense_save_draft(
  p_period_month date, p_form_code text, p_field_values jsonb, p_status text default 'ready'
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_sub boolean;
begin
  if v_tenant is null then return jsonb_build_object('state', 'none'); end if;
  if p_status not in ('draft', 'ready', 'submitted') then p_status := 'ready'; end if;
  v_sub := public.is_platform_subsidized(v_tenant);
  if not (v_sub or exists (select 1 from public.optimizer_entitlements e
      where e.tenant_id = v_tenant and e.status = 'unlocked'
        and extract(year from e.period_month) = extract(year from p_period_month))) then
    return jsonb_build_object('state', 'locked');
  end if;
  insert into public.forense_form_drafts (tenant_id, period_month, form_code, field_values, status, updated_at)
  values (v_tenant, p_period_month, p_form_code, p_field_values, p_status, now())
  on conflict (tenant_id, period_month, form_code)
  do update set field_values = excluded.field_values, status = excluded.status, updated_at = now();
  return jsonb_build_object('state', 'saved', 'period', to_char(p_period_month, 'YYYY-MM-DD'), 'form', p_form_code);
end; $$;
revoke all on function public.forense_save_draft(date, text, jsonb, text) from public, anon;
grant execute on function public.forense_save_draft(date, text, jsonb, text) to authenticated;

-- Lectura del borrador propio (aislada por tenant explícito; DEFINER para leer bajo el patrón de las demás).
create or replace function public.get_forense_draft(p_period_month date, p_form_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_row public.forense_form_drafts;
begin
  if v_tenant is null then return jsonb_build_object('state', 'none'); end if;
  select * into v_row from public.forense_form_drafts
    where tenant_id = v_tenant and period_month = p_period_month and form_code = p_form_code;
  if not found then return jsonb_build_object('state', 'none'); end if;
  return jsonb_build_object('state', 'ok', 'status', v_row.status,
    'period', to_char(v_row.period_month, 'YYYY-MM-DD'), 'form', v_row.form_code,
    'field_values', v_row.field_values, 'updated_at', v_row.updated_at);
end; $$;
revoke all on function public.get_forense_draft(date, text) from public, anon;
grant execute on function public.get_forense_draft(date, text) to authenticated;
