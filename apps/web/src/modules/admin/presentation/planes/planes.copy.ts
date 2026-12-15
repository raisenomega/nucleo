// Copia bilingüe de /planes (ES/EN). La capa visual NO cambia; solo el texto sale de aquí por locale.
// Los planes base salen de la landing oficial (marketing_pricing_tiers, fuente única); esto cubre los
// labels + la copia de secciones + packs/caps (que no existen en la landing). Picks por useI18n().locale.
export type Lang = "es" | "en";
type Copy = {
  pageTitle: string; menu: string; panel: string;
  recommended: string; perMonth: string; buyPlan: string; buyPack: string; buyOne: string;
  baseTag: string; basePlatform: string; baseTitle: string; baseDesc: string; setupHdr: string; baseNote: string;
  packsTag: string; packsEyebrow: string; packsTitle: string; packsDesc: string; activeAgents: string; perMonthUpper: string;
  capsTag: string; capsEyebrow: string; capsTitle: string; capsDesc: string; interactions: string; whatsappMsgs: string; overage: string; perMo: string;
  capsNote1T: string; capsNote1B: string; capsNote2T: string; capsNote2B: string; capsFooter: string;
  ctaTitle: string; ctaDesc: string; ctaBtn: string;
  noPlan: string; upPrefix: string; upSuffix: string; upBtn: string; downPrefix: string; downSuffix: string;
  addonsTag: string; addonsEyebrow: string; addonsTitle: string; addonsDesc: string; forenseCta: string; emailTitle: string; emailDesc: string; mailboxes: string; buyEmail: string;
};
export const PLANES_COPY: Record<Lang, Copy> = {
  es: {
    pageTitle: "Planes y precios", menu: "Menú", panel: "Panel",
    recommended: "RECOMENDADO", perMonth: "/mes", buyPlan: "Activar plan", buyPack: "Activar pack", buyOne: "Comprar",
    baseTag: "01 · PLANES BASE", basePlatform: "PLATAFORMA", baseTitle: "Plan base", baseDesc: "Plataforma completa con usuarios ilimitados. Elige según tu etapa — cambias de plan cuando crezcas.", setupHdr: "SERVICIOS DE CONFIGURACIÓN (PAGO ÚNICO)", baseNote: "Usuarios ilimitados en los tres planes. Facturación mensual sin contrato de permanencia. Impuestos aplicables según jurisdicción.",
    packsTag: "02 · AGENT PACKS", packsEyebrow: "AGENTES IA", packsTitle: "Agent Packs", packsDesc: "Sobre cualquier plan base, activas un pack de agentes IA especializados. Tres niveles. Activación o cancelación sin fricción.", activeAgents: "agentes activos", perMonthUpper: "POR MES",
    capsTag: "04 · CAPACIDAD · USO AGENTES", capsEyebrow: "USO DE AGENTES IA", capsTitle: "Caps de uso por Agent Pack", capsDesc: "Cada pack incluye un allowance generoso de interacciones y mensajes WhatsApp. Si pasás el límite, overage automático a tarifa clara.", interactions: "INTERACTIONS", whatsappMsgs: "WHATSAPP MSGS", overage: "Overage", perMo: "/ mes",
    capsNote1T: "¿Por qué caps por interactions y no por usuarios?", capsNote1B: "Un admin que usa agentes 300 veces por mes vale como 10 choferes que usan 25. Caps por uso real son más justos y protegen de outliers sin castigar a tu equipo.", capsNote2T: "Sobre 100K interactions", capsNote2B: "Automáticamente pasas a Enterprise Custom metered billing con pricing negociado por volumen. Sin interrupciones de servicio.", capsFooter: "Dashboard de uso en vivo disponible en /settings/usage. Alertas proactivas al 75% y 100% del cap. Nunca te facturamos overage sin aviso previo.",
    ctaTitle: "Quiero contratar Agentes individuales", ctaDesc: "Contrata agentes uno por uno, sin pack.", ctaBtn: "Ver catálogo",
    noPlan: "Aún no tienes un plan base asignado.", upPrefix: "Lleva tu negocio al", upSuffix: "Desbloquea la máxima potencia de núcleo.", upBtn: "Mejorar", downPrefix: "¿Necesitas menos? Puedes bajar a", downSuffix: "cuando quieras.",
    addonsTag: "03 · ADD-ONS", addonsEyebrow: "COMPLEMENTOS", addonsTitle: "Add-ons", addonsDesc: "Complementos independientes que activas sobre cualquier plan base. Se contratan y cancelan por separado.", forenseCta: "Conocer Equipo Forense", emailTitle: "Correo corporativo", emailDesc: "Buzones bajo tu dominio, dentro de la bandeja de NÚCLEO. Más completo que un webmail suelto y sin contratos de años.", mailboxes: "buzones", buyEmail: "Activar correo",
  },
  en: {
    pageTitle: "Plans & pricing", menu: "Menu", panel: "Panel",
    recommended: "RECOMMENDED", perMonth: "/mo", buyPlan: "Activate plan", buyPack: "Activate pack", buyOne: "Buy",
    baseTag: "01 · BASE PLANS", basePlatform: "PLATFORM", baseTitle: "Base plan", baseDesc: "A complete platform with unlimited users. Pick by your stage — change plan as you grow.", setupHdr: "SETUP SERVICES (ONE-TIME)", baseNote: "Unlimited users on all three plans. Monthly billing, no lock-in contract. Taxes apply per jurisdiction.",
    packsTag: "02 · AGENT PACKS", packsEyebrow: "AI AGENTS", packsTitle: "Agent Packs", packsDesc: "On top of any base plan, activate a pack of specialized AI agents. Three levels. Activate or cancel without friction.", activeAgents: "active agents", perMonthUpper: "PER MONTH",
    capsTag: "04 · CAPACITY · AGENT USAGE", capsEyebrow: "AI AGENT USAGE", capsTitle: "Usage caps per Agent Pack", capsDesc: "Each pack includes a generous allowance of interactions and WhatsApp messages. Past the limit, automatic overage at a clear rate.", interactions: "INTERACTIONS", whatsappMsgs: "WHATSAPP MSGS", overage: "Overage", perMo: "/ mo",
    capsNote1T: "Why caps by interactions and not by users?", capsNote1B: "An admin using agents 300 times a month is worth 10 drivers using them 25. Usage-based caps are fairer and protect against outliers without penalizing your team.", capsNote2T: "Over 100K interactions", capsNote2B: "You automatically move to Enterprise Custom metered billing with volume-negotiated pricing. No service interruptions.", capsFooter: "Live usage dashboard available at /settings/usage. Proactive alerts at 75% and 100% of the cap. We never bill overage without prior notice.",
    ctaTitle: "I want to hire individual Agents", ctaDesc: "Hire agents one by one, no pack.", ctaBtn: "View catalog",
    noPlan: "You don't have a base plan assigned yet.", upPrefix: "Take your business to", upSuffix: "Unlock the full power of núcleo.", upBtn: "Upgrade", downPrefix: "Need less? You can move down to", downSuffix: "whenever you want.",
    addonsTag: "03 · ADD-ONS", addonsEyebrow: "ADD-ONS", addonsTitle: "Add-ons", addonsDesc: "Independent add-ons you activate on top of any base plan. Subscribed and cancelled separately.", forenseCta: "Explore Forensic Team", emailTitle: "Corporate email", emailDesc: "Mailboxes under your domain, inside the NÚCLEO inbox. More complete than standalone webmail and with no multi-year contracts.", mailboxes: "mailboxes", buyEmail: "Activate email",
  },
};
