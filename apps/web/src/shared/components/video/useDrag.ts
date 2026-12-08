import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export type Pos = { x: number; y: number } | null;

// Arrastre del mini-reproductor: aterriza arriba-derecha por defecto; tras arrastrar queda donde se suelte.
// Usa el rect del contenedor [data-drag-card] como origen la primera vez; luego acumula el delta del puntero.
export function useDrag() {
  const [pos, setPos] = useState<Pos>(null);
  const start = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    const card = (e.currentTarget.closest("[data-drag-card]") as HTMLElement | null) ?? e.currentTarget;
    const r = card.getBoundingClientRect();
    start.current = { px: e.clientX, py: e.clientY, ox: pos?.x ?? r.left, oy: pos?.y ?? r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const s = start.current;
    if (!s) return;
    setPos({ x: Math.max(0, s.ox + (e.clientX - s.px)), y: Math.max(0, s.oy + (e.clientY - s.py)) });
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    start.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };
  return { pos, onPointerDown, onPointerMove, onPointerUp };
}
