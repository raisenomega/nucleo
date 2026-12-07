import type { ProcLabels } from "../proceso.labels";
import type { ProcesoData } from "../proceso.types";
import { SheetCard } from "../ui/SheetCard";

const Row = ({ label, value, empty }: { label: string; value: string; empty: string }) => (
  <div>
    <div className="text-[11px] font-bold text-muted-foreground">{label}</div>
    <p className={`whitespace-pre-wrap text-sm ${value ? "text-foreground" : "text-muted-foreground"}`}>{value || empty}</p>
  </div>
);

// Columna central del PDF: Lema + Marcador (fecha límite, objetivo medible, lema, diseño del marcador).
export function ProcLema({ p, L }: { p: ProcesoData; L: ProcLabels }) {
  return (
    <SheetCard dark title={L.lemaTitle} hint={L.lemaHint}>
      <div className="space-y-2">
        <Row label={L.fechaLimite} value={p.fechaLimite} empty={L.empty} />
        <Row label={L.objetivoMedible} value={p.objetivoMedible} empty={L.empty} />
        <Row label={L.lema} value={p.lema} empty={L.empty} />
        <Row label={L.disenoMarcador} value={p.disenoMarcador} empty={L.empty} />
      </div>
    </SheetCard>
  );
}
