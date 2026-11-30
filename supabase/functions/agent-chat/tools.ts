// Tools (Anthropic tool-use) por agente. SOLO read-only: cada tool llama una RPC SELECT
// de NÚCLEO con el JWT del usuario (RLS → su tenant). Ningún tool escribe datos.
import type { createClient } from "https://esm.sh/@supabase/supabase-js@2";
type Sb = ReturnType<typeof createClient>;
type ToolResult = { data: unknown; error: { message: string } | null };

const CFO_TOOLS = [
  { name: "get_financial_snapshot", description: "Resumen financiero del mes: ingresos, gastos y 'balance' (= ingresos − gastos = UTILIDAD del periodo, NO es la caja/efectivo). 'balance' es UTILIDAD, no caja. Úsalo para «¿cómo viene el mes?» (tendencia y márgenes); la caja fina es de Treasury.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_report_series", description: "Serie del negocio entre dos fechas: devuelve 'months' (buckets por mes, para tendencias/forecast) y 'period_totals' (totales EXACTOS del rango from/to — usá ESTE para un rango sub-mes como una semana; 'months' da el mes completo). OJO: 'expense' YA incluye el COGS (no lo restes otra vez) y margin_pct = (income − expense − payroll − extraordinary)/income. Si el rango no tiene datos devuelve ceros — verificá el AÑO (usá el año actual, no el pasado) antes de concluir 'sin ingresos'.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" } }, required: ["from", "to"] } },
  { name: "get_income_statement", description: "Estado de resultados (P&L) de un año; opcional por rango de meses.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
  { name: "get_dso", description: "DSO (días promedio de cobro) = AR facturado / ventas a crédito del período × días. Omití el rango para los últimos 90 días. Señal de liquidez: cuánto tarda el crédito en volverse caja.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD; default hace 90 días." }, to: { type: "string", description: "YYYY-MM-DD; default hoy." } } } },
  { name: "get_roi_by_channel", description: "ROI, CAC, gasto, leads, convertidos e ingreso POR canal de marketing (default mes actual). Normaliza el canal de gasto y lo cruza con el canal del lead. Marca flag=gasto_sin_leads o leads_sin_gasto donde no se puede atribuir. Úsalo para «¿qué canal rinde?» y para detectar gasto sin retorno medible.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD; default inicio de mes." }, to: { type: "string", description: "YYYY-MM-DD; default hoy." } } } },
];

