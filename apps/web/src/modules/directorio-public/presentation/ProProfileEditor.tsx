import { useProProfileEdit } from "@directorio-public/presentation/useProProfileEdit.hook";
import { ProOnboardingForm } from "@directorio-public/presentation/ProOnboardingForm";
import { ProAvatarField } from "@directorio-public/presentation/ProAvatarField";
import { ProRateEditor } from "@directorio-public/presentation/ProRateEditor";
import { ProAvailabilityEditor } from "@directorio-public/presentation/ProAvailabilityEditor";
import { ProProjectsEditor } from "@directorio-public/presentation/ProProjectsEditor";
import { ProCertificationsEditor } from "@directorio-public/presentation/ProCertificationsEditor";
import { ProTaxZonesEditor } from "@directorio-public/presentation/ProTaxZonesEditor";
import { ProCategoryProposal } from "@directorio-public/presentation/ProCategoryProposal";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R17/R27 · Editor de la ficha propia del pro. Un ÚNICO "Guardar cambios" al final persiste todo (ficha +
// tarifa + disponibilidad); la foto sube al instante (aparte) y los proyectos se agregan/eliminan como lista.
export function ProProfileEditor({ lang, c, avatarUrl, onDone, onReload }: {
  lang: DirLang; c: ProPortalCopy; avatarUrl: string; onDone: () => void; onReload: () => void;
}) {
  const { form, cats, set, submit, busy, err, rate, avail } = useProProfileEdit(onDone);
  return (
    <div className="space-y-4">
      <ProAvatarField url={avatarUrl} c={c} onSaved={onReload} />
      <ProOnboardingForm c={DIR_COPY[lang]} form={form} set={set} cats={cats} busy={busy} err={null}
        onSubmit={submit} lang={lang} hideHeader wide hideSubmit />
      <ProTaxZonesEditor form={form} set={set} c={c} />
      <ProCategoryProposal c={c} />
      <ProRateEditor c={c} rate={rate} />
      <ProAvailabilityEditor lang={lang} avail={avail} />
      <ProProjectsEditor lang={lang} />
      <ProCertificationsEditor lang={lang} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="button" onClick={() => void submit()} disabled={busy}
        className="w-full rounded-lg bg-primary p-3 font-bold text-primary-foreground disabled:opacity-50">
        {busy ? "…" : c.saveProfile}</button>
    </div>
  );
}
