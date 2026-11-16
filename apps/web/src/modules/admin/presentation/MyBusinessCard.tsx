import { useState } from "react";
import { Store } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BusinessIdentityForm } from "@admin/presentation/BusinessIdentityForm";
import { CompanyPeople } from "@admin/presentation/CompanyPeople";
import { BusinessContextWizard } from "@admin/presentation/BusinessContextWizard";

// Tarjeta "Mi Negocio" (solo CEO): identidad legal/fiscal + jerarquía + Contexto (lo leen los agentes).
export function MyBusinessCard() {
  const { t } = useI18n();
  const [sec, setSec] = useState<"identity" | "people">("identity");
  const [wizard, setWizard] = useState(false);
  const chip = (id: "identity" | "people", label: string) => (
    <button type="button" onClick={() => setSec(id)}
      className={`rounded-full px-3 py-1 text-xs font-bold ${sec === id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{label}</button>
  );
  return (
    <div className="w-full max-w-xl space-y-3 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground"><Store className="h-4 w-4" />{t("myBusiness")}</div>
      <div className="flex flex-wrap gap-2">{chip("identity", t("biIdentity"))}{chip("people", t("biPeople"))}
        <button type="button" onClick={() => setWizard(true)}
          className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground hover:bg-secondary">Contexto</button></div>
      {sec === "identity" ? <BusinessIdentityForm /> : <CompanyPeople />}
      {wizard && <BusinessContextWizard onClose={() => setWizard(false)} />}
    </div>
  );
}
