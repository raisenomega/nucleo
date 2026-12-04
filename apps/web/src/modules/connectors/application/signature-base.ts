// Base compartida de la firma: tipos, escape HTML, iconos (PNG alojados, email-safe) y filas icono+texto en una línea.
export type Social = { label: string; url: string };
export type Template = "classic" | "modern" | "dynamic";
export type SigInput = {
  name: string; title: string; phone: string; socials: Social[];
  department: string; email: string; address: string;
  company: string; companyPhone: string; avatar: string; logo: string;
  primary: string; accent: string; baseUrl: string;
};

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] ?? c));

// Gmail descarta SVG inline; un PNG remoto sí llega. Los iconos se sirven desde /signature (base = origin en runtime).
export const iconImg = (base: string, name: string, size: number, alt = "") =>
  `<img src="${esc(base)}/signature/${name}.png" width="${size}" height="${size}" alt="${esc(alt)}" style="display:inline-block;vertical-align:middle;border:0">`;

export type Line = { icon: "pin" | "phone" | "mail"; value: string };

// Filas de contacto: icono + texto en la MISMA línea (tabla por robustez en clientes de correo). Las vacías se omiten.
export function contactRows(base: string, lines: Line[], textColor: string): string {
  const rows = lines.filter((l) => l.value.trim()).map((l) =>
    `<tr><td valign="middle" style="padding:0 8px 6px 0;line-height:0">${iconImg(base, l.icon, 14)}</td>`
    + `<td valign="middle" style="font-size:12px;color:${esc(textColor)};padding-bottom:6px;white-space:nowrap">${esc(l.value)}</td></tr>`).join("");
  return rows ? `<table cellpadding="0" cellspacing="0"><tbody>${rows}</tbody></table>` : "";
}
