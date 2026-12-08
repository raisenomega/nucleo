import { useState } from "react";
import { Pin } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";

// Mis Novedades: solo las portadas que el usuario fijó (pin) según sus gustos. Clic en una → detalle.
export function MisNovedadesPage() {
  const { t } = useI18n();
  const { pins } = useNovedadesPins();
  const [sel, setSel] = useState<string | null>(null);
  if (!pins.length) return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-3 p-6 text-center">
      <Pin className="h-8 w-8 text-muted-foreground" />
      <p className="max-w-sm text-sm text-muted-foreground">{t("nvMyNewsEmpty")}</p>
    </div>
  );
  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="flex h-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <aside className="w-80 shrink-0 overflow-y-auto border-r border-border p-3">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvMyNews")}</p>
          {pins.includes("clima") && <ClimaWidget onOpen={() => setSel("clima")} pinKey="clima" />}
        </aside>
        <div className="flex min-h-0 flex-1 flex-col"><NovedadesStage sel={sel} onClose={() => setSel(null)} /></div>
      </div>
    </div>
  );
}
