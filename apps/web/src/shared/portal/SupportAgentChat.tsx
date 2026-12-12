import { useI18n } from "@shared/i18n";
import { useWebAgentChat } from "@web-agent/public/useWebAgentChat.hook";
import { WebAgentPanel } from "@web-agent/public/WebAgentPanel";

// Chip "Chat" de Soporte: embebe el MISMO asistente de ventas del sitio público (reusa el hook + panel,
// mismo layer). Mismo host = mismo tenant = mismo agente; sin BD nueva. Si el tenant no lo habilitó,
// aviso honesto en vez de un chat vacío.
export function SupportAgentChat() {
  const { t } = useI18n();
  const chat = useWebAgentChat();
  if (!chat.enabled) return <p className="text-sm text-muted-foreground">{t("supChatUnavailable")}</p>;
  return (
    <div className="flex h-[28rem] flex-col overflow-hidden rounded-2xl border border-border bg-background">
      <WebAgentPanel name={chat.name} avatarUrl={chat.avatarUrl} messages={chat.messages} busy={chat.busy} onSend={chat.send} />
    </div>
  );
}
