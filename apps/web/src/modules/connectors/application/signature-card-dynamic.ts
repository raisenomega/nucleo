import { type SigInput, esc, contactRows } from "@connectors/application/signature-base";
import { socialBadges } from "@connectors/application/signature-socials";
import { lines, sub } from "@connectors/application/signature-cards";

const dots = (color: string, size: number, pos: string) =>
  `<div style="position:absolute;${pos};background-image:radial-gradient(${color} 1px,transparent 1px);background-size:${size}px ${size}px"></div>`;
const bar = (c: string, pos: string) => `<div style="position:absolute;${pos};height:2px;width:46px;background:${esc(c)};transform:rotate(45deg)"></div>`;
const circ = (c: string, pos: string) => `<div style="position:absolute;${pos};width:12px;height:12px;border-radius:50%;background:${esc(c)}"></div>`;

// Card 3 — "Dinámica" (estilo Firmaaa): panel claro, borde fino, fondo punteado, esquinas con 2 líneas + círculo
// (arriba-izq y abajo-der), puntos marcados arriba-der. Foto con anillo de acento. Reutiliza colores de identidad.
export function cardDynamic(i: SigInput): string {
  const p = i.primary || "navy"; const ac = i.accent || p;
  const deco = dots("rgba(0,0,0,.05)", 12, "inset:0")
    + dots(esc(p), 7, "top:10px;right:12px;width:60px;height:34px;opacity:.55")
    + circ(p, "top:13px;left:16px") + bar(p, "top:6px;left:-15px") + bar(ac, "top:17px;left:-19px")
    + circ(p, "bottom:13px;right:16px") + bar(p, "bottom:6px;right:-15px") + bar(ac, "bottom:17px;right:-19px");
  const photo = i.avatar
    ? `<img src="${esc(i.avatar)}" width="92" height="92" alt="" style="border-radius:50%;object-fit:cover;border:4px solid ${esc(ac)};background:white">`
    : "";
  return `<div style="position:relative;display:inline-block;overflow:hidden;border:1px solid whitesmoke;border-radius:10px;background:white">`
    + deco
    + `<table cellpadding="0" cellspacing="0" style="position:relative;background:transparent"><tbody><tr>`
    + `<td style="padding:18px 14px 18px 26px;vertical-align:middle">${photo}</td>`
    + `<td style="padding:18px 20px;border-right:1px solid whitesmoke;vertical-align:middle">`
    + (i.name ? `<div style="font-size:17px;font-weight:bold;color:black">${esc(i.name)}</div>` : "")
    + (sub(i, " · ") ? `<div style="font-size:12px;color:gray;margin-bottom:10px">${sub(i, " · ")}</div>` : "")
    + contactRows(lines(i), ac, "gray", p) + socialBadges(i.socials, false)
    + `</td>`
    + `<td style="padding:18px 26px 18px 18px;text-align:center;vertical-align:middle">${i.logo ? `<img src="${esc(i.logo)}" alt="" style="max-width:110px;max-height:46px">` : ""}`
    + (i.company ? `<div style="font-size:12px;font-weight:bold;color:black;margin-top:6px">${esc(i.company)}</div>` : "")
    + `</td></tr></tbody></table></div>`;
}
