import { Bot } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Barra honesta SIEMPRE visible: agentes activos del tenant + estado del pack. Sin precios inventados;
// "Sin pack de agentes" cuando no hay. Identidad núcleo (ícono ámbar). Solo lectura.
export function AgentsPackBar({ agentCount, packName }: { agentCount: number; packName: string | null }) {
  const { locale } = useI18n();
  const en = locale === "en";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-neutral-50 px-5 py-4 ring-1 ring-neutral-200">
      <div className="flex items-center gap-2">
        <Bot className="h-4 w-4 text-amber-600" />
        <span className="text-sm font-bold text-neutral-900">{agentCount} {en ? "active agents" : "agentes activos"}</span>
      </div>
      <span className="text-sm text-neutral-600">Pack: <span className="font-bold text-neutral-900">{packName ?? (en ? "No agent pack" : "Sin pack de agentes")}</span></span>
    </div>
  );
}
