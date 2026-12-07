-- /planes · "Mi suscripción": consumo del tenant en el MES corriente (tenant-facing, SOLO lo suyo).
-- ai_usage_log tiene lectura solo-superadmin; este RPC SECURITY DEFINER expone ÚNICAMENTE los totales
-- del tenant del JWT (current_tenant()) — nunca otro tenant (sin aislamiento roto). Devuelve
-- interacciones (calls), tokens y costo del mes en curso. No crea tablas (no aplica regla tenant_id/RLS).

create or replace function public.get_my_ai_usage_month()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _calls bigint; _tokens bigint; _cost numeric;
begin
  if _t is null then return jsonb_build_object('calls', 0, 'tokens', 0, 'cost', 0); end if;
  select coalesce(count(*), 0), coalesce(sum(tokens_in + tokens_out), 0), coalesce(sum(cost_usd), 0)
    into _calls, _tokens, _cost
    from public.ai_usage_log
    where tenant_id = _t and created_at >= date_trunc('month', now());
  return jsonb_build_object('calls', _calls, 'tokens', _tokens, 'cost', round(_cost, 4));
end $function$;

grant execute on function public.get_my_ai_usage_month() to authenticated;
