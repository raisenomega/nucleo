import "@raisen-marketing/styles/marketing.css";
import { useState } from "react";
import { usePageview } from "@shared/analytics/track";
import { useMarketingLang } from "@raisen-marketing/hooks/useMarketingLang";
import { useMarketingTheme } from "@raisen-marketing/hooks/useMarketingTheme";
import { useMarketingHero } from "@raisen-marketing/hooks/useMarketingHero";
import { useMarketingFeatures } from "@raisen-marketing/hooks/useMarketingFeatures";
import { useAtFooter } from "@raisen-marketing/hooks/useAtFooter";
import { MinimalNav } from "@raisen-marketing/components/minimal/MinimalNav";
import { MinimalHero } from "@raisen-marketing/components/minimal/MinimalHero";
import { MinimalStatement } from "@raisen-marketing/components/minimal/MinimalStatement";
import { MinimalModulePanel } from "@raisen-marketing/components/minimal/MinimalModulePanel";
import { MinimalFooter } from "@raisen-marketing/components/minimal/MinimalFooter";
import { MinimalDemoModal } from "@raisen-marketing/components/minimal/MinimalDemoModal";
import { LandingDataContext } from "@raisen-marketing/data/landing-data.context";
import type { LandingData } from "@raisen-marketing/data/landing-data.types";

// `ssr` = snapshot del loader de "/". Va por contexto (los hooks viven DENTRO del Provider). El contenido es
// el estilo Minimal (ADN olsonkundig): hero + statement + un panel por módulo (marketing_features) + footer.
export default function MarketingRoot({ ssr }: { ssr?: LandingData | null } = {}) {
  return (
    <LandingDataContext.Provider value={ssr ?? null}>
      <MarketingContent />
    </LandingDataContext.Provider>
  );
}

// Contenido minimal. Secuencia fija: nav + (hero + statement + módulos) opacos z-10 + footer sticky-reveal z-0.
// Los módulos salen de marketing_features (activos, por display_order); el chip "Pronto" = coming_soon.
function MarketingContent() {
  usePageview();
  const { lang, toggleLang } = useMarketingLang();
  const { theme, toggleTheme } = useMarketingTheme();
  const hero = useMarketingHero();
  const { features } = useMarketingFeatures();
  const atFooter = useAtFooter();
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = () => setDemoOpen(true);
  const mods = (features ?? []).filter((m) => m.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <div className="rm-minimal min-h-screen" data-theme={theme}>
      <MinimalNav lang={lang} toggleLang={toggleLang} theme={theme} toggleTheme={toggleTheme} hidden={atFooter} />
      <div className="relative z-10 bg-background">
        <MinimalHero lang={lang} hero={hero} onDemo={openDemo} />
        <MinimalStatement lang={lang} hero={hero} />
        {mods.map((m, i) => {
          const next = mods[i + 1];
          return <MinimalModulePanel key={m.id} row={m} lang={lang} nextHref={next ? `#m${next.displayOrder}` : "#site-footer"} />;
        })}
      </div>
      <MinimalFooter lang={lang} theme={theme} onDemo={openDemo} />
      <MinimalDemoModal open={demoOpen} onClose={() => setDemoOpen(false)} lang={lang} />
    </div>
  );
}
