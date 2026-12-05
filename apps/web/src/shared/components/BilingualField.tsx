import { useI18n } from "@shared/i18n";

// Campo bilingüe estándar de la plataforma: ES | EN lado a lado (una fila en desktop, apilado en móvil).
// El EN cae a ES en la web pública si queda vacío (fallback en los RPC). Reusado por TODOS los editores de landing.
export function BilingualField({ label, es, en, onEs, onEn, multiline = false, rows = 3 }: {
  label: string; es: string; en: string; onEs: (v: string) => void; onEn: (v: string) => void; multiline?: boolean; rows?: number;
}) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="block"><span className={lbl}>{label}</span>
        {multiline
          ? <textarea value={es} onChange={(e) => onEs(e.target.value)} rows={rows} className={fld} />
          : <input value={es} onChange={(e) => onEs(e.target.value)} className={fld} />}</label>
      <label className="block"><span className={lbl}>{label} · {t("i18nFieldEn")}</span>
        {multiline
          ? <textarea value={en} onChange={(e) => onEn(e.target.value)} rows={rows} className={fld} />
          : <input value={en} onChange={(e) => onEn(e.target.value)} className={fld} />}</label>
    </div>
  );
}
