import { View, Text } from "@react-pdf/renderer";
import type { MetricsSpec } from "@cognition/domain/agent-artifacts";

// Viñeta nativa en @react-pdf: tarjetas KPI (etiqueta + valor grande + delta de color).
export function AgentMetricsPdf({ spec }: { spec: MetricsSpec }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {spec.metrics.map((m, i) => (
        <View key={i} style={{ width: "46%", margin: "1.5%", padding: 8, borderRadius: 6, border: "1 solid rgb(215,215,215)" }}>
          <Text style={{ fontSize: 8, color: "rgb(110,110,110)" }}>{String(m.label).toUpperCase()}</Text>
          <Text style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{String(m.value)}</Text>
          {m.delta ? <Text style={{ fontSize: 9, fontWeight: 700, color: String(m.delta).trim().startsWith("-") ? "rgb(220,38,38)" : "rgb(16,150,100)" }}>{m.delta}</Text> : null}
        </View>
      ))}
    </View>
  );
}
