import { useEffect, useState } from "react";
import { BadgeCheck, X } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { listCategoryProposals, approveCategoryProposal, rejectCategoryProposal } from "@shared/directorio/directorio-admin";
import type { AdminCategoryProposal } from "@shared/directorio/professional.types";

const COPY = {
  es: { title: "Categorías propuestas", empty: "No hay categorías pendientes.", approve: "Aprobar", reject: "Rechazar", by: "por" },
  en: { title: "Proposed categories", empty: "No pending categories.", approve: "Approve", reject: "Reject", by: "by" },
} as const;

// DIR-R23b · Moderación del superadmin: categorías propuestas por pros (aprobar crea la categoría activa). RPCs gateados is_superadmin.
export function SecurityDirectorioCategories() {
  const c = COPY[currentLang() === "en" ? "en" : "es"];
  const [rows, setRows] = useState<AdminCategoryProposal[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const load = () => { void listCategoryProposals().then(setRows); };
  useEffect(load, []);
  const act = async (id: string, fn: (id: string) => Promise<string | null>) => {
    setBusy(id); await fn(id); setBusy(null); load();
  };
  return (
    <div className="space-y-3">
      <h2 className="font-display text-lg font-bold text-foreground">{c.title}</h2>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.empty}</p> : rows.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <p className="min-w-0 font-bold text-foreground">{p.label} <span className="text-xs font-normal text-muted-foreground">· {c.by} {p.professionalName}</span></p>
          <div className="flex gap-2">
            <button type="button" disabled={busy === p.id} onClick={() => act(p.id, approveCategoryProposal)}
              className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><BadgeCheck className="h-4 w-4" />{c.approve}</button>
            <button type="button" disabled={busy === p.id} onClick={() => act(p.id, rejectCategoryProposal)}
              className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground disabled:opacity-50"><X className="h-4 w-4" />{c.reject}</button>
          </div>
        </div>
      ))}
    </div>
  );
}
