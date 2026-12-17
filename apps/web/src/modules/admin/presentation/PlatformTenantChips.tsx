// Barra de chips del cockpit "Mis Ingresos". Chips de plan + chip Add-on que despliega sub-chips.
export type MainChip = "plan_starter" | "plan_pro" | "plan_enterprise" | "addon";
export type SubChip = "pack" | "forense" | "email_basico" | "email_equipo" | "email_negocio" | "email_extra";

const MAIN: { key: MainChip; label: string }[] = [
  { key: "plan_starter", label: "Starter" }, { key: "plan_pro", label: "Pro" },
  { key: "plan_enterprise", label: "Enterprise" }, { key: "addon", label: "Add-on" },
];
const SUB: { key: SubChip; label: string }[] = [
  { key: "pack", label: "Agente Pack" }, { key: "forense", label: "Forense" },
  { key: "email_basico", label: "Email Básico" }, { key: "email_equipo", label: "Email Equipo" },
  { key: "email_negocio", label: "Email Negocio" }, { key: "email_extra", label: "Email Extra" },
];

export function PlatformTenantChips({ chip, sub, onChip, onSub }: {
  chip: MainChip; sub: SubChip; onChip: (c: MainChip) => void; onSub: (s: SubChip) => void;
}) {
  const base = "rounded-lg px-3 py-1.5 text-sm font-bold";
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {MAIN.map((m) => (
          <button key={m.key} type="button" onClick={() => onChip(m.key)}
            className={`${base} ${chip === m.key ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{m.label}</button>
        ))}
      </div>
      {chip === "addon" && (
        <div className="flex flex-wrap items-center gap-2 border-l-2 border-border pl-3">
          {SUB.map((s) => (
            <button key={s.key} type="button" onClick={() => onSub(s.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${sub === s.key ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>{s.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
