import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Mail, HardDrive, Table, Users, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useRedesOverview } from "@connectors/application/useRedesOverview.hook";

export const Route = createFileRoute("/_authenticated/redes")({ component: RedesPage });

type Tile = { entity: string; nameKey: TranslationKey; icon: LucideIcon };
// Superficies de Google ya conectadas (respaldo/CRM). Cada tile es la base de su vista futura (bandeja, enviar, archivos…).
const TILES: Tile[] = [
  { entity: "gmail.messages", nameKey: "redesGmail", icon: Mail },
  { entity: "drive.files", nameKey: "redesDrive", icon: HardDrive },
  { entity: "sheets.values", nameKey: "redesSheets", icon: Table },
  { entity: "people.connections", nameKey: "redesContacts", icon: Users },
  { entity: "calendar.events", nameKey: "redesCalendar", icon: Calendar },
];

function RedesPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { counts, connected, loading } = useRedesOverview();
  if (!can("redes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("navRedes")}</h1>
        <p className="text-sm text-muted-foreground">{t("redesSubtitle")}</p>
      </div>
      {!loading && !connected
        ? <div className="rounded-lg border border-border bg-card p-8 text-center"><p className="text-sm text-muted-foreground">{t("redesConnectHint")}</p></div>
        : <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {TILES.map((tile) => (
              <div key={tile.entity} className="rounded-xl border border-border bg-card p-4">
                <tile.icon className="h-6 w-6 text-primary" />
                <p className="mt-2 font-display text-2xl font-bold text-foreground">{loading ? "…" : (counts[tile.entity] ?? 0)}</p>
                <p className="text-sm text-muted-foreground">{t(tile.nameKey)}</p>
              </div>
            ))}
          </div>}
    </div>
  );
}