const OFICIAL_RENTAS_TOOLS = [
  { name: "get_tax_obligations", description: "Obligaciones fiscales estimadas del periodo (IVU, retenciones, etc.): etiqueta, base, tasa, monto estimado, frecuencia y notas. Cómputo determinista desde los datos reales. Úsalo para «¿qué le debo a Hacienda este mes?».",
    input_schema: { type: "object", properties: { from: { type: "string", description: "Inicio YYYY-MM-DD; omite para el mes actual." }, to: { type: "string", description: "Fin exclusivo YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_payroll_cost_snapshot", description: "Costo de nómina AGREGADO del mes: bruto, neto, costo patronal, total retenido y headcount — SIN datos por empleado. Base para retenciones y cobertura de caja.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_fiscal_incentives", description: "Catálogo CITABLE de incentivos, deducciones y créditos fiscales (PR/IRS): cada uno con su resumen, requisitos, fuente oficial y enlace. Úsalo para «¿cómo pago menos impuestos legalmente?» y SIEMPRE cita la fuente que trae.",
    input_schema: { type: "object", properties: { jurisdiction: { type: "string", description: "PR o US; omite para todas." } } } },
  { name: "get_expense_breakdown", description: "Gastos del negocio por categoría en el periodo (datos reales). Úsalo para auditar deducciones: detectar gastos deducibles no capturados o mal sustentados. «¿qué deducciones podría estar perdiendo?».",
    input_schema: { type: "object", properties: { from: { type: "string", description: "Inicio YYYY-MM-DD; omite para el mes actual." }, to: { type: "string", description: "Fin exclusivo YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_payroll_deductions", description: "Cálculo determinista de deducciones/retenciones de un sueldo bruto dado (FICA, etc.), para empleado o contratista. «¿cuánto retengo de un sueldo de $X?».",
    input_schema: { type: "object", properties: { gross: { type: "number", description: "Sueldo bruto" }, worker_type: { type: "string", description: "employee o contractor (default employee)" } }, required: ["gross"] } },
  { name: "get_business_profile", description: "Perfil legal/fiscal REAL de la compañía (razón social, tipo de entidad, número patronal/EIN, cuenta SURI/comerciante, número de incorporación, dirección fiscal, póliza de seguro, cierre de año fiscal). Úsalo para llenar planillas/formularios con los datos reales; si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
  { name: "get_company_people", description: "Jerarquía corporativa REAL: representantes legales, dueños, socios, junta ejecutiva, asesores y junta de consejo (nombre, cargo, identificación, % de participación). Úsalo para saber quién firma/certifica una planilla y para los campos de dueños/socios; si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
];

const TREASURY_TOOLS = [
  { name: "get_financial_snapshot", description: "Resumen del mes: ingresos, gastos y 'balance' (= ingresos − gastos = UTILIDAD del periodo). OJO: NO es la caja/efectivo — para la posición de efectivo real usá get_balance_sheet o get_reconciliation_snapshot. No confundas utilidad con caja.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_balance_sheet", description: "Balance general a una fecha (activos, pasivos, patrimonio) — posición y liquidez.",
    input_schema: { type: "object", properties: { as_of: { type: "string", description: "YYYY-MM-DD; omite para hoy." } } } },
  { name: "get_reconciliation_snapshot", description: "Estado de conciliación bancaria del mes (si la caja cuadra con el banco).",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_income_statement", description: "Estado de resultados (P&L) de un año; opcional por rango de meses. Úsalo para ver el costo de NÓMINA (Nómina y Beneficios + Aportes Patronales) y el gasto operativo del mes al evaluar cobertura/runway.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
];

const COLLECTOR_TOOLS = [
  { name: "get_ar_aging", description: "Aging de cuentas por cobrar: buckets (corriente/30/60/90+), total pendiente y desglose por cliente, MÁS la deuda de campo: field_debt_total + field_debt_by_customer + field_debt_stops (paradas de ruta pendientes de cobro, atribuidas por cliente y las sin cliente con su detalle). La foto completa de tu cartera.",
    input_schema: { type: "object", properties: {} } },
  { name: "get_accounts_receivable", description: "Cuentas por cobrar del mes.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_dso", description: "DSO (días promedio de cobro) = AR facturado / ventas a crédito del período × días. Omití el rango para los últimos 90 días. Reporta ar_balance, credit_sales, dso_days, field_debt_pending e interpretación. Úsalo para «¿cuánto tardo en cobrar?».",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD; default hace 90 días." }, to: { type: "string", description: "YYYY-MM-DD; default hoy." } } } },
];

const CONTRALOR_TOOLS = [
  { name: "get_income_statement", description: "Estado de resultados (P&L) de un año; opcional por rango de meses.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
  { name: "get_balance_sheet", description: "Balance general a una fecha (activos, pasivos, patrimonio).",
    input_schema: { type: "object", properties: { as_of: { type: "string", description: "YYYY-MM-DD; omite para hoy." } } } },
  { name: "get_trial_balance", description: "Balanza de comprobación (saldos por cuenta) de un año/mes.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month: { type: "integer" } } } },
  { name: "get_gl_account_ledger", description: "Libro mayor de UNA cuenta: asientos posteados con saldo corriente, para explicar de dónde sale su saldo (p. ej. por qué una cuenta quedó en negativo). Pasa el código de cuenta (ej. '1120' = Cuentas por Cobrar); opcional año/mes.",
    input_schema: { type: "object", properties: { account_code: { type: "string", description: "Código de la cuenta, ej. '1120'." }, year: { type: "integer" }, month: { type: "integer" } }, required: ["account_code"] } },
];

const HR_TOOLS = [
  { name: "get_payroll_cost_snapshot", description: "Costo de nómina AGREGADO del mes (bruto, neto, costo patronal, retenido, headcount) — SIN datos por empleado. Si un mes devuelve 0/headcount 0, ESE mes aún no tiene nómina posteada: consultá el mes anterior y entrégalo como referencia.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_employee_performance", description: "Desempeño por empleado en un rango (paradas completadas/no atendidas, cobrado).",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" } }, required: ["from", "to"] } },
  { name: "get_income_statement", description: "Estado de resultados (P&L) de un año; opcional por rango de meses. Úsalo como el INGRESO REAL del negocio al evaluar si la nómina es sostenible (costo de nómina ÷ ingreso real), no una meta.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
  { name: "get_employee_records", description: "Expediente de empleo REAL de tu departamento (vista RRHH, PII-cuidada): por empleado nombre, puesto/departamento, employee_number, hire_date, termination_date, active, contract_type, flsa_classification, probation_end_date, pay_frequency/salary_type, gross_salary/hourly_rate, PTO (vacation/sick rate·used·max), bonus (applies·pct·paid), benefits (medical/retirement/vehículo/uniforme), y el ESTADO de examen médico y prueba de droga; más roster_count y details_on_file. NO trae SSN, fecha de nacimiento, condiciones médicas ni contactos personales. Úsalo para onboarding, clasificación, PTO, beneficios y compliance laboral por persona.",
    input_schema: { type: "object", properties: {} } },
];

const INVENTORY_TOOLS = [
  { name: "get_inventory_dashboard", description: "Tablero de inventario: stock, bajo stock, agotados, valor total, costo de ventas y merma del mes, capital muerto/sobre-stock (ítems parados o de rotación lenta), valor por almacén y más consumidos del mes.",
    input_schema: { type: "object", properties: {} } },
];

const DISPATCHER_TOOLS = [
  { name: "get_ops_dashboard", description: "Tablero operativo: rutas, paradas, cumplimiento del día/semana.",
    input_schema: { type: "object", properties: {} } },
  { name: "get_fleet_positions", description: "Posiciones de la flota (GPS) de los vehículos activos.",
    input_schema: { type: "object", properties: {} } },
];

const VENDEDOR_TOOLS = [
  { name: "get_crm_snapshot", description: "Pipeline del mes: total de leads, por estado (nuevo/contactado/cotizado/convertido/perdido), por temperatura (hot/warm/cold), tasa de conversión, total cotizado y leads recientes (nombre, teléfono, precio cotizado).",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_quotes_summary", description: "Resumen de cotizaciones (estado y montos) para detectar las que esperan respuesta.",
    input_schema: { type: "object", properties: {} } },
  { name: "get_marketing_snapshot", description: "De dónde vienen los leads del mes (fuentes/campañas de marketing).",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
];

const CS_TOOLS = [
  { name: "get_retention_snapshot", description: "Retención real por cliente (desde la actividad de rutas): clientes top por ingreso y los EN RIESGO por inactividad (sin visita en N días), con días inactivo e ingreso. Para «¿quién está por dejarnos?» y «¿quiénes son mis mejores clientes?».",
    input_schema: { type: "object", properties: { days: { type: "integer", description: "Días de inactividad para marcar en riesgo (default 60)." } } } },
  { name: "get_crm_snapshot", description: "Base convertida y pipeline del mes (clientes nuevos, conversión) — contexto de adquisición.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_satisfaction_snapshot", description: "Satisfacción del cliente (NPS/CSAT) desde las reseñas del portal: CSAT (% rating>=4), NPS (derivado 1-5), recommend_rate, distribución, por cliente y reseñas recientes. Si no hay reseñas lo dice (el canal existe, falta que los clientes respondan). Omití el rango para todo el histórico; pasá customer_id para una ficha.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" }, customer_id: { type: "string", description: "UUID del cliente, para su satisfacción individual." } } } },
];

const CONTADOR_TOOLS = [
  { name: "get_income_statement", description: "Estado de resultados (ingresos, gastos, utilidad) por rango de meses de un año. Base para planillas de contribución sobre ingresos.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
  { name: "get_balance_sheet", description: "Balance general (activo, pasivo, capital) a una fecha de corte.",
    input_schema: { type: "object", properties: { as_of: { type: "string", description: "YYYY-MM-DD; omite para hoy." } } } },
  { name: "get_trial_balance", description: "Balanza de comprobación (débitos/créditos por cuenta) para verificar que la contabilidad cuadra.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month: { type: "integer" } } } },
  { name: "get_cash_flow_statement", description: "Estado de flujo de efectivo (método indirecto: operación/inversión/financiamiento) por rango de meses de un año. Cuarto estado financiero.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } } } },
  { name: "get_tax_obligations", description: "Obligaciones fiscales computadas (IVU, retenciones, estimadas) por rango — los montos que van a las planillas.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" } } } },
  { name: "get_payroll_cost_snapshot", description: "Costo de nómina AGREGADO del mes (bruto, retenciones, neto, headcount) — base para planillas de retención/nómina, SIN datos por empleado.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD." } } } },
  { name: "get_fiscal_calendar", description: "Qué planillas/formularios tocan y CUÁNDO según la jurisdicción del negocio (próximo vencimiento calculado). Úsalo para saber qué hay que preparar este periodo.",
    input_schema: { type: "object", properties: {} } },
  { name: "get_official_forms", description: "Catálogo oficial de formularios/planillas (PR/USA/…): código, nombre, autoridad, frecuencia, fuente oficial y si es rellenable. Úsalo para identificar el formulario oficial correcto antes de preparar un borrador.",
    input_schema: { type: "object", properties: { jurisdiction: { type: "string", description: "PR | US | …; omite para todas." } } } },
  { name: "get_business_profile", description: "Perfil legal/fiscal REAL de la compañía (razón social, tipo de entidad, número patronal/EIN, cuenta SURI/comerciante, número de incorporación, dirección fiscal, póliza de seguro, cierre de año fiscal). Úsalo para llenar planillas/formularios con los datos reales del negocio; si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
  { name: "get_company_people", description: "Jerarquía corporativa REAL: representantes legales, dueños, socios, junta ejecutiva, asesores y junta de consejo (nombre, cargo, identificación, % de participación). Úsalo para saber quién firma/certifica una planilla y para los campos de dueños/socios; si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
];

const CREDIT_INTEL_TOOLS = [
  { name: "get_credit_profile", description: "Perfil de riesgo de crédito DETERMINISTA por cliente desde su comportamiento REAL de pago (exposición abierta, mora/DPD, % de pagos tardíos, historial). Devuelve risk_score, tier A-D y recomendación (deny/cap/extend) con términos y tope sugeridos. Omite customer_id para toda la cartera.",
    input_schema: { type: "object", properties: { customer_id: { type: "string", description: "UUID del cliente; omite para toda la cartera." } } } },
  { name: "get_ar_aging", description: "Aging de la cartera (buckets de vencimiento + clientes con deuda) — contexto de exposición.",
    input_schema: { type: "object", properties: {} } },
];

const PROCUREMENT_TOOLS = [
  { name: "generate_reorder_suggestions", description: "Qué reordenar AHORA: ítems con stock bajo el punto de reorden, con cantidad sugerida, proveedor y costo unitario.",
    input_schema: { type: "object", properties: {} } },
  { name: "get_procurement_snapshot", description: "Panorama de compras: total_spend, gasto por proveedor con pct_of_spend (% de concentración), unattributed_spend (gasto sin proveedor asignado), órdenes de compra abiertas (y su total) y alertas de precio con overpay_usd (SOBREPAGO real en $ = cantidad × diferencia vs promedio) por ítem. Para «¿dónde pago de más?» (liderá con el mayor overpay_usd) y «¿a qué proveedor le compro más?».",
    input_schema: { type: "object", properties: { days: { type: "integer", description: "Ventana en días (default 180)." } } } },
];

const MA_VALUATION_TOOLS = [
  { name: "get_income_statement", description: "Estado de resultados (ingresos, gastos, utilidad) por rango de meses de un año — base para EBITDA y valoración por múltiplo de ganancias.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
  { name: "get_financial_snapshot", description: "Métricas reales del mes (ingresos, gastos, utilidad) — foto rápida del desempeño.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_balance_sheet", description: "Balance general (activo, pasivo, capital) a una fecha — base para valoración por activos y deuda neta.",
    input_schema: { type: "object", properties: { as_of: { type: "string", description: "YYYY-MM-DD; omite para hoy." } } } },
  { name: "get_fixed_assets_snapshot", description: "Activos operativos REALES (vehículos/equipo) con valor de compra y valor actual neto de depreciación. Clave para valuación por activos y para DETECTAR si el PP&E está fuera del balance (si el balance no muestra activo fijo por este monto, hay que capitalizarlo).",
    input_schema: { type: "object", properties: {} } },
];

const GEOPOLITICA_TOOLS = [
  { name: "get_supply_chain_snapshot", description: "Cadena de suministro REAL del negocio: proveedores con país de origen, categoría, lead time y gasto. Úsalo para aterrizar el riesgo de comercio (Jones Act, aranceles, dependencia de un país/proveedor) en los insumos reales, no en generalidades. Si un proveedor no tiene país, dilo (no asumas).",
    input_schema: { type: "object", properties: {} } },
];

const BENCHMARK_TOOLS = [
  { name: "get_financial_snapshot", description: "Métricas reales del negocio del mes (ingresos, gastos, utilidad) — la base propia para comparar contra la industria.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_report_series", description: "Métricas del negocio por rango para comparar contra benchmarks: devuelve 'months' (serie mensual) y 'period_totals' (totales EXACTOS del rango — usá ESTE para rangos cortos/semanales; 'months' agrega el mes completo). MARKETING — dos métricas DISTINTAS, no las confundas ni esperes que cuadren 1:1: 'marketing_spent' es el gasto ATRIBUIDO por campañas (leads-tracking, para medir ROI/CAC), mientras que el renglón 'Marketing' de 'expenses_by_category' es el gasto CONTABILIZADO en el GL (contabilidad). Preséntalas por separado y, si difieren, dilo como brecha de atribución vs contabilidad, no como error. MARGEN: 'expense' YA incluye el COGS (NO lo restes de nuevo) y margin_pct = (income − expense − payroll − extraordinary)/income — reconciliá con ESA fórmula antes de declarar que 'no cuadra'.",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" } }, required: ["from", "to"] } },
];

const SAFETY_TOOLS = [
  { name: "get_safety_snapshot", description: "Estado de seguridad ocupacional: certificaciones VENCIDAS (bandera dura) y por vencer (30d), incidentes recientes (observaciones tipo INCIDENTE), seguimientos abiertos, MÁS roster + roster_count (personas del negocio), certs_on_file (cuántas certs cargadas) y equipment (equipos) — para armar la matriz 'quién necesita qué cert' aun con las tablas vacías. Para «¿quién tiene una certificación vencida?» y «¿qué incidentes hubo?».",
    input_schema: { type: "object", properties: { days: { type: "integer", description: "Ventana de incidentes en días (default 90)." } } } },
  { name: "get_training_summary", description: "Resumen de capacitación del personal (cursos, cumplimiento) — contexto de entrenamiento requerido.",
    input_schema: { type: "object", properties: {} } },
];

const ADUANAS_PR_TOOLS = [
  { name: "get_supply_chain_snapshot", description: "Cadena de suministro REAL del negocio: proveedores con país de origen, categoría, lead time y gasto. Úsalo para aterrizar el landed cost, el arancel/IVU de importación y el Jones Act en los insumos y países REALES del negocio, no en generalidades. Si un proveedor no tiene país, dilo (no asumas).",
    input_schema: { type: "object", properties: {} } },
];

const LEGAL_PR_TOOLS = [
  { name: "get_business_profile", description: "Perfil legal/corporativo REAL de la compañía (razón social, tipo de entidad, número patronal/EIN, cuenta SURI/comerciante, número de incorporación, dirección fiscal, póliza de seguro, cierre de año fiscal). Úsalo para cumplimiento corporativo (informe anual LLC, permisos, quién/qué está registrado); si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
  { name: "get_company_people", description: "Jerarquía corporativa REAL: representantes legales, dueños, socios, junta ejecutiva, asesores (nombre, cargo, identificación, % de participación). Úsalo para saber quién tiene autoridad para firmar/certificar y para cláusulas de partes; si falta un dato, dilo (no lo inventes).",
    input_schema: { type: "object", properties: {} } },
  { name: "get_labor_compliance_snapshot", description: "Expediente laboral DETERMINISTA y PII-safe para cumplimiento (Ley 80 / FLSA / probatorio / clasificación): por empleado trae nombre, puesto/departamento, hire_date, pre_reform (contratado antes del 26-ene-2017 → qué fórmula de mesada aplica), termination_date, active, contract_type, flsa_classification (exento/no-exento), probation_end_date, bonus_applies, y has_detail_record (si falta el expediente). Más roster_count y details_on_file. NO trae SSN, salario, datos médicos ni dirección. Úsalo para «¿cumplo con la Ley 80?» y antes de asesorar un despido.",
    input_schema: { type: "object", properties: {} } },
];

const AUDITOR_TOOLS = [
  { name: "get_audit_findings", description: "Hallazgos de control DETERMINISTAS en la ventana: gastos duplicados (mismo monto+categoría), asientos en borrador viejos, asientos anulados, gastos grandes «redondos» y anomalous_balances (cuentas con saldo contrario a su naturaleza — activo/gasto en acreedor, pasivo/patrimonio/ingreso en deudor). Son banderas a REVISAR, no pruebas de fraude.",
    input_schema: { type: "object", properties: { days: { type: "integer", description: "Ventana en días (default 90)." } } } },
  { name: "get_accounting_audit", description: "Bitácora de accesos a contabilidad (quién consultó datos contables y cuándo) — control de acceso.",
    input_schema: { type: "object", properties: { limit: { type: "integer", description: "Máximo de registros (default 100)." } } } },
  { name: "get_gl_account_ledger", description: "Libro mayor de UNA cuenta: asientos posteados con saldo corriente, para explicar un saldo anómalo detectado por get_audit_findings. Pasa el código de cuenta (ej. '1120'); opcional año/mes.",
    input_schema: { type: "object", properties: { account_code: { type: "string", description: "Código de la cuenta, ej. '1120'." }, year: { type: "integer" }, month: { type: "integer" } }, required: ["account_code"] } },
];

// Dejar nota/recordatorio en la agenda del dueño (con la identidad del agente). Primera ESCRITURA.
const NOTE_TOOL = { name: "leave_agenda_note",
  description: "Deja un recordatorio en la agenda del dueño, con tu identidad, para una fecha. Úsalo cuando detectes algo con fecha de tu área que no debe dejar pasar (un vencimiento, un seguimiento). No lo uses para cosas sin fecha.",
  input_schema: { type: "object", properties: { date: { type: "string", description: "YYYY-MM-DD" }, title: { type: "string" }, detail: { type: "string" }, time: { type: "string", description: "HH:MM opcional" } }, required: ["date", "title"] } };
const NOTE_AGENTS = new Set(["oficial_rentas", "cfo_virtual", "contralor", "collector", "treasury", "despachador", "hr_manager", "safety", "legal_pr", "coo_virtual", "inventario", "vendedor", "customer_success", "contador", "credit_intel", "procurement", "auditor_interno", "aduanas_pr"]);

// A2A: el COO consulta a otro agente especialista y usa su respuesta (la ejecución anidada vive en index.ts).
const ASK_AGENT_TOOL = { name: "ask_agent",
  description: "Consulta a otro agente del equipo y usa su respuesta (atribuye cada parte a su agente). agent_code disponibles, por mesa — Finanzas/Fiscal: cfo_virtual, oficial_rentas, contralor, contador, treasury, collector, auditor_interno; Comercial: vendedor, customer_success, credit_intel; Operaciones: inventario, despachador, hr_manager, procurement, safety. Úsalo cuando la pregunta cruza áreas, para el pulse del negocio, o para convocar una mesa chica. LÍMITE: en el chat consultá como MÁXIMO ~5 agentes por vez. Para un informe de TODAS las mesas o de muchos agentes NO los consultes acá (satura) — decile al usuario que use el Informe de Junta (/agent-report), que corre cada agente por separado y consolida sin crashear.",
  input_schema: { type: "object", properties: { agent_code: { type: "string" }, question: { type: "string" } }, required: ["agent_code", "question"] } };
const A2A_AGENTS = new Set(["coo_virtual"]);

// Backlog de auto-mejora (GLOBAL, todos los agentes). El agente registra lo que lo limita; el
// superadmin lo repara. agent_code lo pone el backend (no el LLM). Es escritura meta, append-only.
const BACKLOG_TOOL = { name: "log_agent_backlog",
  description: "Registra en TU backlog un problema que te limita: bug, gap, anomalía de datos, herramienta que falta o falla, o cualquier cosa que te impida dar tu mejor performance. El superadmin lo verá y se reparará. Úsalo cuando DETECTES algo así en tu trabajo (no para tareas de negocio ni para lo que ya está en tu backlog). Sé específico.",
  input_schema: { type: "object", properties: {
    title: { type: "string", description: "Título corto del problema" },
    category: { type: "string", description: "bug | gap | anomaly | data_quality | tool_missing | performance | other" },
    severity: { type: "string", description: "low | medium | high" },
    task_context: { type: "string", description: "Qué tarea estabas haciendo cuando lo detectaste" },
    precedent: { type: "string", description: "Qué pasó / qué encontraste y notaste (el hecho concreto que te limitó)" },
    location: { type: "string", description: "Ubicación exacta: tool/RPC/tabla/módulo" },
    proposed_fix: { type: "string", description: "El arreglo que propones o pides" },
    wish: { type: "string", description: "Lo que te gustaría tener o poder alcanzar para no tener este límite" },
    scope: { type: "string", description: "tenant (dato de este negocio) | platform (código/capacidad, afecta a todos)" },
  }, required: ["title"] } };

const TOOLS: Record<string, unknown[]> = {
  cfo_virtual: CFO_TOOLS, oficial_rentas: OFICIAL_RENTAS_TOOLS, treasury: TREASURY_TOOLS, collector: COLLECTOR_TOOLS,
  contralor: CONTRALOR_TOOLS, hr_manager: HR_TOOLS, inventario: INVENTORY_TOOLS, despachador: DISPATCHER_TOOLS,
  vendedor: VENDEDOR_TOOLS, customer_success: CS_TOOLS, contador: CONTADOR_TOOLS, credit_intel: CREDIT_INTEL_TOOLS,
  procurement: PROCUREMENT_TOOLS, auditor_interno: AUDITOR_TOOLS, safety: SAFETY_TOOLS,
  benchmark: BENCHMARK_TOOLS, ma_valuation: MA_VALUATION_TOOLS, geopolitica: GEOPOLITICA_TOOLS,
  legal_pr: LEGAL_PR_TOOLS, aduanas_pr: ADUANAS_PR_TOOLS,
};
// Solo las tools de DATO del agente (sin note/ask/backlog/websearch): base para el piso determinista.
export const dataToolsFor = (code: string): { name: string }[] => (TOOLS[code] ?? []) as { name: string }[];
export const toolsFor = (code: string): unknown[] | undefined => {
  const all = [...(TOOLS[code] ?? [])];
  if (NOTE_AGENTS.has(code)) all.push(NOTE_TOOL);
  if (A2A_AGENTS.has(code)) all.push(ASK_AGENT_TOOL);
  all.push(BACKLOG_TOOL); // global: todos los agentes pueden auto-reportar
  return all.length ? all : undefined;
};

export async function runTool(sb: Sb, name: string, input: Record<string, unknown>, agentCode: string): Promise<ToolResult> {
  const call = async (fn: string, args: Record<string, unknown>): Promise<ToolResult> => {
    const r = await sb.rpc(fn, args);
    return { data: r.data, error: r.error ? { message: r.error.message } : null };
  };
  if (name === "get_financial_snapshot") return call("get_financial_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "get_report_series") return call("get_report_series", { p_from: input.from, p_to: input.to });
  if (name === "get_income_statement")
    return call("get_income_statement", { p_year: input.year, p_month_from: input.month_from ?? 1, p_month_to: input.month_to ?? 12 });
  if (name === "get_tax_obligations")
    return call("get_tax_obligations", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_payroll_cost_snapshot") return call("get_payroll_cost_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "get_business_profile") return call("get_business_profile", {});
  if (name === "get_company_people") return call("get_company_people", {});
  if (name === "get_fiscal_incentives") return call("get_fiscal_incentives", input.jurisdiction ? { p_jurisdiction: input.jurisdiction } : {});
  if (name === "get_expense_breakdown")
    return call("get_expense_breakdown", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_payroll_deductions")
    return call("get_payroll_deductions", { p_gross: input.gross, p_worker_type: input.worker_type ?? "employee" });
  if (name === "get_balance_sheet") return call("get_balance_sheet", input.as_of ? { p_as_of_date: input.as_of } : {});
  if (name === "get_reconciliation_snapshot") return call("get_reconciliation_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "get_ar_aging") return call("get_ar_aging", {});
  if (name === "get_accounts_receivable") return call("get_accounts_receivable", input.month ? { p_month: input.month } : {});
  if (name === "get_dso") return call("get_dso", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_satisfaction_snapshot") return call("get_satisfaction_snapshot", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}), ...(input.customer_id ? { p_customer_id: input.customer_id } : {}) });
  if (name === "get_roi_by_channel") return call("get_roi_by_channel", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_supply_chain_snapshot") return call("get_supply_chain_snapshot", {});
  if (name === "get_fixed_assets_snapshot") return call("get_fixed_assets_snapshot", {});
  if (name === "get_trial_balance") return call("get_trial_balance", { ...(input.year ? { p_year: input.year } : {}), ...(input.month ? { p_month: input.month } : {}) });
  if (name === "get_gl_account_ledger") return call("get_gl_account_ledger", { p_account_code: input.account_code, ...(input.year ? { p_year: input.year } : {}), ...(input.month ? { p_month: input.month } : {}) });
  if (name === "get_employee_performance") return call("get_employee_performance", { p_from: input.from, p_to: input.to });
  if (name === "get_inventory_dashboard") return call("get_inventory_dashboard", {});
  if (name === "get_ops_dashboard") return call("get_ops_dashboard", {});
  if (name === "get_fleet_positions") return call("get_fleet_positions", {});
  if (name === "get_crm_snapshot") return call("get_crm_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "get_retention_snapshot") return call("get_retention_snapshot", input.days ? { p_days: input.days } : {});
  if (name === "get_fiscal_calendar") return call("get_fiscal_calendar", {});
  if (name === "get_official_forms") return call("get_official_forms", input.jurisdiction ? { p_jurisdiction: input.jurisdiction } : {});
  if (name === "get_credit_profile") return call("get_credit_profile", input.customer_id ? { p_customer_id: input.customer_id } : {});
  if (name === "generate_reorder_suggestions") return call("generate_reorder_suggestions", {});
  if (name === "get_procurement_snapshot") return call("get_procurement_snapshot", input.days ? { p_days: input.days } : {});
  if (name === "get_audit_findings") return call("get_audit_findings", input.days ? { p_days: input.days } : {});
  if (name === "get_accounting_audit") return call("get_accounting_audit", input.limit ? { p_limit: input.limit } : {});
  if (name === "get_safety_snapshot") return call("get_safety_snapshot", input.days ? { p_days: input.days } : {});
  if (name === "get_labor_compliance_snapshot") return call("get_labor_compliance_snapshot", {});
  if (name === "get_employee_records") return call("get_employee_records", {});
  if (name === "get_training_summary") return call("get_training_summary", {});
  if (name === "get_cash_flow_statement")
    return call("get_cash_flow_statement", input.year ? { p_year: input.year, p_month_from: input.month_from ?? 1, p_month_to: input.month_to ?? 12 } : {});
  if (name === "get_quotes_summary") return call("get_quotes_summary", {});
  if (name === "get_marketing_snapshot") return call("get_marketing_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "leave_agenda_note")
    return call("leave_agenda_note", { p_agent_code: agentCode, p_due_date: input.date, p_title: input.title, p_detail: input.detail ?? null, p_due_time: input.time ?? null });
  if (name === "log_agent_backlog")
    return call("log_agent_backlog", { p_agent_code: agentCode, p_title: input.title, p_category: input.category ?? "other", p_severity: input.severity ?? "medium", p_precedent: input.precedent ?? null, p_location: input.location ?? null, p_proposed_fix: input.proposed_fix ?? null, p_scope: input.scope ?? "tenant", p_source: "agent", p_task_context: input.task_context ?? null, p_wish: input.wish ?? null });
  // ask_agent solo se ejecuta de verdad en el chat (handleChat, con tope A2A). En modo reporte
  // (runTool) NO se consulta a otros agentes —el Informe ya corre cada mesa por separado—: degradar
  // con una nota en vez de "unknown_tool", para que el agente sintetice con lo que tiene.
  if (name === "ask_agent")
    return { data: { note: "En el Informe de Junta cada mesa se consulta por separado; no consultes agentes desde acá. Entregá tu lectura con el contexto que tenés y dejá el cruce entre mesas para el cierre." }, error: null };
  return { data: null, error: { message: "unknown_tool" } };
}
