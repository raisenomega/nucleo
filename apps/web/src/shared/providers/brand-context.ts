import { createContext, useContext } from "react";
import { EMPTY_THEME, type TenantTheme } from "@shared/lib/theme-vars";

// Contexto de marca (separado del provider para evitar ciclo BrandProvider ↔ ThemeLoader).
export interface Brand {
  tenantId: string | null; displayName: string; legalName: string;
  logoUrl: string | null; faviconUrl: string | null; theme: TenantTheme; isLoading: boolean;
  landingEnabled: boolean; glEnabled: boolean; accountingBasis: "cash" | "accrual"; businessType: string | null; gpsRealtimeEnabled: boolean; fulfillmentEnabled: boolean; isDemoTenant: boolean; forenseAddonActive: boolean; reload: () => void;
}
export const EMPTY_BRAND: Brand = {
  tenantId: null, displayName: "", legalName: "", logoUrl: null, faviconUrl: null,
  theme: EMPTY_THEME, isLoading: true, landingEnabled: false, glEnabled: false, accountingBasis: "cash", businessType: null, gpsRealtimeEnabled: false, fulfillmentEnabled: false, isDemoTenant: false, forenseAddonActive: false, reload: () => {},
};
export const BrandContext = createContext<Brand>(EMPTY_BRAND);

export function useBrand(): Brand {
  return useContext(BrandContext);
}
