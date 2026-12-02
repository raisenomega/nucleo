import type { ReactElement } from "react";
import type { TranslationKey } from "@shared/i18n";
import type { PdfBrand } from "@shared/pdf/pdf-brand";

// Contrato de una fuente de "Documento de Núcleo" adjuntable al correo: lista sus
// documentos recientes y arma el PDF al vuelo (reusa los generadores existentes).
export type Tr = (k: TranslationKey) => string;

export interface NucleoDocItem { readonly id: string; readonly label: string; }

export interface NucleoDocSource {
  readonly key: string;
  readonly label: (es: boolean) => string;
  list(): Promise<NucleoDocItem[]>;
  build(id: string, brand: PdfBrand, t: Tr): Promise<{ element: ReactElement; filename: string } | null>;
}
