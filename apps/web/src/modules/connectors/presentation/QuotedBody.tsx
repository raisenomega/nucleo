import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { splitQuote } from "@connectors/application/split-quote";

// Cuerpo de un correo con la cita anidada colapsada (estilo Gmail): muestra el texto nuevo
// y un "···" para desplegar/esconder lo citado.
export function QuotedBody({ body }: { body: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [showQuote, setShowQuote] = useState(false);
  const { text, quoted } = splitQuote(body);
  return (
    <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
      {text || (quoted ? "" : (es ? "(sin contenido)" : "(no content)"))}
      {quoted && <div className="mt-1">
        <button type="button" onClick={() => setShowQuote((v) => !v)} aria-label={es ? "Mostrar texto citado" : "Show quoted text"} className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-muted-foreground hover:bg-background">
          <MoreHorizontal className="h-4 w-4" />
        </button>
        {showQuote && <div className="mt-2 border-l-2 border-border pl-3 text-muted-foreground">{quoted}</div>}
      </div>}
    </div>
  );
}
