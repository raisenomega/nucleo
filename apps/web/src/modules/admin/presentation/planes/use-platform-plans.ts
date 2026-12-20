import { useEffect, useState } from "react";
import { getPlatformPlanAmounts } from "./platform-plans.repository";

// Mapa plan_base → monto real del cobro (platform_plans). Vacío hasta que carga (o si la RPC no existe aún):
// el consumidor cae al precio de marketing como fallback, así la vista nunca queda sin número.
export function usePlatformPlans(): Record<string, number> {
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  useEffect(() => { void getPlatformPlanAmounts().then(setAmounts); }, []);
  return amounts;
}
