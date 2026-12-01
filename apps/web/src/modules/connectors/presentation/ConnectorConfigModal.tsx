import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { StripeConfigPanel } from "@admin/presentation/StripeConfigPanel";
import { AIConfigPanel } from "@admin/presentation/AIConfigPanel";
import { QuickBooksPanel } from "@connectors/presentation/QuickBooksPanel";
import { ZohoPanel } from "@connectors/presentation/ZohoPanel";
import { GoogleWorkspacePanel } from "@connectors/presentation/GoogleWorkspacePanel";
import { CorporateEmailPanel } from "@connectors/presentation/CorporateEmailPanel";

// Modal central de configuración de UN conector: renderiza su panel según la key. Sin ruido visual.
export function ConnectorConfigModal({ ckey, name, onClose }: { ckey: string; name: string; onClose: () => void }) {
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-2xl">
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-foreground">{name}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-6 w-6" /></button>
        </div>
        {ckey === "stripe" && <StripeConfigPanel />}
        {ckey === "anthropic" && <AIConfigPanel />}
        {ckey === "quickbooks" && <QuickBooksPanel />}
        {ckey === "zoho" && <ZohoPanel />}
        {ckey === "google_workspace" && <GoogleWorkspacePanel />}
        {ckey === "corporate_email" && <CorporateEmailPanel />}
      </div>
    </ScreenModal>
  );
}
