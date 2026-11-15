// BC finance — tipos de dominio del dashboard. Puro: sin imports externos.
import type { Result } from "@finance/domain/payroll.types";
export interface RecentItem { readonly date: string; readonly category: string | null; readonly amount: number }

export interface Snapshot {
  readonly totalIncome: number;
  readonly totalExpenses: number;
  readonly balance: number;
  readonly incomeCount: number;
  readonly expenseCount: number;
  readonly topIncomeCategory: string | null;
  readonly topExpenseCategory: string | null;
  readonly recentIncome: readonly RecentItem[];
  readonly recentExpenses: readonly RecentItem[];
}

export interface RecentLead {
  readonly contactName: string;
  readonly phone: string;
  readonly temperature: string;
  readonly status: string;
  readonly quotedPrice: number;
  readonly callDate: string;
}

export interface CrmSnapshot {
  readonly totalLeads: number;
  readonly totalQuoted: number;
  readonly conversionRate: number;
  readonly byTemperature: { readonly hot: number; readonly warm: number; readonly cold: number };
  readonly byStatus: Readonly<Record<string, number>>;
  readonly recentLeads: readonly RecentLead[];
}

export interface MktSnapshot {
  readonly executedPct: number;
  readonly totalBudget: number;
  readonly totalSpent: number;
}

export interface FiscalSnapshot {
  readonly availableBalance: number;
  readonly operatingStatus: "surplus" | "tight" | "deficit";
  readonly breakEvenPct: number;
  readonly shortfall: number;
  readonly surplus: number;
  readonly bankCalculated: number;
  readonly payrollCost: number;
  readonly recurringBudgeted: number;
  readonly recurringPaid: number;
  readonly operatingProfit: number;
  readonly expenseBreakdown: readonly { readonly category: string; readonly amount: number }[];
}

// DASH-1/2: bandas + vistas profundas del centro de comando.
export interface Aging { readonly current: number; readonly b1_30: number; readonly b31_60: number; readonly b61_90: number; readonly b90_plus: number; readonly total: number; readonly byCustomer: readonly { readonly name: string; readonly outstanding: number }[] }
export interface InvSnapshot { readonly totalItems: number; readonly totalValue: number; readonly lowStock: number; readonly expiringLots: number; readonly cogsMonth: number; readonly topConsumed: readonly { readonly name: string; readonly qty: number }[]; readonly byWarehouse: readonly { readonly name: string; readonly value: number }[]; readonly lowStockItems: readonly { readonly name: string; readonly stock: number; readonly min: number }[]; readonly expiringList: readonly { readonly name: string; readonly lot: string; readonly expiry: string }[] }
export interface OpsSnapshot { readonly routesTotal: number; readonly routesDone: number; readonly stopsTotal: number; readonly stopsDone: number; readonly fleetInService: number; readonly geofenceEvents: number; readonly maintAlerts: number; readonly customersActive: number; readonly customersNew: number; readonly customersDebt: number; readonly refDate: string; readonly isToday: boolean; readonly fleetGpsLastSeen: string | null; readonly fleetAssets: number }
export interface TrendPoint { readonly month: number; readonly income: number; readonly expenses: number; readonly profit: number }
export interface QuotesSummary { readonly sent: number; readonly draft: number; readonly accepted: number; readonly rejected: number; readonly expired: number; readonly totalQuoted: number }
export interface FleetPos { readonly name: string; readonly assignedTo: string | null; readonly status: string; readonly lat: number | null; readonly lng: number | null; readonly speed: number | null; readonly hasCustody: boolean }

// Puerto del repositorio — lo implementa infrastructure; lo consume application (DI).
export interface IDashboardRepository {
  getSnapshot(month?: Date): Promise<Snapshot | null>;
  getCrmSnapshot(month?: Date): Promise<CrmSnapshot | null>;
  getMarketingSnapshot(month?: Date): Promise<MktSnapshot | null>;
  getReconciliationSnapshot(month?: Date): Promise<FiscalSnapshot | null>;
  // Result: ceros y listas vacias se leian como «no hubo actividad»; en aging el null SI es negocio valido (§13).
  getArAging(): Promise<Result<Aging | null, string>>; getApAging(): Promise<Result<Aging | null, string>>;
  getInventory(): Promise<Result<InvSnapshot, string>>; getOps(): Promise<Result<OpsSnapshot, string>>;
  getTrend(): Promise<Result<readonly TrendPoint[], string>>; getQuotes(): Promise<Result<QuotesSummary, string>>;
  getFleet(): Promise<Result<readonly FleetPos[], string>>;
}
