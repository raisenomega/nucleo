import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@shared/lib/supabase";
import { bustBrandUrl } from "@shared/lib/upload-brand-asset";
import { useSession } from "@shared/providers/SessionProvider";
import { useHostBrand } from "@shared/providers/HostBrandProvider";
import { useToast } from "@shared/providers/toast-context";
import { useI18n } from "@shared/i18n";
import { ThemeLoader } from "@shared/providers/ThemeLoader";
import { BrandContext, EMPTY_BRAND, type Brand } from "@shared/providers/brand-context";
import type { TenantTheme } from "@shared/lib/theme-vars";

interface ThemeRow {
  primary_color: string | null; secondary_color: string | null; accent_color: string | null;
  sidebar_bg: string | null; sidebar_text: string | null; sidebar_hover: string | null;
  danger_color: string | null; success_color: string | null; warning_color: string | null; default_mode: string | null;
}
const toTheme = (r: ThemeRow | undefined): TenantTheme => ({
  primaryColor: r?.primary_color ?? null, secondaryColor: r?.secondary_color ?? null, accentColor: r?.accent_color ?? null,
  sidebarBg: r?.sidebar_bg ?? null, sidebarText: r?.sidebar_text ?? null, sidebarHover: r?.sidebar_hover ?? null,
  dangerColor: r?.danger_color ?? null, successColor: r?.success_color ?? null, warningColor: r?.warning_color ?? null,
  defaultMode: r?.default_mode ?? null,
});

// Lee marca del tenant UNA vez (tras haber sesión). ThemeLoader aplica las CSS vars. Fuente única = tenant_themes + tenants.
export function BrandProvider({ children }: { children: ReactNode }) {
  const { session, signOut } = useSession();
  const hostBrand = useHostBrand();
  const toast = useToast();
  const { t } = useI18n();
  const tenantId = session?.tenantId ?? null;
  const [brand, setBrand] = useState<Brand>(EMPTY_BRAND);
  const [nonce, setNonce] = useState(0);
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  // D6: si el JWT es de otro tenant que el dueño del dominio (salvo dominios Raisen) → sign-out.
  useEffect(() => {
    if (!tenantId || !hostBrand?.tenant_id || hostBrand.is_raisen) return;
    if (tenantId !== hostBrand.tenant_id) { toast.error(t("wrongTenantDomain")); void signOut(); }
  }, [tenantId, hostBrand, signOut, toast, t]);
  useEffect(() => {
    if (!tenantId) { setBrand({ ...EMPTY_BRAND, isLoading: false }); return; }
    let alive = true;
    void (async () => {
      const [ten, theme, files, fa] = await Promise.all([
        supabase.from("tenants").select("legal_name,display_name,landing_enabled,gl_enabled,accounting_basis,business_type,gps_realtime_enabled,fulfillment_enabled,is_demo_tenant").limit(1),
        supabase.from("tenant_themes").select("*").limit(1),
        supabase.storage.from("brand").list(tenantId),
        // Aislada: si la migración ..226 aún no se aplicó, la columna falta → error silencioso → false (no rompe el brand).
        supabase.from("tenants").select("forense_addon_active").limit(1),
      ]);
      if (!alive) return;
      const row = (ten.data as { legal_name: string; display_name: string | null; landing_enabled?: boolean; gl_enabled?: boolean; accounting_basis?: string; business_type?: string; gps_realtime_enabled?: boolean; fulfillment_enabled?: boolean; is_demo_tenant?: boolean }[] | null)?.[0];
      const objs = (files.data as { name: string; updated_at?: string | null }[] | null) ?? [];
      const url = (kind: string) => {
        const f = objs.find((o) => o.name.startsWith(`${kind}.`));
        return f ? bustBrandUrl(supabase.storage.from("brand").getPublicUrl(`${tenantId}/${f.name}`).data.publicUrl, f.updated_at) : null;
      };
      setBrand({
        tenantId, displayName: row?.display_name ?? "", legalName: row?.legal_name ?? "",
        logoUrl: url("logo"), faviconUrl: url("favicon"), theme: toTheme((theme.data as ThemeRow[] | null)?.[0]),
        isLoading: false, landingEnabled: row?.landing_enabled ?? false, glEnabled: row?.gl_enabled ?? false, accountingBasis: (row?.accounting_basis as "cash" | "accrual") ?? "cash", businessType: row?.business_type ?? null,
        gpsRealtimeEnabled: row?.gps_realtime_enabled ?? false, fulfillmentEnabled: row?.fulfillment_enabled ?? false,
        isDemoTenant: row?.is_demo_tenant ?? false,
        forenseAddonActive: (fa.data as { forense_addon_active?: boolean }[] | null)?.[0]?.forense_addon_active ?? false, reload,
      });
    })();
    return () => { alive = false; };
  }, [tenantId, nonce, reload]);
  return <BrandContext.Provider value={brand}><ThemeLoader />{children}</BrandContext.Provider>;
}

export { useBrand } from "@shared/providers/brand-context";
