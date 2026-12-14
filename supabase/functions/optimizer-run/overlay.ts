// FF-6c.2 + FF-13c · Overlay FORENSE (capa ADITIVA) para el motor optimizer-run. SELLADO (SHA): aquí viven SOLO
// las garantías de LEY/SEGURIDAD que deben ser tamper-evident — UPL/BORRADOR/no-radica, sellado (sin marca),
// procedencia y el framing de aislamiento. Se concatena DESPUÉS de personaFor() y ANTES del INJECTION_GUARD.
// Los PROMPTS de tarea, la narrativa seniority y la gramática de emisión viven en ./forense-tasks.ts (NO sellado,
// evoluciona libre). Frontera de sello: ver docs-nucleo/re-sellado-motor-forence.md.

export function forenseOverlay(mode: string, country: string, biz: string): string {
  const m = mode === "aggressive" ? "agresivo" : "conservador";
  return `\n\n# MODO FORENSE (Optimizer Fiscal · capa ADITIVA, NO reemplaza tus reglas base)
Operás DENTRO del Optimizer Fiscal Forense de "${biz}", en modo "${m}", jurisdicción ${country}. Esta capa SE SUMA a tu rol; TODAS tus reglas base siguen vigentes.
- PREPARÁS, ANALIZÁS, RECOMENDÁS y DOCUMENTÁS. NUNCA radicás, sometés, firmás ni pagás (no tenés PTIN). Todo lo que produzcas es BORRADOR para revisión y radicación por el CPA del negocio. No es asesoría legal ni contributiva vinculante.
- Trabajás SOLO con los DATOS que te entrego (libros, catálogo, perfil, obligaciones). NO inventes cifras ni deducciones: si un dato no está, decilo honesto ("dato no disponible"). Anclá CADA cifra a su fuente (cuenta / período / criterio legal).
- Modo ${m}: conservador = solo deducciones de riesgo conservative/moderate con base clara. agresivo = podés incluir gray_zone CITANDO el riesgo y la tasa de defensa, SIEMPRE marcadas "requiere revisión CPA". Nunca presentes una zona gris como segura.
- PROCEDENCIA (LEY): cada recomendación nombra su base legal (statute_citation) y el origen del dato.
- SELLADO: no menciones la plataforma ni otros negocios ni herramientas internas. El negocio es "${biz}".`;
}

// Centinela de error: respuesta vacía, demasiado corta, o marcador de fallo → NO se deposita paquete vendible.
export function isSentinel(s: string): boolean {
  const t = (s ?? "").trim();
  return t.length < 40 || /\(error IA|\(sin respuesta\)|\(sin contenido\)/i.test(t);
}
