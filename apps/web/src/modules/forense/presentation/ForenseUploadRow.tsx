import { Eye, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ForenseUpload } from "@forense/presentation/forense-uploads";

const kb = (n: number | null) => (n ? `${Math.max(1, Math.round(n / 1024))} KB` : "");

// FF-8b · Una fila de documento subido: nombre + badge de procedencia "Subido por el cliente" + fecha,
// con ver (signed URL) y borrar.
export function ForenseUploadRow({ u, onOpen, onRemove }: {
  u: ForenseUpload; onOpen: () => void; onRemove: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <div className="min-w-0">
        <div className="truncate text-sm font-bold text-foreground">{u.file_name}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{t("forenseUpBadge")}</span>
          <span className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}{u.size_bytes ? ` · ${kb(u.size_bytes)}` : ""}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" onClick={onOpen} aria-label={t("forenseUpView")} className="rounded-lg border border-border p-2 text-foreground">
          <Eye className="h-4 w-4" />
        </button>
        <button type="button" onClick={onRemove} aria-label={t("forenseUpRemove")} className="rounded-lg border border-border p-2 text-destructive">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
