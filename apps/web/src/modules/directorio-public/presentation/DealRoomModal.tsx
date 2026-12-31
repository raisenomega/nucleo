import { CenteredModal } from "@shared/components/CenteredModal";
import { DealRoom } from "@directorio-public/presentation/DealRoom";
import { useDeal } from "@directorio-public/presentation/useDeal.hook";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";

// DIR-4e·R2.1 · Abre la sala del deal en un modal GRANDE (sin navegar a otra página). Carga el detalle por id.
export function DealRoomModal({ lang, side, dealId, onClose }: { lang: RoomLang; side: "tenant" | "pro"; dealId: string; onClose: () => void }) {
  const c = DIR_ROOM_COPY[lang];
  const { deal, loading, reload } = useDeal(dealId);
  return (
    <CenteredModal title={c.roomTitle} onClose={onClose} closeLabel={c.back} widthClass="max-w-3xl">
      {loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
        : deal ? <DealRoom lang={lang} side={side} deal={deal} embedded onChanged={() => void reload()} />
        : <p className="text-sm text-muted-foreground">{c.notFound}</p>}
    </CenteredModal>
  );
}
