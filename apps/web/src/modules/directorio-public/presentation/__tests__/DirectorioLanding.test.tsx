import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DirectorioLanding } from "@directorio-public/presentation/DirectorioLanding";
import type { DirectorioCategory } from "@shared/directorio/professional.types";

const cats: DirectorioCategory[] = [
  { key: "cpa", labelEs: "Contabilidad / CPA", labelEn: "Accounting / CPA", icon: "Calculator", licenseBoard: "junta_contabilidad", sortOrder: 10 },
];

describe("DirectorioLanding (DIR-1a): landing pública del subdominio", () => {
  it("ES: hero + categoría real + estado vacío de profesionales + CTA", () => {
    const html = renderToStaticMarkup(<DirectorioLanding lang="es" categories={cats} professionals={[]} />);
    expect(html).toContain("Conecta con negocios de todo Puerto Rico");
    expect(html).toContain("Contabilidad / CPA");
    expect(html).toContain("Pronto verás aquí profesionales");
    expect(html).toContain("Únete al Directorio");
    expect(html).toContain('href="/pro/register"');
    expect(html).toContain('href="/pro/login"');
  });

  it("EN: usa los textos en inglés y el label en inglés de la categoría", () => {
    const html = renderToStaticMarkup(<DirectorioLanding lang="en" categories={cats} professionals={[]} />);
    expect(html).toContain("Connect with businesses across Puerto Rico");
    expect(html).toContain("Accounting / CPA");
  });

  it("con profesionales activos pinta su card (nombre + especialidad)", () => {
    const pros = [{ slug: "ana-cpa", displayName: "Ana CPA", avatarUrl: "", category: "cpa", specialty: "Corporativo", services: [], licenseNumber: "", licenseVerified: true, yearsExperience: 8, rateDisplay: "", availabilityStatus: "disponible", availabilityNote: "", availabilityHours: [], coverageZone: "toda_la_isla", bio: "", ratingAvg: 4.5, reviewsCount: 12, tier: "elite", source: "directorio" }];
    const html = renderToStaticMarkup(<DirectorioLanding lang="es" categories={cats} professionals={pros} />);
    expect(html).toContain("Ana CPA");
    expect(html).toContain("Corporativo");
  });
});
