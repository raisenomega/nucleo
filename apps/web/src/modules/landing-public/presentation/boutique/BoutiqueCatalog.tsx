import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { formatPrice } from "@landing-public/utils/format-price";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";
type Kind = "all" | "products" | "services" | "packages";
type Row = { id: string; href: string; name: string; sub: string; img: string | null; kind: Exclude<Kind, "all"> };

// Catálogo Boutique (ADN normarchitects "Our Projects"): chips de filtro arriba + grid de cards (foto + título +
// subtítulo). Filtro por TIPO (los ítems no cargan categoría). Sin foto → placa opaca. Card → ficha del ítem.
export function BoutiqueCatalog({ home, kinds }: { home: LandingHome | null; kinds?: Array<Exclude<Kind, "all">> }) {
  const { t } = useI18n();
  const [f, setF] = useState<Kind>("all");
  const all: Row[] = [
    ...(home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, href: `/product/${p.slug}`, name: p.name, sub: formatPrice(p.price, p.currency) || str(p.short_description), img: p.primary_image_url, kind: "products" as const })),
    ...(home?.featured_services ?? []).map((s) => ({ id: `s-${s.id}`, href: `/service/${s.slug}`, name: s.name, sub: formatPrice(s.price ?? undefined) || str(s.short_description), img: s.primary_image_url, kind: "services" as const })),
    ...(home?.featured_packages ?? []).map((k) => ({ id: `k-${k.id}`, href: `/package/${k.slug}`, name: k.name, sub: formatPrice(k.price, k.currency) || str(k.short_description), img: k.primary_image_url, kind: "packages" as const })),
  ];
  // El orden del editor (kinds) manda sobre filas Y chips (antes `all` imponía products->services->packages fijo
  // y kinds solo filtraba → el orden del composer se ignoraba en silencio). sort estable preserva el orden intra-tipo.
  const order: Array<Exclude<Kind, "all">> = kinds ?? ["products", "services", "packages"];
  const rows: Row[] = (kinds ? all.filter((r) => kinds.includes(r.kind)) : all)
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  const CHIP: Record<Exclude<Kind, "all">, TranslationKey> = { products: "lpSectionProducts", services: "lpSectionServices", packages: "lpSectionPackages" };
  const chips: { k: Kind; key: TranslationKey }[] = [
    { k: "all", key: "lpFilterAll" },
    ...order.filter((k) => rows.some((r) => r.kind === k)).map((k) => ({ k, key: CHIP[k] })),
  ];
  const shown = f === "all" ? rows : rows.filter((r) => r.kind === f);
  if (!rows.length) return null;
  return (
    <section id="catalogo" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24 sm:px-10">
      <h2 className="text-3xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpNavCatalog")}</h2>
      <div className="mt-8 flex flex-wrap gap-3">
        {chips.map((c) => (
          <button key={c.k} type="button" onClick={() => setF(c.k)}
            className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.15em] transition-colors ${f === c.k ? "border-transparent bg-[color:hsl(var(--tenant-primary-hsl))] text-white" : "border-[color:hsl(var(--lp-fg)/0.2)] text-[color:hsl(var(--lp-muted))] hover:text-[color:hsl(var(--lp-fg))]"}`}>
            {t(c.key)}
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <a key={r.id} href={r.href} className="group block">
            <div className="aspect-[4/3] overflow-hidden" style={r.img ? undefined : { background: PLATE }}>
              {r.img && <img src={r.img} alt={r.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[color:hsl(var(--lp-fg))]">{r.name}</h3>
                {r.sub && <p className="mt-1 text-sm text-[color:hsl(var(--lp-muted))]">{r.sub}</p>}
              </div>
              <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[color:hsl(var(--lp-muted))] transition-colors group-hover:text-[color:hsl(var(--tenant-primary-hsl))]" aria-hidden />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
