import { MediaUploadField } from "@raisen-marketing/admin/MediaUploadField";
import type { FeatureDraft, MediaType, RevealMode } from "@raisen-marketing/data/feature.types";

const F = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
const MODES: { v: RevealMode; label: string }[] = [
  { v: "none", label: "Sin media (panel simple)" },
  { v: "mode1", label: "Modo 1 · título izq · media+texto der" },
  { v: "mode2", label: "Modo 2 · media a pantalla completa" },
];

// Sub-bloque del modal de feature: elige el modo de revelado, sube foto o video y la descripción larga ES/EN.
// Se guarda con el Guardar del modal. Si revealMode = none, la media no se renderiza en la landing.
export function FeatureMediaFields({ draft, set }: { draft: FeatureDraft; set: (p: Partial<FeatureDraft>) => void }) {
  const kind: MediaType = draft.mediaType ?? "image";
  const pickType = (t: MediaType) => set({ mediaType: t, mediaUrl: t === draft.mediaType ? draft.mediaUrl : null });
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <label className="block text-sm font-medium text-foreground">Entrada en la landing
        <select className={`${F} mt-1`} value={draft.revealMode} onChange={(e) => set({ revealMode: e.target.value as RevealMode })}>
          {MODES.map((m) => <option key={m.v} value={m.v}>{m.label}</option>)}
        </select>
      </label>
      {draft.revealMode !== "none" && (
        <>
          <div className="flex gap-2">
            {(["image", "video"] as MediaType[]).map((t) => (
              <button key={t} type="button" onClick={() => pickType(t)} className={`flex-1 rounded-lg px-3 py-2 text-sm ${kind === t ? "bg-primary text-primary-foreground font-bold" : "bg-secondary text-foreground"}`}>
                {t === "image" ? "Foto" : "Video"}
              </button>
            ))}
          </div>
          <MediaUploadField label={kind === "video" ? "Video del módulo" : "Foto del módulo"} kind={kind}
            url={draft.mediaUrl} accept={kind === "video" ? "video/mp4,video/webm" : "image/*"}
            onChange={(url) => set({ mediaUrl: url, mediaType: kind })} />
          <textarea className={F} rows={3} placeholder="Descripción larga ES" value={draft.longDescEs} onChange={(e) => set({ longDescEs: e.target.value })} />
          <textarea className={F} rows={3} placeholder="Descripción larga EN" value={draft.longDescEn} onChange={(e) => set({ longDescEn: e.target.value })} />
        </>
      )}
    </div>
  );
}
