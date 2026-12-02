import { Video } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Link de reunión + botón "Generar" (Jitsi: sala aleatoria, sin cuenta ni API — funciona siempre).
export function MeetingLinkSection({ value, invalid, onChange }: { value: string; invalid: boolean; onChange: (v: string) => void }) {
  const { t, locale } = useI18n(); const es = locale === "es";
  const fld = "w-full rounded-lg border bg-background p-2 text-sm";
  const base = (import.meta.env as Record<string, string | undefined>).VITE_JITSI_DOMAIN || "meet.jit.si";
  const gen = () => { const r = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 14); onChange(`https://${base}/nucleo-${r}`); };
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{t("agendaMeetingLink")}</span>
      <div className="flex gap-2">
        <input type="url" inputMode="url" value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={t("agendaMeetingLinkPlaceholder")} className={`${fld} ${invalid ? "border-destructive" : "border-border"}`} />
        <button type="button" onClick={gen} title={es ? "Generar enlace (Jitsi)" : "Generate link (Jitsi)"} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-secondary px-3 text-xs font-bold text-foreground hover:bg-background"><Video className="h-4 w-4" />{es ? "Generar" : "Generate"}</button>
      </div>
      {invalid && <span className="mt-1 block text-xs text-destructive">{t("agendaMeetingLinkInvalid")}</span>}
    </label>
  );
}
