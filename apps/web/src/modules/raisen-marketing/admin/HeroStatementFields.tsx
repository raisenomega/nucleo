import type { MarketingHeroRow } from "@raisen-marketing/data/hero.types";

const F = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";

// Segundo bloque del editor del hero: el "statement" de integraciones que aparece BAJO el hero en la landing
// ("NÚCLEO conecta con QuickBooks, Zoho, Xero…"). Mismo form/patch; se persiste con el Guardar de arriba.
export function HeroStatementFields({ form, patch }: { form: MarketingHeroRow; patch: (p: Partial<MarketingHeroRow>) => void }) {
  const field = (label: string, k: keyof MarketingHeroRow, area = false) => (
    <div className="space-y-1">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {area
        ? <textarea rows={4} className={F} value={String(form[k])} onChange={(e) => patch({ [k]: e.target.value } as Partial<MarketingHeroRow>)} />
        : <input className={F} value={String(form[k])} onChange={(e) => patch({ [k]: e.target.value } as Partial<MarketingHeroRow>)} />}
    </div>
  );
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">Segundo bloque · Integraciones (bajo el hero)</h2>
        <p className="text-sm text-muted-foreground">El texto que conecta con QuickBooks, Zoho, Xero… Se guarda con el botón Guardar de arriba.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {field("Título (ES)", "statementTitleEs")}
        {field("Título (EN)", "statementTitleEn")}
        {field("Cuerpo (ES)", "statementBodyEs", true)}
        {field("Cuerpo (EN)", "statementBodyEn", true)}
      </div>
    </div>
  );
}
