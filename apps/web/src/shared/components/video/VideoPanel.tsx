import { createPortal } from "react-dom";
import { Minimize2, Maximize2, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useDrag } from "./useDrag";

export type VideoMode = "closed" | "modal" | "mini";
const SRC = "https://www.youtube-nocookie.com/embed/VFInyqqKfj8?start=6629&rel=0&autoplay=1";
const T = {
  es: { title: "Video de referencia · Destino CEO", min: "Minimizar", exp: "Ampliar", close: "Cerrar video" },
  en: { title: "Reference video · CEO Destiny", min: "Minimize", exp: "Expand", close: "Close video" },
};

// Un solo iframe montado una vez; alternar modal↔mini solo cambia el contenedor (el video NO se reinicia).
// En mini se arrastra por la barra de título y queda donde se suelte. Solo cierra con el [x] duro.
export function VideoPanel({ mode, onMode }: { mode: "modal" | "mini"; onMode: (m: VideoMode) => void }) {
  const { locale } = useI18n();
  const L = locale === "en" ? T.en : T.es;
  const { pos, onPointerDown, onPointerMove, onPointerUp } = useDrag();
  if (typeof document === "undefined") return null;
  const modal = mode === "modal";
  const dragged = !modal && pos !== null;
  const shell = modal ? "fixed inset-0 z-[60] flex items-center justify-center p-4" : dragged ? "fixed z-[60]" : "fixed right-4 top-4 z-[60]";
  const style = dragged && pos ? { left: pos.x, top: pos.y } : undefined;
  const card = modal ? "w-full max-w-3xl" : "w-72 shadow-xl";
  return createPortal(
    <>
      {modal && <div className="fixed inset-0 z-[55] bg-black/60" onClick={() => onMode("mini")} />}
      <div className={shell} style={style}>
        <div data-drag-card className={`overflow-hidden rounded-xl border border-border bg-card ${card}`}>
          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
            <span onPointerDown={modal ? undefined : onPointerDown} onPointerMove={modal ? undefined : onPointerMove} onPointerUp={modal ? undefined : onPointerUp}
              className={`truncate text-xs font-bold text-foreground ${modal ? "" : "cursor-move touch-none select-none"}`}>{L.title}</span>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => onMode(modal ? "mini" : "modal")} aria-label={modal ? L.min : L.exp}
                className="rounded p-1 text-muted-foreground hover:bg-secondary">
                {modal ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => onMode("closed")} aria-label={L.close}
                className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="aspect-video w-full bg-black">
            <iframe src={SRC} title={L.title} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" />
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
