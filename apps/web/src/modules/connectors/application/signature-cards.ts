import { type SigInput, type Line, esc, contactRows } from "@connectors/application/signature-base";
import { socialBadges } from "@connectors/application/signature-socials";

const avatarImg = (url: string, size: number, ring: string) =>
  url ? `<img src="${esc(url)}" width="${size}" height="${size}" alt="" style="border-radius:50%;object-fit:cover;border:3px solid ${esc(ring)}">` : "";
const logoImg = (url: string) => url ? `<img src="${esc(url)}" alt="" style="max-width:120px;max-height:48px">` : "";
// Subtítulo = cargo/puesto (+ departamento si no repite el nombre que ya va arriba).
export const sub = (i: SigInput, sep = " — ") =>
  [i.title, i.department].filter((x) => x.trim() && x.trim().toLowerCase() !== i.name.trim().toLowerCase()).map(esc).join(sep);
export const lines = (i: SigInput): Line[] => [
  { icon: "pin", value: i.address }, { icon: "phone", value: i.phone || i.companyPhone }, { icon: "mail", value: i.email },
];

// Card 1 — "Clásica oscura": banda con color primario, foto izq, contactos icono+texto en línea, divisor, logo+empresa der.
export function cardClassic(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || "white";
  return `<table cellpadding="0" cellspacing="0" style="background:${esc(p)};border-radius:8px"><tbody><tr>`
    + `<td style="padding:16px">${avatarImg(i.avatar, 86, ac)}</td>`
    + `<td style="padding:16px 18px;border-right:1px solid rgba(255,255,255,.25)">`
    + (i.name ? `<div style="font-size:16px;font-weight:bold;color:white">${esc(i.name)}</div>` : "")
    + (sub(i) ? `<div style="font-size:12px;color:${esc(ac)};margin-bottom:8px">${sub(i)}</div>` : "")
    + contactRows(lines(i), ac, "white") + socialBadges(i.socials, true)
    + `</td>`
    + `<td style="padding:16px;text-align:center;vertical-align:middle">${logoImg(i.logo)}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:white;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table>`;
}

// Card 2 — "Moderna clara": fondo blanco, foto en anillo de acento, contactos icono+texto en línea, logo+redes der.
export function cardModern(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || p;
  return `<table cellpadding="0" cellspacing="0" style="background:white;border:1px solid whitesmoke;border-radius:8px"><tbody><tr>`
    + `<td style="padding:16px">${avatarImg(i.avatar, 86, ac)}</td>`
    + `<td style="padding:16px 18px;border-right:2px solid ${esc(ac)}">`
    + (i.name ? `<div style="font-size:16px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + (sub(i) ? `<div style="font-size:12px;color:${esc(ac)};margin-bottom:8px">${sub(i)}</div>` : "")
    + contactRows(lines(i), ac, "gray") + socialBadges(i.socials, false)
    + `</td>`
    + `<td style="padding:16px;text-align:center;vertical-align:middle">${logoImg(i.logo)}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table>`;
}
