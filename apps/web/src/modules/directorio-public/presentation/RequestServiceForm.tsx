import { useState } from "react";
import { createServiceRequest } from "@shared/directorio/directorio.requests.repository";
import { URGENCIES, validateServiceRequest } from "@shared/directorio/service-request";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";

// DIR-3a · Formulario de solicitud (tenant → profesional): tipo, detalle, teléfono, urgencia.
export function RequestServiceForm({ lang, slug }: { lang: DirLang; slug: string }) {
  const c = DIR_COPY[lang];
  const [serviceType, setServiceType] = useState("");
  const [detail, setDetail] = useState("");
  const [phone, setPhone] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [done, setDone] = useState(false);
  const valid = validateServiceRequest({ serviceType, detail });
  const submit = async () => {
    setState("sending");
    const err = await createServiceRequest({ slug, serviceType, detail, contactPhone: phone, urgency });
    if (err) setState("error"); else setDone(true);
  };
  if (done) return <p className="py-8 text-center text-foreground">{c.reqDone}</p>;
  const inp = "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground";
  const urgLabel = (u: string) => (u === "baja" ? c.urgLow : u === "alta" ? c.urgHigh : c.urgNormal);
  return (
    <div className="space-y-3">
      <input value={serviceType} onChange={(e) => setServiceType(e.target.value)} placeholder={c.reqType} className={inp} />
      <textarea value={detail} onChange={(e) => setDetail(e.target.value)} placeholder={c.reqDetail} rows={4} className={inp} />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={c.reqPhone} className={inp} />
      <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className={inp}>
        {URGENCIES.map((u) => <option key={u} value={u}>{urgLabel(u)}</option>)}
      </select>
      {state === "error" && <p className="text-sm text-red-600">{c.reqError}</p>}
      <button type="button" disabled={!valid || state === "sending"} onClick={submit}
        className="w-full rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground disabled:opacity-50">
        {state === "sending" ? c.onbLoading : c.reqSubmit}
      </button>
    </div>
  );
}
