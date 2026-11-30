import { useI18n } from "@shared/i18n";

// Banner del resultado del handshake OAuth: el callback vuelve a /settings?tab=connectors&status=&reason=. Antes esos
// params se descartaban → cualquier fallo era SILENCIOSO. Ahora se muestra el resultado honesto (con el motivo real).
export function ConnectorResultBanner({ status, connector, reason }: { status: string; connector?: string; reason?: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const ok = status === "connected"; const who = connector ?? (es ? "Conector" : "Connector");
  return (
    <div role="alert" className={`rounded-lg border p-3 text-sm text-foreground ${ok ? "border-green-600/40 bg-green-600/10" : "border-destructive/40 bg-destructive/10"}`}>
      {ok ? `✓ ${who} ${es ? "conectado." : "connected."}`
        : (es ? `No se pudo conectar ${who}.` : `Could not connect ${who}.`) + (reason ? ` (${reason})` : "")}
    </div>
  );
}
