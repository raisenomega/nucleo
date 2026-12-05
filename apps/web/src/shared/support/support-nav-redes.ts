import type { NavSub } from "@shared/support/support-nav-types";

// Área REDES (gate "redes"). CORREO CORPORATIVO (/redes): buzones → bandeja, escribir/responder, firma,
// contactos, calendario. GOOGLE WORKSPACE (/redes/google): conectar + superficies (Gmail/Drive/Sheets/
// Calendar/Contactos) para ver y respaldar. Guía por texto; nivel A+.
export const REDES_SUBS: NavSub[] = [
  { key: "correoInbox", to: "/redes", mod: "redes", parent: "redesCorreoCorp", hint: "subCorreoInbox" },
  { key: "correoCompose", to: "/redes", mod: "redes", parent: "redesCorreoCorp", hint: "subCorreoCompose" },
  { key: "signature", to: "/redes", mod: "redes", parent: "redesCorreoCorp", hint: "subCorreoSignature" },
  { key: "redesContacts", to: "/redes", mod: "redes", parent: "redesCorreoCorp", hint: "subCorreoContacts" },
  { key: "redesCalendar", to: "/redes", mod: "redes", parent: "redesCorreoCorp", hint: "subCorreoCalendar" },
  { key: "wsConnect", to: "/redes/google", mod: "redes", parent: "redesGoogleWs", hint: "subWsConnect" },
  { key: "wsSurfaces", to: "/redes/google", mod: "redes", parent: "redesGoogleWs", hint: "subWsSurfaces" },
];

export const REDES_SYNONYMS: Partial<Record<string, string[]>> = {
  correoInbox: ["correo", "bandeja", "buzon", "email", "inbox", "leer correo", "correo corporativo"], correoCompose: ["escribir correo", "redactar", "nuevo correo", "responder correo", "enviar email", "reenviar"],
  signature: ["firma", "firma de correo", "firma email"], redesContacts: ["contactos correo", "agenda de contactos", "destinatarios"], redesCalendar: ["calendario correo", "eventos", "agenda correo"],
  wsConnect: ["conectar google", "vincular google", "google workspace", "conectar gmail"], wsSurfaces: ["google drive", "google sheets", "gmail backup", "respaldo google", "backup google", "superficie google"],
};
