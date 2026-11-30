import { useState } from "react";
import { Upload } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { StripeConfigPanel } from "@admin/presentation/StripeConfigPanel";
import { AIConfigPanel } from "@admin/presentation/AIConfigPanel";
import { ConnectorsCatalog } from "@connectors/presentation/ConnectorsCatalog";
import { QuickBooksPanel } from "@connectors/presentation/QuickBooksPanel";
import { MigrationWizard } from "@connectors/presentation/MigrationWizard";

// Sección "Conectores" de Config: conectores construidos (Migración, Stripe, Agentes IA) + catálogo próximamente.
export function ConnectorsSection() {
  const { locale } = useI18n(); const es = locale === "es";
  const [wizard, setWizard] = useState(false);
  return (
    <div className="space-y-8">
      <button type="button" onClick={() => setWizard(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left hover:bg-secondary">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Upload className="h-5 w-5" /></div>
        <div>
          <div className="font-semibold text-foreground">{es ? "Migración · CSV + IA" : "Migration · CSV + AI"}</div>
          <div className="text-xs text-muted-foreground">{es ? "Importá tu lista de clientes/contactos al CRM en minutos." : "Import your client list to the CRM in minutes."}</div>
        </div>
      </button>
      <StripeConfigPanel />
      <AIConfigPanel />
      <QuickBooksPanel />
      <ConnectorsCatalog />
      {wizard && <MigrationWizard onClose={() => setWizard(false)} />}
    </div>
  );
}
