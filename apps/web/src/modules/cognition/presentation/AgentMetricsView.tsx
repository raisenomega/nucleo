import { motion } from "framer-motion";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import type { MetricsSpec } from "@cognition/domain/agent-artifacts";
import { AgentCountUp } from "@cognition/presentation/AgentCountUp";

// Viñeta: tarjetas KPI (valor que cuenta solo + delta + sparkline) con animación de entrada.
export function AgentMetricsView({ spec }: { spec: MetricsSpec }) {
  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {spec.metrics.map((mt, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{mt.label}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-foreground"><AgentCountUp value={mt.value} /></p>
            {mt.delta && <p className={`text-xs font-bold ${String(mt.delta).trim().startsWith("-") ? "text-destructive" : "text-accent"}`}>{mt.delta}</p>}
            {mt.spark && mt.spark.length > 1 && (
              <ResponsiveContainer width="100%" height={36}>
                <LineChart data={mt.spark.map((v, j) => ({ j, v }))}><Line dataKey="v" stroke="hsl(217 91% 60%)" strokeWidth={2} dot={false} /></LineChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
