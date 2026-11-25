import type { TranslationKey } from "./translations.keys";

export const enOrdersPublic = {
  opTitle: "Order", opPayment: "Payment method", opSubtotal: "Subtotal", opTax: "Tax", opShipping: "Shipping", opTotal: "Total",
  opCoupon: "Coupon", opDiscount: "Discount", opCouponApplied: "Coupon applied — You save {amount}", opCouponInvalid: "Invalid or expired coupon", opCouponRemove: "Remove", opCouponApply: "Apply", opSubmit: "Confirm order", opSubmitting: "Sending…",
  opSuccess: "Order received!", opSuccessMsg: "A representative will contact you within 24 hours to coordinate payment and delivery.", opClose: "Close",
  opErrForm: "Please review the form fields.", opErrTotal: "Total mismatch. Please reload and try again.",
  opErrRate: "Too many attempts. Please wait a moment.", opErrCoupon: "Invalid coupon.", opErrPayment: "Payment method unavailable.",
  opErrNetwork: "Could not submit the order.", opOrderBtn: "Order", opSubscribeBtn: "Subscribe", billingRecurring: "Subscription",
  opRecurringPrefix: "Auto-subscription:", opRecurringSuffix: "per cycle",
  offFirstCycle: "first cycle", offThen: "then", offAcceptPrefix: "I accept the terms of the", offAcceptCycles: "cycle commitment.",
  offSave: "You save", offTermsTitle: "Subscription Terms (view)", offAcceptRead: "I confirm I have read and accept the Subscription Terms",
  offNextCycle: "Next cycle", offReversalLine: "Reversal if you cancel before the commitment", offDiscountApplied: "Discount applied", offTotalToday: "Total paid today",
  opCopyDetails: "Copy details", opAthSent: "I already sent the payment", opUnderstood: "Got it",
  opAthThanks: "Thanks! We'll verify your payment and confirm by email within 24 hours.",
  checkoutRequiredField: "Please complete the required fields to continue.", viewTermsLink: "View",
  opSummaryTitle: "Order Summary", opCancel: "Cancel",
  promoPriceLine: "Price line (header)", promoSummaryLine: "Summary main line", promoIncludedLine: "'Included' line",
  promoIncludedLabelField: "'Included' value", promoTotalLabelField: "Total label", promoRecurringNote: "Recurring note",
  promoTermsLabelField: "Terms link label", promoTermsText: "Terms & conditions text", promoSecHeader: "Offer header",
  promoSecSummary: "Order summary", promoSecTerms: "Terms & conditions", promoIncluded: "Included",
  promoTotalToday: "Total today", promoAcceptPrefix: "By submitting, I accept the", promoTermsDefault: "Offer terms & conditions",
} satisfies Partial<Record<TranslationKey, string>>;
