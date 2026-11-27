-- ============================================================================
-- SEGURIDAD S4 (batch 1) · Cerrar superficie anon — MODO QUIRÚRGICO.
--   Auditoría 12-vectores §6/F2 (docs-nucleo/AUDIT-SEGURIDAD-12.md). Cierra 32 de las 57
--   funciones ejecutables por `anon` fuera del set público. Reduce la superficie a ~25
--   (15 públicas legítimas + 5 primitivas de RLS + 5 invoker diferidas).
--
-- METODOLOGÍA (verificada en vivo, read-only, 2026-11-27):
--   (1) Ninguna de las 32 se referencia en una policy RLS  → revocar NO rompe RLS. ✓
--   (2) Ninguna de las 32 la llama una página PÚBLICA (anon) del frontend. ✓
--   (3) Las 32 son SECURITY DEFINER → las llamadas INTERNAS corren como owner (no necesitan
--       grant de rol); los triggers omiten el chequeo de EXECUTE. ✓
--   El grant venía del DEFAULT de PUBLIC → hay que `revoke from public, anon` (revocar solo de
--   anon sería no-op), y RE-GRANTAR `authenticated, service_role` a las cara-autenticada (Grupo B)
--   o se rompería el back-office / los agentes (Edge llama con el JWT del usuario = authenticated).
--
-- NO SE TOCAN (quedan anon a propósito):
--   · Primitivas de RLS: current_tenant, is_superadmin, is_ceo_or_above, can_access_module,
--     my_pin_state → se usan DENTRO de policies; revocarlas rompería TODO el storefront.
--   · Públicas legítimas (storefront/applicant/checkout/marketing/factura/landing):
--     brand_by_hostname, track_landing_event, public_invoice_pay_options, create_stripe_checkout_session,
--     create_stripe_subscription_checkout, apply_to_opening, get_applicant_screening_status,
--     get_applicant_upload_path, get_exam_for_applicant, submit_exam_attempt, upload_applicant_document,
--     _campaign_create_lead, _marketing_available_slots, _marketing_create_lead, _marketing_create_reservation.
--   · Diferidas a batch 2 (son SECURITY INVOKER → trazar cada llamador antes de revocar):
--     _generic_order_terms_en, _generic_order_terms_es, _normalize_marketing_channel,
--     get_fiscal_incentives, report_series_period.
--
-- Idempotente (revoke/grant no fallan si ya están aplicados). El dueño aplica (write a prod bloqueado).
-- ============================================================================

-- ── GRUPO A · helpers INTERNOS (trigger / llamados por definer) — revoke, SIN grant ─────────
revoke execute on function public._attr_income_from_invpay() from public, anon;
revoke execute on function public._attr_income_from_order() from public, anon;
revoke execute on function public._attr_income_from_stop() from public, anon;
revoke execute on function public._default_form_terms() from public, anon;
revoke execute on function public._ensure_quote_so() from public, anon;
revoke execute on function public._mark_lead_converted_on_quote() from public, anon;
revoke execute on function public._notify_marketing_lead_inapp() from public, anon;
revoke execute on function public._notify_marketing_reservation_inapp() from public, anon;
revoke execute on function public._reconcile_so_on_stop_complete() from public, anon;
revoke execute on function public._sync_field_pricing() from public, anon;
revoke execute on function public.sync_fiscal_deadlines() from public, anon;

