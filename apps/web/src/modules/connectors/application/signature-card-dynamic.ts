import { type SigInput, esc, contactRows } from "@connectors/application/signature-base";
import { socialBadges } from "@connectors/application/signature-socials";
import { lines } from "@connectors/application/signature-cards";

const sub = (i: SigInput) => [i.title, i.department].filter((x) => x.trim()).map(esc).join(" · ");

// Card 3 — "Dinámica" (estilo Firma.png): marco de color primario + panel claro; foto circular con anillo distinto;
// contactos con badge de icono + texto en línea; divisor; logo + empresa a la derecha. Blend clásica+moderna.
export function cardDynamic(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || p;
  const photo = i.avatar
    ? `<img src="${esc(i.avatar)}" width="92" height="92" alt="" style="border-radius:50%;object-fit:cover;border:3px solid ${esc(ac)};background:white">`
    : "";
  return `<table cellpadding="0" cellspacing="0" style="background:${esc(p)};border-radius:10px"><tbody><tr><td style="padding:5px">`
    + `<table cellpadding="0" cellspacing="0" style="background:white;border-radius:8px"><tbody><tr>`
    + `<td style="padding:18px 14px 18px 18px;vertical-align:middle">${photo}</td>`
    + `<td style="padding:18px 20px;border-right:1px solid whitesmoke;vertical-align:middle">`
    + (i.name ? `<div style="font-size:17px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + (sub(i) ? `<div style="font-size:12px;color:gray;margin-bottom:10px">${sub(i)}</div>` : "")
    + contactRows(lines(i), ac, "gray", p) + socialBadges(i.socials, false)
    + `</td>`
    + `<td style="padding:18px;text-align:center;vertical-align:middle">${i.logo ? `<img src="${esc(i.logo)}" alt="" style="max-width:110px;max-height:46px">` : ""}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table>`
    + `</td></tr></tbody></table>`;
}
