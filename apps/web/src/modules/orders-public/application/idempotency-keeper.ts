// Clave de idempotencia del pedido público: la decide quien envía y se mantiene entre reintentos.
// Si cada envío estrenara clave, un reintento tras una respuesta perdida no se reconocería en el servidor
// y duplicaría el pedido (y su correo). Aquí la clave dura lo que dura el contenido:
// - keyFor(payload): misma clave mientras la huella del payload no cambie y no haya habido settle();
//   si el contenido cambia, o tras settle(), genera una nueva y la guarda.
// - settle(): el pedido ya se creó; el siguiente envío, aunque sea idéntico, es otro pedido.
// Puro: sin imports ni estado global; la fuente de claves entra por parámetro.

export interface IdempotencyKeeper {
  keyFor(payload: unknown): string;
  settle(): void;
}

// Huella = un único JSON.stringify, porque lo que viaja es JSON: se hereda su tratamiento de toJSON (Date
// incluida), undefined, funciones, NaN/-0 y arrays. El replacer solo reordena las claves de los objetos
// planos ([object Object]); lo demás, primitivos envueltos incluidos (new Number(3) viaja como 3), es de JSON.
const sortKeys = (_key: string, value: unknown): unknown => {
  if (Object.prototype.toString.call(value) !== "[object Object]") return value;
  const obj = value as Record<string, unknown>;
  return Object.fromEntries(Object.keys(obj).sort().map((k): [string, unknown] => [k, obj[k]]));
};

const fingerprintOf = (payload: unknown): string | undefined => JSON.stringify(payload, sortKeys);

export function createIdempotencyKeeper(generate: () => string): IdempotencyKeeper {
  let current: { fingerprint: string | undefined; key: string } | null = null;
  return {
    keyFor(payload) {
      const fingerprint = fingerprintOf(payload);
      if (current === null || current.fingerprint !== fingerprint) current = { fingerprint, key: generate() };
      return current.key;
    },
    settle() {
      current = null;
    },
  };
}

// Producción: UUID v4 criptográfico (el servidor castea la clave a uuid); nunca un generador no criptográfico.
export const createProductionIdempotencyKeeper = (): IdempotencyKeeper =>
  createIdempotencyKeeper(() => globalThis.crypto.randomUUID());
