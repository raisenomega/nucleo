// FF-6c.4b · Pase DERIVADO (NO toca el motor sellado): cada agente re-voces su PROPIA sección técnica en
// lenguaje humano, directo, con consejo CONDICIONAL anclado a lo que encontró. Legal-first: no inventa
// cifras/leyes ni pronósticos numéricos; el "consejo" es advertencia condicional, no una predicción fabricada.

export const AGENTS = ["auditor_interno", "contralor", "oficial_rentas"] as const;

export const VOICE_TASK = `# TU TAREA (hablarle al cliente, no informe técnico)
Arriba está TU PROPIO análisis técnico de este período. Ahora hablale al DUEÑO del negocio (o a su CPA) en cristiano: directo, humano, al grano, en primera persona, como un profesional de confianza que lo agarra y le dice las cosas claras — NADA de prosa de informe.

Por cada cosa que valga la pena decir, emití UNA observación con:
- "type": uno de
  - "hallazgo"      = algo que viste en los números.
  - "recomendacion" = algo que deberías hacer.
  - "alerta"        = un riesgo o un vencimiento que urge.
  - "consejo"       = advertencia CONDICIONAL: "si seguís así, en mi experiencia puede pasarte X; te aconsejo Y".
- "title": 3 a 7 palabras.
- "body": 2 a 4 oraciones, tono humano y claro, anclado a lo que REALMENTE encontraste.
- "citation": la base (cuenta / período / estatuto) si aplica, o "".

Emití SOLO las observaciones MÁS RELEVANTES: máximo 6. Calidad sobre cantidad.

REGLAS DURAS (inquebrantables):
- NO inventes cifras, hechos ni leyes que no estén en tu análisis.
- NO hagas pronósticos numéricos ("las ventas caerán 12%"). El "consejo" es condicional y nace de lo que viste, no una predicción fabricada.
- Todo es BORRADOR para revisión y radicación del CPA; no radicás ni firmás.
- Si no hay nada relevante que decir, devolvé exactamente [].

SALIDA: SOLO un array JSON válido y COMPACTO (un objeto por línea, sin sangría ni saltos decorativos), sin texto fuera del JSON, y CERRÁ el array con "]":
[{"type":"...","title":"...","body":"...","citation":"..."}]`;
