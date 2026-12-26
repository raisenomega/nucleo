import { useState } from "react";
import { StyleSectionsField } from "@landing/presentation/StyleSectionsField";
import { AboutManageModal } from "@landing/presentation/AboutManageModal";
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
import { OrderFormsManageModal } from "@landing/presentation/OrderFormsManageModal";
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
      {openSite === "forms" && <OrderFormsManageModal onClose={() => setOpenSite(null)} />}
    </>
  );
}
