import { useState } from "react";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import { useMyProfileView } from "@directorio-public/presentation/useMyProfileView.hook";
import { ProStatTiles } from "@directorio-public/presentation/ProStatTiles";
import { ProfessionalCard } from "@directorio-public/presentation/ProfessionalCard";
import { ProPanelNav } from "@directorio-public/presentation/ProPanelNav";
import { ProPanelOutlet, panelLabel, type PanelSection } from "@directorio-public/presentation/ProPanelOutlet";
import { ProDeals } from "@directorio-public/presentation/ProDeals";
import { ProProfileModal } from "@directorio-public/presentation/ProProfileModal";
import type { MyProfessional } from "@shared/directorio/professional.types";

const H = "mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground";

// DIR-R7 · Panel del pro master–detail: izquierda fija (Mi tarjeta + 4 botones de sección), derecha = outlet
// de renderizado (Solicitudes por defecto; Agenda/Oportunidades/Facturación/Analytics al elegir). "Ver perfil" → modal.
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
  const [section, setSection] = useState<PanelSection>("solicitudes");
  return (
    <div className="w-full p-4 md:p-6 lg:p-8">
      <h1 className="font-display text-2xl font-bold text-foreground">{c.dashWelcome} {ficha.displayName}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{c.dashActive}</p>
      <ProStatTiles nuevas={nuevas} propuestas={propuestas} adjudicados={adjudicados} rechazados={rechazados} c={c} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
        <aside className="lg:col-span-1">
          <h2 className={H}>{c.navCard}</h2>
          {pro ? <ProfessionalCard lang={lang} p={pro} onView={() => setPerfil(true)} /> : <p className="text-sm text-muted-foreground">{c.noProfile}</p>}
          <ProPanelNav active={section} onPick={setSection} c={c} />
        </aside>
        <section className="lg:col-span-2">
          <h2 className={H}>{panelLabel(section, c)}</h2>
          <ProPanelOutlet section={section} c={c} />
        </section>
      </div>
      <ProDeals lang={lang} />
      {perfil && pro && <ProProfileModal lang={lang} c={c} pro={pro} onClose={() => setPerfil(false)} />}
    </div>
  );
}
