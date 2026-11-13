import type { ComponentProps } from "react";
import { Funnel, FunnelChart, LabelList, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { FunnelSpec } from "@cognition/domain/agent-artifacts";

const PAL = ["hsl(217 91% 60%)", "hsl(38 85% 55%)", "hsl(142 71% 45%)", "hsl(280 65% 60%)", "hsl(0 72% 51%)", "hsl(30 90% 55%)"];
type FData = ComponentProps<typeof Funnel>["data"];

// Embudo de ventas (Recharts FunnelChart): etapas con su valor. Solo client-side.
export function AgentFunnelView({ spec }: { spec: FunnelSpec }) {
  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <ResponsiveContainer width="100%" height={320}>
        <FunnelChart>
          <Tooltip />
          <Funnel data={spec.stages as unknown as FData} dataKey="value" nameKey="name" isAnimationActive>
            <LabelList position="right" dataKey="name" stroke="none" />
            <LabelList position="left" dataKey="value" stroke="none" />
            {spec.stages.map((_, i) => <Cell key={i} fill={PAL[i % PAL.length]} />)}
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
    </div>
  );
}
