import { useState } from "react";
import { X, Search, Mail } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { useLeadsQuickSearch } from "@agenda/application/useLeadsQuickSearch.hook";
import { supabaseLeadsLiteRepository } from "@agenda/infrastructure/supabase-leads-lite.repository";

// Contactos desde Correo: busca leads/clientes del tenant (reusa useLeadsQuickSearch) → clic → redactar correo.
export function MailContacts({ onPick, onClose }: { onPick: (email: string) => void; onClose: () => void }) {
  const { locale } = useI18n(); const es = locale === "es"; const { session } = useSession();
  const { results, search } = useLeadsQuickSearch(supabaseLeadsLiteRepository, session?.tenantId ?? null, "");
  const [q, setQ] = useState("");
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-lg">
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold text-foreground">{es ? "Contactos" : "Contacts"}</p>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); void search(e.target.value); }} placeholder={es ? "Buscar lead o cliente…" : "Search lead or client…"} className="w-full bg-transparent p-2 text-sm text-foreground outline-none" />
        </div>
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {results.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{es ? "Escribe para buscar contactos del tenant." : "Type to search your contacts."}</p>
            : results.map((l) => (
              <button key={l.id} type="button" disabled={!l.email} onClick={() => { onPick(l.email); onClose(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-secondary disabled:opacity-50">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate"><b className="text-foreground">{l.name}</b> · {l.email || (es ? "sin email" : "no email")}</span>
                {l.source && <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground" title={es ? "Procedencia del lead" : "Lead source"}>{l.source}</span>}
              </button>
            ))}
        </div>
      </div>
    </ScreenModal>
  );
}
