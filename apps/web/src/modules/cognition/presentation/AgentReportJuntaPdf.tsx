import { View, Text } from "@react-pdf/renderer";
import { PdfDocument } from "@shared/pdf/PdfDocument";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import { AgentChartPdf } from "@cognition/presentation/AgentChartPdf";
import { AgentReportCover } from "@cognition/presentation/AgentReportCover";
import { parseReportMd, type MdBlock } from "@cognition/presentation/agent-report-md";

const B = "1 solid rgb(185,185,185)";
const HS = [18, 13, 11, 10];

// Tabla SIN wrap={false}: fluye y se parte entre filas para NO dejar huecos blancos al pie de página.
function Table({ cols, rows }: { cols: string[]; rows: string[][] }) {
  return (
    <View style={{ marginVertical: 6, borderTop: B, borderLeft: B }}>
      <View style={{ flexDirection: "row" }}>
        {cols.map((c, i) => <Text key={i} style={{ flex: 1, fontSize: 9, fontWeight: 700, padding: 4, borderRight: B, borderBottom: B, backgroundColor: "rgb(240,240,240)" }}>{c}</Text>)}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row" }}>
          {cols.map((_, j) => <Text key={j} style={{ flex: 1, fontSize: 9, padding: 4, borderRight: B, borderBottom: B }}>{r[j] ?? ""}</Text>)}
        </View>
      ))}
    </View>
  );
}

function Block({ b }: { b: MdBlock }) {
  if (b.t === "h") return <Text style={{ fontSize: HS[b.level - 1] ?? 10, fontWeight: 700, marginTop: 10, marginBottom: 3 }}>{b.text}</Text>;
  if (b.t === "p") return b.text ? <Text style={{ fontSize: 10, lineHeight: 1.4, marginBottom: 3 }}>{b.text}</Text> : null;
  if (b.t === "ul") return <View style={{ marginBottom: 4 }}>{b.items.map((it, i) => <Text key={i} style={{ fontSize: 10, lineHeight: 1.4, marginLeft: 8 }}>{`•  ${it}`}</Text>)}</View>;
  if (b.t === "table") return <Table cols={b.cols} rows={b.rows} />;
  if (b.t === "hr") return <View style={{ borderBottom: B, marginVertical: 8 }} />;
  return <View style={{ marginVertical: 6 }} wrap={false}><AgentChartPdf spec={b.spec} /></View>;
}

// PDF del Informe de Junta: convierte el markdown consolidado (texto + tablas + gráficas) en un
// documento nativo @react-pdf — gráficas 2D vectoriales con datos reales. Carga por import dinámico.
export function AgentReportJuntaPdf({ title, md, brand }: { title: string; md: string; brand: PdfBrand }) {
  const blocks = parseReportMd(md);
  const country = md.match(/Jurisdicci[oó]n:\*{0,2}\s*([^\n]+)/)?.[1]?.trim();
  return (
    <PdfDocument title={title} brand={brand} footerNote={`${brand.name} · ${title} · Documento confidencial`}
      cover={<AgentReportCover brand={brand} title={title} country={country} />}>
      {blocks.map((b, i) => <Block key={i} b={b} />)}
    </PdfDocument>
  );
}
