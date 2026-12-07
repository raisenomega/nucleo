import type { Verdict } from "./dominio.logic";

type VI = { title: string; desc: string };

const ES = {
  verdicts: {
    sin: { title: "Sin foco", desc: "Aún no eliges dónde ganar. Elige al menos una esquina para dominar." },
    foco: { title: "Foco claro", desc: "Dominas UNA variable: ahí ganas, en las demás eres suficiente. Así se construyen los líderes." },
    doble: { title: "Apuesta doble", desc: "Dominar dos es difícil y caro; muy pocas lo logran. Asegúrate de tener el músculo para sostenerlo." },
    medio: { title: "Atrapado en el medio", desc: "Si quieres dominar las 3, no dominas ninguna. Es el error #1 de estrategia (Porter)." },
  } as Record<Verdict, VI>,
  rolHelp: {
    dominar: "Aquí eres el MEJOR del mercado. Máximo 1 (excepcional: 2).",
    mantener: "Suficiente para competir. No estorba, no define.",
    sacrificar: "Sueltas a propósito para poder ganar en tu esquina.",
  },
  ruleBody: "Puedes dominar 1 esquina (lo ideal), como mucho 2. Si intentas las 3, no dominas ninguna: te quedas 'atrapado en el medio' y cualquier especialista te gana.",
  impact: "Esta elección rige a TODA tu empresa: cada agente y cada empleado decidirá y priorizará según la esquina que domines. Enfoca en UNA cosa, no en 20.",
};

const EN: typeof ES = {
  verdicts: {
    sin: { title: "No focus", desc: "You haven't chosen where to win yet. Pick at least one corner to dominate." },
    foco: { title: "Clear focus", desc: "You dominate ONE variable: that's where you win, and you're good enough on the rest. That's how leaders are built." },
    doble: { title: "Double bet", desc: "Dominating two is hard and costly; very few pull it off. Make sure you have the muscle to sustain it." },
    medio: { title: "Stuck in the middle", desc: "If you try to dominate all 3, you dominate none. It's strategy mistake #1 (Porter)." },
  } as Record<Verdict, VI>,
  rolHelp: {
    dominar: "Here you are the BEST in the market. Max 1 (exceptionally: 2).",
    mantener: "Good enough to compete. Doesn't get in the way, doesn't define you.",
    sacrificar: "You let it go on purpose so you can win in your corner.",
  },
  ruleBody: "You can dominate 1 corner (ideal), 2 at most. If you try all 3 you dominate none: you get 'stuck in the middle' and any specialist beats you.",
  impact: "This choice governs your WHOLE company: every agent and employee will decide and prioritize by the corner you dominate. Focus on ONE thing, not 20.",
};

export type DomContent = typeof ES;
export const domContent = (en: boolean): DomContent => (en ? EN : ES);
