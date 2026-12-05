import { BilingualField } from "@shared/components/BilingualField";
import { useI18n } from "@shared/i18n";
import type { FSectionProps } from "@landing/presentation/faq-modal.hooks";

export function FaqBasicInfoSection({ form, set }: FSectionProps) {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      <BilingualField label={t("question")} es={form.question} en={form.questionEn} onEs={(v) => set("question", v)} onEn={(v) => set("questionEn", v)} />
      <BilingualField label={t("answer")} es={form.answer} en={form.answerEn} onEs={(v) => set("answer", v)} onEn={(v) => set("answerEn", v)} multiline rows={4} />
    </div>
  );
}
