import { currentLang } from "@shared/seo/lang";
import { DIR_COPY } from "@directorio-public/data/copy";
import type { DirLang } from "@directorio-public/data/copy";
import type { MyProfessional } from "@shared/directorio/professional.types";
import { ProAuthGuard } from "@directorio-public/presentation/ProAuthGuard";
import { ProShell } from "@directorio-public/presentation/ProShell";
import { ProDashboard } from "@directorio-public/presentation/ProDashboard";
import { ProOnboardingForm } from "@directorio-public/presentation/ProOnboardingForm";
import { useProOnboarding } from "@directorio-public/presentation/useProOnboarding.hook";

type Copy = (typeof DIR_COPY)[DirLang];
const WRAP = "flex min-h-screen items-center justify-center bg-background p-4 text-foreground";

// DIR-1d · Conector del onboarding. El guard de sesión vive en ProAuthGuard (robusto/bfcache-safe).
export function ProOnboarding() {
  return <ProAuthGuard require="session"><ProOnboardingInner /></ProAuthGuard>;
}

function ProOnboardingInner() {
  const lang = currentLang() === "en" ? "en" : "es";
  const c = DIR_COPY[lang];
  const { loading, ficha, cats, form, set, submit, busy, err } = useProOnboarding();
  const title = ficha?.displayName || c.srcDirectorio;
  const inner = loading ? (
    <main className={WRAP}><p className="text-sm text-muted-foreground">{c.onbLoading}</p></main>
  ) : ficha ? (
    <ProStatusCard c={c} ficha={ficha} />
  ) : (
    <main className={WRAP}><ProOnboardingForm c={c} form={form} set={set} cats={cats} busy={busy} err={err} onSubmit={submit} lang={lang} /></main>
  );
  return <ProShell title={title}>{inner}</ProShell>;
}

// DIR-R3 · activo → dashboard cohesivo (ProDashboard). pending/rejected → mensaje de estado centrado.
function ProStatusCard({ c, ficha }: { c: Copy; ficha: MyProfessional }) {
  if (ficha.status === "active") return <ProDashboard ficha={ficha} />;
  const rejected = ficha.status === "rejected";
  const title = rejected ? c.onbRejectedTitle : c.onbPendingTitle;
  const body = rejected ? c.onbRejected : c.onbPending;
  return (
    <main className={WRAP}>
      <div className="w-full max-w-sm space-y-2 text-center">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
    </main>
  );
}
