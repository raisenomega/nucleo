import { lazy, Suspense, Component, type ReactNode } from "react";
import { useMounted } from "@shared/hooks/useMounted";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

// three/fiber/drei SOLO en cliente y por lazy (nunca en SSR ni en el bundle inicial). ErrorBoundary:
// si falla el 3D o no hay WebGL, cae a un aviso y no rompe la página. Patrón de hero-scene.
const Scene = lazy(() => import("@cognition/presentation/Agent3DChartScene").then((m) => ({ default: m.Agent3DChartScene })));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="p-4 text-sm text-muted-foreground">Tu navegador no soporta 3D (WebGL).</p> : this.props.children; }
}

export function Agent3DChart({ spec }: { spec: ChartSpec }) {
  const mounted = useMounted();
  return (
    <div className="h-80 w-full overflow-hidden rounded-lg border border-border bg-card">
      {mounted && <Boundary><Suspense fallback={<div className="h-full" />}><Scene spec={spec} /></Suspense></Boundary>}
    </div>
  );
}
