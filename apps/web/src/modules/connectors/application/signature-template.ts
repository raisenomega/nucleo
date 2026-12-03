import { type SigInput, type Template } from "@connectors/application/signature-base";
import { cardClassic, cardModern } from "@connectors/application/signature-cards";

export type { Social, Template, SigInput } from "@connectors/application/signature-base";

// Arma la firma del NÚCLEO (esqueleto sin marca; colores/foto/logo como DATO) según la plantilla elegida.
export function buildSignature(i: SigInput, template: Template = "classic"): string {
  if (!i.name && !i.company) return ""; // sin datos útiles: no inyectar nada
  return `<br><br>${template === "modern" ? cardModern(i) : cardClassic(i)}`;
}
