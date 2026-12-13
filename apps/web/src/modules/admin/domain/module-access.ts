// BC admin — matriz de accesos por modulo. Puro. Fuente de verdad de checkmarks + enforcement.
import type { AppRole } from "@admin/domain/admin.types";

// CRUD operativo + permisos granulares: cost (precios), salary (nomina), documents (leads),
// categories (crear categorias), bank/fiscal (datos de conciliacion).
export type Perm = "view" | "create" | "edit" | "delete" | "cost" | "salary" | "documents" | "categories" | "bank" | "fiscal";
export type ModuleAccess = Record<string, Partial<Record<Perm, boolean>>>;

const ALL: Perm[] = ["view", "create", "edit", "delete"];

export const ACCESS_MODULES: { key: string; label: string; crud: Perm[]; note: string }[] = [
  { key: "dashboard", label: "Dashboard", crud: ["view"], note: "" },
  { key: "routes", label: "Rutas", crud: ALL, note: "operaciones/servicio" },
  { key: "income", label: "Ingresos", crud: ALL, note: "" },
  { key: "expenses", label: "Gastos", crud: ALL, note: "" },
  { key: "payroll", label: "Nómina", crud: [...ALL, "salary"], note: "salary = salario/deducciones" },
  { key: "extraordinary", label: "Extraordinarios", crud: ALL, note: "" },
  { key: "inventory", label: "Inventario", crud: [...ALL, "cost"], note: "cost = precios/costo" },
  { key: "assets", label: "Activos", crud: [...ALL, "cost"], note: "cost = valor/precio" },
  { key: "leads", label: "Leads", crud: [...ALL, "documents"], note: "documents = WhatsApp/cotizar/factura" },
  { key: "marketing", label: "Marketing", crud: ALL, note: "" },
  { key: "reconciliation", label: "Conciliación", crud: [...ALL, "bank", "fiscal"], note: "bank/fiscal = datos sensibles" },
  { key: "recurring", label: "Gastos recurrentes", crud: ALL, note: "" },
  { key: "accounts_receivable", label: "Cuentas por cobrar", crud: ["view", "edit"], note: "edit = cobrar/perdonar" },
  { key: "billing", label: "Facturación", crud: ALL, note: "facturas + planes (ceo/coo)" },
  { key: "quotes", label: "Cotizaciones", crud: ALL, note: "lead→quote→invoice (ceo/coo)" },
  { key: "sales", label: "Órdenes de venta", crud: ALL, note: "SO → conduce → factura (ceo/coo/almacén)" },
  { key: "orders", label: "Órdenes", crud: [...ALL], note: "órdenes web (ceo/coo)" },
  { key: "customers", label: "Portal cliente", crud: ALL, note: "clientes del portal (ceo/coo)" },
  { key: "redes", label: "Redes", crud: ["view", "create"], note: "Gmail/Drive/correos conectados (ceo/coo); create = enviar" },
  { key: "reports", label: "Reportes", crud: ["view"], note: "operaciones = solo su rendimiento" },
  { key: "evaluations", label: "Evaluaciones", crud: ALL, note: "desempeño (ceo/coo)" },
  { key: "observations", label: "Observaciones", crud: ALL, note: "coaching (ceo/coo)" },
  { key: "training", label: "Capacitación", crud: ALL, note: "cursos (ceo/coo)" },
  { key: "support", label: "Soporte", crud: ALL, note: "tickets internos" },
  { key: "documents", label: "Documentos", crud: ALL, note: "contratos (ceo/coo)" },
  { key: "settings", label: "Configuración", crud: ["view", "edit", "categories"], note: "categories = crear categorías" },
  { key: "accounting", label: "Contabilidad", crud: [...ALL, "cost"], note: "GL / plan de cuentas / libro mayor (ceo/coo)" },
  { key: "planes", label: "Planes", crud: ["view"], note: "planes y precios de la plataforma (ceo/coo por defecto)" },
  { key: "forense", label: "Equipo Forense", crud: ["view"], note: "add-on Optimizer Fiscal Forense (ceo/coo por defecto)" },
  { key: "cv_destino", label: "Valores · Destino CEO", crud: ["view"], note: "sesión de Valores (CEO otorga)" },
  { key: "cv_pilares", label: "Valores · Pilares", crud: ["view"], note: "sesión de Valores (CEO otorga)" },
  { key: "cv_equipo", label: "Valores · Equipo", crud: ["view"], note: "sesión de Valores (CEO otorga)" },
  { key: "cv_proceso", label: "Valores · Proceso", crud: ["view"], note: "sesión de Valores (CEO otorga)" },
  { key: "cv_dominio", label: "Valores · Variables de Dominio", crud: ["view"], note: "sesión de Valores (CEO otorga)" },
];

// Sesiones (chips) de /company-values. El ítem de sidebar y la página se ven si hay AL MENOS una otorgada.
export const COMPANY_VALUES_MODS = ["cv_destino", "cv_pilares", "cv_equipo", "cv_proceso", "cv_dominio"];
export const canSeeCompanyValues = (can: (m: string, p?: Perm) => boolean): boolean => COMPANY_VALUES_MODS.some((m) => can(m, "view"));

const V = { view: true };
const perms = (crud: Perm[]) => Object.fromEntries(crud.map((p) => [p, true]));
const everything = () => Object.fromEntries(ACCESS_MODULES.map((m) => [m.key, perms(m.crud)])) as ModuleAccess;

// Defaults por rol (§3 del doc). ceo/superadmin todo; coo todo salvo settings.edit; oper/servicio minimo.
export const ROLE_DEFAULTS: Record<AppRole, ModuleAccess> = {
  superadmin: everything(),
  ceo: everything(),
  coo: { ...everything(), settings: { view: true, categories: true } },
  operaciones: { dashboard: V, expenses: { view: true, create: true }, inventory: { view: true, edit: true },
    assets: { view: true, edit: true }, sales: { view: true, edit: true }, accounts_receivable: { view: true }, reports: { view: true }, evaluations: { view: true, create: true },
    support: { view: true, create: true }, routes: { view: true, create: true, edit: true, delete: true } },
  servicio: { dashboard: V, inventory: V, assets: { view: true, edit: true }, evaluations: { view: true, create: true },
    support: { view: true, create: true }, routes: { view: true, create: true, edit: true } },
};

export function defaultsFor(role: AppRole | null): ModuleAccess {
  return role ? ROLE_DEFAULTS[role] : {};
}
