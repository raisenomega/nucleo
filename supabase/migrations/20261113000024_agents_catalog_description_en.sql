-- Agent Center · descripción en inglés del catálogo (i18n Fase 3). Columna aditiva + traducción
-- de las 21 descripciones. El frontend cae a description_es si esta columna aún no existe.

alter table public.agents_catalog add column if not exists description_en text;

update public.agents_catalog set description_en = 'Capital strategy, 30/60/90 forecast and benchmarking. Advises only, never writes.' where code = 'cfo_virtual';
update public.agents_catalog set description_en = 'GAAP monthly close, official statements, policies; approves large entries (with human sign-off).' where code = 'contralor';
update public.agents_catalog set description_en = 'Detects fraud and anomalies (deterministic); Risk Score; reports only to the owner. Flags only.' where code = 'auditor_interno';
update public.agents_catalog set description_en = 'Records and categorizes, receipt OCR, bank reconciliation. Autonomous under $500, confirms above.' where code = 'contador';
update public.agents_catalog set description_en = 'Treasury/IRS/SURI: returns and tax calendar (deterministic computation). Prepares, never files.' where code = 'oficial_rentas';
update public.agents_catalog set description_en = 'Recovers receivables: multichannel dunning, payment plans, flags to legal with approval.' where code = 'collector';
update public.agents_catalog set description_en = 'Day-to-day cash, runway, sweep, conservative investing. Recommends; never moves money.' where code = 'treasury';
update public.agents_catalog set description_en = 'Converts leads 24/7, qualifies, quotes and books/closes. Discounts and big deals need approval.' where code = 'vendedor';
update public.agents_catalog set description_en = 'Retains and expands: churn risk, NPS, up/cross-sell. Retention discounts need approval.' where code = 'customer_success';
update public.agents_catalog set description_en = 'Assesses credit pre-terms with a deterministic engine (deny/net/cap). Conservative by default.' where code = 'credit_intel';
update public.agents_catalog set description_en = 'Operational orchestrator: coordinates agents via A2A and gives the pulse. Does not run direct tasks.' where code = 'coo_virtual';
update public.agents_catalog set description_en = 'Optimal routes, assigns drivers, photo evidence (Vision), maintenance. Operationally autonomous.' where code = 'despachador';
update public.agents_catalog set description_en = 'Recruiting, onboarding, coaching and PR labor compliance. Recommends; never hires/fires.' where code = 'hr_manager';
update public.agents_catalog set description_en = 'Vendors: pricing anomalies, alternatives, expiring contracts. Recommends only.' where code = 'procurement';
update public.agents_catalog set description_en = 'Low stock by consumption, demand, EOQ and shrinkage. Suggests; high shrinkage flagged to the Auditor.' where code = 'inventario';
update public.agents_catalog set description_en = 'Incident patterns, OSHA/PROSHA, PPE. Rule-based block (expired certification = date).' where code = 'safety';
update public.agents_catalog set description_en = 'Municipal license, CFSE, DTOP, DRNA, licenses, PR contracts. Advisory (not binding legal advice).' where code = 'legal_pr';
update public.agents_catalog set description_en = 'CBP + Treasury, HTSUS, duty, ISF 10+2, Jones Act. Prepares; never signs or files.' where code = 'aduanas_pr';
update public.agents_catalog set description_en = 'Tariffs, sanctions, supplier risk by industry. Alerts with cited sources.' where code = 'geopolitica';
update public.agents_catalog set description_en = 'Compares the tenant vs its vertical with anonymous cross-tenant data. Reports only.' where code = 'benchmark';
update public.agents_catalog set description_en = 'Values the business (PR EBITDA multiples), data room, upside. Indicative report.' where code = 'ma_valuation';
