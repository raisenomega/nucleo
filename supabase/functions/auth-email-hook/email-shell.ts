// HTML email-safe (tablas + estilos inline; Gmail descarta flex/clases/CSS externo). Paleta NÚCLEO: negro/blanco/oro.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export type EmailParts = {
  brandHeader: string; dark: boolean; greeting: string; heading: string;
  lead: string; steps: string[]; ctaLabel: string; ctaUrl: string; footer: string;
};

const GOLD = "#a88a54"; const INK = "#111827"; const MUT = "#6b7280";

function stepsCard(steps: string[]): string {
  if (!steps.length) return "";
  const rows = steps
    .map((s, i) => `<tr><td valign="top" style="padding:6px 10px 6px 0;font:700 14px Arial;color:${GOLD};width:22px">${i + 1}.</td><td style="padding:6px 0;font:14px/1.5 Arial;color:${INK}">${s}</td></tr>`)
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7f0;border:1px solid #ece3cd;border-radius:12px;margin:22px 0"><tr><td style="padding:16px 20px">`
    + `<div style="font:700 11px Arial;letter-spacing:.14em;color:${GOLD};text-transform:uppercase;margin-bottom:8px">¿Qué sigue?</div>`
    + `<table role="presentation" cellpadding="0" cellspacing="0">${rows}</table></td></tr></table>`;
}

export function buildEmail(o: EmailParts): string {
  const url = esc(o.ctaUrl);
  const band = o.dark ? "#1e1e1e" : "#ffffff";
  return `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#f3f4f6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">`
    + `<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden">`
    + `<tr><td align="center" style="background:${band};padding:30px 24px">${o.brandHeader}</td></tr>`
    + `<tr><td style="padding:28px">`
    + `<p style="font:15px Arial;color:${MUT};margin:0 0 6px">${o.greeting}</p>`
    + `<h1 style="font:700 22px/1.3 Arial;color:${INK};margin:0 0 12px">${o.heading}</h1>`
    + `<p style="font:15px/1.6 Arial;color:#374151;margin:0">${o.lead}</p>`
    + stepsCard(o.steps)
    + `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px auto"><tr><td style="border-radius:999px;background:${INK}"><a href="${url}" style="display:inline-block;padding:14px 32px;font:700 15px Arial;color:#ffffff;text-decoration:none">${esc(o.ctaLabel)}</a></td></tr></table>`
    + `<p style="font:12px Arial;color:${MUT};margin:18px 0 0;word-break:break-all">¿El botón no abre? Copia y pega este enlace:<br>${url}</p>`
    + `</td></tr>`
    + `<tr><td style="background:#fafafa;border-top:1px solid #f0f0f0;padding:18px 28px"><p style="font:12px/1.5 Arial;color:#9ca3af;margin:0;text-align:center">${o.footer}</p></td></tr>`
    + `</table></td></tr></table></body></html>`;
}
