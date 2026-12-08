import { b1es, b1en } from "./destino.b1";

export type Source = { label: string; url: string };
export type Quote = { text: string; who: string; src: Source };
export type Block = {
  title: string; lead: string; body: string[];
  example: string; quotes: Quote[]; books: string[]; sources: Source[];
};

// Contenido editorial de la Lectura, por bloque (bilingüe). De momento Bloque 1 (la base);
// los bloques 2–5 (Erizo, BHAG, 4 Decisiones, Liderazgo) se añaden en las fases siguientes.
export function destinoBlocks(en: boolean): Block[] {
  return en ? [b1en] : [b1es];
}
