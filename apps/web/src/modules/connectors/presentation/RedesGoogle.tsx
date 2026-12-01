import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useRedesOverview } from "@connectors/application/useRedesOverview.hook";
import { useBackupBrowser } from "@connectors/application/useBackupBrowser.hook";
import { RedesSurfaceRows } from "@connectors/presentation/RedesSurfaceRows";

type Surface = { entity: string; nameKey: TranslationKey; slug: string };
// Logo oficial por superficie (simple-icons); cae a nada si el slug no existe (p.ej. contactos).
const SURFACES: Surface[] = [
  { entity: "gmail.messages", nameKey: "redesGmail", slug: "gmail" },
  { entity: "drive.files", nameKey: "redesDrive", slug: "googledrive" },
  { entity: "sheets.values", nameKey: "redesSheets", slug: "googlesheets" },
  { entity: "people.connections", nameKey: "redesContacts", slug: "googlecontacts" },
  { entity: "calendar.events", nameKey: "redesCalendar", slug: "googlecalendar" },
];

export function RedesGoogle({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const { counts, connected, loading } = useRedesOverview();
  const backup = useBackupBrowser("google_workspace");
  const [surface, setSurface] = useState<string>("");
  if (!loading && !connected) return <div className="rounded-lg border border-border bg-card p-8 text-center"><p className="text-sm text-muted-foreground">{t("redesConnectHint")}</p></div>;
  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" />{t("navRedes")}</button>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {SURFACES.map((s) => (
          <button key={s.entity} type="button" onClick={() => setSurface(surface === s.entity ? "" : s.entity)} className={`rounded-xl border bg-card p-4 text-left transition ${surface === s.entity ? "border-primary ring-1 ring-primary" : "border-border hover:bg-secondary"}`}>
            <img src={`https://cdn.simpleicons.org/${s.slug}`} alt="" className="h-6 w-6" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            <p className="mt-2 font-display text-2xl font-bold text-foreground">{loading ? "…" : (counts[s.entity] ?? 0)}</p>
            <p className="text-sm text-muted-foreground">{t(s.nameKey)}</p>
          </button>
        ))}
      </div>
      {surface && <RedesSurfaceRows entity={surface} records={backup.byEntity[surface] ?? []} loading={backup.loading} error={backup.error} />}
    </div>
  );
}
