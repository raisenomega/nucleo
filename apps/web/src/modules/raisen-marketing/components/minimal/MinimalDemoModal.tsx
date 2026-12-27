import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";
import { X, ArrowUpRight, Loader2, CheckCircle } from "lucide-react";
import { submitLead } from "@raisen-marketing/infrastructure/marketing-lead-form.repository";
import type { Lang } from "@raisen-marketing/data/copy";

const schema = z.object({ name: z.string().min(2), email: z.string().email() });

// Modal "Solicita demo": cerrado por default, se abre desde el hero y el footer. Campos + enviar + pantalla
// de éxito. REUSA submitLead → RPC _marketing_create_lead (cae en el pipeline de leads del Super Admin).
export function MinimalDemoModal({ open, onClose, lang }: { open: boolean; onClose: () => void; lang: Lang }) {
  const es = lang === "es";
  const [f, setF] = useState({ name: "", email: "", company: "", phone: "", website: "" });
  const [st, setSt] = useState<"idle" | "sending" | "ok" | "error">("idle");
  useEffect(() => {
    if (!open) return;
    setF({ name: "", email: "", company: "", phone: "", website: "" }); // reset limpio en cada apertura
    setSt("idle");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  const on = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.website) return; // honeypot
    if (!schema.safeParse(f).success) return setSt("error");
    setSt("sending");
    const r = await submitLead({ customerName: f.name, customerEmail: f.email, customerPhone: f.phone, company: f.company, message: "", leadType: "business", lang });
    setSt(r.ok ? "ok" : "error");
  };
  const input = "w-full rounded-lg border border-border bg-transparent px-4 py-3 text-base text-foreground placeholder:opacity-50 focus:border-foreground focus:outline-none";
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label={es ? "Cerrar" : "Close"} className="absolute right-5 top-5 text-muted-foreground transition-colors hover:text-foreground"><X size={20} /></button>
        {st === "ok" ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <CheckCircle size={44} className="text-foreground" />
            <p className="text-lg font-medium text-foreground">{es ? "Gracias. Te contactamos pronto." : "Thanks. We'll reach out soon."}</p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{es ? "Solicita tu demo" : "Request your demo"}</h2>
            <p className="mt-2 text-muted-foreground">{es ? "Déjanos tus datos y coordinamos una demo." : "Leave your details and we'll set up a demo."}</p>
            <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
              <input className={input} placeholder={es ? "Nombre" : "Name"} value={f.name} onChange={on("name")} />
              <input className={input} type="email" placeholder="Email" value={f.email} onChange={on("email")} />
              <input className={input} placeholder={es ? "Negocio" : "Business"} value={f.company} onChange={on("company")} />
              <input className={input} placeholder={es ? "Teléfono" : "Phone"} value={f.phone} onChange={on("phone")} />
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={on("website")} />
              {st === "error" && <p className="text-sm text-destructive">{es ? "Revisa tus datos." : "Check your details."}</p>}
              <button type="submit" disabled={st === "sending"} className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-3 text-base font-semibold text-background transition-opacity hover:opacity-80 disabled:opacity-50">
                {st === "sending" ? <Loader2 size={18} className="animate-spin" /> : null}{es ? "Enviar" : "Send"}<ArrowUpRight size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
