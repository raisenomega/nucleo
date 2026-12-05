import type { LandingFaq, FaqInput } from "@landing/domain/landing-faq.types";

export interface FaqRow { id: string; category: string | null; category_en: string | null; question: string; question_en: string | null; answer: string; answer_en: string | null; language: string | null; is_active: boolean; display_order: number; }
export const toFaq = (r: FaqRow): LandingFaq => ({
  id: r.id, category: r.category ?? "", categoryEn: r.category_en ?? "", question: r.question, questionEn: r.question_en ?? "", answer: r.answer, answerEn: r.answer_en ?? "",
  language: r.language ?? "es", isActive: r.is_active, displayOrder: r.display_order,
});
export const fromFaq = (i: FaqInput) => ({
  category: i.category || null, category_en: i.categoryEn || null, question: i.question, question_en: i.questionEn || null, answer: i.answer, answer_en: i.answerEn || null,
  language: i.language, is_active: i.isActive, display_order: i.displayOrder,
});
