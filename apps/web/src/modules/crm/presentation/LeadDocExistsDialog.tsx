import { useI18n } from "@shared/i18n";

// Diálogo honesto anti-duplicación: el lead ya tiene una cotización/factura →
// abrir/reenviar la existente o crear una nueva (evita el duplicado por clic repetido).
export function LeadDocExistsDialog({ docLabel, number, onOpen, onCreateNew, onClose }: {
  docLabel: string; number: string | null; onOpen: () => void; onCreateNew: () => void; onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm space-y-3 rounded-xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-base font-bold text-foreground">{t("leadDocExistsTitle")}</h3>
        <p className="text-sm text-muted-foreground">{t("leadDocExistsBody", { doc: docLabel.toLowerCase(), number: number ?? "—" })}</p>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onOpen} className="rounded-lg bg-primary py-2 text-sm font-bold text-primary-foreground">{t("leadDocOpenExisting")}</button>
          <button type="button" onClick={onCreateNew} className="rounded-lg bg-secondary py-2 text-sm font-bold text-foreground">{t("leadDocCreateNew")}</button>
          <button type="button" onClick={onClose} className="text-xs text-muted-foreground">{t("cancel")}</button>
        </div>
      </div>
    </div>
  );
}
