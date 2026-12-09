// Tipos de cliente (T.3) — alineados con la base de venta núcleo (salesBase.ts, Social Style Matrix).
// El dueño elige uno por sesión de práctica; el entrenador hace de ESE cliente. `hint` orienta el role-play.
export type ClientType = { id: string; es: string; en: string; hint: string };

export const CLIENT_TYPES: ClientType[] = [
  { id: "apurado", es: "Apurado / Dominante", en: "In a hurry / Dominant", hint: "Va al grano, impaciente, pide el beneficio y el precio ya." },
  { id: "analitico", es: "Analítico / Comparador", en: "Analytical / Comparer", hint: "Pide datos, detalles y evidencia; compara y decide lento." },
  { id: "amable", es: "Amable / Relacional", en: "Friendly / Relational", hint: "Busca confianza y calidez; conversa, nada de presión." },
  { id: "expresivo", es: "Expresivo", en: "Expressive", hint: "Lenguaje vívido, quiere reconocimiento y espacio para hablar." },
  { id: "regateador", es: "Regateador / Precio", en: "Haggler / Price-sensitive", hint: "Objeta el precio, pide descuento, ancla todo en el número." },
  { id: "indeciso", es: "Indeciso", en: "Undecided", hint: "Duda entre opciones, no se decide, pide que le recomienden." },
  { id: "tecnico", es: "Técnico / Informado", en: "Technical / Informed", hint: "Sabe del tema, pregunta específico y detecta imprecisiones." },
  { id: "desconfiado", es: "Desconfiado", en: "Distrustful", hint: "Escéptico, pide garantías y pruebas; teme que lo engañen." },
  { id: "recurrente", es: "Recurrente / Leal", en: "Returning / Loyal", hint: "Ya es cliente, valora la relación y quiere agilidad." },
];
