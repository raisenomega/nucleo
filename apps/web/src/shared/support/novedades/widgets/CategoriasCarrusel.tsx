import { useEffect, useState } from "react";
import { CATEGORIAS } from "@shared/support/novedades/widgets/categorias";
import { CategoriaCard } from "@shared/support/novedades/widgets/CategoriaCard";

// Carrusel vertical estilo Netflix: muestra 3 categorías a la vez y pasa al siguiente trío solo (infinito,
// pausa al hover). 9 categorías ÷ 3 = 3 páginas que giran sin fin. Clic en una card en vivo → abre a la der.
export function CategoriasCarrusel({ onPick }: { onPick: (key: string) => void }) {
  const pages = Math.ceil(CATEGORIAS.length / 3);
  const [p, setP] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (hover) return;
    const id = setInterval(() => setP((x) => (x + 1) % pages), 6000);
    return () => clearInterval(id);
  }, [pages, hover]);
  const trio = CATEGORIAS.slice(p * 3, p * 3 + 3);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="grid grid-cols-3 gap-2">
        {trio.map((c) => (<CategoriaCard key={c.id} cat={c} onPick={onPick} />))}
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {Array.from({ length: pages }).map((_, k) => (
          <button key={k} type="button" onClick={() => setP(k)} aria-label={`${k + 1}`}
            className={`h-2 rounded-full transition-all ${k === p ? "w-6 bg-primary" : "w-2 bg-border"}`} />
        ))}
      </div>
    </div>
  );
}
