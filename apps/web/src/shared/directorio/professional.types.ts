// DIR-0 · Directorio de profesionales (BC en shared/, patrón shared/portal). Tipos del lado PÚBLICO (sin PII de contacto).
export interface DirectorioCategory {
  readonly key: string; readonly labelEs: string; readonly labelEn: string;
  readonly icon: string; readonly licenseBoard: string; readonly sortOrder: number;
}
export interface PublicProfessional {
  readonly slug: string; readonly displayName: string; readonly avatarUrl: string;
  readonly category: string; readonly specialty: string; readonly services: readonly string[];
  readonly licenseNumber: string; readonly licenseVerified: boolean; readonly yearsExperience: number | null;
  readonly rateDisplay: string; readonly availabilityStatus: string; readonly availabilityNote: string;
  readonly availabilityHours: readonly string[]; // DIR-R32 (franjas públicas desde la vista professionals_public)
  readonly coverageZone: string; readonly bio: string;
  readonly ratingAvg: number; readonly reviewsCount: number; readonly tier: string; readonly source: string;
}

// DIR-1d · Onboarding del profesional (lado autenticado).
export interface ProOnboardingInput {
  readonly displayName: string; readonly category: string; readonly specialty: string;
  readonly services: readonly string[];
  readonly licenseNumber: string; readonly licenseBoard: string;
  readonly yearsExperience: number | null;
  readonly rateDisplay: string; readonly coverageZone: string; readonly bio: string;
  readonly taxId: string; readonly coverageZones: readonly string[]; // DIR-R23a (taxId PRIVADO; zones múltiples)
}
export interface MyProfessional {
  readonly slug: string; readonly displayName: string; readonly category: string;
  readonly specialty: string; readonly status: string;
  readonly licenseVerified: boolean; readonly tier: string;
}
// DIR-R23b · Categoría propia propuesta por un pro (pendiente de moderación del superadmin).
export interface CategoryProposal { readonly id: string; readonly label: string; readonly status: string; }
export interface AdminCategoryProposal {
  readonly id: string; readonly label: string; readonly professionalName: string; readonly createdAt: string;
}

// DIR-3b · Solicitud entrante vista por el profesional en su inbox (/pro/solicitudes).
export interface ProRequest {
  readonly id: string; readonly category: string; readonly serviceType: string;
  readonly detail: string; readonly contactPhone: string; readonly urgency: string;
  readonly status: string; readonly createdAt: string;
}

// DIR-4a · Adjudicación (lado tenant): solicitud propia + propuestas recibidas.
export interface TenantRequest {
  readonly id: string; readonly category: string; readonly serviceType: string;
  readonly detail: string; readonly urgency: string; readonly status: string;
  readonly createdAt: string; readonly proposalsCount: number;
}
export interface TenantProposal {
  readonly id: string; readonly professionalSlug: string; readonly professionalName: string;
  readonly avatarUrl: string;
  readonly scope: string; readonly priceAmount: number | null; readonly priceNote: string;
  readonly estimatedDays: number | null; readonly status: string; readonly createdAt: string;
}

// DIR-1e · Ficha para moderación del super-admin (con credenciales, sin PII de contacto extra).
export interface AdminProfessional {
  readonly userId: string; readonly slug: string; readonly displayName: string;
  readonly category: string; readonly specialty: string; readonly services: readonly string[];
  readonly licenseNumber: string; readonly licenseBoard: string; readonly yearsExperience: number | null;
  readonly rateDisplay: string; readonly coverageZone: string; readonly bio: string;
  readonly status: string; readonly createdAt: string;
}
