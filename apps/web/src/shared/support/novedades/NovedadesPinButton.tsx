import { Pin, PinOff } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";

// Pin transparente sobre la card. Al fijarlo, la novedad aparece en "Mis Novedades" (header). Reutilizable.
export function NovedadesPinButton({ pinKey }: { pinKey: string }) {
  const { t } = useI18n();
  const { isPinned, toggle } = useNovedadesPins();
  const on = isPinned(pinKey);
  const Icon = on ? PinOff : Pin;
  return (
    <button type="button" onClick={() => void toggle(pinKey)} title={t(on ? "nvUnpin" : "nvPin")} aria-pressed={on}
      className="absolute right-2 top-2 z-10 rounded-full bg-white/15 p-1.5 text-white backdrop-blur transition hover:bg-white/30">
      <Icon className="h-4 w-4" />
    </button>
  );
}
