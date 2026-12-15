// Caps de uso por Agent Pack — "Pricing & Plans 2026" · pág. 04. Bilingüe (overage por locale).
export type Cap = { name: string; price: string; interactions: string; whatsapp: string; overageEs: string; overageEn: string; recommended?: boolean };

export const CAPS: Cap[] = [
  { name: "Essentials", price: "149", interactions: "3,000", whatsapp: "1,000", overageEs: "$0.05 / interacción · $0.07 / msg", overageEn: "$0.05 / interaction · $0.07 / msg" },
  { name: "Professional", price: "399", interactions: "10,000", whatsapp: "3,000", overageEs: "$0.04 / interacción · $0.06 / msg", overageEn: "$0.04 / interaction · $0.06 / msg", recommended: true },
  { name: "Enterprise Complete", price: "899", interactions: "40,000", whatsapp: "10,000", overageEs: "$0.03 / interacción · $0.05 / msg", overageEn: "$0.03 / interaction · $0.05 / msg" },
];
