import { useEffect, useState, type RefObject } from "react";

export type VerseSelection = { top: number; left: number; refs: string[]; text: string };

// Detecta selección de texto DENTRO del contenedor y la mapea a los versículos que toca (snap al versículo):
// cada versículo lleva data-ref; se recogen los refs que el rango intersecta. Devuelve posición (fixed) para
// flotar un toolbar encima de la selección. Opción A: resaltar/favorito aplican al/los versículo(s) tocados.
export function useTextSelection(containerRef: RefObject<HTMLElement | null>) {
  const [sel, setSel] = useState<VerseSelection | null>(null);
  useEffect(() => {
    const compute = () => {
      const s = window.getSelection();
      const c = containerRef.current;
      if (!s || s.isCollapsed || s.rangeCount === 0 || !c) { setSel(null); return; }
      const range = s.getRangeAt(0);
      if (!c.contains(range.commonAncestorContainer)) { setSel(null); return; }
      const nodes = Array.from(c.querySelectorAll<HTMLElement>("[data-ref]"));
      const refs = nodes.filter((n) => range.intersectsNode(n))
        .map((n) => n.dataset.ref).filter((r): r is string => !!r);
      const rect = range.getBoundingClientRect();
      if (!refs.length || rect.width === 0) { setSel(null); return; }
      setSel({ top: rect.top, left: rect.left + rect.width / 2, refs, text: s.toString() });
    };
    const onChange = () => { const s = window.getSelection(); if (!s || s.isCollapsed) setSel(null); };
    document.addEventListener("mouseup", compute);
    document.addEventListener("selectionchange", onChange);
    return () => { document.removeEventListener("mouseup", compute); document.removeEventListener("selectionchange", onChange); };
  }, [containerRef]);
  return { sel, clear: () => setSel(null) };
}
