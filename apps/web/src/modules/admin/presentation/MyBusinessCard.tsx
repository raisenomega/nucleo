import { useState } from "react";
import { Store } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BusinessIdentityForm } from "@admin/presentation/BusinessIdentityForm";
import { CompanyPeople } from "@admin/presentation/CompanyPeople";

// Tarjeta "Mi Negocio" (solo CEO): identidad legal/fiscal + jerarquía corporativa. El Contador la usa para planillas.
export function MyBusinessCard() {
  const { t } = useI18n();
  const [sec, setSec] = useState<"identity" | "people">("identity");
  const chip = (id: "identity" | "people", label: string) => (
    <button type="button" onClick={() => setSec(id)}
      className={`rounded-full px-3 py-1 text-xs font-bold ${sec === id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{label}</button>
  );
  return (
    <div className="w-full max-w-xl space-y-3 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground"><Store className="h-4 w-4" />{t("myBusiness")}</div>
      <div className="flex gap-2">{chip("identity", t("biIdentity"))}{chip("people", t("biPeople"))}</div>
      {sec === "identity" ? <BusinessIdentityForm /> : <CompanyPeople />}
    </div>
  );
}
