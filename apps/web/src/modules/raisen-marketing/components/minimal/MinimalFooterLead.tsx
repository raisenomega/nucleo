import { useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";
import { ArrowUpRight, Loader2, CheckCircle } from "lucide-react";
import { submitLead } from "@raisen-marketing/infrastructure/marketing-lead-form.repository";
import type { Lang } from "@raisen-marketing/data/copy";

const schema = z.object({ name: z.string().min(2), email: z.string().email() });

// Form "Solicita demo" del footer minimal. REUSA submitLead → RPC _marketing_create_lead (validación +
// rate-limit + email al Super Admin): cae en el mismo pipeline de leads del panel. Honeypot anti-bots.
export function MinimalFooterLead({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [f, setF] = useState({ name: "", email: "", company: "", phone: "", website: "" });
  const [st, setSt] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const on = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.website) return; // honeypot
    if (!schema.safeParse(f).success) return setSt("error");
    setSt("sending");
    const r = await submitLead({ customerName: f.name, customerEmail: f.email, customerPhone: f.phone, company: f.company, message: "", leadType: "business", lang });
    setSt(r.ok ? "ok" : "error");
  };
  if (st === "ok") return <p className="mt-6 flex items-center gap-2 text-lg font-medium text-foreground"><CheckCircle size={20} />{es ? "Gracias. Te contactamos pronto." : "Thanks. We'll reach out soon."}</p>;
  const input = "w-full rounded-lg border border-border bg-transparent px-4 py-3 text-base text-foreground placeholder:opacity-50 focus:border-foreground focus:outline-none";
  return (
    <form onSubmit={submit} className="mt-6 flex max-w-md flex-col gap-3">
      <input className={input} placeholder={es ? "Nombre" : "Name"} value={f.name} onChange={on("name")} />
      <input className={input} type="email" placeholder="Email" value={f.email} onChange={on("email")} />
      <input className={input} placeholder={es ? "Negocio" : "Business"} value={f.company} onChange={on("company")} />
      <input className={input} placeholder={es ? "Teléfono" : "Phone"} value={f.phone} onChange={on("phone")} />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={on("website")} />
      {st === "error" && <p className="text-sm text-destructive">{es ? "Revisa tus datos." : "Check your details."}</p>}
      <button type="submit" disabled={st === "sending"} className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-3 text-base font-semibold text-background transition-opacity hover:opacity-80 disabled:opacity-50">
        {st === "sending" ? <Loader2 size={18} className="animate-spin" /> : null}{es ? "Solicita demo" : "Request a demo"}<ArrowUpRight size={18} />
      </button>
    </form>
  );
}
