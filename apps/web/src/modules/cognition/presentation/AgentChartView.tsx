import { Bar, BarChart, Line, LineChart, Area, AreaChart, Pie, PieChart, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

const PALETTE = ["hsl(217 91% 60%)", "hsl(38 85% 55%)", "hsl(142 71% 45%)", "hsl(280 65% 60%)", "hsl(0 72% 51%)", "hsl(30 90% 55%)"];
const color = (i: number) => PALETTE[i % PALETTE.length] ?? "hsl(217 91% 60%)";
const TICK = { fontSize: 11 };

// Renderiza un ChartSpec con Recharts (bar/line/area/pie). Colores HSL (no hex). Solo client-side.
export function AgentChartView({ spec }: { spec: ChartSpec }) {
  const s = spec.series;
  return (
    <ResponsiveContainer width="100%" height={320}>
      {spec.type === "pie" ? (
        <PieChart>
          <Pie data={spec.data} dataKey={s[0]?.key ?? "value"} nameKey={spec.xKey} outerRadius={110} label>
            {spec.data.map((_, i) => <Cell key={i} fill={color(i)} />)}
          </Pie><Tooltip /><Legend />
        </PieChart>
      ) : spec.type === "line" ? (
        <LineChart data={spec.data}>
          <XAxis dataKey={spec.xKey} tick={TICK} /><YAxis tick={TICK} /><Tooltip /><Legend />
          {s.map((x, i) => <Line key={x.key} dataKey={x.key} name={x.label} stroke={color(i)} strokeWidth={2} dot={false} />)}
        </LineChart>
      ) : spec.type === "area" ? (
        <AreaChart data={spec.data}>
          <XAxis dataKey={spec.xKey} tick={TICK} /><YAxis tick={TICK} /><Tooltip /><Legend />
          {s.map((x, i) => <Area key={x.key} dataKey={x.key} name={x.label} stroke={color(i)} fill={color(i)} fillOpacity={0.2} />)}
        </AreaChart>
      ) : (
        <BarChart data={spec.data}>
          <XAxis dataKey={spec.xKey} tick={TICK} /><YAxis tick={TICK} /><Tooltip /><Legend />
          {s.map((x, i) => <Bar key={x.key} dataKey={x.key} name={x.label} fill={color(i)} radius={[4, 4, 0, 0]} />)}
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}
