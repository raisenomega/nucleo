import { useI18n } from "@shared/i18n";
import { isReady } from "@shared/types/fetch-state.types";
import { useLandingHome } from "@landing-public/presentation/useLandingHome.hook";
import { useLandingCatalogItems } from "@landing-public/presentation/useLandingCatalogItems.hook";
import { PortalNovedadesRow } from "@shared/portal/PortalNovedadesRow";

// Novedades del tenant (DS R1): categorías propias (hasta 6) como filas estilo Netflix, armadas desde el catálogo.
export function PortalNovedades() {
  const { t } = useI18n();
  const home = useLandingHome();
  const cat = useLandingCatalogItems();
  const cats = isReady(home) ? home.data.categories : [];
  const all = isReady(cat) ? [...cat.data.products, ...cat.data.services, ...cat.data.packages] : [];
  const rows = cats
    .map((c) => ({ id: c.id, title: c.name, items: all.filter((i) => i.category_id === c.id) }))
    .filter((r) => r.items.length > 0)
    .slice(0, 6);
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{t("pNovedadesEmpty")}</p>;
  return <div className="space-y-5">{rows.map((r) => <PortalNovedadesRow key={r.id} title={r.title} items={r.items} />)}</div>;
}