-- ── GRUPO B · cara-autenticada (back-office / agentes vía Edge) — revoke + re-grant ─────────
revoke execute on function public.admin_list_tenants() from public, anon;
grant  execute on function public.admin_list_tenants() to authenticated, service_role;
revoke execute on function public.admin_set_agent_entitlement(p_tenant_id uuid, p_agent_code text, p_active boolean) from public, anon;
grant  execute on function public.admin_set_agent_entitlement(p_tenant_id uuid, p_agent_code text, p_active boolean) to authenticated, service_role;
revoke execute on function public.agent_data_coverage(p_tenant uuid, p_agent text) from public, anon;
grant  execute on function public.agent_data_coverage(p_tenant uuid, p_agent text) to authenticated, service_role;
revoke execute on function public.get_accounting_audit(p_limit integer) from public, anon;
grant  execute on function public.get_accounting_audit(p_limit integer) to authenticated, service_role;
revoke execute on function public.get_agent_agenda_notes(p_from date, p_to date) from public, anon;
grant  execute on function public.get_agent_agenda_notes(p_from date, p_to date) to authenticated, service_role;
revoke execute on function public.get_agent_quality_platform() from public, anon;
grant  execute on function public.get_agent_quality_platform() to authenticated, service_role;
revoke execute on function public.get_dso(p_from date, p_to date) from public, anon;
grant  execute on function public.get_dso(p_from date, p_to date) to authenticated, service_role;
revoke execute on function public.get_fixed_assets_snapshot() from public, anon;
grant  execute on function public.get_fixed_assets_snapshot() to authenticated, service_role;
revoke execute on function public.get_gl_account_ledger(p_account_code text, p_year integer, p_month integer) from public, anon;
grant  execute on function public.get_gl_account_ledger(p_account_code text, p_year integer, p_month integer) to authenticated, service_role;
revoke execute on function public.get_roi_by_channel(p_from date, p_to date) from public, anon;
grant  execute on function public.get_roi_by_channel(p_from date, p_to date) to authenticated, service_role;
revoke execute on function public.get_satisfaction_snapshot(p_from date, p_to date, p_customer_id uuid) from public, anon;
grant  execute on function public.get_satisfaction_snapshot(p_from date, p_to date, p_customer_id uuid) to authenticated, service_role;
revoke execute on function public.get_supply_chain_snapshot() from public, anon;
grant  execute on function public.get_supply_chain_snapshot() to authenticated, service_role;
revoke execute on function public.get_tenant_profile() from public, anon;
grant  execute on function public.get_tenant_profile() to authenticated, service_role;
revoke execute on function public.leave_agenda_note(p_agent_code text, p_due_date date, p_title text, p_detail text, p_due_time time without time zone, p_category text) from public, anon;
grant  execute on function public.leave_agenda_note(p_agent_code text, p_due_date date, p_title text, p_detail text, p_due_time time without time zone, p_category text) to authenticated, service_role;
revoke execute on function public.log_accounting_access(p_entity text, p_reason text, p_purpose text) from public, anon;
grant  execute on function public.log_accounting_access(p_entity text, p_reason text, p_purpose text) to authenticated, service_role;
revoke execute on function public.post_board_message(p_topic text, p_round integer, p_author text, p_to text, p_kind text, p_text text) from public, anon;
grant  execute on function public.post_board_message(p_topic text, p_round integer, p_author text, p_to text, p_kind text, p_text text) to authenticated, service_role;
revoke execute on function public.record_agent_judge(p_job_id uuid, p_agent text, p_total numeric, p_json jsonb) from public, anon;
grant  execute on function public.record_agent_judge(p_job_id uuid, p_agent text, p_total numeric, p_json jsonb) to authenticated, service_role;
revoke execute on function public.record_agent_quality(p_job_id uuid) from public, anon;
grant  execute on function public.record_agent_quality(p_job_id uuid) to authenticated, service_role;
revoke execute on function public.set_fulfillment_enabled(p_enabled boolean) from public, anon;
grant  execute on function public.set_fulfillment_enabled(p_enabled boolean) to authenticated, service_role;
revoke execute on function public.set_my_pin(new_pin text) from public, anon;
grant  execute on function public.set_my_pin(new_pin text) to authenticated, service_role;
revoke execute on function public.upsert_tenant_profile(p jsonb) from public, anon;
grant  execute on function public.upsert_tenant_profile(p jsonb) to authenticated, service_role;

-- VERIFICACIÓN (correr tras aplicar): el scan debe bajar anon_surface_count de 57 → ~25
--   (la deriva solo alerta si CRECE, nunca al bajar):
--   select public.run_sentinel_scan('app_audit');
