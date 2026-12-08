import type { Block } from "../destino.content";
import { BLOCK_KEYS, type BlockKey, type DestinoData, type Mark } from "../destino.types";
import type { DestinoLabels } from "../destino.labels";
import { BlockRead } from "./BlockRead";

// Pestaña Lectura: todos los bloques a leer; cada uno cierra con su marcador de comprensión.
export function LecturaView({ blocks, data, onMark, L }: {
  blocks: Block[]; data: DestinoData; onMark: (k: BlockKey, m: Mark) => void; L: DestinoLabels;
}) {
  return (
    <div className="space-y-4">
      {blocks.map((b, i) => {
        const k = BLOCK_KEYS[i]!;
        return <BlockRead key={k} id={`destino-${k}`} b={b} mark={data.reads[k]} onMark={(m) => onMark(k, m)} L={L} />;
      })}
    </div>
  );
}
