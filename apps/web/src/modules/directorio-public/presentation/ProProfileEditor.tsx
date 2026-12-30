import { useProProfileEdit } from "@directorio-public/presentation/useProProfileEdit.hook";
import { ProOnboardingForm } from "@directorio-public/presentation/ProOnboardingForm";
import { ProAvatarField } from "@directorio-public/presentation/ProAvatarField";
import { ProRateEditor } from "@directorio-public/presentation/ProRateEditor";
import { ProAvailabilityEditor } from "@directorio-public/presentation/ProAvailabilityEditor";
import { ProProjectsEditor } from "@directorio-public/presentation/ProProjectsEditor";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R17/R18 · Editor de la ficha propia del pro: foto (sube+persiste al instante, recarga sin cerrar) + el
// formulario del onboarding (sin header) precargado. onDone cierra tras guardar; onReload refresca la foto.
export function ProProfileEditor({ lang, c, avatarUrl, onDone, onReload }: {
  lang: DirLang; c: ProPortalCopy; avatarUrl: string; onDone: () => void; onReload: () => void;
}) {
  const { form, cats, set, submit, busy, err } = useProProfileEdit(onDone);
  return (
    <div className="space-y-4">
      <ProAvatarField url={avatarUrl} c={c} onSaved={onReload} />
      <ProOnboardingForm c={DIR_COPY[lang]} form={form} set={set} cats={cats} busy={busy} err={err}
        onSubmit={submit} lang={lang} hideHeader submitLabel={c.saveProfile} wide />
      <ProRateEditor c={c} onReload={onReload} />
      <ProAvailabilityEditor lang={lang} onReload={onReload} />
      <ProProjectsEditor lang={lang} />
    </div>
  );
}
