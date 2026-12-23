import { Phone, Mail, MessageCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Contacto Corporativo (ADN Ritz "How can we assist"): bloque de contacto editorial con tel/email/WhatsApp del
// tenant. Ancla #contacto (destino de la barra de consulta y del botón Reservar).
export function CorporativoContact({ brand }: { brand: PublicBrand }) {
  const { t } = useI18n();
  const wa = brand.contactPhone ? brand.contactPhone.replace(/[^0-9]/g, "") : "";
  const row = "inline-flex items-center gap-2 text-lg text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  return (
    <section id="contacto" className="scroll-mt-24 border-t px-6 py-28 text-center sm:px-10" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
      <span className="text-xs uppercase tracking-[0.3em] text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpReserve")}</span>
      <h2 className="mx-auto mt-6 max-w-2xl font-serif text-3xl leading-tight tracking-wide text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpFooterContactHeader")}</h2>
      <div className="mt-10 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-12">
        {brand.contactPhone && <a href={`tel:${brand.contactPhone}`} className={row}><Phone className="h-5 w-5" aria-hidden />{brand.contactPhone}</a>}
        {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className={row}><Mail className="h-5 w-5" aria-hidden />{brand.contactEmail}</a>}
        {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={row}><MessageCircle className="h-5 w-5" aria-hidden />WhatsApp</a>}
      </div>
    </section>
  );
}
