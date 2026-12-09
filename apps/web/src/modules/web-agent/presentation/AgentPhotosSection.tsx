import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useWebAgentPhotos } from "@web-agent/application/useWebAgentPhotos.hook";
import { supabaseWebAgentPhotosRepository } from "@web-agent/infrastructure/supabase-web-agent-photos.repository";
import { AgentPhotoCard } from "@web-agent/presentation/AgentPhotoCard";

const MAX = 1000;
const MAX_BYTES = 10 * 1024 * 1024;

export function AgentPhotosSection({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const m = useWebAgentPhotos(supabaseWebAgentPhotosRepository, tenantId);
  const [adding, setAdding] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [instr, setInstr] = useState("");
  const tooBig = !!file && file.size > MAX_BYTES;
  const pick = (f: File | null) => {
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : "");
  };
  const close = () => { setAdding(false); pick(null); setInstr(""); };
  const submit = async () => {
    if (!file || tooBig || !instr.trim()) return;
    if (await m.create(file, instr.trim())) close();
  };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{t("supAgentPhotos")}</h3>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold">
            <ImagePlus className="h-3.5 w-3.5" /> {t("supAgentPhotoAdd")}
          </button>
        )}
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentPhotoHint")}</p>
      {adding && (
        <CenteredModal title={t("supAgentPhotoAdd")} onClose={close} closeLabel={t("cancelBtn")}>
          <div className="space-y-3">
            <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0] ?? null)} className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded file:border-0 file:bg-secondary file:px-2 file:py-1 file:text-xs file:font-bold" />
            {preview && <img src={preview} alt="" className="h-40 w-full rounded object-cover" />}
            {tooBig && <p className="text-xs text-destructive">{t("uploadTooLarge", { mb: 10 })}</p>}
            <textarea value={instr} onChange={(e) => setInstr(e.target.value.slice(0, MAX))} placeholder={t("supAgentPhotoInstr")} rows={4} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <p className="text-right text-xs text-muted-foreground">{instr.length}/{MAX}</p>
            <div className="flex gap-2">
              <button type="button" disabled={!file || tooBig || !instr.trim() || m.busy} onClick={() => void submit()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
              <button type="button" onClick={close} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">{t("cancelBtn")}</button>
            </div>
          </div>
        </CenteredModal>
      )}
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      {m.items.length === 0 && !adding && <p className="text-xs text-muted-foreground">{t("supAgentPhotoEmpty")}</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {m.items.map((p) => (
          <AgentPhotoCard key={p.id} photo={p} onSave={m.update} onToggle={m.toggle} onRemove={m.remove} />
        ))}
      </div>
    </div>
  );
}
