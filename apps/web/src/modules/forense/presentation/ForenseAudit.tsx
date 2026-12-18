import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { ForenseReconciliation } from "@forense/presentation/ForenseReconciliation";
import { ForenseCloseChecklist } from "@forense/presentation/ForenseCloseChecklist";
import { ForensePbcList } from "@forense/presentation/ForensePbcList";
import { ForenseSegregation } from "@forense/presentation/ForenseSegregation";
import { ForenseInternalControl } from "@forense/presentation/ForenseInternalControl";

type Doc = "concil" | "cierre" | "pbc" | "seg" | "ic";

// FF-11e.2 · Host del chip "Auditoría" (Capa 6). Sub-nav entre los documentos de preparación de auditoría que
// van aterrizando: #6 Conciliación BS · #3 Cierre de mes · #2 Lista PBC · #5 Segregación · #4 Control Interno. Escala a #1.
export function ForenseAudit({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [doc, setDoc] = useState<Doc>("concil");
  const tabs: { k: Doc; label: string }[] = [
    { k: "concil", label: t("forenseAuditConcil") },
    { k: "cierre", label: t("forenseAuditCierre") },
    { k: "pbc", label: t("forenseAuditPbc") },
    { k: "seg", label: t("forenseAuditSeg") },
    { k: "ic", label: t("forenseAuditIc") },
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
      {doc === "pbc" && <ForensePbcList active={active} />}
      {doc === "seg" && <ForenseSegregation active={active} />}
      {doc === "ic" && <ForenseInternalControl active={active} />}
    </div>
  );
}
