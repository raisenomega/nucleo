import { X } from "lucide-react";

// Leyenda SOLO-DUEÑO: explica en palabras simples cada columna/valor de la página, para aprender a leerla y comparar.
export function AgentQualityLegend({ onClose }: { onClose: () => void }) {
  const Item = ({ t, d }: { t: string; d: string }) => (
    <div className="border-t border-border py-2"><b className="text-foreground">{t}</b> <span className="text-muted-foreground">— {d}</span></div>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-card p-5 text-sm md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">Cómo leer esta página</h2>
            <p className="text-xs text-muted-foreground">El boletín de notas de cada agente: qué tan bien trabaja, en cada negocio, y qué mejorar.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <Item t="Negocio" d="de qué empresa (tenant) es ese resultado. El mismo agente puede rendir distinto en cada negocio." />
        <Item t="Tipo" d="si viene del Informe Semanal (corto) o Mensual (profundo). No se mezclan entre sí." />
        <div className="border-t border-border py-2">
          <b className="text-foreground">CLASE</b> <span className="text-muted-foreground">— qué tan confiable es el agente en TODAS sus corridas:</span>
          <ul className="mt-1 space-y-1 text-xs">
            <li><b className="text-green-600">ELITE</b> — oro constante: siempre completo y de calidad. <span className="text-muted-foreground">(0 fallos + siempre cuantifica en $, trae comparativo y es honesto.)</span></li>
            <li><b className="text-emerald-600">SOLIDO</b> — fiable, pero le falta un sello. <span className="text-muted-foreground">(0 fallos, pero no cumple los 3 sellos siempre — p. ej. le falta el comparativo a veces.)</span></li>
            <li><b className="text-amber-600">FRAGIL_PISO</b> — se apoyó en la red. <span className="text-muted-foreground">(Sin caída dura, pero ≥1 corrida degradó al piso/stub: entregó el mínimo, no el diagnóstico pleno.)</span></li>
            <li><b className="text-amber-600">FRAGIL_FIAB</b> — se cayó alguna vez. <span className="text-muted-foreground">(≥1 caída dura: timeout, cero contenido. Problema de fiabilidad.)</span></li>
            <li><b className="text-red-600">CRITICO</b> — se cae seguido. <span className="text-muted-foreground">(≥2 caídas, o caída + degradación. Lo peor.)</span></li>
          </ul>
        </div>
        <Item t="Corridas" d="cómo le fue cada vez: ✓ pleno (completo) · ▣ piso (solo datos, sin análisis) · ∅ stub (casi nada) · ✗ caída (no respondió)." />
        <Item t="Dato" d="¿el negocio tiene el dato que el agente necesita? ✓ sí · ⚠️ no (falta cargarlo — tarea del operador, no del agente)." />
        <Item t="Juez" d="nota 0–5 que el COO-Juez le pone a la CALIDAD del último diagnóstico (¿priorizó bien? ¿cifras reales? ¿acción concreta?). 5 = excelente." />
        <Item t="Recomendación (en el detalle)" d="mantener (está bien) · afinar_persona (mejorar sus instrucciones) · promover_modelo (tan bueno que vale ponerle un modelo más potente)." />
        <div className="mt-3 rounded-lg bg-secondary p-2 text-xs text-muted-foreground">💡 Clic en un agente → su comportamiento por negocio + historial. Compará el mismo agente entre negocios para ver dónde rinde y por qué.</div>
      </div>
    </div>
  );
}
