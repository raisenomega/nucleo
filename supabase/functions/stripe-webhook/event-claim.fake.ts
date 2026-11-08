// Fake en memoria del subconjunto de supabase-js que usa event-claim.ts. Solo lo importa el test.
// Modela como serializa Postgres dos writers sobre una fila: cada escritura evalua su WHERE y escribe en
// el mismo tick (atomica); cada lectura toma la foto y cede el turno antes de resolver. Los fallos se
// inyectan por operacion: "error" no escribe; "lost" escribe y pierde la respuesta.
import type { Db, DbError, Filter, Res } from "./event-claim.ts";

type Row = Record<string, unknown>;
type Where = (r: Row) => boolean;
export type Op = "insert" | "update" | "select";
export type Fault = "error" | "lost";

const lazy = (run: () => Res): PromiseLike<Res> => ({ then: (ok, ko) => Promise.resolve().then(run).then(ok, ko) });
const late = (res: Res): PromiseLike<Res> => new Promise<Res>((ok) => setTimeout(() => ok(res), 0));
const down: DbError = { code: "", message: "fetch failed" };
// LIKE solo con prefijo ('abc%'), que es lo unico que usa el modulo. NULL nunca casa, como en SQL.
const like = (v: unknown, p: string) => {
  if (!p.endsWith("%") || /[%_]/.test(p.slice(0, -1))) throw new Error(`fake: like ${p} no soportado`);
  return typeof v === "string" && v.startsWith(p.slice(0, -1));
};

export function fakeDb() {
  const rows = new Map<string, Row>();
  const faults: Partial<Record<Op, Fault>> = {};

  const update = (values: Row): Filter => {
    const where: Where[] = [];
    const write = (returning: boolean): Res => {
      if (faults.update === "error") return { data: null, error: down };
      const hit = [...rows.values()].filter((r) => where.every((w) => w(r))); // WHERE y escritura en el mismo tick
      for (const r of hit) Object.assign(r, values);
      if (faults.update === "lost") return { data: null, error: down };
      return { data: returning ? hit.map((r) => ({ ...r })) : null, error: null };
    };
    const add = (w: Where): Filter => { where.push(w); return f; };
    const f: Filter = {
      eq: (c, v) => add((r) => r[c] === v),
      is: (c, v) => add((r) => r[c] === v),
      like: (c, p) => add((r) => like(r[c], p)),
      lt: (c, v) => add((r) => { const s = r[c]; return typeof s === "string" && s < v; }),
      not: (c, op, v) => {
        if (op === "is") return add((r) => r[c] !== v);
        if (op === "like" && typeof v === "string") return add((r) => typeof r[c] === "string" && !like(r[c], v));
        throw new Error(`fake: not.${op} no soportado`);
      },
      select: () => lazy(() => write(true)),
      then: (ok, ko) => lazy(() => write(false)).then(ok, ko),
    };
    return f;
  };

  const insert = (row: Row) => lazy(() => {
    if (faults.insert === "error") return { error: down };
    const id = String(row.id);
    if (rows.has(id)) return { error: { code: "23505", message: "duplicate key value violates unique constraint" } };
    rows.set(id, { processed: false, processing_error: null, ...row });
    return { error: faults.insert === "lost" ? down : null };
  });

  const select = () => ({
    eq: (c: string, v: unknown) => ({
      maybeSingle: () => {
        const [hit] = [...rows.values()].filter((r) => r[c] === v); // foto ahora, respuesta en el siguiente turno
        return late(faults.select === "error" ? { data: null, error: down } : { data: hit ? { ...hit } : null, error: null });
      },
    }),
  });

  const db: Db = { from: () => ({ insert, update, select }) };
  return { db, rows, faults };
}
