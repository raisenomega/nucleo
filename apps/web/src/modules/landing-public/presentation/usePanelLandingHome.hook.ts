import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { type FetchState, initFetchState, readyState, notFoundState, errorState } from "@shared/types/fetch-state.types";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

// Home del tenant LOGUEADO resuelto por sesion (current_tenant()), NO por host — para el preview autenticado del
// panel. Reusa el mismo shaping que la publica via _landing_home_core (una sola fuente de verdad). Sin cache
// (preview puntual). error => la RPC aun no esta aplicada (fallback suave en la ruta); notfound => tenant sin home.
export function usePanelLandingHome(): FetchState<LandingHome> {
  const { locale } = useI18n();
  const [state, setState] = useState<FetchState<LandingHome>>(initFetchState<LandingHome>());
  useEffect(() => {
    void supabase.rpc("_panel_get_landing_home", { _lang: locale }).then(({ data: d, error }) => {
      if (error) return setState(errorState());
      const v = d && !(d as { status?: string }).status ? (d as LandingHome) : null;
      setState(v ? readyState(v) : notFoundState());
    });
  }, [locale]);
  return state;
}
