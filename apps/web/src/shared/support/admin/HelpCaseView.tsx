import { useEffect, useState } from "react";
import { HelpThread } from "@shared/support/HelpThread";
import { HelpSteps } from "@shared/support/admin/HelpSteps";
import { listDevs, type Dev } from "@shared/support/admin-devs";

// Vista de caso (super-admin): hilo de respuesta (izq) + panel de pasos/seguimiento (der).
export function HelpCaseView({ id, onChanged, onBack }: { id: string; onChanged: () => void; onBack: () => void }) {
  const [devs, setDevs] = useState<Dev[]>([]);
  useEffect(() => { void listDevs().then(setDevs); }, []);
  return (
    <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[1fr_18rem]">
      <HelpThread id={id} isAdmin onChanged={onChanged} onBack={onBack} />
      <HelpSteps requestId={id} devs={devs} />
    </div>
  );
}
