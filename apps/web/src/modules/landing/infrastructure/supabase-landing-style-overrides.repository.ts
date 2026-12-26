import { supabase } from "@shared/lib/supabase";
import type { Result } from "@landing/domain/landing.types";
import type { ILandingStyleOverridesRepository, StyleOverridesMap } from "@landing/domain/landing-style-overrides.types";
import { STYLE_OVERRIDES_EMPTY } from "@landing/domain/landing-style-overrides.types";

// Lee/escribe SOLO la columna style_overrides (jsonb) por RLS del tenant. get() cae a {} si la columna aún no
// existe (pre-migración) → el editor no rompe. Upsert por PK tenant_id: las demás NOT NULL tienen default.
export const supabaseLandingStyleOverridesRepository: ILandingStyleOverridesRepository = {
  async get(): Promise<StyleOverridesMap> {
    const { data, error } = await supabase.from("tenant_landing_config").select("style_overrides").limit(1);
    if (error) return STYLE_OVERRIDES_EMPTY;
    const row = (data as { style_overrides?: unknown }[] | null)?.[0];
    const m = row?.style_overrides;
    return m && typeof m === "object" ? (m as StyleOverridesMap) : STYLE_OVERRIDES_EMPTY;
  },
  // Persiste UN estilo: relee el jsonb fresco de la BD, mergea solo esa clave y hace upsert. Así dos pestañas que
  // editan estilos distintos no se pisan (el save ya no sube el mapa en memoria, que podía estar desactualizado).
  async saveStyle(tenantId, style, override): Promise<Result> {
    const { data, error: readErr } = await supabase.from("tenant_landing_config")
      .select("style_overrides").eq("tenant_id", tenantId).limit(1);
    if (readErr) return { ok: false, error: readErr.message };
    const cur = (data as { style_overrides?: unknown }[] | null)?.[0]?.style_overrides;
    const base = (cur && typeof cur === "object" ? cur : {}) as StyleOverridesMap;
    const next: StyleOverridesMap = { ...base, [style]: override };
    const { error } = await supabase.from("tenant_landing_config").upsert({ tenant_id: tenantId, style_overrides: next });
    return error ? { ok: false, error: error.message } : { ok: true };
  },
};
