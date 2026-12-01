import { Database } from "lucide-react";

// LEY de procedencia (UI): badge honesto del conector de origen de un registro importado. Un solo componente para
// todos los departamentos y todos los conectores. Si el conector es desconocido, muestra la key tal cual.
const NAMES: Record<string, string> = { quickbooks: "QuickBooks", zoho: "Zoho", google_workspace: "Google", odoo: "Odoo", xero: "Xero" };

export function OriginBadge({ connectorKey }: { connectorKey: string }) {
  return (
    <span title={`Origen: ${NAMES[connectorKey] ?? connectorKey}`}
      className="ml-1 inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
      <Database className="h-2.5 w-2.5 text-primary" />{NAMES[connectorKey] ?? connectorKey}
    </span>
  );
}
