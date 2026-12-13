import { Link } from "@tanstack/react-router";
import { ShieldCheck, FileText, Search, BellRing } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Teaser/upsell honesto del Optimizer Fiscal Forense cuando el add-on NO está activo.
// No miente: explica qué haría y lleva a Planes. El aviso de cumplimiento (gratis) llega en FF-3.
export function ForenseTeaser() {
  const { t } = useI18n();
  const bullets = [
    { icon: FileText, text: t("forenseB1") },
    { icon: Search, text: t("forenseB2") },
    { icon: BellRing, text: t("forenseB3") },
  ];
  return (
    <div className="max-w-2xl space-y-5 rounded-2xl border border-border bg-card p-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-foreground">
        <ShieldCheck className="h-4 w-4 text-primary" /> {t("forenseTag")}
      </span>
      <h2 className="font-display text-xl font-bold text-foreground">{t("forenseHeadline")}</h2>
      <p className="text-sm text-muted-foreground">{t("forenseIntro")}</p>
      <ul className="space-y-2">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-foreground">
            <b.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {b.text}
          </li>
        ))}
      </ul>
      <Link to="/planes" className="inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
        {t("forenseCta")}
      </Link>
      <p className="text-xs text-muted-foreground">{t("forenseNote")}</p>
    </div>
  );
}
