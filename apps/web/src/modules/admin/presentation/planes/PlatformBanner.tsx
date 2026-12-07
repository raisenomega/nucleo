import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Chip honesto para cuentas cubiertas por la plataforma (cuentas de referencia). NO limita la vista: el
// tenant ve el dashboard completo; este banner solo aclara que la plataforma cubre el cargo. Sin marca.
export function PlatformBanner() {
  const { locale } = useI18n();
  const en = locale === "en";
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-sky-50 px-5 py-4 ring-1 ring-sky-200">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
      <p className="text-sm text-sky-900">
        <span className="font-bold">{en ? "Reference account" : "Cuenta de referencia"}</span>
        {en
          ? " — covered by the platform, no charges. This is exactly what every new business sees."
          : " — cubierta por la plataforma, sin cargos. Esto es exactamente lo que ve cada negocio nuevo."}
      </p>
    </div>
  );
}
