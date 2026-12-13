-- FF-6a · get_deductions_catalog ahora expone eligibility_criteria como 'eligibility' para el chip
-- "Tu Negocio": el match es DETERMINISTA en el cliente (perfil ya capturado vs criterio), sin IA.
-- CREATE OR REPLACE: misma firma/seguridad (stable, revoke public/anon, grant authenticated).
create or replace function public.get_deductions_catalog(p_jurisdiction text default null)
returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code',code,'jurisdiction',jurisdiction,'category',category,'title',title,
    'description',short_description,'citation',statute_citation,'subSection',sub_section,
    'risk',risk_level,'defenseRate',audit_defense_rate_pct,'formula',typical_savings_formula,
    'docs',documentation_required,'example',example_numeric,'cpaReview',requires_cpa_review,
    'structureChange',requires_structure_change,'eligibility',eligibility_criteria) order by jurisdiction, code), '[]'::jsonb)
  from public.deductions_catalog
  where active and (tenant_id is null or tenant_id = public.current_tenant())
    and (p_jurisdiction is null or jurisdiction = p_jurisdiction);
$$;
revoke all on function public.get_deductions_catalog(text) from public, anon;
grant execute on function public.get_deductions_catalog(text) to authenticated;
