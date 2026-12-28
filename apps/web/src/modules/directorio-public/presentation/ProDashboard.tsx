import { useState } from "react";
import { Inbox, User, Eye } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import { ProActionCard } from "@directorio-public/presentation/ProActionCard";
import { ProDashboardModals, type ProModal } from "@directorio-public/presentation/ProDashboardModals";
import type { MyProfessional } from "@shared/directorio/professional.types";

// DIR-R4 · Portal del pro en UNA sola pantalla: saludo + 3 cards (estilo tarjeta del tenant) clickeables que
// abren su detalle en modal (ScreenModal "que sube"), sin navegar. Reemplaza los <Link> a páginas aparte.
export function ProDashboard({ ficha }: { ficha: MyProfessional }) {
  const lang = currentLang() === "en" ? "en" : "es";
  const c = PRO_PORTAL_COPY[lang];
  const { rows } = useProRequests();
  const nuevas = rows.filter((r) => r.status === "new" || r.status === "viewed").length;
  const propuestas = rows.filter((r) => r.status === "proposed").length;
  const [modal, setModal] = useState<ProModal | null>(null);
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-8">
      <h1 className="font-display text-2xl font-bold text-foreground">{c.dashHi} {ficha.displayName}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{c.dashActive}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <ProActionCard icon={<Inbox className="h-5 w-5" />} title={c.navRequests}
          subtitle={`${propuestas} ${c.dashProposed.toLowerCase()}`} metric={nuevas > 0 ? String(nuevas) : undefined}
          onClick={() => setModal("requests")} />
        <ProActionCard icon={<User className="h-5 w-5" />} title={c.navCard}
          subtitle={ficha.specialty || c.dashCardSub} onClick={() => setModal("card")} />
        <ProActionCard icon={<Eye className="h-5 w-5" />} title={c.navProfile}
          subtitle={c.dashActiveTag} onClick={() => setModal("profile")} />
      </div>
      {modal && <ProDashboardModals which={modal} lang={lang} c={c} onClose={() => setModal(null)} onOpen={setModal} />}
    </div>
  );
}
