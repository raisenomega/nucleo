import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { RedesGoogle } from "@connectors/presentation/RedesGoogle";

export const Route = createFileRoute("/_authenticated/redes")({ component: RedesPage });

// Hub "Redes": lista de cuentas conectadas (bullets). Google Workspace → vista de superficies (tiles → filas).
const NETWORKS = [{ key: "google_workspace", name: "Google Workspace", slug: "google" }];

function RedesPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const [network, setNetwork] = useState<string>("");
  if (!can("redes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("navRedes")}</h1>
        <p className="text-sm text-muted-foreground">{t("redesSubtitle")}</p>
      </div>
      {network === "google_workspace"
        ? <RedesGoogle onBack={() => setNetwork("")} />
        : <ul className="space-y-2">
            {NETWORKS.map((n) => (
              <li key={n.key}>
                <button type="button" onClick={() => setNetwork(n.key)} className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left hover:bg-secondary">
                  <img src={`https://cdn.simpleicons.org/${n.slug}`} alt="" className="h-7 w-7" />
                  <span className="font-bold text-foreground">{n.name}</span>
                  <ChevronRight className="ml-auto h-5 w-5 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>}
    </div>
  );
}
