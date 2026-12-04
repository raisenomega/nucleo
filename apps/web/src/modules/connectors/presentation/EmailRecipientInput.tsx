import { useState } from "react";
import { useRecipientSuggest } from "@connectors/application/useRecipientSuggest.hook";
import { supabaseLeadsLiteRepository } from "@agenda/infrastructure/supabase-leads-lite.repository";

// Campo de destinatarios con autocompletado de contactos del tenant (Para/Cc/Cco). Multi-destinatario: sugiere y
// reemplaza el ÚLTIMO token (lo que se está tecleando) separado por comas; al elegir, inserta el email y "", "".
export function EmailRecipientInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className: string }) {
  const { results, suggest, clear } = useRecipientSuggest(supabaseLeadsLiteRepository);
  const [open, setOpen] = useState(false);
  const lastToken = (s: string) => (s.split(",").pop() ?? "").trim();
  const onType = (v: string) => { onChange(v); suggest(lastToken(v)); setOpen(true); };
  const pick = (email: string) => {
    const parts = value.split(","); parts[parts.length - 1] = email;
    onChange(parts.map((s) => s.trim()).filter(Boolean).join(", ") + ", ");
    clear(); setOpen(false);
  };
  return (
    <div className="relative w-full">
      <input value={value} onChange={(e) => onType(e.target.value)} onFocus={() => { const t = lastToken(value); if (t) { suggest(t); setOpen(true); } }}
        onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder={placeholder} className={className} />
      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-lg">
          {results.map((l) => (
            <button key={l.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(l.email)}
              className="block w-full truncate rounded px-3 py-1.5 text-left text-sm hover:bg-secondary">
              <b className="text-foreground">{l.name}</b> <span className="text-muted-foreground">· {l.email}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
