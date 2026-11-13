import { View, Text, Image } from "@react-pdf/renderer";
import { PdfDocument } from "@shared/pdf/PdfDocument";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import type { Artifact, ReportSpec, ReportTable, ChartSpec } from "@cognition/domain/agent-artifacts";
import { AgentChartPdf } from "@cognition/presentation/AgentChartPdf";
import { AgentMetricsPdf } from "@cognition/presentation/AgentMetricsPdf";
import { artifactTable } from "@cognition/presentation/agent-artifact-table";

const B = "1 solid rgb(185,185,185)";
const chartTable = (c: ChartSpec): ReportTable => ({
  cols: [c.xKey, ...c.series.map((s) => s.label)],
  rows: c.data.map((d) => [d[c.xKey] ?? "", ...c.series.map((s) => d[s.key] ?? "")]),
});

function Table({ t }: { t: ReportTable }) {
  return (
    <View style={{ marginTop: 6, borderTop: B, borderLeft: B }}>
      <View style={{ flexDirection: "row" }}>
        {t.cols.map((c, i) => <Text key={i} style={{ flex: 1, fontSize: 9, fontWeight: 700, padding: 4, borderRight: B, borderBottom: B, backgroundColor: "rgb(240,240,240)" }}>{c}</Text>)}
      </View>
      {t.rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row" }}>
          {r.map((v, j) => <Text key={j} style={{ flex: 1, fontSize: 9, padding: 4, borderRight: B, borderBottom: B }}>{String(v)}</Text>)}
        </View>
      ))}
    </View>
  );
}

function Report({ spec }: { spec: ReportSpec }) {
  return (
    <>
      {spec.subtitle ? <Text style={{ fontSize: 10, color: "rgb(100,100,100)", marginBottom: 8 }}>{spec.subtitle}</Text> : null}
      {spec.sections.map((s, i) => (
        <View key={i} style={{ marginBottom: 12 }} wrap={false}>
          <Text style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{s.heading}</Text>
          {s.body ? <Text style={{ fontSize: 10, lineHeight: 1.4 }}>{s.body}</Text> : null}
          {s.chart ? <AgentChartPdf spec={s.chart} /> : null}
          {s.table ? <Table t={s.table} /> : null}
        </View>
      ))}
    </>
  );
}

// Documento @react-pdf del artifact: gráficas 2D NATIVAS (vectoriales, con datos), 3D por imagen
// capturada, viñeta en tarjetas, tabla con cuadrícula. Solo se carga por import dinámico.
export function AgentReportPdf({ artifact, brand, charts = [] }: { artifact: Artifact; brand: PdfBrand; charts?: string[] }) {
  const a = artifact;
  return (
    <PdfDocument title={a.spec.title} brand={brand}>
      <Text style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{a.spec.title}</Text>
      {a.kind === "chart" && <><AgentChartPdf spec={a.spec} /><Table t={chartTable(a.spec)} /></>}
      {a.kind === "chart3d" && <>{charts[0] ? <Image src={charts[0]} style={{ width: "100%", marginBottom: 8 }} /> : null}<Table t={chartTable(a.spec)} /></>}
      {a.kind === "metrics" && <AgentMetricsPdf spec={a.spec} />}
      {a.kind === "table" && <Table t={{ cols: a.spec.cols, rows: a.spec.rows }} />}
      {a.kind === "report" && <Report spec={a.spec} />}
      {artifactTable(a) && <Table t={artifactTable(a)!} />}
    </PdfDocument>
  );
}
