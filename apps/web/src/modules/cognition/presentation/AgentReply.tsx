import { ThumbsUp, ThumbsDown } from "lucide-react";
import type { ChatMsg } from "@cognition/domain/agent-chat.types";
import { AgentMarkdown } from "@cognition/presentation/AgentMarkdown";

// Respuesta del agente (markdown) + 👍/👎. El feedback = firma/aceptación para Graph + CEREBRO.
export function AgentReply({ m, onFeedback }: { m: ChatMsg; onFeedback: (v: number) => void }) {
  return (
    <div className="text-foreground">
      <AgentMarkdown text={m.content} />
      {m.id && (
        <div className="mt-1 flex gap-1 text-muted-foreground">
          <button type="button" onClick={() => onFeedback(1)} title="Buena respuesta" className={`rounded p-1 hover:bg-secondary ${m.feedback === 1 ? "text-accent" : ""}`}>
            <ThumbsUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onFeedback(-1)} title="Mejorable" className={`rounded p-1 hover:bg-secondary ${m.feedback === -1 ? "text-destructive" : ""}`}>
            <ThumbsDown className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
