import { useState } from "react";
import { Plus, Check, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBibliaPeticiones } from "@shared/biblia/useBibliaPeticiones.hook";

// Pestaña Peticiones: escribir peticiones de oración, marcarlas respondidas (check) y borrarlas. Persisten en DB.
export function BibliaPeticiones() {
  const { t } = useI18n();
  const { items, add, remove, setAnswered } = useBibliaPeticiones();
  const [texto, setTexto] = useState("");
  return (
    <div className="space-y-3">
      <form onSubmit={(e) => { e.preventDefault(); void add(texto); setTexto(""); }} className="flex items-center gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={t("bibliaPetPh")}
          className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
        <button type="submit" className="rounded-lg bg-primary p-1.5 text-primary-foreground" aria-label={t("bibliaPetAdd")}><Plus className="h-4 w-4" /></button>
      </form>
      {!items.length && <p className="py-8 text-center text-sm text-muted-foreground">{t("bibliaPetEmpty")}</p>}
      <div className="space-y-2">
        {items.map((p) => (
          <div key={p.id} className="flex items-start gap-2 rounded-lg border border-border bg-secondary/40 p-3">
            <button type="button" onClick={() => void setAnswered(p.id, !p.answered)} title={t("bibliaPetAnswered")} aria-pressed={p.answered}
              className={`mt-0.5 shrink-0 rounded-full border p-1 ${p.answered ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>
              <Check className="h-3 w-3" />
            </button>
            <p className={`min-w-0 flex-1 text-sm ${p.answered ? "text-muted-foreground line-through" : "text-foreground"}`}>{p.texto}</p>
            <button type="button" onClick={() => void remove(p.id)} title={t("bibliaPetRemove")} className="shrink-0 text-muted-foreground transition hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
