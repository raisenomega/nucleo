-- Fase 3c — ROI por canal (f05699d2, cfo_virtual).
-- El dato SÍ existe: marketing_expenses.channel y marketing_budgets.channel capturan gasto/presupuesto
-- POR canal, y channel_for_source() mapea la fuente del lead a un canal. El gap real era de ALINEACIÓN:
-- el gasto usa texto libre ("facebook", "Facebook Ads", "Campaña", "Otro") y el canal del lead sale
-- normalizado → las llaves no casaban. Esta migración normaliza el canal de gasto y cruza ambos lados.
-- Solo lectura. SECURITY DEFINER con gate marketing:view (igual que get_marketing_snapshot).

-- Normaliza el texto libre del canal de gasto al vocabulario canónico de channel_for_source.
create or replace function public._normalize_marketing_channel(p text)
returns text
language sql
immutable
as $function$
  select case lower(trim(coalesce(p, '')))
    when 'facebook' then 'Facebook Ads'
    when 'facebook ads' then 'Facebook Ads'
    when 'instagram' then 'Instagram Ads'
    when 'instagram ads' then 'Instagram Ads'
    when 'google' then 'Google Ads'
    when 'google ads' then 'Google Ads'
    when 'tiktok' then 'TikTok Ads'
    when 'tiktok ads' then 'TikTok Ads'
    when 'whatsapp' then 'WhatsApp'
    when 'referido' then 'Referidos'
    when 'referidos' then 'Referidos'
    when 'email marketing' then 'Email Marketing'
    when 'eventos' then 'Eventos'
    when '' then 'Sin canal'
    else initcap(trim(p)) end;
$function$;

create or replace function public.get_roi_by_channel(
  p_from date default (date_trunc('month', current_date))::date,
  p_to date default current_date)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('marketing','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with spend as (
    select public._normalize_marketing_channel(me.channel) as channel, sum(me.amount) as spend
    from public.marketing_expenses me
    where me.tenant_id = _t and me.deleted_at is null and me.expense_date between p_from and p_to
    group by 1
  ),
  budget as (
    select public._normalize_marketing_channel(mb.channel) as channel, sum(mb.budgeted_amount) as budget
    from public.marketing_budgets mb
    where mb.tenant_id = _t and mb.month >= date_trunc('month', p_from)::date and mb.month <= p_to
    group by 1
  ),
  lead_rev as (
    select public.channel_for_source(c.label) as channel,
      count(*) as leads,
      count(*) filter (where l.status = 'converted') as converted,
      coalesce(sum(l.quoted_price) filter (where l.status = 'converted'), 0) as revenue
    from public.leads l
    join public.categories c on c.id = l.lead_source_id
    where l.tenant_id = _t and l.deleted_at is null
      and l.call_date between p_from and p_to
      and public.channel_for_source(c.label) is not null
    group by 1
  ),
  chans as (
    select channel from spend union select channel from budget union select channel from lead_rev
  )
  select jsonb_build_object(
    'from', p_from, 'to', p_to,
    'channels', coalesce((select jsonb_agg(jsonb_build_object(
      'channel', ch.channel, 'spend', coalesce(s.spend, 0), 'budget', coalesce(b.budget, 0),
      'leads', coalesce(lr.leads, 0), 'converted', coalesce(lr.converted, 0), 'revenue', coalesce(lr.revenue, 0),
      'cac', case when coalesce(lr.converted, 0) > 0 then round(coalesce(s.spend, 0) / lr.converted, 2) else null end,
      'roi_pct', case when coalesce(s.spend, 0) > 0 then round((coalesce(lr.revenue, 0) - s.spend) * 100 / s.spend, 1) else null end,
      'flag', case
        when coalesce(s.spend, 0) > 0 and coalesce(lr.leads, 0) = 0 then 'gasto_sin_leads'
        when coalesce(s.spend, 0) = 0 and coalesce(lr.leads, 0) > 0 then 'leads_sin_gasto'
        else null end)
      order by coalesce(lr.revenue, 0) desc, coalesce(s.spend, 0) desc)
      from chans ch
      left join spend s on s.channel = ch.channel
      left join budget b on b.channel = ch.channel
      left join lead_rev lr on lr.channel = ch.channel), '[]'::jsonb),
    'totals', jsonb_build_object(
      'spend', (select coalesce(sum(spend), 0) from spend),
      'budget', (select coalesce(sum(budget), 0) from budget),
      'revenue', (select coalesce(sum(revenue), 0) from lead_rev),
      'converted', (select coalesce(sum(converted), 0) from lead_rev)),
    'note', 'ROI por canal = (ingreso − gasto) / gasto × 100. Ingreso = valor cotizado de leads convertidos (proxy, consistente con get_marketing_snapshot). Canal de gasto normalizado a channel_for_source. flag=gasto_sin_leads (canal no mapeable a lead, ej. Eventos/Otro) o leads_sin_gasto (ROI no computable sin gasto registrado).'
  ) into _res;
  return _res;
end $function$;

grant execute on function public.get_roi_by_channel(date, date) to authenticated;
