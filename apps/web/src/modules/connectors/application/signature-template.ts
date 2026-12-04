import { type SigInput, type Template } from "@connectors/application/signature-base";
import { cardClassic, cardModern } from "@connectors/application/signature-cards";
import { cardDynamic } from "@connectors/application/signature-card-dynamic";

export type { Social, Template, SigInput } from "@connectors/application/signature-base";

// Arma la firma del NÚCLEO (esqueleto sin marca; colores/foto/logo como DATO) según la plantilla elegida.
export function buildSignature(i: SigInput, template: Template = "classic"): string {
  if (!i.name && !i.company) return ""; // sin datos útiles: no inyectar nada
  const card = template === "modern" ? cardModern(i) : template === "dynamic" ? cardDynamic(i) : cardClassic(i);
  return `<br><br>${card}`;
}
