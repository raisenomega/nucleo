import { useEffect, useState } from "react";
import { resolveTenantLegal } from "@landing-public/infrastructure/public-legal.resolver";
import type { TenantLegal } from "@landing-public/domain/tenant-legal.types";

// Carga el texto legal del tenant por hostname (una vez al montar). null mientras carga o si no aplica.
export function useTenantLegal(): TenantLegal | null {
  const [legal, setLegal] = useState<TenantLegal | null>(null);
  useEffect(() => {
    const host = typeof window !== "undefined" ? window.location.hostname.replace(/^www\./, "") : "";
    if (host) void resolveTenantLegal(host).then(setLegal);
  }, []);
  return legal;
}
