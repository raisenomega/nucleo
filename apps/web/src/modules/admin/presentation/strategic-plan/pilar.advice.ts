import type { PVerdict } from "./pilar.logic";

// Consejo automático ("Tu rumbo") por estado de la pirámide. Elegido por hash del estado → varía sin parpadear.
export type PilarAdviceData = Record<PVerdict, string[]>;

const ES: PilarAdviceData = {
  sin: [
    "Tu pirámide está vacía. Empieza por los Valores: son el cimiento del que cuelga todo lo demás. Abre 'Escribir' y define en qué crees.",
    "Nada construido = nada alineado. El primer ladrillo son los Valores; sin ellos, Equipo y Proceso no tienen norte.",
  ],
  construccion: [
    "Vas bien, pero faltan pilares. Complétalos de abajo hacia arriba: Valores → Propósito → Objetivos. Un nivel sin terminar deja cojo al de arriba.",
    "Sigue levantando la pirámide. Cada pilar que completas le da más estabilidad a tu equipo y a tus procesos. No dejes huecos en la base.",
  ],
  ajustes: [
    "Tu pirámide se sostiene, pero hay pilares a mejorar. Reúne a tu equipo, repasa esos puntos dudosos y afínalos antes de que se vuelvan grietas.",
    "Estás cerca de la solidez. Convierte las dudas en certezas: aclara los pilares amarillos con tu gente y vuelve a evaluarlos.",
  ],
  grietas: [
    "Alerta: hay pilares sin coherencia y eso agrieta toda la pirámide. Repáralos YA — Enron cayó por pregonar valores que no vivía. Alinea discurso y acción.",
    "Una incoherencia abajo derrumba lo de arriba. Antes de crecer, arregla el pilar roto: tu equipo y tus clientes notan cuando algo no cuadra.",
  ],
  solida: [
    "Pirámide sólida: Valores → Propósito → ejecución diaria, todo encaja. Ahora comunícala. Que tu equipo, clientes y colaboradores se monten en el mismo carro hacia el destino.",
    "Lo lograste: una base alineada que rige a toda la empresa. Protégela. Revísala cada trimestre y que cada agente y empleado decida según estos 7 pilares.",
  ],
};

const EN: PilarAdviceData = {
  sin: [
    "Your pyramid is empty. Start with Values: they're the foundation everything else hangs on. Open 'Write' and define what you believe in.",
    "Nothing built = nothing aligned. The first brick is Values; without them, Team and Process have no compass.",
  ],
  construccion: [
    "Going well, but pillars are missing. Complete them bottom-up: Values → Purpose → Targets. An unfinished level leaves the one above lame.",
    "Keep raising the pyramid. Each pillar you complete gives your team and processes more stability. Don't leave gaps in the base.",
  ],
  ajustes: [
    "Your pyramid holds, but some pillars need work. Gather your team, revisit the shaky points and tune them before they become cracks.",
    "You're close to solid. Turn doubts into certainties: clarify the amber pillars with your people and re-rate them.",
  ],
  grietas: [
    "Alert: some pillars aren't coherent and that cracks the whole pyramid. Fix them NOW — Enron fell for preaching values it didn't live. Align words and action.",
    "One incoherence below collapses what's above. Before growing, fix the broken pillar: your team and customers notice when something doesn't add up.",
  ],
  solida: [
    "Solid pyramid: Values → Purpose → daily execution, it all fits. Now communicate it. Get your team, customers and collaborators on the same car to the destination.",
    "You did it: an aligned base that governs the whole company. Protect it. Review it each quarter and let every agent and employee decide by these 7 pillars.",
  ],
};

export const pilarAdvice = (en: boolean): PilarAdviceData => (en ? EN : ES);
