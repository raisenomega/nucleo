// BC seguridad — tipos del antivirus global (AV-GLOBAL · AV-G3). Puro.
export interface AvEvent {
  readonly id: string;
  readonly createdAt: string;
  readonly severity: "info" | "warning" | "high" | "critical";
  readonly reason: string | null;
  readonly bucket: string | null;
  readonly path: string | null;
  readonly tenantName: string | null;
  readonly resolved: boolean;
}
export interface AvDashboard {
  readonly quarantined: number; readonly deferred: number; readonly oversize: number;
  readonly backfillDone: number; readonly backfillTotal: number; readonly events: AvEvent[];
}
