import { View, Text, Image } from "@react-pdf/renderer";
import { PdfDocument } from "@shared/pdf/PdfDocument";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import type { Artifact, ReportSpec, ReportTable, ChartSpec } from "@cognition/domain/agent-artifacts";

const chartTable = (c: ChartSpec): ReportTable => ({
  cols: [c.xKey, ...c.series.map((s) => s.label)],
  rows: c.data.map((d) => [d[c.xKey] ?? "", ...c.series.map((s) => d[s.key] ?? "")]),
});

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

function Report({ spec, charts }: { spec: ReportSpec; charts: string[] }) {
  let ci = 0;
  return (
    <>
      {spec.subtitle ? <Text style={{ fontSize: 10, color: "rgb(100,100,100)", marginBottom: 8 }}>{spec.subtitle}</Text> : null}
      {spec.sections.map((s, i) => {
        const img = s.chart ? charts[ci++] : undefined;
        return (
          <View key={i} style={{ marginBottom: 10 }} wrap={false}>
            <Text style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{s.heading}</Text>
            {s.body ? <Text style={{ fontSize: 10, lineHeight: 1.4 }}>{s.body}</Text> : null}
            {img ? <Image src={img} style={{ width: "100%", marginVertical: 6 }} /> : null}
            {s.table ? <Table t={s.table} /> : null}
          </View>
        );
      })}
    </>
  );
}

// Documento @react-pdf del artifact. La gráfica se incrusta como IMAGEN (captura de pantalla) para
// que el PDF se vea igual; viñeta/tabla van como tabla. Solo se carga por import dinámico.
export function AgentReportPdf({ artifact, brand, charts = [] }: { artifact: Artifact; brand: PdfBrand; charts?: string[] }) {
  const a = artifact;
  return (
    <PdfDocument title={a.spec.title} brand={brand}>
      <Text style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{a.spec.title}</Text>
      {(a.kind === "chart" || a.kind === "chart3d") && (<>{charts[0] ? <Image src={charts[0]} style={{ width: "100%", marginBottom: 8 }} /> : null}<Table t={chartTable(a.spec)} /></>)}
      {a.kind === "metrics" && <Table t={{ cols: ["Métrica", "Valor", "Δ"], rows: a.spec.metrics.map((m) => [m.label, m.value, m.delta ?? ""]) }} />}
      {a.kind === "table" && <Table t={{ cols: a.spec.cols, rows: a.spec.rows }} />}
      {a.kind === "report" && <Report spec={a.spec} charts={charts} />}
    </PdfDocument>
  );
}
