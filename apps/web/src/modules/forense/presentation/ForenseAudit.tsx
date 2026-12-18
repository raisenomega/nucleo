import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { ForenseReconciliation } from "@forense/presentation/ForenseReconciliation";
import { ForenseCloseChecklist } from "@forense/presentation/ForenseCloseChecklist";

type Doc = "concil" | "cierre";

// FF-11b.2 · Host del chip "Auditoría" (Capa 6). Sub-nav entre los documentos de preparación de auditoría
// que van aterrizando: #6 Conciliación BS (FF-11a) y #3 Cierre de mes (FF-11b). Escala al resto (#2/#5/#4/#1).
export function ForenseAudit({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [doc, setDoc] = useState<Doc>("concil");
  const tabs: { k: Doc; label: string }[] = [
    { k: "concil", label: t("forenseAuditConcil") },
    { k: "cierre", label: t("forenseAuditCierre") },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((x) => (
          <button key={x.k} type="button" onClick={() => setDoc(x.k)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${doc === x.k ? "bg-foreground text-background" : "border border-border bg-transparent text-foreground"}`}>
            {x.label}
          </button>
        ))}
      </div>
      {doc === "concil" && <ForenseReconciliation active={active} />}
      {doc === "cierre" && <ForenseCloseChecklist active={active} />}
    </div>
  );
}
