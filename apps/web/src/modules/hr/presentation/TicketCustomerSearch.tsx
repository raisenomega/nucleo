import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { fetchCustomerOptions, type CustomerOption } from "@hr/infrastructure/ticket-customer-lookup";

// Buscador inteligente de cliente por nombre/email/teléfono y #orden. Al elegir, vincula el ticket.
export function TicketCustomerSearch({ value, onPick }: { value: CustomerOption | null; onPick: (c: CustomerOption | null) => void }) {
  const { t } = useI18n();
  const { session } = useSession();
  const [opts, setOpts] = useState<CustomerOption[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => { const tid = session?.tenantId; if (tid) void fetchCustomerOptions(tid).then(setOpts); }, [session?.tenantId]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return opts.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(s) || c.orders.some((o) => o.toLowerCase().includes(s))).slice(0, 6);
  }, [opts, q]);
  if (value) return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-2 text-sm">
      <span className="truncate font-bold text-foreground">{value.name || value.email}</span>
      <button type="button" onClick={() => onPick(null)} aria-label={t("cancel")} className="ml-auto text-muted-foreground"><X className="h-4 w-4" /></button>
    </div>
  );
  return (
    <div className="relative">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-2">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder={t("ticketCustomerSearch")} className="w-full bg-transparent text-sm outline-none" />
      </div>
      {open && matches.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
          {matches.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => { onPick(c); setOpen(false); setQ(""); }} className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary">
                <span className="font-bold text-foreground">{c.name || c.email}</span>
                {c.orders.length > 0 && <span className="ml-2 text-xs text-muted-foreground">#{c.orders[0]}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
