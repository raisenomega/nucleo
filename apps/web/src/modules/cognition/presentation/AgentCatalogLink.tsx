import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";

// Enlace al fondo del sidebar de agentes → catálogo con fichas y precios (/equipo-de-agentes).
export function AgentCatalogLink() {
  const { t } = useI18n();
  return (
    <Link to="/equipo-de-agentes"
      className="mt-auto flex items-center gap-2 border-t border-border px-3 py-2.5 text-xs font-bold text-muted-foreground hover:bg-secondary hover:text-foreground">
      <span className="truncate">{t("viewAgentCatalog")}</span>
      <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0" />
    </Link>
  );
}
