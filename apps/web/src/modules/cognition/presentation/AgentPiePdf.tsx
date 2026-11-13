import { Svg, Path, Text } from "@react-pdf/renderer";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

const PAL = ["rgb(59,130,246)", "rgb(245,158,11)", "rgb(16,185,129)", "rgb(168,85,247)", "rgb(239,68,68)", "rgb(249,115,22)"];
const R = 85, CX = 100, CY = 110;
const polar = (a: number) => ({ x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) });

// Pie nativo en @react-pdf (vectorial, no rasterizado): un sector por dato de la 1ª serie + leyenda.
export function AgentPiePdf({ spec }: { spec: ChartSpec }) {
  const key = spec.series[0]?.key ?? "value";
  const vals = spec.data.map((d) => Number(d[key]) || 0);
  const total = vals.reduce((a, b) => a + b, 0) || 1;
  let a0 = -Math.PI / 2;
  return (
    <Svg width={430} height={220} viewBox="0 0 430 220">
      {vals.map((v, i) => {
        const a1 = a0 + (v / total) * Math.PI * 2;
        const s = polar(a0), e = polar(a1), large = a1 - a0 > Math.PI ? 1 : 0;
        const d = `M ${CX} ${CY} L ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y} Z`;
        a0 = a1;
        return <Path key={i} d={d} fill={PAL[i % PAL.length]} stroke="white" strokeWidth={1} />;
      })}
      {spec.data.map((d, i) => <Text key={`l${i}`} x={210} y={24 + i * 16} style={{ fontSize: 9 }} fill={PAL[i % PAL.length]}>{`${String(d[spec.xKey] ?? "")} — ${vals[i]}`}</Text>)}
    </Svg>
  );
}
