// DIR-4b · Ruta de la sala del pro: /pro/sala/$dealId (bajo ProShell, gateada por sesión).
import { createFileRoute } from "@tanstack/react-router";
import { currentLang } from "@shared/seo/lang";
import { DIR_ROOM_COPY } from "@directorio-public/data/directorio-room.copy";
import { ProAuthGuard } from "@directorio-public/presentation/ProAuthGuard";
import { ProShell } from "@directorio-public/presentation/ProShell";
import { DealRoom } from "@directorio-public/presentation/DealRoom";
import { useDeal } from "@directorio-public/presentation/useDeal.hook";

export const Route = createFileRoute("/pro/sala/$dealId")({ component: ProSalaPage });

function ProSalaPage() {
  const { dealId } = Route.useParams();
  const lang = currentLang() === "en" ? "en" : "es";
  const c = DIR_ROOM_COPY[lang];
  const { deal, loading, reload } = useDeal(dealId);
  return (
    <ProAuthGuard require="session">
      <ProShell title={c.roomTitle}>
        {loading ? <p className="p-8 text-sm text-muted-foreground">{c.loading}</p>
          : deal ? <DealRoom lang={lang} side="pro" deal={deal} onChanged={() => void reload()} />
          : <p className="p-8 text-sm text-muted-foreground">{c.notFound}</p>}
      </ProShell>
    </ProAuthGuard>
  );
}
