import { useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import { useOrderFormActions } from "@order-forms/application/useOrderFormActions.hook";
import { supabaseOrderFormsRepository } from "@order-forms/infrastructure/supabase-order-forms.repository";
import type { EditorField, FieldPatch } from "@order-forms/domain/order-form-field.types";
import type { OrderFormFull } from "@order-forms/domain/order-form.types";
import { isFrequencyField } from "@landing/presentation/frequency.util";

const isAddon = (f: EditorField) => (f.validation as { unit_price?: unknown })?.unit_price != null;
const isFreq = (f: EditorField) => isFrequencyField(f.options.map((o) => o.value));
const isPriced = (f: EditorField) => f.options.some((o) => o.price != null);
const makeAddon = (order: number): EditorField => {
  const id = crypto.randomUUID();
  return { id, kind: "select", fieldKey: `addon_${id.slice(0, 5)}`, orderIndex: order,
    labelEs: "", labelEn: "", placeholderEs: "", placeholderEn: "", required: false, groupName: "",
    validation: { unit_price: 0, min: 0, max: 20, default: "0" },
    options: [0, 1, 2, 3, 4].map((n) => ({ value: String(n), label_es: n === 0 ? "Ninguno" : `+${n}`, label_en: n === 0 ? "None" : `+${n}` })),
    conditionalOn: null };
};

// Carril A: edita precios de opciones (frecuencia/tier: solo editar, sin añadir → evita el $0) y hace CRUD de
// add-ons (unit_price por unidad). Guarda por saveFields (el trigger _sync_field_pricing sincroniza la regla).
export function useServicePriceEditor(form: OrderFormFull) {
  const { session } = useSession();
  const a = useOrderFormActions(supabaseOrderFormsRepository);
  const [fields, setFields] = useState<EditorField[]>(form.fields);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  // Values originales por campo: bloquean el `value` de los tiers ya ligados a una regla (editar un tier nuevo sí).
  const [origValues] = useState(() => new Map(form.fields.map((f) => [f.id, new Set(f.options.map((o) => o.value))] as const)));
  const patch = (id: string, p: FieldPatch) => { setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...p } : f))); setDirty(true); };
  const remove = (id: string) => { setFields((fs) => fs.filter((f) => f.id !== id)); setDeletedIds((d) => [...d, id]); setDirty(true); };
  const addAddon = () => { setFields((fs) => [...fs, makeAddon(fs.length)]); setDirty(true); };
  async function save() {
    const r = await a.saveFields(session?.tenantId ?? "", form.id, fields, deletedIds);
    if (r.ok) { setDeletedIds([]); setDirty(false); }
    return r;
  }
  const freqFields = fields.filter((f) => !isAddon(f) && isFreq(f));
  const priceFields = fields.filter((f) => !isAddon(f) && !isFreq(f) && isPriced(f));
  // Un tier de cantidad incompleto (value vacío, precio nulo, o value duplicado) cobraría $0 → bloquea el guardado.
  const tierIncomplete = priceFields.some((f) => {
    const vals = f.options.map((o) => o.value.trim());
    return f.options.some((o) => o.value.trim() === "" || o.price == null) || new Set(vals).size !== vals.length;
  });
  return {
    freqFields, priceFields,
    addonFields: fields.filter(isAddon),
    freqIncomplete: freqFields.some((f) => f.options.some((o) => o.price == null)),
    tierIncomplete,
    lockedFor: (id: string) => origValues.get(id) ?? new Set<string>(),
    patch, remove, addAddon, save, dirty, busy: a.busy,
  };
}
