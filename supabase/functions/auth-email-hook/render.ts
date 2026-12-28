// Correo de Auth email-safe (negro/blanco/oro NÚCLEO). Logo en TEXTO (Gmail rompe imgs externas). White-label de tenant si trae logo.
import { buildEmail } from "./email-shell.ts";

export type Brand = { tenant_id: string | null; name: string | null; logo_url: string | null };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

type Copy = { subject: string; heading: string; lead: string; cta: string; steps: string[] };
const START = ["Confirma tu correo con el botón de abajo.", "Inicia sesión en tu panel.", "Configura tu negocio y empieza a trabajar."];
const COPY: Record<string, Copy> = {
  signup: { subject: "Activa tu cuenta", heading: "Confirma tu correo", lead: "Estás a un clic de activar tu cuenta. Confirma tu correo para empezar a usar la plataforma y todas sus herramientas.", cta: "Activar mi cuenta", steps: START },
  invite: { subject: "Confirma tu cuenta", heading: "Confirma tu correo", lead: "Te invitaron a la plataforma. Confirma tu correo para activar tu acceso.", cta: "Confirmar mi cuenta", steps: START },
  magiclink: { subject: "Tu enlace de acceso", heading: "Inicia sesión", lead: "Usa el botón para entrar a tu cuenta de forma segura. El enlace caduca pronto.", cta: "Iniciar sesión", steps: [] },
  recovery: { subject: "Recupera tu contraseña", heading: "Restablece tu contraseña", lead: "Pediste cambiar tu contraseña. Usa el botón para elegir una nueva.", cta: "Cambiar contraseña", steps: [] },
  email_change: { subject: "Confirma tu nuevo correo", heading: "Confirma el cambio", lead: "Confirma esta dirección para completar el cambio de correo de tu cuenta.", cta: "Confirmar correo", steps: [] },
};

const NUCLEO_HEADER = `<div style="font:800 30px Arial;letter-spacing:.14em;color:#a88a54">NÚCLEO<span style="color:#ffffff">.</span></div><div style="font:700 11px Arial;letter-spacing:.12em;color:#9a9a9a;margin-top:8px">By Raisen.dev</div>`;

export function renderAuthEmail(actionType: string, actionUrl: string, brand: Brand, name?: string): { subject: string; html: string } {
  const c = COPY[actionType] ?? COPY.signup;
  const isTenant = !!brand.tenant_id;
  const who = brand.name ? esc(brand.name) : "";
  const nm = name ? esc(name) : "";
  const subject = isTenant && who ? `${c.subject} · ${who}` : `${c.subject} · Plataforma NÚCLEO`;
  const brandHeader = brand.logo_url
    ? `<img src="${esc(brand.logo_url)}" alt="${who}" style="max-height:46px;max-width:220px">`
    : NUCLEO_HEADER;
  const footer = isTenant
    ? `Enviado por la plataforma que ${who} usa para gestionar su negocio. Si no reconoces esta solicitud, ignora este correo.`
    : `© ${new Date().getFullYear()} NÚCLEO. Es una plataforma del Ecosistema Raisen.dev. Todos los derechos reservados. — Si no reconoces esta solicitud, ignora este correo. (Juan 3:16)`;
  const greeting = `Hola${nm ? ` ${nm}` : ""},`;
  const html = buildEmail({ brandHeader, dark: !isTenant, greeting, heading: c.heading, lead: c.lead, steps: c.steps, ctaLabel: c.cta, ctaUrl: actionUrl, footer });
  return { subject, html };
}
