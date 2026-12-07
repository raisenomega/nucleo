import type { Variable } from "./dominio.types";

// Citas reales con fuente (Porter/Jobs verbatim; Treacy & Wiersema y Kelleher = su principio, atribuido) y
// ejemplos de empresas por disciplina de valor. Material de referencia, no instrucciones.
export type Quote = { text: string; who: string; src: string };

const ES = {
  examples: {
    precio: "Walmart · Southwest · McDonald's", calidad: "Apple · Mercedes-Benz · Rolex", servicio: "Ritz-Carlton · Nordstrom · Disney",
  } as Record<Variable, string>,
  quotes: [
    { text: "La esencia de la estrategia es elegir qué NO hacer.", who: "Michael Porter", src: "HBR · What Is Strategy?, 1996" },
    { text: "Enfocarse se trata de decir que no.", who: "Steve Jobs", src: "Apple · WWDC 1997" },
    { text: "Elige una disciplina de valor y domínala; en las otras dos, cumple el estándar de la industria.", who: "Treacy & Wiersema", src: "The Discipline of Market Leaders, 1995" },
    { text: "Si vas a ser una aerolínea de tarifas bajas, cobra tarifas bajas incluso donde no tengas competencia.", who: "Herb Kelleher", src: "Southwest Airlines" },
  ] as Quote[],
};

const EN: typeof ES = {
  examples: {
    precio: "Walmart · Southwest · McDonald's", calidad: "Apple · Mercedes-Benz · Rolex", servicio: "Ritz-Carlton · Nordstrom · Disney",
  } as Record<Variable, string>,
  quotes: [
    { text: "The essence of strategy is choosing what NOT to do.", who: "Michael Porter", src: "HBR · What Is Strategy?, 1996" },
    { text: "Focusing is about saying no.", who: "Steve Jobs", src: "Apple · WWDC 1997" },
    { text: "Pick one value discipline and master it; meet the industry standard on the other two.", who: "Treacy & Wiersema", src: "The Discipline of Market Leaders, 1995" },
    { text: "If you're going to be a low-fare airline, charge low fares even where you have no competition.", who: "Herb Kelleher", src: "Southwest Airlines" },
  ] as Quote[],
};

export type DomRefs = typeof ES;
export const domRefs = (en: boolean): DomRefs => (en ? EN : ES);
