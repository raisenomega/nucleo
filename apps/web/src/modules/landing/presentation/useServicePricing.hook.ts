import { useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import { isReady } from "@shared/types/fetch-state.types";
import { useOrderForm } from "@order-forms/application/useOrderForm.hook";
import { useOrderFormActions } from "@order-forms/application/useOrderFormActions.hook";
import { supabaseOrderFormsRepository } from "@order-forms/infrastructure/supabase-order-forms.repository";
import type { EditorField, FieldOption } from "@order-forms/domain/order-form-field.types";

// Edita los precios/frecuencias de un servicio REUSANDO su formulario de orden y el save path ya probado
// (saveFields → el backend sincroniza la regla de precio + display). Solo expone los campos CON precio
// (frecuencia en suscripciones; cantidad/opción en one-time). Cero lógica de precios nueva.
export function useServicePricing(formId: string) {
  const { session } = useSession();
  const { state, reload } = useOrderForm(supabaseOrderFormsRepository, formId);
  const a = useOrderFormActions(supabaseOrderFormsRepository);
  const [draft, setDraft] = useState<Record<string, FieldOption[]>>({});
  const all: EditorField[] = isReady(state) ? state.data.fields : [];
  const priced = all.filter((f) => f.options.some((o) => o.price != null));
  const optionsOf = (f: EditorField) => draft[f.id] ?? f.options;
  const setOptions = (id: string, opts: FieldOption[]) => setDraft((p) => ({ ...p, [id]: opts }));
  const dirty = Object.keys(draft).length > 0;
  async function save() {
    const fields = priced.map((f) => ({ ...f, options: optionsOf(f) }));
    const r = await a.saveFields(session?.tenantId ?? "", formId, fields, []);
    if (r.ok) { setDraft({}); await reload(); }
    return r;
  }
  return { loading: state.status === "loading", priced, optionsOf, setOptions, dirty, busy: a.busy, save };
}
