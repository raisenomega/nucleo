import { useI18n } from "@shared/i18n";

export interface PkgSections {
  auditor: string;
  contralor: string;
  oficial: string;
}
export interface PkgProvenance {
  source_badges?: string[];
}
export interface PkgFull {
  period: string;
  package: { sections: PkgSections };
  provenance: PkgProvenance | null;
  generated_at: string;
}

// Render read-only del paquete DESBLOQUEADO: las 3 secciones + procedencia (LEY: badge de origen) + disclaimer UPL.
export function ForensePackageView({ data }: { data: PkgFull }) {
  const { t } = useI18n();
  const s = data.package.sections;
  const badges = data.provenance?.source_badges ?? [];
  const blocks: Array<[string, string]> = [
    [t("forensePkgSectionAuditor"), s.auditor],
    [t("forensePkgSectionContralor"), s.contralor],
    [t("forensePkgSectionOficial"), s.oficial],
  ];
  return (
    <div className="space-y-4 px-5 pb-5">
      {badges.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-foreground">{t("forensePkgProvenance")}:</span>
          {badges.map((b) => (
            <span key={b} className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{b}</span>
          ))}
        </div>
      )}
      {blocks.map(([title, body]) => (
        <div key={title} className="space-y-1">
          <div className="text-sm font-bold text-foreground">{title}</div>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">{body}</p>
        </div>
      ))}
      <p className="border-t border-border pt-3 text-xs font-bold text-foreground">{t("forensePkgDisclaimer")}</p>
    </div>
  );
}
