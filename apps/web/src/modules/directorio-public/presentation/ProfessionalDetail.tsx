import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { ProfessionalHero } from "./ProfessionalHero";
import { ProfessionalActions } from "./ProfessionalActions";
import { ProfessionalProjects } from "./ProfessionalProjects";
import { ProfessionalCertifications } from "./ProfessionalCertifications";

// DIR-2 · Cuerpo del perfil del profesional, compartido por la ruta pública /pro/{slug} y el modal del grid.
// DIR-R12 · 4 acciones (Agendar/Whatsapp/Portafolio/Reseñas). DIR-R28a · encabezado = tarjeta vCard premium.
export function ProfessionalDetail({ lang, p }: { lang: DirLang; p: PublicProfessional }) {
  const c = DIR_COPY[lang];
  return (
    <div>
      <ProfessionalHero lang={lang} p={p} />
      {p.services.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.profileServices}</h2>
          <div className="flex flex-wrap gap-2">{p.services.map((s) => <span key={s} className="rounded-lg bg-muted px-3 py-1 text-sm text-foreground">{s}</span>)}</div>
        </section>
      )}
      <ProfessionalProjects lang={lang} slug={p.slug} />
      <ProfessionalCertifications lang={lang} slug={p.slug} />
      {p.bio && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.profileAbout}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{p.bio}</p>
        </section>
      )}
      <ProfessionalActions lang={lang} slug={p.slug} />
    </div>
  );
}
