import type { PVerdict } from "./pilar.logic";

type VI = { title: string; desc: string };

const ES = {
  verdicts: {
    sin: { title: "Sin construir", desc: "Tu pirámide está vacía. Empieza por la base: los Valores. Sin cimientos, nada de arriba se sostiene." },
    construccion: { title: "En construcción", desc: "Vas levantando la pirámide. Completa los pilares que faltan — cada nivel sostiene al de arriba." },
    ajustes: { title: "Firme, con ajustes", desc: "Tu pirámide se sostiene, pero hay pilares a mejorar. Afínalos antes de que se vuelvan grietas." },
    grietas: { title: "Grietas en la base", desc: "Hay pilares sin coherencia: la pirámide se agrieta. Enron pregonaba sus valores mientras los traicionaba — y colapsó. Repara antes de crecer." },
    solida: { title: "Pirámide sólida", desc: "Los 7 pilares alinean: Valores → Propósito → ejecución diaria. Así construyen los que duran. Tu equipo y procesos lo sienten de inmediato." },
  } as Record<PVerdict, VI>,
  estHelp: {
    coherente: "Encaja y sostiene al pilar de abajo. Es creíble y se vive.",
    mejorar: "Sirve, pero tienes dudas: aún no termina de encajar.",
    incoherente: "No encaja con los pilares que lo sostienen. Contradice al resto.",
  },
  ruleBody: "La pirámide es una cascada: cada pilar debe encajar con el de abajo. Un solo pilar incoherente agrieta todo lo de arriba. La fuerza de tu estrategia = la de su eslabón más débil.",
  impact: "Estos 7 pilares son la base de TODO: Equipo y Proceso cuelgan de aquí. Lo que decidas acá alinea (o descuadra) a cada agente y empleado de inmediato.",
};

const EN: typeof ES = {
  verdicts: {
    sin: { title: "Not built", desc: "Your pyramid is empty. Start at the base: Values. Without foundations, nothing above holds." },
    construccion: { title: "Under construction", desc: "You're raising the pyramid. Complete the missing pillars — each level holds up the one above." },
    ajustes: { title: "Firm, with tweaks", desc: "Your pyramid holds, but some pillars need work. Tune them before they become cracks." },
    grietas: { title: "Cracks in the base", desc: "Some pillars aren't coherent: the pyramid cracks. Enron preached its values while betraying them — and collapsed. Repair before you grow." },
    solida: { title: "Solid pyramid", desc: "All 7 pillars align: Values → Purpose → daily execution. That's how the lasting ones build. Your team and processes feel it at once." },
  } as Record<PVerdict, VI>,
  estHelp: {
    coherente: "Fits and holds up the pillar below. It's believable and lived.",
    mejorar: "Useful, but you have doubts: it doesn't quite fit yet.",
    incoherente: "Doesn't fit the pillars that hold it. It contradicts the rest.",
  },
  ruleBody: "The pyramid is a cascade: each pillar must fit the one below. A single incoherent pillar cracks everything above. Your strategy's strength = its weakest link.",
  impact: "These 7 pillars are the base of EVERYTHING: Team and Process hang from here. What you decide here aligns (or breaks) every agent and employee at once.",
};

export type PilarContent = typeof ES;
export const pilarContent = (en: boolean): PilarContent => (en ? EN : ES);
