import { b1es, b1en } from "./destino.b1";
import { b2es, b2en } from "./destino.b2";
import { b3es, b3en } from "./destino.b3";
import { b4es, b4en } from "./destino.b4";
import { b5es, b5en } from "./destino.b5";

export type Source = { label: string; url: string };
export type Quote = { text: string; who: string; src: Source };
export type Block = {
  title: string; lead: string; list?: string[]; body: string[];
  example: string; quotes: Quote[]; books: string[]; sources: Source[];
};

// Contenido editorial de la Lectura, por bloque (bilingüe), en el orden de BLOCK_KEYS (b1…b5).
// 1 la base · 2 el Erizo · 3 BHAG/Objetivos/Metas · 4 las 4 Decisiones · 5 Liderazgo.
export function destinoBlocks(en: boolean): Block[] {
  return en ? [b1en, b2en, b3en, b4en, b5en] : [b1es, b2es, b3es, b4es, b5es];
}
