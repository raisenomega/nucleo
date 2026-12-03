// Esqueleto de firma del NÚCLEO (sin literales de marca): recibe los valores del tenant/empleado
// como DATO y arma el HTML. Los colores llegan por parámetro (marca del tenant), nunca hardcodeados.
export type Social = { label: string; url: string };
export type SigInput = {
  name: string; title: string; phone: string; socials: Social[];
  department: string; email: string; company: string; companyPhone: string; address: string; accent: string;
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] ?? c));
const row = (v: string) => (v ? `<div style="font-size:12px;color:gray">${esc(v)}</div>` : "");

export function buildSignature(i: SigInput): string {
  const ac = i.accent || "gray"; // fallback: keyword CSS (nunca hex literal en código)
  const socials = i.socials.filter((s) => s.url.trim()).map((s) =>
    `<a href="${esc(s.url)}" style="color:${esc(ac)};text-decoration:none">${esc(s.label || s.url)}</a>`).join(" · ");
  const sub = [i.title, i.department].filter((x) => x.trim()).map(esc).join(" — ");
  if (!i.name && !i.company) return ""; // sin datos útiles: no inyectar nada
  return `<br><br><table cellpadding="0" cellspacing="0"><tbody><tr>`
    + `<td style="border-left:3px solid ${esc(ac)};padding-left:10px">`
    + (i.name ? `<div style="font-size:14px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + (sub ? `<div style="font-size:12px;color:${esc(ac)}">${sub}</div>` : "")
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black">${esc(i.company)}</div>` : "")
    + row(i.phone || i.companyPhone)
    + row(i.email)
    + row(i.address)
    + (socials ? `<div style="font-size:12px">${socials}</div>` : "")
    + `</td></tr></tbody></table>`;
}
