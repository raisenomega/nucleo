import { MAX_LEN } from "../plan.types";
import { INPUT } from "../edit/field.ui";
import { Head } from "./Head";

// Casilla de texto larga (capacidad 10k, redimensionable). Value-based → reutilizable.
export function TextField({ title, hint, lines, value, onChange, maxLen }: {
  title: string; hint?: string; lines?: number; value: string; onChange: (v: string) => void; maxLen?: number;
}) {
  return (
    <label className="block">
      <Head title={title} hint={hint} />
      <textarea rows={lines ?? 3} maxLength={maxLen ?? MAX_LEN} value={value}
        onChange={(e) => onChange(e.target.value)} className={`${INPUT} ${(lines ?? 3) > 1 ? "min-h-20 " : ""}resize-y`} />
    </label>
  );
}
