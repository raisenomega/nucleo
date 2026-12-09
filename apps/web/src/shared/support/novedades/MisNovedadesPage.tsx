import { useState } from "react";
import { BookMarked, Newspaper, Pin, X } from "lucide-react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";
import { decodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

function CloseBtn({ onClose, label }: { onClose: () => void; label: string }) {
  return (
    <button type="button" onClick={onClose} title={label} aria-label={label}
      className="rounded-lg border border-border bg-transparent p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
      <X className="h-4 w-4" />
    </button>
  );
}

// Mis Novedades: solo las portadas que el usuario fijó (pin) según sus gustos. Persisten en DB (cruzan
// dispositivos). Clic en una → detalle; [x] cierra y vuelve a Novedades.
export function MisNovedadesPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const router = useRouter();
  const { pins } = useNovedadesPins();
  const [sel, setSel] = useState<string | null>(null);
  // [x] cierra Mis Novedades: vuelve a la página anterior; si se abrió directo, cae a /novedades.
  const close = () => { if (window.history.length > 1) router.history.back(); else void navigate({ to: "/novedades" }); };
  if (!pins.length) return (
    <div className="relative flex h-[calc(100dvh-3.5rem)] flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="absolute right-3 top-3"><CloseBtn onClose={close} label={t("nvCerrar")} /></div>
      <Pin className="h-8 w-8 text-muted-foreground" />
      <p className="max-w-sm text-sm text-muted-foreground">{t("nvMyNewsEmpty")}</p>
    </div>
  );
  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="flex h-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <aside className="w-80 shrink-0 overflow-y-auto border-r border-border p-3">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvMyNews")}</p>
          {pins.includes("clima") && <ClimaWidget onOpen={() => setSel("clima")} pinKey="clima" />}
          {pins.filter((p) => p.startsWith("biblia:")).map((p) => (
            <button key={p} type="button" onClick={() => setSel(p)}
              className="mt-2 flex w-full items-center gap-2 rounded-xl border border-border bg-background p-3 text-left text-sm font-semibold text-foreground transition hover:border-primary">
              <BookMarked className="h-4 w-4 shrink-0 text-primary" />{p.slice(7)}
            </button>
          ))}
          {pins.filter((p) => p.startsWith("noticia:")).map((p) => { const n = decodeNoticia(p); return (
            <button key={p} type="button" onClick={() => setSel(p)}
              className="mt-2 flex w-full items-center gap-3 overflow-hidden rounded-xl border border-border bg-background p-2 text-left transition hover:border-primary">
              {n?.image
                ? <img src={n.image} alt="" referrerPolicy="no-referrer" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-secondary"><Newspaper className="h-5 w-5 text-primary" /></span>}
              <span className="line-clamp-2 text-sm font-semibold text-foreground">{n?.title ?? t("nvNews")}</span>
            </button>
          ); })}
        </aside>
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div className="absolute right-3 top-3 z-10"><CloseBtn onClose={close} label={t("nvCerrar")} /></div>
          <NovedadesStage sel={sel} onClose={() => setSel(null)} />
        </div>
      </div>
    </div>
  );
}
