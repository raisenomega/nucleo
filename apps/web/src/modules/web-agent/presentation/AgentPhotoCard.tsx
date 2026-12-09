import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { PhotoItem } from "@web-agent/domain/web-agent-knowledge.types";

const MAX = 1000;
type Props = {
  photo: PhotoItem;
  onSave: (id: string, instruction: string) => Promise<boolean>;
  onToggle: (id: string, active: boolean) => Promise<boolean>;
  onRemove: (id: string, filePath: string | null) => Promise<boolean>;
};

export function AgentPhotoCard({ photo, onSave, onToggle, onRemove }: Props) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [instr, setInstr] = useState(photo.instruction);
  const save = async () => {
    if (instr.trim() && (await onSave(photo.id, instr.trim()))) setEditing(false);
  };
  return (
    <div className={`rounded-lg border border-border p-2 ${photo.active ? "" : "opacity-50"}`}>
      {photo.signedUrl && <img src={photo.signedUrl} alt="" className="mb-2 h-28 w-full rounded object-cover" />}
      {editing ? (
        <>
          <textarea value={instr} onChange={(e) => setInstr(e.target.value.slice(0, MAX))} rows={3} className="w-full rounded border border-border bg-card p-2 text-sm" />
          <div className="mt-1 flex gap-2">
            <button type="button" onClick={() => void save()} className="rounded bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">{t("saveBtn")}</button>
            <button type="button" onClick={() => { setEditing(false); setInstr(photo.instruction); }} className="rounded bg-secondary px-2 py-1 text-xs font-bold">{t("cancelBtn")}</button>
          </div>
        </>
      ) : (
        <>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">{photo.instruction}</p>
          <div className="mt-1 flex items-center gap-1">
            <button type="button" onClick={() => void onToggle(photo.id, !photo.active)} aria-label={t("supAgentInstrActive")} className="rounded p-1 hover:text-foreground"><Check className={`h-4 w-4 ${photo.active ? "text-primary" : "text-muted-foreground"}`} /></button>
            <button type="button" onClick={() => setEditing(true)} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => void onRemove(photo.id, photo.filePath)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        </>
      )}
    </div>
  );
}
