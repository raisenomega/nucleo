import { Droplets, MapPin, RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useClimaLive } from "@shared/support/novedades/widgets/useClimaLive.hook";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";

// Portada Clima estilo Windows: fondo en vivo (cielo de día / noche), temp real, condición, humedad y
// ubicación real. Con pinKey muestra el pin (card de portadas); sin él (detalle) no se repite.
export function ClimaWidget({ onOpen, pinKey }: { onOpen?: () => void; pinKey?: string }) {
  const { t } = useI18n();
  const { geo, data, loading, error, reload } = useClimaLive();
  if (loading) return <div className="h-40 animate-pulse rounded-2xl bg-secondary" />;
  if (error || !data) return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvWxError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  const { Icon, labelKey } = wxOf(data.code, data.isDay);
  const sky = data.isDay ? "from-sky-400 via-sky-500 to-blue-600" : "from-slate-800 via-slate-900 to-slate-950";
  return (
    <div className="relative">
      {pinKey && <NovedadesPinButton pinKey={pinKey} />}
      <button type="button" onClick={onOpen} className={`block w-full rounded-2xl bg-gradient-to-br ${sky} p-5 text-left text-white shadow-lg transition hover:brightness-105`}>
        <div className="flex items-center gap-1.5 text-sm font-semibold"><MapPin className="h-4 w-4 shrink-0" />{geo.city || t("nvMiUbicacion")}</div>
        <div className="mt-3 flex items-center gap-3">
          <Icon className="h-14 w-14 shrink-0" strokeWidth={1.5} />
          <p className="text-6xl font-bold leading-none tracking-tight">{data.temp}<span className="align-top text-2xl font-semibold">°F</span></p>
        </div>
        <p className="mt-3 text-base font-medium">{t(labelKey)}</p>
        <div className="mt-1 flex items-center gap-1.5 text-sm text-white/90"><Droplets className="h-4 w-4 shrink-0" />{t("nvHumedad")} {data.humidity}%</div>
        <span className="mt-4 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">{t("nvVerPronostico")}</span>
      </button>
    </div>
  );
}
