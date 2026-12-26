import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { COMPRA_SIMPLE } from "@order-forms/domain/templates/compra-simple.template";
import { EVALUACION } from "@order-forms/domain/templates/evaluacion.template";
import { INSTALACION } from "@order-forms/domain/templates/instalacion.template";
import { SERVICIO_RECURRENTE } from "@order-forms/domain/templates/servicio-recurrente.template";
import { SUSCRIPCION_MENSUAL } from "@order-forms/domain/templates/suscripcion-mensual.template";
import { SUSCRIPCION_ADICIONALES } from "@order-forms/domain/templates/suscripcion-adicionales.template";

export const FORM_TEMPLATES: FormTemplate[] = [
  COMPRA_SIMPLE, EVALUACION, INSTALACION, SERVICIO_RECURRENTE, SUSCRIPCION_MENSUAL, SUSCRIPCION_ADICIONALES,
];
