import { b1es, b1en } from "./destino.b1";
import { b2es, b2en } from "./destino.b2";

export type Source = { label: string; url: string };
export type Quote = { text: string; who: string; src: Source };
export type Block = {
  title: string; lead: string; body: string[];
  example: string; quotes: Quote[]; books: string[]; sources: Source[];
};

// Contenido editorial de la Lectura, por bloque (bilingüe). Bloques 1 (la base) y 2 (el Erizo);
// los bloques 3–5 (BHAG, 4 Decisiones, Liderazgo) se añaden en las fases siguientes.
export function destinoBlocks(en: boolean): Block[] {
  return en ? [b1en, b2en] : [b1es, b2es];
}
