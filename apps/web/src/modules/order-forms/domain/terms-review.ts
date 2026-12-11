// Puro: ¿los T&C del formulario aún necesitan que el tenant los revise/reemplace?
// True si están vacíos o siguen siendo el borrador base (prefijo PENDIENTE_/PENDING_, que OrderModal ignora).
const isPlaceholder = (t: string): boolean => !t.trim() || /^(PENDIENTE_|PENDING_)/.test(t.trim());

export function needsTermsReview(termsEs: string, termsEn: string): boolean {
  return isPlaceholder(termsEs) || isPlaceholder(termsEn);
}
