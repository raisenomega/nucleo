import { Link } from "@tanstack/react-router";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import type { MyProfessional } from "@shared/directorio/professional.types";

const TILE = "rounded-xl bg-secondary/50 p-4";

// DIR-R3 · Dashboard cohesivo del profesional activo (landing del portal): saludo + stat tiles derivados del
// inbox (sin data nueva) + accesos rápidos. Para pending/rejected se sigue mostrando el mensaje de estado.
export function ProDashboard({ ficha }: { ficha: MyProfessional }) {
  const c = PRO_PORTAL_COPY[currentLang() === "en" ? "en" : "es"];
  const { rows } = useProRequests();
  const nuevas = rows.filter((r) => r.status === "new" || r.status === "viewed").length;
  const propuestas = rows.filter((r) => r.status === "proposed").length;
  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-8">
      <h1 className="font-display text-2xl font-bold">{c.dashHi} {ficha.displayName}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{c.dashActive}</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className={TILE}><p className="font-display text-2xl font-bold">{nuevas}</p><p className="text-xs text-muted-foreground">{c.dashNew}</p></div>
        <div className={TILE}><p className="font-display text-2xl font-bold">{propuestas}</p><p className="text-xs text-muted-foreground">{c.dashProposed}</p></div>
        <div className={TILE}><p className="font-display text-sm font-bold text-foreground">{c.dashActiveTag}</p><p className="text-xs text-muted-foreground">{c.dashProfile}</p></div>
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link to="/pro/solicitudes" className="flex-1 rounded-lg bg-primary p-3 text-center text-sm font-bold text-primary-foreground">{c.dashGoRequests}</Link>
        <Link to="/pro/perfil" className="flex-1 rounded-lg bg-secondary p-3 text-center text-sm font-bold text-foreground">{c.dashGoProfile}</Link>
      </div>
    </div>
  );
}
