import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ImageLightbox } from "@shared/components/ImageLightbox";
import { signEvidence } from "@finance/infrastructure/supabase-evidence.storage";

// Evidencia del ticket (fotos antes/después): firma URLs temporales y muestra miniaturas.
// Fail-safe: si el cliente aún no puede firmar (pre-migración), las vacías se ocultan.
export function ServiceEvidence({ before, after }: { before: readonly string[]; after: readonly string[] }) {
  const { t } = useI18n();
  const paths = [...before, ...after];
  const [urls, setUrls] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const key = paths.join(",");
  useEffect(() => {
    let on = true;
    if (paths.length) void signEvidence(paths).then((u) => { if (on) setUrls(u); });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (paths.length === 0) return null;
  const shown = urls.filter((u) => u);
  return (
    <div className="mt-2">
      <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"><Camera className="h-3 w-3" />{t("evidencePhotos")} {shown.length}/{paths.length}</span>
      {shown.length > 0 && (
        <div className="mt-1 flex gap-2 overflow-x-auto pb-1">
          {shown.map((u, i) => (
            <button key={i} type="button" onClick={() => setOpen(u)} className="shrink-0">
              <img src={u} alt="" loading="lazy" className="h-20 w-20 rounded-md object-cover" />
            </button>
          ))}
        </div>
      )}
      {open && <ImageLightbox src={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
