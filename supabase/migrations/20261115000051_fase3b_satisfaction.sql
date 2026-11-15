-- Fase 3b — Métrica de satisfacción NPS/CSAT (b9de941b, customer_success).
-- El canal de captura YA existe: customer_reviews (rating 1-5 + would_recommend + comentario,
-- ligado a cliente/orden/parada, con vista admin CustomerReviewsAdmin). El gap era solo que
-- ninguna herramienta lo agregaba en una métrica. Esta RPC lo computa por cartera y por cliente.
-- Solo lectura. SECURITY DEFINER con gate leads:view (mismo que get_crm_snapshot de la mesa comercial).

create or replace function public.get_satisfaction_snapshot(
  p_from date default null, p_to date default null, p_customer_id uuid default null)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('leads','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with r as (
    select cr.rating, cr.would_recommend, cr.comment, cr.created_at, cr.customer_profile_id
    from public.customer_reviews cr
    where cr.tenant_id = _t
      and (p_from is null or cr.created_at::date >= p_from)
      and (p_to is null or cr.created_at::date <= p_to)
      and (p_customer_id is null or cr.customer_profile_id = p_customer_id)
  ),
  agg as (
    select count(*) as total, round(avg(rating)::numeric, 2) as avg_rating,
      count(*) filter (where rating >= 4) as satisfied,
      count(*) filter (where rating = 5) as promoters,
      count(*) filter (where rating = 4) as passives,
      count(*) filter (where rating <= 3) as detractors,
      count(*) filter (where would_recommend) as recommend_yes,
      count(*) filter (where would_recommend is not null) as recommend_answered
    from r
  )
  select jsonb_build_object(
    'from', p_from, 'to', p_to, 'total_reviews', total, 'avg_rating', avg_rating,
    'csat', case when total > 0 then round(100.0 * satisfied / total, 1) else null end,
    'nps', case when total > 0 then round(100.0 * (promoters - detractors) / total, 0) else null end,
    'recommend_rate', case when recommend_answered > 0 then round(100.0 * recommend_yes / recommend_answered, 1) else null end,
    'distribution', jsonb_build_object('promoters_5', promoters, 'passives_4', passives, 'detractors_1_3', detractors),
    'by_customer', coalesce((select jsonb_agg(jsonb_build_object(
       'customer_id', bc.customer_profile_id, 'customer_name', coalesce(cp.full_name, '—'),
       'reviews', bc.c, 'avg_rating', bc.ar) order by bc.ar asc)
       from (select customer_profile_id, count(*) c, round(avg(rating)::numeric, 2) ar from r group by customer_profile_id) bc
       left join public.customer_profiles cp on cp.id = bc.customer_profile_id), '[]'::jsonb),
    'recent', coalesce((select jsonb_agg(jsonb_build_object(
       'rating', rr.rating, 'recommend', rr.would_recommend, 'comment', rr.comment, 'date', rr.created_at::date)
       order by rr.created_at desc) from (select * from r order by created_at desc limit 5) rr), '[]'::jsonb),
    'note', case when total = 0
       then 'Sin reseñas en el período. El canal de captura existe (reseñas del portal del cliente) pero aún no hay respuestas: para medir satisfacción hay que invitar a los clientes a reseñar tras el servicio.'
       else 'CSAT = % de reseñas con rating >= 4 (escala 1-5). NPS derivado del rating (5=promotor, 4=pasivo, <=3=detractor). recommend_rate = % que marcó «lo recomendaría».' end
  ) into _res from agg;
  return _res;
end $function$;

grant execute on function public.get_satisfaction_snapshot(date, date, uuid) to authenticated;
