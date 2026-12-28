import { currentLang } from "@shared/seo/lang";
import { DIR_COPY } from "@directorio-public/data/copy";
import { ProAuthGuard } from "@directorio-public/presentation/ProAuthGuard";
import { ProOnboardingForm } from "@directorio-public/presentation/ProOnboardingForm";
import { useProOnboarding } from "@directorio-public/presentation/useProOnboarding.hook";

// DIR-1d · Conector del onboarding. El guard de sesión vive en ProAuthGuard (robusto/bfcache-safe).
export function ProOnboarding() {
  return <ProAuthGuard require="session"><ProOnboardingInner /></ProAuthGuard>;
}

function ProOnboardingInner() {
  const lang = currentLang() === "en" ? "en" : "es";
  const c = DIR_COPY[lang];
  const { loading, ficha, cats, form, set, submit, busy, err } = useProOnboarding();
  const wrap = "flex min-h-screen items-center justify-center bg-background p-4 text-foreground";

  if (loading) return <main className={wrap}><p className="text-sm text-muted-foreground">{c.onbLoading}</p></main>;
  if (ficha) return (
    <main className={wrap}>
      <div className="w-full max-w-sm space-y-2 text-center">
        <h1 className="font-display text-2xl font-bold">{c.onbPendingTitle}</h1>
        <p className="text-sm text-muted-foreground">{c.onbPending}</p>
      </div>
    </main>
  );
  return (
    <main className={wrap}>
      <ProOnboardingForm c={c} form={form} set={set} cats={cats} busy={busy} err={err} onSubmit={submit} lang={lang} />
    </main>
  );
}
