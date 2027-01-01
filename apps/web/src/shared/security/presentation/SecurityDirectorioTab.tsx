import { useEffect, useState } from "react";
import { BadgeCheck, X } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { listProfessionalsByStatus, setProfessionalStatus } from "@shared/directorio/directorio-admin";
import type { AdminProfessional } from "@shared/directorio/professional.types";
import { SecurityDirectorioCategories } from "./SecurityDirectorioCategories";
import { SecurityDirectorioCommission } from "./SecurityDirectorioCommission";

const COPY = {
  es: { title: "Profesionales por aprobar", empty: "No hay profesionales pendientes.", approve: "Aprobar", reject: "Rechazar", lic: "Licencia", loading: "Cargando…" },
  en: { title: "Professionals to approve", empty: "No pending professionals.", approve: "Approve", reject: "Reject", lic: "License", loading: "Loading…" },
} as const;

// DIR-1e · Moderación del super-admin: lista los pending y sella estado (RPCs gateados is_superadmin).
export function SecurityDirectorioTab() {
  const c = COPY[currentLang() === "en" ? "en" : "es"];
  const [rows, setRows] = useState<AdminProfessional[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => { setLoading(true); void listProfessionalsByStatus("pending").then((r) => { setRows(r); setLoading(false); }); };
  useEffect(load, []);

  const act = async (userId: string, status: string) => {
    setBusy(userId);
    await setProfessionalStatus(userId, status);
    setBusy(null); load();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">{c.title}</h2>
        {loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
          : !rows.length ? <p className="text-sm text-muted-foreground">{c.empty}</p>
          : rows.map((p) => (
        <div key={p.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <div className="min-w-0">
            <p className="font-bold text-foreground">{p.displayName} <span className="text-xs font-normal text-muted-foreground">· {p.category}</span></p>
            <p className="text-sm text-muted-foreground">{p.specialty}</p>
            <p className="text-xs text-muted-foreground">{c.lic}: {p.licenseNumber || "—"} · {p.licenseBoard || "—"} · {p.coverageZone}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy === p.userId} onClick={() => act(p.userId, "active")}
              className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
              <BadgeCheck className="h-4 w-4" />{c.approve}</button>
            <button type="button" disabled={busy === p.userId} onClick={() => act(p.userId, "rejected")}
              className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground disabled:opacity-50">
              <X className="h-4 w-4" />{c.reject}</button>
          </div>
        </div>
          ))}
      </div>
      <SecurityDirectorioCategories />
      <SecurityDirectorioCommission />
    </div>
  );
}
