import { useState } from "react";
import { Inbox, Megaphone, BarChart3, CalendarCheck, Handshake } from "lucide-react";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";
import type { DirectorioFilterState } from "@shared/directorio/directorio.filters";
import { CenteredModal } from "@shared/components/CenteredModal";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import { DirectorioFilters } from "./DirectorioFilters";
import { ProfessionalCard } from "./ProfessionalCard";
import { ProfessionalProfileModal } from "./ProfessionalProfileModal";
import { RequestServiceModal } from "./RequestServiceModal";
import { TenantRequests } from "./TenantRequests";
import { TenantOpportunities } from "./TenantOpportunities";
import { TenantAnalytics } from "./TenantAnalytics";
import { TenantBookings } from "./TenantBookings";
import { TenantDeals } from "./TenantDeals";

// DIR-2 · Grid presentacional del directorio del tenant: encabezado + filtros + cards (o vacío/cargando).
// DIR-R10 · Mis oportunidades / Mis solicitudes abren modal grande centrado (no navegan).
export function DirectorioGrid({ lang, categories, locations, results, filters, onChange, loading }: {
  lang: DirLang; categories: DirectorioCategory[]; locations: string[];
  results: PublicProfessional[]; filters: DirectorioFilterState;
  onChange: (f: DirectorioFilterState) => void; loading: boolean;
}) {
  const c = DIR_COPY[lang];
  const t = DIR_TENANT_COPY[lang];
  const [selected, setSelected] = useState<PublicProfessional | null>(null);
  const [requesting, setRequesting] = useState<PublicProfessional | null>(null);
  const [panel, setPanel] = useState<"opp" | "req" | "citas" | "deals" | "analytics" | null>(null);
  const btn = "inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground hover:bg-secondary/70";
  return (
    <div className="space-y-5 p-4 md:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{c.gridTitle}</h1>
          <p className="text-sm text-muted-foreground">{c.gridSub}</p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" onClick={() => setPanel("opp")} className={btn}><Megaphone className="h-4 w-4" />{t.myOpportunities}</button>
          <button type="button" onClick={() => setPanel("req")} className={btn}><Inbox className="h-4 w-4" />{t.myRequests}</button>
          <button type="button" onClick={() => setPanel("citas")} className={btn}><CalendarCheck className="h-4 w-4" />{t.myBookings}</button>
          <button type="button" onClick={() => setPanel("deals")} className={btn}><Handshake className="h-4 w-4" />{t.dealRoom}</button>
          <button type="button" onClick={() => setPanel("analytics")} className={btn}><BarChart3 className="h-4 w-4" />{t.myAnalytics}</button>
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
      {panel === "opp" && <CenteredModal title={t.myOpportunities} onClose={() => setPanel(null)} closeLabel={t.close} widthClass="max-w-5xl"><TenantOpportunities lang={lang} embedded /></CenteredModal>}
      {panel === "req" && <CenteredModal title={t.myRequests} onClose={() => setPanel(null)} closeLabel={t.close} widthClass="max-w-5xl"><TenantRequests lang={lang} embedded /></CenteredModal>}
      {panel === "citas" && <CenteredModal title={t.myBookings} onClose={() => setPanel(null)} closeLabel={t.close} widthClass="max-w-3xl"><TenantBookings lang={lang} /></CenteredModal>}
      {panel === "deals" && <CenteredModal title={t.dealRoom} onClose={() => setPanel(null)} closeLabel={t.close} widthClass="max-w-3xl"><TenantDeals lang={lang} embedded /></CenteredModal>}
      {panel === "analytics" && <CenteredModal title={t.myAnalytics} onClose={() => setPanel(null)} closeLabel={t.close} widthClass="max-w-3xl"><TenantAnalytics lang={lang} /></CenteredModal>}
      {selected && <ProfessionalProfileModal lang={lang} p={selected} onClose={() => setSelected(null)} />}
      {requesting && <RequestServiceModal lang={lang} slug={requesting.slug} proName={requesting.displayName} onClose={() => setRequesting(null)} />}
    </div>
  );
}
