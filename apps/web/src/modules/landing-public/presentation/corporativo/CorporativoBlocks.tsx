import { ArrowRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { formatPrice } from "@landing-public/utils/format-price";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";
type BKind = "products" | "services";
type Row = { id: string; href: string; name: string; sub: string; eyebrow: TranslationKey; img: string | null; k: BKind };

// Bloques Corporativo (ADN Ritz "experiencias"): secciones imagen+texto a ancho completo que ALTERNAN lado
// (par: imagen izq / impar: imagen der). Productos/servicios reales con "Conocer más". Sin foto → placa opaca.
// `kinds` (opcional) limita qué tipos entran (toggles del composer); sin prop = servicios + productos.
export function CorporativoBlocks({ home, kinds }: { home: LandingHome | null; kinds?: BKind[] }) {
  const { t } = useI18n();
  const all: Row[] = [
    ...(home?.featured_services ?? []).map((s) => ({ id: `s-${s.id}`, href: `/service/${s.slug}`, name: s.name, sub: str(s.short_description) || formatPrice(s.price ?? undefined), eyebrow: "lpSectionServices" as const, img: s.primary_image_url, k: "services" as const })),
    ...(home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, href: `/product/${p.slug}`, name: p.name, sub: str(p.short_description) || formatPrice(p.price, p.currency), eyebrow: "lpSectionProducts" as const, img: p.primary_image_url, k: "products" as const })),
  ];
  // El orden del editor (kinds) manda sobre los bloques (antes `all` imponía services->products fijo y kinds solo
  // filtraba → el orden del composer se ignoraba). sort estable preserva el orden intra-tipo; recién ahí el slice(5).
  const order: BKind[] = kinds ?? ["services", "products"];
  const rows: Row[] = (kinds ? all.filter((r) => kinds.includes(r.k)) : all)
    .sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k)).slice(0, 5);
  if (!rows.length) return null;
  return (
    <div id="catalogo" className="scroll-mt-24">
      {rows.map((r, idx) => (
        <section key={r.id} className="grid items-stretch md:grid-cols-2">
          <div className={`relative min-h-[48vh] overflow-hidden ${idx % 2 ? "md:order-2" : ""}`} style={r.img ? undefined : { background: PLATE }}>
            {r.img && <img src={r.img} alt={r.name} className="h-full w-full object-cover" />}
          </div>
          <div className={`flex flex-col justify-center gap-5 px-6 py-16 sm:px-12 ${idx % 2 ? "md:order-1" : ""}`}>
            <span className="text-xs uppercase tracking-[0.25em] text-[color:hsl(var(--tenant-primary-hsl))]">{t(r.eyebrow)}</span>
            <h3 className="font-serif text-3xl tracking-wide text-[color:hsl(var(--lp-fg))] md:text-4xl">{r.name}</h3>
            {r.sub && <p className="max-w-md text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{r.sub}</p>}
            <a href={r.href} className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[color:hsl(var(--lp-fg))]">
              {t("lpLearnMore")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
          </div>
        </section>
      ))}
    </div>
  );
}
