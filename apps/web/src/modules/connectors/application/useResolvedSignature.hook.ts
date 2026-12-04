import { useEffect, useState } from "react";
import { useBrand } from "@shared/providers/BrandProvider";
import { useEmailSignature } from "@connectors/application/useEmailSignature.hook";
import { buildSignature } from "@connectors/application/signature-template";

// Resuelve la firma de un buzón (contexto 3 capas → HTML email-safe) para inyectarla al redactar/responder/reenviar.
// Devuelve null mientras carga; "" si no hay firma. enabled evita la consulta cuando no se necesita (ej. solo lectura).
export function useResolvedSignature(mailboxId?: string, enabled = true): string | null {
  const brand = useBrand();
  const { context } = useEmailSignature();
  const [sig, setSig] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled || !mailboxId) return;
    let live = true; setSig(null);
    void (async () => {
      const c = await context(mailboxId);
      const html = c?.ok ? buildSignature({
        name: c.name ?? "", title: c.title ?? "", phone: c.phone ?? "", socials: c.socials ?? [],
        department: c.department ?? "", email: c.email ?? "", address: c.address ?? "",
        company: c.company ?? "", companyPhone: c.company_phone ?? "", avatar: c.avatar ?? "",
        logo: brand.logoUrl ?? "", primary: brand.theme?.primaryColor ?? "", accent: brand.theme?.accentColor ?? "",
        baseUrl: window.location.origin,
      }, c.template ?? "classic") : "";
      if (live) setSig(html);
    })();
    return () => { live = false; };
  }, [enabled, mailboxId, context, brand.logoUrl, brand.theme?.primaryColor, brand.theme?.accentColor]);
  return sig;
}
