import { useState } from "react";
import { Search, X } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Barra de búsqueda del correo (R4): envía la consulta al servidor (Enter o lupa); X limpia y vuelve a la carpeta.
export function MailSearch({ onSearch, onClear }: { onSearch: (q: string) => void; onClear: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [q, setQ] = useState("");
  const submit = () => { const t = q.trim(); if (t) onSearch(t); };
  const clear = () => { setQ(""); onClear(); };
  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1">
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        value={q} onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
        placeholder={es ? "Buscar correos…" : "Search mail…"}
        className="w-40 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground md:w-56"
      />
      {q && <button type="button" onClick={clear} aria-label={es ? "Limpiar" : "Clear"} className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
    </div>
  );
}
