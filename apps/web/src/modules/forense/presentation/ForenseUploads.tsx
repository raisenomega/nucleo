import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, Upload } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { useForenseUploads } from "@forense/presentation/forense-uploads";
import { ForenseUploadRow } from "@forense/presentation/ForenseUploadRow";

// FF-8b · Panel de subidas de respaldo en el chip Fuentes: el tenant aporta planillas/documentos.
// AV global los escanea (trigger bucket-agnóstico). Gated por add-on activo.
export function ForenseUploads({ active }: { active: boolean }) {
  const { t } = useI18n();
  const { tenantId } = useBrand();
  const ref = useRef<HTMLInputElement>(null);
  const { items, loading, busy, upload, remove, open } = useForenseUploads(tenantId);
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <h3 className="text-base font-bold text-foreground">{t("forenseUpTitle")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t("forenseUpIntro")}</p>
      </div>
      {!active ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{t("forenseUpLocked")}</span>
          <Link to="/planes" className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{t("forenseValueUnlock")}</Link>
        </div>
      ) : (
        <>
          <input ref={ref} type="file" multiple className="hidden" onChange={(e) => { void upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
          <button type="button" disabled={busy} onClick={() => ref.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            <Upload className="h-4 w-4" /> {busy ? t("forenseUpBusy") : t("forenseUpBtn")}
          </button>
          <p className="text-xs text-muted-foreground">{t("forenseUpAv")}</p>
          {!loading && items.length === 0 && <p className="text-sm text-muted-foreground">{t("forenseUpEmpty")}</p>}
          <div className="space-y-2">
            {items.map((u) => <ForenseUploadRow key={u.id} u={u} onOpen={() => void open(u)} onRemove={() => void remove(u)} />)}
          </div>
        </>
      )}
    </div>
  );
}
