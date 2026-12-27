import { MediaUploadField } from "@raisen-marketing/admin/MediaUploadField";
import type { FeatureDraft, RevealMode } from "@raisen-marketing/data/feature.types";

const F = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
const MODES: { v: RevealMode; label: string }[] = [
  { v: "none", label: "Sin media (panel simple)" },
  { v: "mode1", label: "Modo 1 · título izq · media+texto der" },
  { v: "mode2", label: "Modo 2 · media a pantalla completa" },
];

// Sub-bloque del modal de feature (mismo estilo del hero): elige el modo de entrada, sube Video O Imagen del
// módulo (una sola media por módulo · el tipo lo fija el que subas) y escribe la descripción larga ES/EN.
// El "Conocer más" en la landing se dibuja automático en dorado. Si revealMode = none, la media no se renderiza.
export function FeatureMediaFields({ draft, set }: { draft: FeatureDraft; set: (p: Partial<FeatureDraft>) => void }) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <label className="block text-sm font-medium text-foreground">Entrada en la landing
        <select className={`${F} mt-1`} value={draft.revealMode} onChange={(e) => set({ revealMode: e.target.value as RevealMode })}>
          {MODES.map((m) => <option key={m.v} value={m.v}>{m.label}</option>)}
        </select>
      </label>
      <MediaUploadField label="Video del módulo (MP4/WebM · máx 50 MB)" kind="video" accept="video/mp4,video/webm"
        url={draft.mediaType === "video" ? draft.mediaUrl : null}
        onChange={(u) => set({ mediaUrl: u, mediaType: u ? "video" : null })} />
      <MediaUploadField label="Imagen del módulo (JPG/PNG/WebP · máx 25 MB)" kind="image" accept="image/jpeg,image/png,image/webp"
        url={draft.mediaType === "image" ? draft.mediaUrl : null}
        onChange={(u) => set({ mediaUrl: u, mediaType: u ? "image" : null })} />
      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Descripción larga (sale junto a la media)</label>
        <textarea className={F} rows={3} placeholder="Descripción larga ES" value={draft.longDescEs} onChange={(e) => set({ longDescEs: e.target.value })} />
        <textarea className={F} rows={3} placeholder="Descripción larga EN" value={draft.longDescEn} onChange={(e) => set({ longDescEn: e.target.value })} />
      </div>
    </div>
  );
}
