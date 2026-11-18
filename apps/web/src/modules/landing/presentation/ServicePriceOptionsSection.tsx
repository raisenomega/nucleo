import { isReady } from "@shared/types/fetch-state.types";
import { useOrderForm } from "@order-forms/application/useOrderForm.hook";
import { supabaseOrderFormsRepository } from "@order-forms/infrastructure/supabase-order-forms.repository";
import { ServicePriceEditor } from "@landing/presentation/ServicePriceEditor";

// Carga el formulario del servicio y monta el editor de precios/add-ons cuando está listo.
export function ServicePriceOptionsSection({ formId }: { formId: string }) {
  const { state } = useOrderForm(supabaseOrderFormsRepository, formId);
  if (!isReady(state)) return null;
  return <ServicePriceEditor form={state.data} />;
}
