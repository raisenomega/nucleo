// BC seguridad — tipos del antivirus global (AV-GLOBAL · AV-G3/G5). Puro.
export interface AvEvent {
  readonly id: string;
  readonly createdAt: string;
  readonly severity: "info" | "warning" | "high" | "critical";
  readonly reason: string | null;
  readonly bucket: string | null;
  readonly path: string | null;
  readonly userId: string | null;
  readonly userName: string | null;
  readonly tenantName: string | null;
  readonly triageSummary: string | null;
  readonly triageRecommendation: string | null;
  readonly resolved: boolean;
}
export interface AvDashboard {
  readonly quarantined: number; readonly deferred: number; readonly oversize: number;
  readonly backfillDone: number; readonly backfillTotal: number; readonly events: AvEvent[];
}
export interface IAvRepository {
  getAvEvents(): Promise<AvDashboard | null>;
  resolveEvent(id: string, notes: string): Promise<boolean>;
  suspendUser(userId: string, reason: string): Promise<boolean>;
}
