import { supabase } from "@shared/lib/supabase";
import type { Result } from "@landing/domain/landing.types";
import type { ILandingStyleRepository, LandingStyle } from "@landing/domain/landing-style.types";
import { LANDING_STYLE_DEFAULT } from "@landing/domain/landing-style.types";

const ok = (e: { message: string } | null): Result => (e ? { ok: false, error: e.message } : { ok: true });

// Lee/escribe solo la columna landing_style. Upsert por PK tenant_id: las demás columnas NOT NULL
// de tenant_landing_config tienen default, así que insertar con solo esta columna no rompe.
export const supabaseLandingStyleRepository: ILandingStyleRepository = {
  async get(): Promise<LandingStyle> {
    const { data } = await supabase.from("tenant_landing_config").select("landing_style").limit(1);
    const row = (data as { landing_style?: string }[] | null)?.[0];
    return (row?.landing_style as LandingStyle) ?? LANDING_STYLE_DEFAULT;
  },
  async set(tenantId, style): Promise<Result> {
    return ok((await supabase.from("tenant_landing_config").upsert({ tenant_id: tenantId, landing_style: style })).error);
  },
};
