// Mapas código de error -> clave i18n. ERR: validación/creación de orden. PAY_ERR: checkout Stripe.
export const ERR: Record<string, string> = { total_mismatch: "opErrTotal", rate_limited: "opErrRate", coupon_invalid: "opErrCoupon", payment_method_invalid: "opErrPayment", form_invalid: "opErrForm" };
export const PAY_ERR: Record<string, string> = { stripe_not_enabled: "payErrNotEnabled", no_secret: "payErrNoSecret", stripe_unreachable: "payErrUnreachable", stripe_rejected: "payErrRejected", already_paid: "payErrAlreadyPaid", nothing_to_pay: "payErrNothing", not_found: "payErrNotFound" };
