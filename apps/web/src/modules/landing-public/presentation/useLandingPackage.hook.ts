import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { type FetchState, initFetchState, readyState, notFoundState, errorState } from "@shared/types/fetch-state.types";
import { createTtlCache } from "@shared/lib/ttl-cache";
import { TTL_SHORT_60S } from "@shared/lib/ttl-cache.constants";
import type { PackageDetail } from "@landing-public/domain/landing-package-detail.types";
import type { HomePackage } from "@landing-public/domain/landing-home.types";

type PackageData = { pkg: PackageDetail; related: HomePackage[] };
const cache = createTtlCache<PackageData>(TTL_SHORT_60S);

// Fetch _public_get_landing_package(host, slug, lang) — includeds expandidos server-side. Cache TTL 60s por idioma. El RPC traduce con fallback a ES.
export function useLandingPackage(slug: string): FetchState<PackageData> {
  const { locale } = useI18n();
  const [state, setState] = useState<FetchState<PackageData>>(initFetchState<PackageData>());
  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = `${window.location.hostname}|${slug}|${locale}`;
    const cached = cache.get(key);
    if (cached) { setState(readyState(cached)); return; }
    void supabase.rpc("_public_get_landing_package", { _hostname: window.location.hostname, _package_slug: slug, _lang: locale }).then(({ data: d, error }) => {
      const r = d as { status?: string; code?: string; package?: PackageDetail; related?: HomePackage[] } | null;
      if (error || !r) return setState(errorState());
      if (r.status === "error") { if (r.code === "not_found") setState(notFoundState()); else setState(errorState()); return; }
      const v = { pkg: r.package as PackageDetail, related: r.related ?? [] }; cache.set(key, v); setState(readyState(v));
    });
  }, [slug, locale]);
  return state;
}
