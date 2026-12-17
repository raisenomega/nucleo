-- D14 — RPC reusable para re-preciar el Libro Mayor tras un cambio/corrección de precios. Hoy el recompute
-- era un UPDATE de una sola vez en migraciones viejas. Replica EXACTO la fórmula de costo de las RPC vivas
-- (input+output+cache_read+cache_write+web_search). Solo superadmin. Idempotente. p_days null = todo.
begin;

create or replace function public.recompute_ai_ledger_costs(p_days int default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $fn$
declare _n int;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  update public.ai_usage_log u set cost_usd =
      coalesce(u.tokens_in,0)/1000000.0*coalesce(p.input_per_mtok,0)
    + coalesce(u.tokens_out,0)/1000000.0*coalesce(p.output_per_mtok,0)
    + coalesce(u.cache_read,0)/1000000.0*coalesce(p.cache_read_per_mtok,0)
    + coalesce(u.cache_creation,0)/1000000.0*coalesce(p.cache_write_per_mtok,0)
    + coalesce(u.web_search_requests,0)*0.01
  from public.ai_model_prices p
  where p.model = u.model
    and (p_days is null or u.created_at > now() - make_interval(days => p_days));
  get diagnostics _n = row_count;
  return jsonb_build_object('recomputed', _n);
end $fn$;
revoke all on function public.recompute_ai_ledger_costs(int) from public, anon;
grant execute on function public.recompute_ai_ledger_costs(int) to authenticated;

commit;
