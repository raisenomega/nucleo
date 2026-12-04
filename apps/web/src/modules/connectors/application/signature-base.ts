// Base compartida de la firma: tipos, escape HTML, iconos de contacto e filas icono+texto en una sola línea.
export type Social = { label: string; url: string };
export type Template = "classic" | "modern" | "dynamic";
export type SigInput = {
  name: string; title: string; phone: string; socials: Social[];
  department: string; email: string; address: string;
  company: string; companyPhone: string; avatar: string; logo: string; primary: string; accent: string;
};

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] ?? c));

const PATHS: Record<string, string> = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.4-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.8 2z",
  mail: "M4 4h16v16H4zM22 6l-10 7L2 6",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 10a2 2 0 1 0 0-.1z",
};

export const svgIcon = (kind: keyof typeof PATHS, color: string) =>
  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${esc(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle">`
  + `<path d="${PATHS[kind]}"/></svg>`;

export type Line = { icon: keyof typeof PATHS; value: string };

// Filas de contacto: icono + texto en la MISMA línea (tabla por robustez en clientes de correo). Las vacías se omiten.
export function contactRows(lines: Line[], iconColor: string, textColor: string, badgeBg?: string): string {
  const rows = lines.filter((l) => l.value.trim()).map((l) => {
    const ic = svgIcon(l.icon, badgeBg ? "white" : iconColor);
    const cell = badgeBg
      ? `<span style="display:inline-block;background:${esc(badgeBg)};border-radius:5px;padding:4px;line-height:0">${ic}</span>`
      : ic;
    return `<tr><td valign="middle" style="padding:0 8px 6px 0;line-height:0">${cell}</td>`
      + `<td valign="middle" style="font-size:12px;color:${esc(textColor)};padding-bottom:6px;white-space:nowrap">${esc(l.value)}</td></tr>`;
  }).join("");
  return rows ? `<table cellpadding="0" cellspacing="0"><tbody>${rows}</tbody></table>` : "";
}
