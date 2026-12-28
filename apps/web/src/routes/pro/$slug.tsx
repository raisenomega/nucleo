import { createFileRoute } from "@tanstack/react-router";
import { currentLang } from "@shared/seo/lang";
import { useProfessionalProfile } from "@directorio-public/presentation/useProfessionalProfile.hook";
import { ProfessionalProfile } from "@directorio-public/presentation/ProfessionalProfile";

export const Route = createFileRoute("/pro/$slug")({ component: ProProfilePage });

// DIR-2 · Perfil público del profesional /pro/{slug}. Público (cualquier host); reusa la lista activa por slug.
function ProProfilePage() {
  const { slug } = Route.useParams();
  const { pro, loading } = useProfessionalProfile(slug);
  const lang = currentLang() === "en" ? "en" : "es";
  if (loading) return <main className="px-6 py-24 text-center text-muted-foreground">…</main>;
  return <ProfessionalProfile lang={lang} p={pro} variant="public" />;
}
