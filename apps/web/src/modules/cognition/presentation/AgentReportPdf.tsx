import { View, Text } from "@react-pdf/renderer";
import { PdfDocument } from "@shared/pdf/PdfDocument";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import type { Artifact, ReportSpec, ReportTable, ChartSpec } from "@cognition/domain/agent-artifacts";

const chartTable = (c: ChartSpec): ReportTable => ({
  cols: [c.xKey, ...c.series.map((s) => s.label)],
  rows: c.data.map((d) => [d[c.xKey] ?? "", ...c.series.map((s) => d[s.key] ?? "")]),
});
const toReport = (a: Artifact): ReportSpec =>
  a.kind === "report" ? a.spec : { title: a.spec.title, sections: [{ heading: a.spec.title, table: chartTable(a.spec) }] };

function Table({ t }: { t: ReportTable }) {
  return (
    <View style={{ marginTop: 6 }}>
      <View style={{ flexDirection: "row", borderBottomWidth: 1, borderColor: "rgb(150,150,150)" }}>
        {t.cols.map((c, i) => <Text key={i} style={{ flex: 1, fontSize: 9, fontWeight: 700, padding: 3 }}>{c}</Text>)}
      </View>
      {t.rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row", borderBottomWidth: 0.5, borderColor: "rgb(210,210,210)" }}>
          {r.map((v, j) => <Text key={j} style={{ flex: 1, fontSize: 9, padding: 3 }}>{String(v)}</Text>)}
        </View>
      ))}
    </View>
  );
}

// Documento @react-pdf del artifact (reporte o gráfica→tabla). Solo se carga por import dinámico.
export function AgentReportPdf({ artifact, brand }: { artifact: Artifact; brand: PdfBrand }) {
  const spec = toReport(artifact);
  return (
    <PdfDocument title={spec.title} brand={brand}>
      <Text style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{spec.title}</Text>
      {spec.subtitle ? <Text style={{ fontSize: 10, color: "rgb(100,100,100)", marginBottom: 8 }}>{spec.subtitle}</Text> : null}
      {spec.sections.map((s, i) => (
        <View key={i} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{s.heading}</Text>
          {s.body ? <Text style={{ fontSize: 10, lineHeight: 1.4 }}>{s.body}</Text> : null}
          {s.table ? <Table t={s.table} /> : null}
          {s.chart ? <Table t={chartTable(s.chart)} /> : null}
        </View>
      ))}
    </PdfDocument>
  );
}
