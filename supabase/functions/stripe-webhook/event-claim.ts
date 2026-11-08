// Dedup del webhook de Stripe, sin imports y con TS borrable (lo ejecutan Deno y Node 24 sin transpilar).
// En vuelo, processing_error guarda el claim "claimed <ISO> <token>": con dueno y caducidad, sin tocar el
// schema. Gana quien logra una escritura condicional, que Postgres reevalua bajo el lock de fila; nunca un
// SELECT. Un claim que nadie libera (cae la BD, se pierde una respuesta, muere la invocacion) caduca en LEASE_MS.
export type DbError = { code?: string; message: string };
export type Res = { data?: unknown; error: DbError | null };
// Subconjunto estructural del builder de supabase-js que se usa aqui; el cliente real lo cumple.
export interface Filter extends PromiseLike<Res> {
  eq(column: string, value: unknown): Filter; is(column: string, value: null): Filter;
  like(column: string, pattern: string): Filter; lt(column: string, value: string): Filter;
  not(column: string, operator: string, value: unknown): Filter; select(columns: string): PromiseLike<Res>;
}
export interface Db { from(table: string): Table }
export interface Table {
  insert(row: Record<string, unknown>): PromiseLike<Res>; update(values: Record<string, unknown>): Filter;
  select(columns: string): { eq(column: string, value: unknown): { maybeSingle(): PromiseLike<Res> } };
}
export type Reply = { status: number; body: string };
export type Trace = "insert_failed" | "claim_failed" | "processing_failed" | "release_failed" | "complete_failed" | "in_flight";
export type OnTrace = (what: Trace, detail: { code?: string; error?: string; claim?: string }) => Promise<void>;
export type EventRow = { id: string } & Record<string, unknown>;
export type Clock = { now: () => number; token: () => string };
export const LEASE_MS = 15 * 60_000; // > wall-clock maximo de una Edge Function (400 s en los planes de pago)

const T = "stripe_webhook_events", P = "claimed ";
const iso = (ms: number) => new Date(ms).toISOString();
const get = (d: unknown, k: string) => (typeof d === "object" && d !== null ? (d as Record<string, unknown>)[k] : undefined);
const wrote = (r: Res) => !r.error && Array.isArray(r.data) && r.data.length > 0;
const real: Clock = { now: () => Date.now(), token: () => crypto.randomUUID() };

async function claim(db: Db, row: EventRow, trace: OnTrace, c: Clock): Promise<string | Reply> {
  const now = c.now(), mine = `${P}${iso(now)} ${c.token()}`;
  const fail = (what: Trace, e: DbError, body: string): Promise<Reply> =>
    trace(what, { code: e.code, error: e.message }).then(() => ({ status: 500, body }));
  const read = () => db.from(T).select("processed, processing_error").eq("id", row.id).maybeSingle();
  // Una escritura confirmada cuya respuesta se pierde: el token dice si el claim es de esta invocacion.
  const ours = async () => { const r = await read(); return !r.error && get(r.data, "processing_error") === mine; };
  const ins = await db.from(T).insert({ ...row, processing_error: mine });
  if (!ins.error) return mine;
  if (ins.error.code !== "23505") return (await ours()) ? mine : fail("insert_failed", ins.error, "Event log failed");
  const steps: [(f: Filter) => Filter, boolean][] = [
    [(f) => f.not("processing_error", "like", `${P}%`), true], // fallo anterior: se reprocesa ya
    [(f) => f.like("processing_error", `${P}%`).lt("processing_error", P + iso(now - LEASE_MS)), true], // caducado
    [(f) => f.is("processing_error", null), false], // de antes de este claim: se adopta y se espera a que caduque
  ];
  for (const [where, run] of steps) {
    const r = await where(db.from(T).update({ processing_error: mine }).eq("id", row.id).eq("processed", false)).select("id");
    if (r.error) return run && (await ours()) ? mine : fail("claim_failed", r.error, "Event claim failed");
    if (wrote(r)) { if (run) return mine; break; }
  }
  const prev = await read();
  if (prev.error) return fail("claim_failed", prev.error, "Event claim failed");
  if (get(prev.data, "processed") === true) return { status: 200, body: "Already processed" };
  await trace("in_flight", { claim: String(get(prev.data, "processing_error") ?? "") });
  return { status: 409, body: "Event in flight" };
}

export async function handleOnce(db: Db, row: EventRow, work: () => Promise<string | null>, trace: OnTrace, c: Clock = real): Promise<Reply> {
  const mine = await claim(db, row, trace, c);
  if (typeof mine !== "string") return mine;
  // Solo escribe si el claim sigue siendo suyo; si la escritura no llega, queda la traza y el claim caduca.
  const settle = async (values: Record<string, unknown>, what: Trace) => {
    const r = await db.from(T).update(values).eq("id", row.id).eq("processed", false).eq("processing_error", mine).select("id");
    if (!wrote(r)) await trace(what, { code: r.error?.code, error: r.error?.message ?? "el claim ya no es suyo", claim: mine });
  };
  let failure: string | null;
  try { failure = await work(); } catch (e) { failure = String(e); }
  if (failure) {
    await settle({ processing_error: failure.startsWith(P) ? `error ${failure}` : failure }, "release_failed");
    await trace("processing_failed", { error: failure });
    return { status: 500, body: "Processing failed" };
  }
  await settle({ processed: true, processed_at: iso(c.now()), processing_error: null }, "complete_failed");
  return { status: 200, body: "OK" };
}
