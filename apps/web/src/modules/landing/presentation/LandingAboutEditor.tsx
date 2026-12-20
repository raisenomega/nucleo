import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { BilingualField } from "@shared/components/BilingualField";
import { ImageUploadWithCrop } from "@shared/components/ImageUploadWithCrop";
import type { LandingAbout } from "@landing/domain/landing-about.types";

// Editor "Quiénes somos": título + texto bilingües (ES/EN) + foto cuadrada. Reusa BilingualField e
// ImageUploadWithCrop (mismo patrón que el editor de config/hero). El draft local se guarda al apretar Guardar.
export function LandingAboutEditor({ value, saving, onSave }: { value: LandingAbout; saving: boolean; onSave: (a: LandingAbout) => void }) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<LandingAbout>(value);
  useEffect(() => { setDraft(value); }, [value]);
  const set = (p: Partial<LandingAbout>) => setDraft((d) => ({ ...d, ...p }));
  return (
    <div className="max-w-3xl space-y-4 rounded-lg border border-border p-4">
      <BilingualField label={t("aboutTitleField")} es={draft.titleEs} en={draft.titleEn} onEs={(v) => set({ titleEs: v })} onEn={(v) => set({ titleEn: v })} />
      <BilingualField label={t("aboutTextField")} multiline rows={5} es={draft.textEs} en={draft.textEn} onEs={(v) => set({ textEs: v })} onEn={(v) => set({ textEn: v })} />
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">{t("aboutImageField")}</label>
        <ImageUploadWithCrop entityType="about" aspectRatio={1} value={draft.imageUrl} onUploaded={(u) => set({ imageUrl: u })} />
      </div>
      <button type="button" disabled={saving} onClick={() => onSave(draft)}
        className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{saving ? t("sending") : t("save")}</button>
    </div>
  );
}
