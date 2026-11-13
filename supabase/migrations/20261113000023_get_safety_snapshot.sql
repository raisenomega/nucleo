-- Safety · snapshot de seguridad ocupacional DETERMINISTA (tenant-safe como los dashboards).
-- Regla dura: certificación vencida = bandera. Señales: certs vencidas / por vencer (30d),
-- incidentes recientes (observations category='INCIDENTE') y seguimientos abiertos con fecha.

create or replace function public.get_safety_snapshot(p_days int default 90)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  select jsonb_build_object(
    'window_days', p_days,
    'expired_certs', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'certification', ec.certification_name,
        'expired_on', ec.expiration_date, 'days_expired', current_date - ec.expiration_date) order by ec.expiration_date), '[]'::jsonb)
      from public.employee_certifications ec join public.profiles p on p.id = ec.profile_id
      where ec.tenant_id = _t and ec.expiration_date is not null and ec.expiration_date < current_date),
    'expiring_certs', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'certification', ec.certification_name,
        'expires_on', ec.expiration_date, 'days_left', ec.expiration_date - current_date) order by ec.expiration_date), '[]'::jsonb)
      from public.employee_certifications ec join public.profiles p on p.id = ec.profile_id
      where ec.tenant_id = _t and ec.expiration_date between current_date and current_date + 30),
    'recent_incidents', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'date', o.created_at::date, 'notes', o.notes,
        'follow_up', o.follow_up_date) order by o.created_at desc), '[]'::jsonb)
      from public.observations o join public.profiles p on p.id = o.employee_id
      where o.tenant_id = _t and o.category = 'INCIDENTE' and o.created_at >= current_date - p_days),
    'open_follow_ups', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'due', o.follow_up_date, 'notes', o.notes) order by o.follow_up_date), '[]'::jsonb)
      from public.observations o join public.profiles p on p.id = o.employee_id
      where o.tenant_id = _t and o.requires_follow_up and o.follow_up_date is not null and o.follow_up_date >= current_date)
  ) into _res;
  return _res;
end;
$$;
revoke all on function public.get_safety_snapshot(int) from public, anon;
grant execute on function public.get_safety_snapshot(int) to authenticated;
