import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useToast } from "@shared/providers/toast-context";
import { useLandingLegal } from "@landing/application/useLandingLegal.hook";
import { supabaseLandingLegalRepository } from "@landing/infrastructure/supabase-landing-legal.repository";
import { LegalPolicyField } from "@landing/presentation/legal/LegalPolicyField";
import { CustomLegalTermsSection } from "@landing/presentation/legal/CustomLegalTermsSection";
import type { LegalKey, LegalPolicies } from "@landing/domain/legal.types";

export const Route = createFileRoute("/_authenticated/settings/landing/legal")({ component: Page });

const EMPTY: LegalPolicies = { termsEs: "", termsEn: "", termsActive: true, privacyEs: "", privacyEn: "", privacyActive: true, dataEs: "", dataEn: "", dataActive: true, refundEs: "", refundEn: "", refundActive: true };
type F = { key: LegalKey; label: string; esK: keyof LegalPolicies; enK: keyof LegalPolicies; actK: keyof LegalPolicies };

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess(); const toast = useToast();
  const m = useLandingLegal(supabaseLandingLegalRepository);
  const [draft, setDraft] = useState<LegalPolicies>(EMPTY);
  useEffect(() => { if (m.policies) setDraft(m.policies); }, [m.policies]);
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  const set = (p: Partial<LegalPolicies>) => setDraft((d) => ({ ...d, ...p }));
  async function save() { const r = await m.save(draft); if (r.ok) toast.success(t("saved")); else toast.error(r.error); }
  const fields: F[] = [
    { key: "terms", label: t("legalTerms"), esK: "termsEs", enK: "termsEn", actK: "termsActive" },
    { key: "privacy", label: t("legalPrivacy"), esK: "privacyEs", enK: "privacyEn", actK: "privacyActive" },
    { key: "data", label: t("legalData"), esK: "dataEs", enK: "dataEn", actK: "dataActive" },
    { key: "refund", label: t("legalRefund"), esK: "refundEs", enK: "refundEn", actK: "refundActive" },
  ];
  return (
    <div className="space-y-4 p-4 md:p-8">
      <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landing")} · {t("landingLegal")}</h1>
      <p className="text-sm text-muted-foreground">{t("legalIntro")}</p>
      {fields.map((f) => (
        <LegalPolicyField key={f.key} policyKey={f.key} label={f.label}
          es={draft[f.esK] as string} en={draft[f.enK] as string} active={draft[f.actK] as boolean}
          onEs={(v) => set({ [f.esK]: v })} onEn={(v) => set({ [f.enK]: v })} onActive={(v) => set({ [f.actK]: v })} />
      ))}
      <button type="button" disabled={m.saving} onClick={() => void save()}
        className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{m.saving ? t("sending") : t("save")}</button>
      <CustomLegalTermsSection />
    </div>
  );
}
