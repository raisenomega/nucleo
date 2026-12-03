import { type SigInput, esc, svgIcon } from "@connectors/application/signature-base";

// Línea de contacto: icono + valor (el texto queda aunque el cliente quite el SVG).
const line = (kind: Parameters<typeof svgIcon>[0], v: string, color: string, text: string) =>
  v ? `<div style="font-size:12px;color:${esc(text)};margin:2px 0">${svgIcon(kind, color)}${esc(v)}</div>` : "";
const socialsLine = (i: SigInput, color: string) => {
  const s = i.socials.filter((x) => x.url.trim()).map((x) =>
    `<a href="${esc(x.url)}" style="color:${esc(color)};text-decoration:none">${esc(x.label || x.url)}</a>`).join(" &nbsp;·&nbsp; ");
  return s ? `<div style="font-size:12px;margin-top:4px">${s}</div>` : "";
};
const avatarImg = (url: string, size: number, ring: string) =>
  url ? `<img src="${esc(url)}" width="${size}" height="${size}" alt="" style="border-radius:50%;object-fit:cover;border:3px solid ${esc(ring)}">` : "";
const logoImg = (url: string) => url ? `<img src="${esc(url)}" alt="" style="max-width:120px;max-height:48px">` : "";

// Card 1 — "Clásica oscura": banda con color primario, foto izq, contactos con iconos, divisor, logo+empresa der.
export function cardClassic(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || "white";
  return `<table cellpadding="0" cellspacing="0" style="background:${esc(p)};border-radius:8px"><tbody><tr>`
    + `<td style="padding:16px">${avatarImg(i.avatar, 86, ac)}</td>`
    + `<td style="padding:16px 18px;border-right:1px solid rgba(255,255,255,.25)">`
    + (i.name ? `<div style="font-size:16px;font-weight:bold;color:white">${esc(i.name)}</div>` : "")
    + ([i.title, i.department].filter((x) => x.trim()).length ? `<div style="font-size:12px;color:${esc(ac)};margin-bottom:6px">${[i.title, i.department].filter((x) => x.trim()).map(esc).join(" — ")}</div>` : "")
    + line("pin", i.address, ac, "white") + line("phone", i.phone || i.companyPhone, ac, "white")
    + line("mail", i.email, ac, "white") + socialsLine(i, ac)
    + `</td>`
    + `<td style="padding:16px;text-align:center;vertical-align:middle">${logoImg(i.logo)}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:white;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table>`;
}

// Card 2 — "Moderna clara": fondo blanco, foto en anillo de acento, contactos con iconos, logo+redes a la derecha.
export function cardModern(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || p;
  return `<table cellpadding="0" cellspacing="0" style="background:white;border:1px solid whitesmoke;border-radius:8px"><tbody><tr>`
    + `<td style="padding:16px">${avatarImg(i.avatar, 86, ac)}</td>`
    + `<td style="padding:16px 18px;border-right:2px solid ${esc(ac)}">`
    + (i.name ? `<div style="font-size:16px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + ([i.title, i.department].filter((x) => x.trim()).length ? `<div style="font-size:12px;color:${esc(ac)};margin-bottom:6px">${[i.title, i.department].filter((x) => x.trim()).map(esc).join(" — ")}</div>` : "")
    + line("phone", i.phone || i.companyPhone, ac, "gray") + line("mail", i.email, ac, "gray")
    + line("pin", i.address, ac, "gray")
    + `</td>`
    + `<td style="padding:16px;text-align:center;vertical-align:middle">${logoImg(i.logo)}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black;margin:6px 0">${esc(i.company)}</div>` : "")
    + socialsLine(i, ac) + `</td></tr></tbody></table>`;
}
