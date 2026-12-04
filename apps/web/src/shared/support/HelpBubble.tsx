import { useI18n } from "@shared/i18n";

// Burbuja de una respuesta del hilo. dev = equipo de desarrollo (derecha), tenant = cliente (izquierda).
export function HelpBubble({ role, body, at }: { role: "tenant" | "dev"; body: string; at?: string }) {
  const { t } = useI18n();
  const dev = role === "dev";
  return (
    <div className={`max-w-[85%] rounded-lg px-3 py-2 ${dev ? "self-end bg-primary/10" : "self-start bg-secondary"}`}>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-accent">{t(dev ? "hcRoleDev" : "hcRoleTenant")}</span>
        {at ? <span className="text-[10px] text-muted-foreground">{at}</span> : null}
      </div>
      <p className="whitespace-pre-wrap text-sm text-foreground">{body}</p>
    </div>
  );
}
