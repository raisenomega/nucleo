// DIR-1a · Textos ES/EN de la landing pública del Directorio (patrón @raisen-marketing/data/copy, sin i18n global).
export type DirLang = "es" | "en";
export const DIR_COPY = {
  es: {
    heroTitle: "Conecta con negocios de todo Puerto Rico",
    heroSub: "El directorio donde los profesionales reciben solicitudes de servicio de los negocios que los necesitan: CPA, abogados, tasadores, seguros, notarios y más.",
    join: "Únete al Directorio", haveAccount: "¿Ya tienes cuenta?", noAccount: "¿No tienes cuenta?",
    login: "Entrar", register: "Regístrate", emailLabel: "Correo", pwLabel: "Contraseña",
    regTitle: "Regístrate como profesional", regName: "Nombre o razón social", regCta: "Crear cuenta",
    regPwConfirm: "Confirmar contraseña", regPwRule: "Mínimo 8 caracteres.", regPwMismatch: "Las contraseñas no coinciden.",
    regInvalid: "Revisa tus datos: nombre, correo válido y contraseña de 8+ caracteres.",
    regDone: "Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.",
    loginTitle: "Entra a tu cuenta", catsTitle: "Especialidades", prosTitle: "Profesionales verificados",
    prosEmpty: "Pronto verás aquí profesionales con licencia de Puerto Rico y reseñas reales.",
    onbTitle: "Completa tu tarjeta de profesional",
    onbSub: "Esta información aparecerá en tu perfil del directorio una vez verificada.",
    onbName: "Nombre o razón social", onbCategory: "Especialidad principal", onbSpecialty: "Qué haces (una línea)",
    onbServices: "Servicios (separados por coma)", onbLicense: "Número de licencia", onbBoard: "Junta o colegio",
    onbYears: "Años de experiencia", onbRate: "Tarifa (ej. $85-120/hora)", onbZone: "Zona de cobertura o pueblos (separa con coma)",
    onbBio: "Sobre ti", onbSubmit: "Enviar para verificación", onbLoading: "Cargando…",
    onbPendingTitle: "Tu tarjeta está en revisión",
    onbPending: "Recibimos tu información. La verificaremos y te avisaremos cuando tu perfil esté activo en el directorio.",
    onbActiveTitle: "Tu perfil está activo", onbActive: "Ya apareces en el directorio: los negocios pueden verte y enviarte solicitudes.", onbRejectedTitle: "Tu solicitud no fue aprobada", onbRejected: "Revisa tus datos y vuelve a enviar tu tarjeta para una nueva verificación.",
    gridTitle: "Directorio de profesionales", gridSub: "Encuentra y contrata profesionales con licencia de Puerto Rico.",
    searchPh: "Buscar profesional, servicio…", fAllSpecialties: "Todas las especialidades", fAllLocations: "Toda la isla", fAllTiers: "Todos los planes",
    tierBasico: "Básico", tierElite: "Elite", tierPremium: "Premium", gridEmpty: "No encontramos profesionales con esos filtros.", loading: "Cargando…",
    cardViewProfile: "Ver perfil", cardContact: "Contactar", soon: "Próximamente", verified: "Licencia verificada", reviewsWord: "reseñas", yearsExp: "años exp.",
    srcDirectorio: "Directorio", srcCpa: "Portal CPA", srcLegado: "Legado",
    profileBack: "Volver al directorio", profileBackPortal: "Volver a mi tarjeta", profileServices: "Servicios", profileAbout: "Sobre", profileNotFound: "No encontramos este perfil.",
    reqTitle: "Enviar solicitud", reqType: "Tipo de servicio (ej. Cierre fiscal 2025)", reqDetail: "Cuéntale al profesional qué necesitas…", reqPhone: "Teléfono de contacto (opcional)",
    reqSubmit: "Enviar solicitud", reqDone: "Solicitud enviada. El profesional la verá en su bandeja y te responderá.", reqError: "No pudimos enviar la solicitud. Intenta de nuevo.",
    urgLow: "Urgencia baja", urgNormal: "Urgencia normal", urgHigh: "Urgencia alta",
    loginNotPro: "Esta cuenta no pertenece al Directorio profesional. Usa el acceso que te corresponde.", onbSignOut: "Cerrar sesión",
  },
  en: {
    heroTitle: "Connect with businesses across Puerto Rico",
    heroSub: "The directory where professionals receive service requests from the businesses that need them: CPAs, attorneys, appraisers, insurance, notaries and more.",
    join: "Join the Directory", haveAccount: "Already have an account?", noAccount: "Don't have an account?",
    login: "Sign in", register: "Sign up", emailLabel: "Email", pwLabel: "Password",
    regTitle: "Sign up as a professional", regName: "Name or business name", regCta: "Create account",
    regPwConfirm: "Confirm password", regPwRule: "At least 8 characters.", regPwMismatch: "Passwords don't match.",
    regInvalid: "Check your details: name, a valid email and a password of 8+ characters.",
    regDone: "Account created. Check your email to confirm, then sign in.",
    loginTitle: "Sign in to your account", catsTitle: "Specialties", prosTitle: "Verified professionals",
    prosEmpty: "Soon you'll see professionals licensed in Puerto Rico with real reviews here.",
    onbTitle: "Complete your professional card",
    onbSub: "This information will appear on your directory profile once verified.",
    onbName: "Name or business name", onbCategory: "Primary specialty", onbSpecialty: "What you do (one line)",
    onbServices: "Services (comma separated)", onbLicense: "License number", onbBoard: "Board or association",
    onbYears: "Years of experience", onbRate: "Rate (e.g. $85-120/hr)", onbZone: "Coverage area or towns (comma separated)",
    onbBio: "About you", onbSubmit: "Submit for verification", onbLoading: "Loading…",
    onbPendingTitle: "Your card is under review",
    onbPending: "We received your information. We'll verify it and let you know when your profile is active in the directory.",
    onbActiveTitle: "Your profile is active", onbActive: "You're now in the directory: businesses can see you and send you requests.", onbRejectedTitle: "Your application was not approved", onbRejected: "Review your details and resubmit your card for a new verification.",
    gridTitle: "Professional directory", gridSub: "Find and hire licensed professionals in Puerto Rico.",
    searchPh: "Search professional, service…", fAllSpecialties: "All specialties", fAllLocations: "All of Puerto Rico", fAllTiers: "All plans",
    tierBasico: "Basic", tierElite: "Elite", tierPremium: "Premium", gridEmpty: "No professionals match those filters.", loading: "Loading…",
    cardViewProfile: "View profile", cardContact: "Contact", soon: "Coming soon", verified: "License verified", reviewsWord: "reviews", yearsExp: "yrs exp.",
    srcDirectorio: "Directory", srcCpa: "CPA Portal", srcLegado: "Legado",
    profileBack: "Back to directory", profileBackPortal: "Back to my card", profileServices: "Services", profileAbout: "About", profileNotFound: "Profile not found.",
    reqTitle: "Send request", reqType: "Service type (e.g. 2025 fiscal close)", reqDetail: "Tell the professional what you need…", reqPhone: "Contact phone (optional)",
    reqSubmit: "Send request", reqDone: "Request sent. The professional will see it in their inbox and reply.", reqError: "We couldn't send the request. Try again.",
    urgLow: "Low urgency", urgNormal: "Normal urgency", urgHigh: "High urgency",
    loginNotPro: "This account is not part of the professional Directory. Use the sign-in that matches your account.", onbSignOut: "Sign out",
  },
} as const;

export const tierLabel = (lang: DirLang, tier: string): string => {
  const m = DIR_COPY[lang];
  return tier === "premium" ? m.tierPremium : tier === "elite" ? m.tierElite : m.tierBasico;
};
export const sourceLabel = (lang: DirLang, source: string): string => {
  const m = DIR_COPY[lang];
  return source === "cpa_portal" ? m.srcCpa : source === "legado" ? m.srcLegado : m.srcDirectorio;
};
