// DIR-4b · Ruta de la sala del tenant: /directorio/sala/$dealId (bajo el chrome _authenticated).
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { DIR_ROOM_COPY } from "@directorio-public/data/directorio-room.copy";
import { DealRoom } from "@directorio-public/presentation/DealRoom";
import { useDeal } from "@directorio-public/presentation/useDeal.hook";

export const Route = createFileRoute("/_authenticated/directorio/sala/$dealId")({ component: TenantSalaPage });

function TenantSalaPage() {
  const { dealId } = Route.useParams();
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  const c = DIR_ROOM_COPY[lang];
  const { deal, loading, reload } = useDeal(dealId);
  if (loading) return <p className="p-8 text-sm text-muted-foreground">{c.loading}</p>;
  return deal ? <DealRoom lang={lang} side="tenant" deal={deal} onChanged={() => void reload()} /> : <p className="p-8 text-sm text-muted-foreground">{c.notFound}</p>;
}
