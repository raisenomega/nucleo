import { useState } from "react";
import { Calendar, MessageCircle, Briefcase, Star } from "lucide-react";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { DIR_PROFILE_COPY } from "@directorio-public/data/directorio-profile.copy";
import { ProfessionalReviews } from "./ProfessionalReviews";
import { ProfessionalReviewForm } from "./ProfessionalReviewForm";
import { PortfolioModal } from "./PortfolioModal";
import { BookingModal } from "./BookingModal";
import { useProfessionalWhatsapp } from "./useProfessionalWhatsapp.hook";

// DIR-R12 · Acciones del perfil: 4 botones en línea. Reseñas = lista real; Portafolio = modal.
// DIR-R13 · Whatsapp se activa (link wa.me) si el pro expuso su número público; si no, "Próximamente".
// DIR-R37d · Agendar abre la reserva directa (Calendly) en la agenda del pro.
export function ProfessionalActions({ lang, slug }: { lang: DirLang; slug: string }) {
  const c = DIR_COPY[lang];
  const a = DIR_PROFILE_COPY[lang];
  const [reviews, setReviews] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [portfolio, setPortfolio] = useState(false);
  const [booking, setBooking] = useState(false);
  const wa = useProfessionalWhatsapp(slug);
  const waHref = wa ? `https://wa.me/${wa.replace(/\D/g, "")}` : null;
  const base = "flex-1 inline-flex min-w-[72px] flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold";
  const soon = `${base} border border-border text-muted-foreground opacity-60`;
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setBooking(true)}
          className={`${base} border border-border text-foreground hover:bg-secondary`}><Calendar className="h-4 w-4" />{a.actSchedule}</button>
        {waHref
          ? <a href={waHref} target="_blank" rel="noopener noreferrer" className={`${base} border border-border text-foreground hover:bg-secondary`}><MessageCircle className="h-4 w-4" />{a.actWhatsapp}</a>
          : <button type="button" disabled title={c.soon} className={soon}><MessageCircle className="h-4 w-4" />{a.actWhatsapp}</button>}
        <button type="button" onClick={() => setPortfolio(true)}
          className={`${base} border border-border text-foreground hover:bg-secondary`}><Briefcase className="h-4 w-4" />{a.actPortfolio}</button>
        <button type="button" onClick={() => setReviews((v) => !v)}
          className={`${base} ${reviews ? "bg-primary text-primary-foreground" : "border border-border text-foreground hover:bg-secondary"}`}>
          <Star className="h-4 w-4" />{a.actReviews}
        </button>
      </div>
      {reviews ? (
        <>
          <ProfessionalReviewForm lang={lang} slug={slug} onDone={() => setRefreshKey((k) => k + 1)} />
          <ProfessionalReviews key={refreshKey} lang={lang} slug={slug} />
        </>
      ) : null}
      {portfolio && <PortfolioModal lang={lang} slug={slug} onClose={() => setPortfolio(false)} />}
      {booking && <BookingModal lang={lang} slug={slug} onClose={() => setBooking(false)} />}
    </div>
  );
}
