import { View, Text, Image } from "@react-pdf/renderer";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import { agentMeta } from "@cognition/domain/agent-meta";
import { personaFor } from "@cognition/domain/agent-personas";

// Página de CUBIERTA del Informe de Junta (página 1 completa): encabezado arriba + logo grande centrado
// (a proporción) + título + negocio + quién presenta + jurisdicción · fecha y hora. El cuerpo va en pág. 2.
export function AgentReportCover({ brand, title, country }: { brand: PdfBrand; title: string; country?: string }) {
  const coo = `${personaFor("coo_virtual").persona} · ${agentMeta("coo_virtual").label}`;
  const now = new Date();
  const fecha = now.toLocaleDateString("es", { day: "2-digit", month: "long", year: "numeric" });
  const hora = now.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  const pieLinea = [country, `${fecha} · ${hora}`].filter(Boolean).join("  ·  ");
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 56, paddingVertical: 64 }}>
      <Text style={{ fontSize: 11, letterSpacing: 2, color: "rgb(120,120,120)", marginBottom: 44 }}>{(brand.name || "NÚCLEO").toUpperCase()}</Text>
      {brand.logo ? <Image src={brand.logo} style={{ width: 230, marginBottom: 36 }} /> : null}
      <Text style={{ fontSize: 28, fontWeight: 700, textAlign: "center", color: brand.primaryColor, marginBottom: 6 }}>{title}</Text>
      <Text style={{ fontSize: 15, textAlign: "center", color: "rgb(40,40,40)", marginBottom: 32 }}>{brand.name}</Text>
      <Text style={{ fontSize: 11, color: "rgb(90,90,90)", marginBottom: 4 }}>Presentado por: {coo}</Text>
      <Text style={{ fontSize: 10, color: "rgb(120,120,120)" }}>{pieLinea}</Text>
      <Text style={{ fontSize: 9, color: "rgb(150,150,150)", marginTop: 28 }}>Documento confidencial — Uso interno de la Junta</Text>
    </View>
  );
}
