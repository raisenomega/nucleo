import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { isDirectorioHost } from "@shared/seo/host";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { ProfessionalDetail } from "./ProfessionalDetail";
import { ProWhatsappEditor } from "./ProWhatsappEditor";

// DIR-2/R1 · Página de perfil. variant="public" (/pro/{slug}): vuelve al grid del directorio, host-aware
// (subdominio → "/" grid público; app de tenant → "/directorio"). variant="portal": el profesional mira su
// propio perfil DENTRO del portal → vuelve a su tarjeta (/pro/unirse), nunca a la landing pública (fuga DIR-R1).
export function ProfessionalProfile({ lang, p, variant = "public" }: { lang: DirLang; p: PublicProfessional | null; variant?: "public" | "portal" }) {
  const c = DIR_COPY[lang];
  if (!p) return <main className="mx-auto max-w-2xl px-6 py-24 text-center text-muted-foreground">{c.profileNotFound}</main>;
  const backTo = variant === "portal" ? "/pro/unirse" : isDirectorioHost() ? "/" : "/directorio";
  const backLabel = variant === "portal" ? c.profileBackPortal : c.profileBack;
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link to={backTo} className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{backLabel}</Link>
      {variant === "portal" ? <ProWhatsappEditor lang={lang} /> : null}
      <ProfessionalDetail lang={lang} p={p} />
    </main>
  );
}
