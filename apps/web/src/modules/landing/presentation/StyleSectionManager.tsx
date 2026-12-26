import { useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { ScreenModal } from "@shared/components/ScreenModal";
import { StyleSectionsField } from "@landing/presentation/StyleSectionsField";
import { LandingAboutEditor } from "@landing/presentation/LandingAboutEditor";
import { ProductsManageModal } from "@landing/presentation/ProductsManageModal";
import { ServicesManageModal } from "@landing/presentation/ServicesManageModal";
import { PackagesManageModal } from "@landing/presentation/PackagesManageModal";
import { TestimonialsManageModal } from "@landing/presentation/TestimonialsManageModal";
import { FaqsManageModal } from "@landing/presentation/FaqsManageModal";
import { CategoriesManageModal } from "@landing/presentation/CategoriesManageModal";
import { ServicePagesManageModal } from "@landing/presentation/service-pages-admin/ServicePagesManageModal";
import { SiteManageList, type SiteKey } from "@landing/presentation/SiteManageList";
import { SiteConfigSectionModal, type SiteCfgKey } from "@landing/presentation/SiteConfigSectionModal";
import { PaymentMethodsManageModal } from "@landing/presentation/PaymentMethodsManageModal";
import { CouponsManageModal } from "@landing/presentation/coupons-admin/CouponsManageModal";
import { OffersManageModal } from "@landing/presentation/offers/OffersManageModal";
import { LegalManageModal } from "@landing/presentation/legal/LegalManageModal";
import { useLandingAbout } from "@landing/application/useLandingAbout.hook";
import { supabaseLandingAboutRepository } from "@landing/infrastructure/supabase-landing-about.repository";
import type { LandingAbout } from "@landing/domain/landing-about.types";
import type { SectionKey, SectionToggle } from "@landing/domain/landing-style-overrides.types";

// Secciones del estilo + "Gestionar" por sección: abre el editor de contenido en modal (Opción A), sin salir del
// estilo. Cada sección se cablea en su propia rebanada: R-A1 "Quiénes somos", R-A2 "Productos", R-A3.. las demás.
const MANAGEABLE: SectionKey[] = ["about", "service_pages", "products", "services", "packages", "testimonials", "faqs", "categories"];

export function StyleSectionManager({ value, onChange }: { value: SectionToggle[]; onChange: (next: SectionToggle[]) => void }) {
  const [open, setOpen] = useState<SectionKey | null>(null);
  const [openSite, setOpenSite] = useState<SiteKey | null>(null);
  const onManage = (key: SectionKey) => { if (MANAGEABLE.includes(key)) setOpen(key); };
  return (
    <>
      <StyleSectionsField value={value} onChange={onChange} onManage={onManage} manageable={MANAGEABLE}
        footerRows={<SiteManageList onManage={setOpenSite} />} />
      {open === "about" && <AboutManageModal onClose={() => setOpen(null)} />}
      {open === "service_pages" && <ServicePagesManageModal onClose={() => setOpen(null)} />}
      {open === "products" && <ProductsManageModal onClose={() => setOpen(null)} />}
      {open === "services" && <ServicesManageModal onClose={() => setOpen(null)} />}
      {open === "packages" && <PackagesManageModal onClose={() => setOpen(null)} />}
      {open === "testimonials" && <TestimonialsManageModal onClose={() => setOpen(null)} />}
      {open === "faqs" && <FaqsManageModal onClose={() => setOpen(null)} />}
      {open === "categories" && <CategoriesManageModal onClose={() => setOpen(null)} />}
      {openSite && (["meta", "contact", "social", "sectionTitles", "catalog"] as SiteCfgKey[]).includes(openSite as SiteCfgKey) && <SiteConfigSectionModal section={openSite as SiteCfgKey} onClose={() => setOpenSite(null)} />}
      {openSite === "payments" && <PaymentMethodsManageModal onClose={() => setOpenSite(null)} />}
      {openSite === "coupons" && <CouponsManageModal onClose={() => setOpenSite(null)} />}
      {openSite === "offers" && <OffersManageModal onClose={() => setOpenSite(null)} />}
      {openSite === "legal" && <LegalManageModal onClose={() => setOpenSite(null)} />}
    </>
  );
}

function AboutManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const m = useLandingAbout(supabaseLandingAboutRepository);
  async function save(a: LandingAbout) {
    const r = await m.save(a);
    if (r.ok) { toast.success(t("saved")); onClose(); } else toast.error(r.error);
  }
  return (
    <ScreenModal onClose={onClose}>
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("swSecAbout")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4">
        <LandingAboutEditor value={m.about} saving={m.saving} onSave={(a) => void save(a)} />
      </div>
    </ScreenModal>
  );
}
