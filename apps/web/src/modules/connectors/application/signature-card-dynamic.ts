import { type SigInput, esc, contactRows } from "@connectors/application/signature-base";
import { socialBadges } from "@connectors/application/signature-socials";
import { lines, sub } from "@connectors/application/signature-cards";

// Card 3 — "Dinámica": tarjeta clara con barra lateral en color primario + acento en la foto y el subtítulo.
// Reutiliza los colores de identidad (primary/accent) con medios email-safe (fondos/bordes sólidos; sin adornos absolutos).
export function cardDynamic(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || p;
  const photo = i.avatar
    ? `<img src="${esc(i.avatar)}" width="92" height="92" alt="" style="border-radius:50%;object-fit:cover;border:4px solid ${esc(ac)}">`
    : "";
  return `<table cellpadding="0" cellspacing="0" style="background:white;border:1px solid whitesmoke;border-radius:10px"><tbody><tr>`
    + `<td style="width:6px;background:${esc(p)};border-radius:10px 0 0 10px">&nbsp;</td>`
    + `<td style="padding:18px 16px;vertical-align:middle">${photo}</td>`
    + `<td style="padding:18px 20px;border-right:1px solid whitesmoke;vertical-align:middle">`
    + (i.name ? `<div style="font-size:17px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + (sub(i, " · ") ? `<div style="font-size:12px;color:${esc(p)};margin-bottom:10px">${sub(i, " · ")}</div>` : "")
    + contactRows(i.baseUrl, lines(i), "gray") + socialBadges(i.baseUrl, i.socials)
    + `</td>`
    + `<td style="padding:18px 22px;text-align:center;vertical-align:middle">${i.logo ? `<img src="${esc(i.logo)}" alt="" style="max-width:110px;max-height:46px">` : ""}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table>`;
}
