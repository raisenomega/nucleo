import { useState } from "react";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import { useMyProfileView } from "@directorio-public/presentation/useMyProfileView.hook";
import { ProStatTiles } from "@directorio-public/presentation/ProStatTiles";
import { ProfessionalCard } from "@directorio-public/presentation/ProfessionalCard";
import { ProInbox } from "@directorio-public/presentation/ProInbox";
import { ProDeals } from "@directorio-public/presentation/ProDeals";
import { ProProfileModal } from "@directorio-public/presentation/ProProfileModal";
import type { MyProfessional } from "@shared/directorio/professional.types";

const H = "mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground";

// DIR-R5 · Panel del pro extremo a extremo (como el dashboard del tenant): saludo + KPIs + 2 columnas inline
// (Mi tarjeta a la izquierda · Solicitudes al lado), sin modales ni márgenes centrados. "Ver perfil" → modal que sube.
export function ProDashboard({ ficha }: { ficha: MyProfessional }) {
  const lang = currentLang() === "en" ? "en" : "es";
  const c = PRO_PORTAL_COPY[lang];
  const { rows } = useProRequests();
  const { pro } = useMyProfileView();
  const nuevas = rows.filter((r) => r.status === "new" || r.status === "viewed").length;
  const propuestas = rows.filter((r) => r.status === "proposed").length;
  const adjudicados = rows.filter((r) => r.status === "awarded").length;
  const rechazados = rows.filter((r) => r.status === "declined").length;
  const [perfil, setPerfil] = useState(false);
  return (
    <div className="w-full p-4 md:p-6 lg:p-8">
      <h1 className="font-display text-2xl font-bold text-foreground">{c.dashWelcome} {ficha.displayName}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{c.dashActive}</p>
      <ProStatTiles nuevas={nuevas} propuestas={propuestas} adjudicados={adjudicados} rechazados={rechazados} c={c} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
        <aside className="lg:col-span-1">
          <h2 className={H}>{c.navCard}</h2>
          {pro ? <ProfessionalCard lang={lang} p={pro} onView={() => setPerfil(true)} /> : <p className="text-sm text-muted-foreground">{c.noProfile}</p>}
        </aside>
        <section className="lg:col-span-2">
          <h2 className={H}>{c.navRequests}</h2>
          <ProInbox c={c} embedded />
        </section>
      </div>
      <ProDeals lang={lang} />
      {perfil && pro && <ProProfileModal lang={lang} c={c} pro={pro} onClose={() => setPerfil(false)} />}
    </div>
  );
}
