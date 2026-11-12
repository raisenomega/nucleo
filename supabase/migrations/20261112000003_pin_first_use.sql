-- Arco 7 · Rodaja 3 — PIN de primer uso. CEO asigna inicial (admin_set_pin marca pin_must_change);
-- el empleado lo cambia (set_my_pin limpia el flag); my_pin_state lo expone al frontend.
-- Additivo/idempotente. Aplicada a prod por el owner (dashboard) 2026-11-12; verificada objeto vivo.
alter table public.profiles add column if not exists pin_must_change boolean not null default false;

create or replace function public.admin_set_pin(p_user_id uuid, p_pin text) returns void
 language sql security definer set search_path to 'public','extensions' as $function$
  update public.profiles set pin_hash = crypt(p_pin, gen_salt('bf')), pin_must_change = true
  where id = p_user_id and tenant_id = public.current_tenant() and public.is_ceo_or_above();
$function$;

create or replace function public.set_my_pin(new_pin text) returns void
 language sql security definer set search_path to 'public','extensions' as $function$
  update public.profiles set pin_hash = crypt(new_pin, gen_salt('bf')), pin_must_change = false
  where id = auth.uid();
$function$;
grant execute on function public.set_my_pin(text) to authenticated;

create or replace function public.my_pin_state() returns jsonb
 language sql stable security definer set search_path to 'public','extensions' as $function$
  select jsonb_build_object('has_pin', pin_hash is not null, 'must_change', coalesce(pin_must_change,false))
  from public.profiles where id = auth.uid();
$function$;
grant execute on function public.my_pin_state() to authenticated;
