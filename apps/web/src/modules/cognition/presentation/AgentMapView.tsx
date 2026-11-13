import { lazy, Suspense, Component, type ReactNode } from "react";
import { useMounted } from "@shared/hooks/useMounted";
import type { MapSpec } from "@cognition/domain/agent-artifacts";

// leaflet SOLO en cliente y por lazy (toca window en import). ErrorBoundary si falla. Patrón hero-scene.
const Inner = lazy(() => import("@cognition/presentation/AgentMapInner").then((m) => ({ default: m.AgentMapInner })));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="p-4 text-sm text-muted-foreground">No se pudo cargar el mapa.</p> : this.props.children; }
}

export function AgentMapView({ spec }: { spec: MapSpec }) {
  const mounted = useMounted();
  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      {mounted && <Boundary><Suspense fallback={<div className="h-80" />}><Inner spec={spec} /></Suspense></Boundary>}
    </div>
  );
}
