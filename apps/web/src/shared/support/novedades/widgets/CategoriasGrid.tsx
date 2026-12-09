import { Trophy, LineChart, Cpu, Clapperboard, FlaskConical, HeartPulse, Palette, Plane } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";

// Las demás categorías del Hub (esqueleto nombrado para lo próximo). Mismo estilo/tamaño que las miniaturas;
// cada una será un widget en vivo más adelante.
const CATS: { key: TranslationKey; Icon: typeof Trophy }[] = [
  { key: "nvCatDeportes", Icon: Trophy }, { key: "nvCatFinanzas", Icon: LineChart },
  { key: "nvCatTecnologia", Icon: Cpu }, { key: "nvCatEntretenimiento", Icon: Clapperboard },
  { key: "nvCatCiencia", Icon: FlaskConical }, { key: "nvCatSalud", Icon: HeartPulse },
  { key: "nvCatCultura", Icon: Palette }, { key: "nvCatViajes", Icon: Plane },
];

export function CategoriasGrid() {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-4 gap-2">
      {CATS.map(({ key, Icon }) => (
        <div key={key} className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary p-2 text-center">
          <Icon className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold text-foreground">{t(key)}</span>
          <span className="text-[10px] text-muted-foreground">{t("nvSoon")}</span>
        </div>
      ))}
    </div>
  );
}
