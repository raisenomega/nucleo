import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useDirectorioGrid } from "@directorio-public/presentation/useDirectorioGrid.hook";
import { DirectorioGrid } from "@directorio-public/presentation/DirectorioGrid";

export const Route = createFileRoute("/_authenticated/directorio/")({ component: DirectorioPage });

// DIR-2 · Directorio del tenant (lado demanda): grid + filtros. Universal (sin gate por plan).
function DirectorioPage() {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  const g = useDirectorioGrid();
  return (
    <DirectorioGrid lang={lang} categories={g.categories} locations={g.locations}
      results={g.results} filters={g.filters} onChange={g.setFilters} loading={g.loading} />
  );
}
