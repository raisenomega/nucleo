// DIR-4a · "Mis solicitudes" del tenant: lista sus solicitudes y sus propuestas recibidas.
// embedded (DIR-R10): sin chrome de página (lo provee el modal grande del grid).
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { DIR_TENANT_COPY, type DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";
import { useTenantRequests } from "./useTenantRequests.hook";
import { TenantRequestCard } from "./TenantRequestCard";

const WRAP = "mx-auto w-full max-w-2xl p-4 md:p-8";

export function TenantRequests({ lang, embedded }: { lang: DirTenantLang; embedded?: boolean }) {
  const c = DIR_TENANT_COPY[lang];
  const { rows, loading, err, reload } = useTenantRequests();
  const list = loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
    : err ? <p className="text-sm text-destructive">{err}</p>
    : rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.reqEmpty}</p>
    : <ul className="space-y-3">{rows.map((r) => <TenantRequestCard key={r.id} r={r} c={c} lang={lang} onAccepted={() => void reload()} />)}</ul>;
  if (embedded) return list;
  return (
    <div className={WRAP}>
      <Link to="/directorio" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />{c.backToGrid}
      </Link>
      <h1 className="font-display text-2xl font-bold text-foreground">{c.myRequests}</h1>
      <div className="mt-6">{list}</div>
    </div>
  );
}
