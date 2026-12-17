-- D2 (alta) — cerrar el $0 silencioso: modelo sin fila en ai_model_prices => costo de tokens 0 sin alarma.
-- 1) SEED: siembra los modelos que el codigo referencia (ai-core MODEL_RANK/CACHE_MODELS) pero no estaban
--    priceados: claude-opus-5, claude-opus-4-8, claude-haiku-4-5. Precios de la tabla oficial (claude-api).
--    cache_read: 0.05x input (opus) / 0.10x input (haiku), consistente con las filas vivas.
--    cache_write_per_mtok: 1.25x input (prima TTL 5m), igual que ..010.
-- 2) MONITOR: funcion superadmin get_ledger_unpriced() que lista cualquier modelo con tokens en el Ledger
--    SIN fila de precio => un modelo sin precio futuro nunca queda invisible (descubrible a nivel modelo).
-- Idempotente. CERO cambio de Edge/RPC (sin tocar log_ai_usage / log_ai_usage_for).
begin;

-- 1) Seed de la brecha conocida (on conflict = re-aplicable sin duplicar).
insert into public.ai_model_prices(model, input_per_mtok, output_per_mtok, cache_read_per_mtok, cache_write_per_mtok) values
  ('claude-opus-5',    5.00, 25.00, 0.25, 6.25),
  ('claude-opus-4-8',  5.00, 25.00, 0.25, 6.25),
  ('claude-haiku-4-5', 1.00,  5.00, 0.10, 1.25)
on conflict (model) do update set
  input_per_mtok=excluded.input_per_mtok, output_per_mtok=excluded.output_per_mtok,
  cache_read_per_mtok=excluded.cache_read_per_mtok, cache_write_per_mtok=excluded.cache_write_per_mtok,
  updated_at=now();

-- 2) Monitor superadmin: modelos usados en el Ledger que NO tienen precio (deberia dar [] siempre).
create or replace function public.get_ledger_unpriced(p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $fn$
declare _res jsonb;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(x order by (x->>'calls')::int desc), '[]'::jsonb) into _res from (
    select jsonb_build_object(
             'model', u.model,
             'calls', count(*),
             'tokens_in', sum(coalesce(u.tokens_in,0)),
             'tokens_out', sum(coalesce(u.tokens_out,0)),
             'cost_usd', round(coalesce(sum(u.cost_usd),0), 6)
           ) x
    from public.ai_usage_log u
    left join public.ai_model_prices p on p.model = u.model
    where p.model is null
      and coalesce(u.tokens_in,0) + coalesce(u.tokens_out,0) > 0
      and u.created_at > now() - make_interval(days => p_days)
    group by u.model
  ) q;
  return _res;
end $fn$;
revoke all on function public.get_ledger_unpriced(int) from public, anon;
grant execute on function public.get_ledger_unpriced(int) to authenticated;

commit;
