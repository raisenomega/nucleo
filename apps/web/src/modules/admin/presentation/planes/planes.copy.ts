// Copia bilingüe de /planes (ES/EN). La capa visual NO cambia; solo el texto sale de aquí por locale.
// Los planes base salen de la landing oficial (marketing_pricing_tiers, fuente única); esto cubre los
// labels + la copia de secciones + packs/caps (que no existen en la landing). Picks por useI18n().locale.
export type Lang = "es" | "en";
type Copy = {
  pageTitle: string; menu: string; panel: string;
  recommended: string; perMonth: string; buyPlan: string; buyPack: string; buyOne: string;
  baseTag: string; basePlatform: string; baseTitle: string; baseDesc: string; setupHdr: string; baseNote: string;
  packsTag: string; packsEyebrow: string; packsTitle: string; packsDesc: string; activeAgents: string; perMonthUpper: string;
  noPlan: string; upPrefix: string; upSuffix: string; upBtn: string; downPrefix: string; downSuffix: string;
  addonsTag: string; addonsEyebrow: string; addonsTitle: string; addonsDesc: string; forenseCta: string; emailTitle: string; emailDesc: string; mailboxes: string; buyEmail: string; emailSoon: string; checkoutSuccessTitle: string; checkoutSuccessBody: string; dismiss: string;
};
export const PLANES_COPY: Record<Lang, Copy> = {
  es: {
    pageTitle: "Planes y precios", menu: "Menú", panel: "Panel",
    recommended: "RECOMENDADO", perMonth: "/mes", buyPlan: "Activar plan", buyPack: "Activar pack", buyOne: "Comprar",
    baseTag: "01 · PLANES BASE", basePlatform: "PLATAFORMA", baseTitle: "Plan base", baseDesc: "Plataforma completa con usuarios ilimitados. Elige según tu etapa — cambias de plan cuando crezcas.", setupHdr: "SERVICIOS DE CONFIGURACIÓN (PAGO ÚNICO)", baseNote: "Usuarios ilimitados en los tres planes. Facturación mensual sin contrato de permanencia. Impuestos aplicables según jurisdicción.",
    packsTag: "02 · AGENT PACKS", packsEyebrow: "AGENTES IA", packsTitle: "Agent Packs", packsDesc: "Sobre cualquier plan base, activas un pack de agentes IA especializados. Tres niveles. Activación o cancelación sin fricción.", activeAgents: "agentes activos", perMonthUpper: "POR MES",
    noPlan: "Aún no tienes un plan base asignado.", upPrefix: "Lleva tu negocio al", upSuffix: "Desbloquea la máxima potencia de núcleo.", upBtn: "Mejorar", downPrefix: "¿Necesitas menos? Puedes bajar a", downSuffix: "cuando quieras.",
    addonsTag: "03 · ADD-ONS", addonsEyebrow: "COMPLEMENTOS", addonsTitle: "Add-ons", addonsDesc: "Complementos independientes que activas sobre cualquier plan base. Se contratan y cancelan por separado.", forenseCta: "Activar", emailTitle: "Correo corporativo", emailDesc: "Buzones bajo tu dominio, dentro de la bandeja de NÚCLEO. Más completo que un webmail suelto y sin contratos de años.", mailboxes: "buzones", buyEmail: "Activar correo", emailSoon: "Próximamente", checkoutSuccessTitle: "¡Pago recibido!", checkoutSuccessBody: "Tu suscripción se está activando. Puede tardar unos segundos en reflejarse; si no ves el cambio, recarga la página.", dismiss: "Cerrar",
  },
  en: {
    pageTitle: "Plans & pricing", menu: "Menu", panel: "Panel",
    recommended: "RECOMMENDED", perMonth: "/mo", buyPlan: "Activate plan", buyPack: "Activate pack", buyOne: "Buy",
    baseTag: "01 · BASE PLANS", basePlatform: "PLATFORM", baseTitle: "Base plan", baseDesc: "A complete platform with unlimited users. Pick by your stage — change plan as you grow.", setupHdr: "SETUP SERVICES (ONE-TIME)", baseNote: "Unlimited users on all three plans. Monthly billing, no lock-in contract. Taxes apply per jurisdiction.",
    packsTag: "02 · AGENT PACKS", packsEyebrow: "AI AGENTS", packsTitle: "Agent Packs", packsDesc: "On top of any base plan, activate a pack of specialized AI agents. Three levels. Activate or cancel without friction.", activeAgents: "active agents", perMonthUpper: "PER MONTH",
    noPlan: "You don't have a base plan assigned yet.", upPrefix: "Take your business to", upSuffix: "Unlock the full power of núcleo.", upBtn: "Upgrade", downPrefix: "Need less? You can move down to", downSuffix: "whenever you want.",
    addonsTag: "03 · ADD-ONS", addonsEyebrow: "ADD-ONS", addonsTitle: "Add-ons", addonsDesc: "Independent add-ons you activate on top of any base plan. Subscribed and cancelled separately.", forenseCta: "Activate", emailTitle: "Corporate email", emailDesc: "Mailboxes under your domain, inside the NÚCLEO inbox. More complete than standalone webmail and with no multi-year contracts.", mailboxes: "mailboxes", buyEmail: "Activate email", emailSoon: "Coming soon", checkoutSuccessTitle: "Payment received!", checkoutSuccessBody: "Your subscription is being activated. It may take a few seconds to reflect; if you don't see the change, reload the page.", dismiss: "Dismiss",
  },
};
