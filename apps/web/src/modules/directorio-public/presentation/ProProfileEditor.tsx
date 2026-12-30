import { useProProfileEdit } from "@directorio-public/presentation/useProProfileEdit.hook";
import { ProOnboardingForm } from "@directorio-public/presentation/ProOnboardingForm";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R17 · Editor de la ficha propia del pro: reusa el formulario del onboarding (sin header) precargado,
// y guarda vía update_my_professional. onSaved recarga la vista y vuelve al detalle.
export function ProProfileEditor({ lang, c, onSaved }: { lang: DirLang; c: ProPortalCopy; onSaved: () => void }) {
  const { form, cats, set, submit, busy, err } = useProProfileEdit(onSaved);
  return (
    <ProOnboardingForm c={DIR_COPY[lang]} form={form} set={set} cats={cats} busy={busy} err={err}
      onSubmit={submit} lang={lang} hideHeader submitLabel={c.saveProfile} />
  );
}
