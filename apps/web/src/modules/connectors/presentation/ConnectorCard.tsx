import { useState } from "react";
import { Boxes } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BRAND, type Connector } from "@connectors/domain/connector.types";

// Card compacta de un conector (bento): logo oficial + nombre + estado. Clic → abre el modal de config.
export function ConnectorCard({ c, onClick }: { c: Connector; onClick?: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [broken, setBroken] = useState(false);
  const brand = BRAND[c.key];
  const logoSrc = brand?.logo ?? (brand?.slug ? `https://cdn.simpleicons.org/${brand.slug}` : "");
  const soon = c.status === "soon";
  const sub = soon ? (es ? "Próximamente" : "Soon") : c.active ? (es ? "Conectado" : "Connected") : (es ? "Configurar" : "Set up");
  return (
    <button type="button" disabled={soon} onClick={onClick}
      className={`flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-card p-4 text-center transition ${soon ? "opacity-55" : "hover:border-primary/40 hover:shadow-md"}`}>
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary">
        {logoSrc && !broken
          ? <img src={logoSrc} alt="" className="h-7 w-7" onError={() => setBroken(true)} />
          : <Boxes className="h-6 w-6 text-muted-foreground" />}
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-bold text-foreground">{c.name}</div>
        <div className={`text-xs ${c.active && !soon ? "text-green-600" : "text-muted-foreground"}`}>{sub}</div>
      </div>
    </button>
  );
}
