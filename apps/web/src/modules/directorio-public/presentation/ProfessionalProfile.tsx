import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { ProfessionalDetail } from "./ProfessionalDetail";

// DIR-2 · Página pública /pro/{slug}: envoltorio con enlace de vuelta + el detalle compartido.
export function ProfessionalProfile({ lang, p }: { lang: DirLang; p: PublicProfessional | null }) {
  const c = DIR_COPY[lang];
  if (!p) return <main className="mx-auto max-w-2xl px-6 py-24 text-center text-muted-foreground">{c.profileNotFound}</main>;
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link to="/directorio" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{c.profileBack}</Link>
      <ProfessionalDetail lang={lang} p={p} />
    </main>
  );
}
