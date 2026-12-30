import { describe, it, expect } from "vitest";
import { filterProfessionals, locationOptions, EMPTY_FILTERS } from "../directorio.filters";
import type { PublicProfessional } from "../professional.types";

const mk = (o: Partial<PublicProfessional>): PublicProfessional => ({
  slug: "s", displayName: "", avatarUrl: "", category: "", specialty: "", services: [],
  licenseNumber: "", licenseVerified: false, yearsExperience: null, rateDisplay: "",
  availabilityStatus: "", availabilityNote: "", availabilityHours: [], coverageZone: "", bio: "",
  ratingAvg: 0, reviewsCount: 0, tier: "basico", source: "directorio", ...o,
});

const data: PublicProfessional[] = [
  mk({ slug: "ana", displayName: "Ana Pérez", category: "cpa", coverageZone: "San Juan", tier: "elite", services: ["Planillas"] }),
  mk({ slug: "luis", displayName: "Luis Gómez", category: "abogados", coverageZone: "Toda la isla", tier: "basico", specialty: "Corporativo" }),
  mk({ slug: "eva", displayName: "Eva Ruiz", category: "cpa", coverageZone: "Ponce", tier: "premium" }),
];

describe("filterProfessionals", () => {
  it("sin filtros devuelve todo", () => {
    expect(filterProfessionals(data, EMPTY_FILTERS)).toHaveLength(3);
  });
  it("filtra por categoría", () => {
    expect(filterProfessionals(data, { ...EMPTY_FILTERS, category: "cpa" }).map((p) => p.slug)).toEqual(["ana", "eva"]);
  });
  it("filtra por ubicación y tier", () => {
    expect(filterProfessionals(data, { ...EMPTY_FILTERS, location: "Ponce", tier: "premium" })).toHaveLength(1);
  });
  it("busca sin acentos en nombre, especialidad y servicios", () => {
    expect(filterProfessionals(data, { ...EMPTY_FILTERS, q: "perez" }).map((p) => p.slug)).toEqual(["ana"]);
    expect(filterProfessionals(data, { ...EMPTY_FILTERS, q: "corporativo" }).map((p) => p.slug)).toEqual(["luis"]);
    expect(filterProfessionals(data, { ...EMPTY_FILTERS, q: "planillas" }).map((p) => p.slug)).toEqual(["ana"]);
  });
});

describe("locationOptions", () => {
  it("devuelve ubicaciones distintas ordenadas", () => {
    expect(locationOptions(data)).toEqual(["Ponce", "San Juan", "Toda la isla"]);
  });
});
