import { Sun, Cloud, CloudFog, CloudRain, CloudSnow, CloudLightning, type LucideIcon } from "lucide-react";
import type { TranslationKey } from "@shared/i18n";

// WMO weather_code (Open-Meteo) → icono lucide + label i18n. Buckets simples.
export function wxOf(code: number): { Icon: LucideIcon; labelKey: TranslationKey } {
  if (code === 0) return { Icon: Sun, labelKey: "nvWxClear" };
  if (code <= 3) return { Icon: Cloud, labelKey: "nvWxClouds" };
  if (code <= 48) return { Icon: CloudFog, labelKey: "nvWxFog" };
  if (code <= 67) return { Icon: CloudRain, labelKey: "nvWxRain" };
  if (code <= 77) return { Icon: CloudSnow, labelKey: "nvWxSnow" };
  if (code <= 82) return { Icon: CloudRain, labelKey: "nvWxRain" };
  return { Icon: CloudLightning, labelKey: "nvWxStorm" };
}
