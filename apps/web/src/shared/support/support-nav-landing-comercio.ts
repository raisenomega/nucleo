import type { NavSub } from "@shared/support/support-nav-types";

// LANDING · Comercio y legal (4 páginas, gate settings:edit). Cupones (/coupons): cupón + promo emergente.
// Métodos de pago (/payment-methods): manuales + Stripe. Ofertas (/ofertas): oferta trending con reversión.
// Legal (/legal): 4 políticas fijas + términos personalizados.
const S = "settings";
export const LANDING_COMERCIO_SUBS: NavSub[] = [
  { key: "couponNew", to: "/settings/landing/coupons", mod: S, parent: "landingCoupons", hint: "subLaCoupNew" },
  { key: "couponExpires", to: "/settings/landing/coupons", mod: S, parent: "landingCoupons", hint: "subLaCoupExpiry" },
  { key: "promoCreate", to: "/settings/landing/coupons", mod: S, parent: "landingCoupons", hint: "subLaCoupPromo" },
  { key: "newPaymentMethod", to: "/settings/landing/payment-methods", mod: S, parent: "landingPaymentMethods", hint: "subLaPayNew" },
  { key: "landingOffersNew", to: "/settings/landing/ofertas", mod: S, parent: "landingOffers", hint: "subLaOffNew" },
  { key: "legalTerms", to: "/settings/landing/legal", mod: S, parent: "landingLegal", hint: "subLaLegalPolicies" },
  { key: "legalCustomTitle", to: "/settings/landing/legal", mod: S, parent: "landingLegal", hint: "subLaLegalCustom" },
];

export const LANDING_COMERCIO_SYNONYMS: Partial<Record<string, string[]>> = {
  couponNew: ["nuevo cupon", "crear cupon", "codigo de descuento", "descuento"],
  couponExpires: ["vigencia del cupon", "expiracion del cupon", "usos del cupon", "cupon ilimitado"],
  promoCreate: ["promo emergente", "oferta promocional", "popup de oferta"],
  newPaymentMethod: ["metodo de pago", "ath movil", "efectivo al recibir", "transferencia bancaria", "como cobro", "stripe tarjeta"],
  landingOffersNew: ["nueva oferta", "oferta trending", "precio gancho", "oferta recurrente", "reversion"],
  legalTerms: ["politicas legales", "terminos y condiciones", "privacidad", "devoluciones", "datos"],
  legalCustomTitle: ["terminos personalizados", "pagina legal extra", "politica adicional"],
};
