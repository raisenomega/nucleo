import { createContext, useContext, useState, type ReactNode } from "react";
import { VideoPanel, type VideoMode } from "@shared/components/video/VideoPanel";

const Ctx = createContext<{ open: () => void } | null>(null);

// Proveedor global del video de referencia. Vive en AppLayout (sobre el Outlet): el mini-reproductor
// PERSISTE al navegar entre páginas/departamentos (RRHH, settings, etc.) y solo cierra con el [x] duro.
// El launcher de /company-values lo abre vía useVideoPanel().
export function VideoPanelProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<VideoMode>("closed");
  return (
    <Ctx.Provider value={{ open: () => setMode("modal") }}>
      {children}
      {mode !== "closed" && <VideoPanel mode={mode} onMode={setMode} />}
    </Ctx.Provider>
  );
}

export function useVideoPanel() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useVideoPanel fuera de VideoPanelProvider");
  return c;
}
