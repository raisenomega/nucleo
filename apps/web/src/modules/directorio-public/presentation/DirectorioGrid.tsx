import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Inbox, Megaphone } from "lucide-react";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";
import type { DirectorioFilterState } from "@shared/directorio/directorio.filters";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import { DirectorioFilters } from "./DirectorioFilters";
import { ProfessionalCard } from "./ProfessionalCard";
import { ProfessionalProfileModal } from "./ProfessionalProfileModal";
import { RequestServiceModal } from "./RequestServiceModal";

// DIR-2 · Grid presentacional del directorio del tenant: encabezado + filtros + cards (o vacío/cargando).
export function DirectorioGrid({ lang, categories, locations, results, filters, onChange, loading }: {
  lang: DirLang; categories: DirectorioCategory[]; locations: string[];
  results: PublicProfessional[]; filters: DirectorioFilterState;
  onChange: (f: DirectorioFilterState) => void; loading: boolean;
}) {
  const c = DIR_COPY[lang];
  const [selected, setSelected] = useState<PublicProfessional | null>(null);
  const [requesting, setRequesting] = useState<PublicProfessional | null>(null);
  return (
    <div className="space-y-5 p-4 md:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{c.gridTitle}</h1>
          <p className="text-sm text-muted-foreground">{c.gridSub}</p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          <Link to="/directorio/oportunidades" className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground hover:bg-secondary/70">
            <Megaphone className="h-4 w-4" />{DIR_TENANT_COPY[lang].myOpportunities}
          </Link>
          <Link to="/directorio/solicitudes" className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground hover:bg-secondary/70">
            <Inbox className="h-4 w-4" />{DIR_TENANT_COPY[lang].myRequests}
          </Link>
        </div>
      </div>
      <DirectorioFilters lang={lang} categories={categories} locations={locations} filters={filters} onChange={onChange} />
      {loading ? (
        <p className="py-16 text-center text-muted-foreground">{c.loading}</p>
      ) : results.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">{c.gridEmpty}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => <ProfessionalCard key={p.slug} lang={lang} p={p} onView={setSelected} onContact={setRequesting} />)}
        </div>
      )}
      {selected && <ProfessionalProfileModal lang={lang} p={selected} onClose={() => setSelected(null)}
        onContact={() => { setRequesting(selected); setSelected(null); }} />}
      {requesting && <RequestServiceModal lang={lang} slug={requesting.slug} proName={requesting.displayName} onClose={() => setRequesting(null)} />}
    </div>
  );
}
