import { agentIcon } from "@cognition/presentation/agent-icon";
import { initials } from "@cognition/domain/agent-personas";

// Avatar de la ficha: foto real si existe; si no, círculo con iniciales + icono de especialidad.
export function AgentHireAvatar({ name, icon, photoUrl, size = "card" }: {
  name: string; icon: string; photoUrl?: string | null; size?: "card" | "modal";
}) {
  const Icon = agentIcon(icon);
  const dim = size === "modal" ? "h-20 w-20 text-xl" : "h-16 w-16 text-lg";
  return (
    <div className={`relative ${dim} shrink-0`}>
      {photoUrl
        ? <img src={photoUrl} alt={name} className="h-full w-full rounded-full object-cover" />
        : <div className="flex h-full w-full items-center justify-center rounded-full bg-secondary font-display font-bold text-foreground">{initials(name)}</div>}
      <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground">
        <Icon className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}
