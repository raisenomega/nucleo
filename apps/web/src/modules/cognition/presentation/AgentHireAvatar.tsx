import { useState } from "react";
import { agentIcon } from "@cognition/presentation/agent-icon";
import { initials } from "@cognition/domain/agent-personas";

const S = {
  sm: { box: "h-11 w-11 text-sm", badge: "h-5 w-5", icon: "h-3 w-3" },
  card: { box: "h-16 w-16 text-lg", badge: "h-6 w-6", icon: "h-3.5 w-3.5" },
  modal: { box: "h-20 w-20 text-xl", badge: "h-6 w-6", icon: "h-3.5 w-3.5" },
};

// Avatar: foto real (si carga) o círculo con iniciales; badge con el icono de especialidad.
export function AgentHireAvatar({ name, icon, photoUrl, size = "card" }: {
  name: string; icon: string; photoUrl?: string | null; size?: "sm" | "card" | "modal";
}) {
  const Icon = agentIcon(icon);
  const [broken, setBroken] = useState(false);
  const s = S[size];
  return (
    <div className={`relative shrink-0 ${s.box}`}>
      {photoUrl && !broken
        ? <img src={photoUrl} alt={name} onError={() => setBroken(true)} className="h-full w-full rounded-full object-cover" />
        : <div className="flex h-full w-full items-center justify-center rounded-full bg-secondary font-display font-bold text-foreground">{initials(name)}</div>}
      <span className={`absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full border border-background bg-primary text-primary-foreground ${s.badge}`}>
        <Icon className={s.icon} />
      </span>
    </div>
  );
}
