import { Svg, Rect, Polyline, Line, Text } from "@react-pdf/renderer";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";
import { AgentPiePdf } from "@cognition/presentation/AgentPiePdf";

const PAL = ["rgb(59,130,246)", "rgb(245,158,11)", "rgb(16,185,129)", "rgb(168,85,247)", "rgb(239,68,68)", "rgb(249,115,22)"];
const W = 520, H = 230, P = 36;

// Gráfica 2D NATIVA en @react-pdf (bar/line/area/pie): vectorial, con datos reales. No rasteriza SVG
// (eso salía como bloque sólido). La tabla de datos va debajo en el documento.
export function AgentChartPdf({ spec }: { spec: ChartSpec }) {
  if (!spec || !Array.isArray(spec.series) || !Array.isArray(spec.data) || spec.data.length === 0) return null;
  if (spec.type === "pie") return <AgentPiePdf spec={spec} />;
  const n = Math.max(spec.data.length, 1);
  const max = Math.max(1, ...spec.series.flatMap((s) => spec.data.map((d) => Number(d[s.key]) || 0)));
  const pw = W - P * 2, ph = H - P * 2;
  const x = (i: number) => P + (pw / n) * (i + 0.5);
  const y = (v: number) => P + ph - (v / max) * ph;
  const bw = (pw / n) / (spec.series.length + 0.5);
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Line x1={P} y1={P + ph} x2={P + pw} y2={P + ph} strokeWidth={1} stroke="rgb(170,170,170)" />
      {spec.data.map((d, i) => <Text key={`x${i}`} x={x(i)} y={H - 10} style={{ fontSize: 7 }} fill="rgb(110,110,110)" textAnchor="middle">{String(d[spec.xKey] ?? "")}</Text>)}
      {spec.type === "bar"
        ? spec.series.map((s, si) => spec.data.map((d, i) => {
            const v = Number(d[s.key]) || 0;
            return <Rect key={`${si}-${i}`} x={x(i) - (pw / n) / 2 + 2 + si * bw} y={y(v)} width={bw - 1} height={P + ph - y(v)} fill={PAL[si % PAL.length]} />;
          }))
        : spec.series.map((s, si) => <Polyline key={si} points={spec.data.map((d, i) => `${x(i)},${y(Number(d[s.key]) || 0)}`).join(" ")} fill="none" strokeWidth={2} stroke={PAL[si % PAL.length]} />)}
    </Svg>
  );
}
