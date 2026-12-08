import { useI18n } from "@shared/i18n";
import { useGeo } from "@shared/support/novedades/widgets/useGeo.hook";
import { useClima } from "@shared/support/novedades/widgets/useClima.hook";

// Compone geolocalización + clima para los widgets de clima (tarjeta y pronóstico).
export function useClimaLive() {
  const { locale } = useI18n();
  const geo = useGeo(locale);
  const clima = useClima(geo.lat, geo.lon);
  return { geo, ...clima };
}
