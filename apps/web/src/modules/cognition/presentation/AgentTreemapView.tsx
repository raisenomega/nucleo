import type { ComponentProps } from "react";
import { Treemap, ResponsiveContainer, Tooltip } from "recharts";
import type { TreemapSpec } from "@cognition/domain/agent-artifacts";

type TData = ComponentProps<typeof Treemap>["data"];

// Treemap (Recharts): bloques proporcionales al valor. Solo client-side.
export function AgentTreemapView({ spec }: { spec: TreemapSpec }) {
  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <ResponsiveContainer width="100%" height={320}>
        <Treemap data={spec.data as unknown as TData} dataKey="value" nameKey="name" stroke="hsl(0 0% 100%)" fill="hsl(217 91% 60%)" isAnimationActive>
          <Tooltip />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}
