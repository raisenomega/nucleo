// Add-ons independientes (sobre cualquier plan base). Bilingüe. NO son packs de agentes: cada uno se
// activa/cancela por separado. Forense va a su propia página (/forense); el correo al checkout stub.
export type ForenseAddon = { name: string; subtitleEs: string; subtitleEn: string; descEs: string; descEn: string; price: string };
export type EmailPack = { name: string; nameEn: string; mailboxes: string; price: string; sku: string; recommended?: boolean };

export const FORENSE_ADDON: ForenseAddon = {
  name: "Agente Fiscal y Contable IA", price: "99",
  subtitleEs: "AUDITORÍA FISCAL FORENSE", subtitleEn: "FORENSIC TAX AUDIT",
  descEs: "Auditoría fiscal forense continua: detecta deducciones perdidas y recupera sobrepagos (hasta 3 años atrás), arma tu paquete de defensa con base legal citable y te avisa de cada vencimiento. Trabaja sobre tus libros, sin contratar un CPA aparte.",
  descEn: "Continuous forensic tax audit: finds missed deductions and recovers overpayments (up to 3 years back), builds your defense package with citable legal basis and alerts you to every deadline. Works on your books, no separate CPA needed.",
};

// Costo mayorista del buzón ~$1-3/mes → los packs dejan margen. Incluyen la bandeja de NÚCLEO.
export const EMAIL_INCLUDES_ES = "Buzones @tudominio.com dentro de la bandeja de NÚCLEO · firma corporativa · los agentes IA trabajan sobre tu correo (con Agent Pack). Sin contratos de años.";
export const EMAIL_INCLUDES_EN = "Mailboxes @yourdomain.com inside the NÚCLEO inbox · corporate signature · AI agents work on your email (with Agent Pack). No multi-year contracts.";
export const EMAIL_EXTRA_ES = "¿Necesitas más? Buzón adicional $9/mes. Sobre volumen alto, pricing negociado.";
export const EMAIL_EXTRA_EN = "Need more? Additional mailbox $9/mo. On high volume, negotiated pricing.";

export const EMAIL_PACKS: EmailPack[] = [
  { name: "Básico", nameEn: "Basic", mailboxes: "3", price: "19", sku: "email_basico" },
  { name: "Equipo", nameEn: "Team", mailboxes: "10", price: "49", sku: "email_equipo", recommended: true },
  { name: "Negocio", nameEn: "Business", mailboxes: "25", price: "99", sku: "email_negocio" },
];
