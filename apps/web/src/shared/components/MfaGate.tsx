import { useCallback, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { MfaChallenge } from "@identity/presentation/MfaChallenge";

type GateState = "loading" | "error" | "need" | "ok";

// Gate de MFA: si el usuario tiene un factor verificado pero la sesión está en AAL1, bloquea con el challenge.
// FAIL-CLOSED (seguridad por defecto): mientras verifica o ante error NO deja pasar; solo pasa con AAL confirmado.
export function MfaGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [state, setState] = useState<GateState>("loading");

  const check = useCallback(() => {
    setState("loading");
    supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      .then(({ data, error }) => {
        if (error || !data) { setState("error"); return; }
        setState(data.currentLevel === "aal1" && data.nextLevel === "aal2" ? "need" : "ok");
      })
      .catch(() => setState("error"));
  }, []);
  useEffect(() => { check(); }, [check]);

  if (state === "need") return <MfaChallenge onVerified={check} />;
  if (state === "ok") return <>{children}</>;
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-4 text-center">
        <p className="font-body text-sm text-muted-foreground">
          {state === "error" ? t("mfaGateError") : t("loading")}
        </p>
        {state === "error" && (
          <div className="space-y-2">
            <button type="button" onClick={check}
              className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">{t("retry")}</button>
            <button type="button" onClick={() => void supabase.auth.signOut()}
              className="w-full text-xs text-muted-foreground">{t("logout")}</button>
          </div>
        )}
      </div>
    </main>
  );
}
