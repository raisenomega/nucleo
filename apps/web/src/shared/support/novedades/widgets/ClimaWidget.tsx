import { RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useClima } from "@shared/support/novedades/widgets/useClima.hook";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";

// Portada Clima: tarjeta en vivo (temp + condición + humedad) con estados de carga y error.
export function ClimaWidget() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useClima();
  if (loading) return <div className="animate-pulse rounded-2xl border border-border bg-secondary p-6"><p className="text-sm text-muted-foreground">{t("nvWxLoading")}</p></div>;
  if (error || !data) return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvWxError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  const { Icon, labelKey } = wxOf(data.code);
  return (
    <div className="max-w-sm rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-secondary p-6">
      <div className="flex items-center gap-4">
        <Icon className="h-12 w-12 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="text-4xl font-bold text-foreground">{data.temp}°C</p>
          <p className="text-sm text-muted-foreground">{t(labelKey)} · {t("nvHumedad")} {data.humidity}%</p>
        </div>
      </div>
    </div>
  );
}
