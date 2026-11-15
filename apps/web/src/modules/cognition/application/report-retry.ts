// Una respuesta que empieza con "(error..." o "(sin..." es un fallo del Edge (429/529/timeout/red).
const ERR_REPLY = /^\((error|sin)/i;
const bad = (r: string) => !r || ERR_REPLY.test(r.trim());

// Reintenta a MISMA profundidad (sin degradar): re-invocar el Edge recupera el timeout/overload/red
// INTERMITENTE que el retry interno del Edge no puede. No baja count ni calidad — solo reintenta.
export async function retryText(fn: () => Promise<string>, tries = 3): Promise<string> {
  let r = await fn();
  for (let a = 1; a < tries && bad(r); a++) {
    await new Promise((res) => setTimeout(res, 1800 * a));
    r = await fn();
  }
  return r;
}
