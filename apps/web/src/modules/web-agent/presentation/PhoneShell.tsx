import type { ReactNode } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";

// Marco de celular (estilo Samsung S24): bisel fino, cámara punch-hole y barra de estado.
// El contenido (pantalla) va adentro y NUNCA pasa la altura: lo que sobra scrollea dentro del chat.
export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[27rem] rounded-[2.2rem] border border-neutral-800 bg-neutral-900 p-1.5 shadow-2xl">
      <div className="relative flex h-[44rem] flex-col overflow-hidden rounded-[1.8rem] bg-background">
        <div className="flex items-center justify-between px-5 pt-2 pb-1 text-[0.65rem] font-semibold text-foreground">
          <span>9:41</span>
          <span className="pointer-events-none absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-neutral-800" />
          <span className="flex items-center gap-1 text-muted-foreground">
            <Signal className="h-3 w-3" /><Wifi className="h-3 w-3" /><BatteryFull className="h-3.5 w-3.5" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
