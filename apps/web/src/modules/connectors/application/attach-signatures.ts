// Firmas de archivo (magic-bytes) para la sanitización del upload por "Dispositivo". Puro.
// No confía en el nombre ni en el MIME declarado: mira los bytes reales del encabezado.

const hex = (b: Uint8Array, n: number): string =>
  Array.from(b.slice(0, n)).map((x) => x.toString(16).padStart(2, "0")).join("");

// Binarios nativos ejecutables: PE/DOS (MZ), ELF, Mach-O (varias), Java class (CAFEBABE), shebang (#!).
export const isExecutable = (b: Uint8Array): boolean => {
  const h4 = hex(b, 4);
  return hex(b, 2) === "4d5a" || h4 === "7f454c46" || h4 === "cafebabe"
    || h4 === "feedface" || h4 === "cefaedfe" || h4 === "cffaedfe" || hex(b, 2) === "2321";
};

// Contenido activo embebido (scripts/markup ejecutable) aunque la extensión sea "inofensiva".
export const hasActiveMarkup = (b: Uint8Array): boolean =>
  /<script|<svg|<!doctype html|<html|<\?php|<%/.test(new TextDecoder("latin1").decode(b.slice(0, 512)).toLowerCase());

// ¿La firma del encabezado coincide con la extensión declarada? (impide "exe disfrazado de .pdf").
// Zip (PK) cubre OOXML (docx/xlsx/pptx) y ODF (odt/ods/odp); OLE (d0cf11e0) cubre doc/xls/ppt legacy.
const MAGIC: Record<string, (b: Uint8Array) => boolean> = {
  pdf: (b) => hex(b, 4) === "25504446", png: (b) => hex(b, 4) === "89504e47",
  gif: (b) => hex(b, 4) === "47494638", webp: (b) => hex(b, 4) === "52494646",
  jpg: (b) => hex(b, 3) === "ffd8ff", jpeg: (b) => hex(b, 3) === "ffd8ff",
  rtf: (b) => hex(b, 5) === "7b5c727466",
  docx: (b) => hex(b, 4) === "504b0304", xlsx: (b) => hex(b, 4) === "504b0304", pptx: (b) => hex(b, 4) === "504b0304",
  odt: (b) => hex(b, 4) === "504b0304", ods: (b) => hex(b, 4) === "504b0304", odp: (b) => hex(b, 4) === "504b0304",
  doc: (b) => hex(b, 4) === "d0cf11e0", xls: (b) => hex(b, 4) === "d0cf11e0", ppt: (b) => hex(b, 4) === "d0cf11e0",
  txt: () => true, csv: () => true, // texto plano: sin firma; se valida por ausencia de binario/markup
};

// true si no hay firma conocida para esa extensión (no se puede verificar) o si no coincide.
export const signatureMismatch = (e: string, b: Uint8Array): boolean => {
  const sig = MAGIC[e];
  return !sig || !sig(b);
};
