import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { type FetchState, initFetchState, readyState, notFoundState, errorState } from "@shared/types/fetch-state.types";
import { createTtlCache } from "@shared/lib/ttl-cache";
import { TTL_MEDIUM_5M } from "@shared/lib/ttl-cache.constants";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const cache = createTtlCache<LandingHome>(TTL_MEDIUM_5M);

// Fetch _public_get_landing_home por hostname + idioma (client-side). El RPC traduce con fallback a ES.
// Cache TTL 5min por host:idioma; refetch al cambiar idioma. FetchState unificado.
export function useLandingHome(): FetchState<LandingHome> {
  const { locale } = useI18n();
  const [state, setState] = useState<FetchState<LandingHome>>(initFetchState<LandingHome>());
  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    const ck = `${host}:${locale}`;
    const cached = cache.get(ck);
    if (cached) { setState(readyState(cached)); return; }
    void supabase.rpc("_public_get_landing_home", { _hostname: host, _lang: locale }).then(({ data: d, error }) => {
      if (error) return setState(errorState());
      const v = d && !(d as { status?: string }).status ? (d as LandingHome) : null;
      if (v) cache.set(ck, v); setState(v ? readyState(v) : notFoundState());
    });
  }, [locale]);
  return state;
}
