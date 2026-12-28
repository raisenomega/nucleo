// R2a · HTML white-label de los correos de Auth. Si el tenant tiene marca -> su logo + nombre; si no
// (dueño nuevo sin tenant) -> neutra de plataforma, SIN logo de cliente ni literal de marca de núcleo.
// Email-safe: logo PNG alojado (Gmail descarta SVG/absolute raros), estilos inline, sin JS.

export type Brand = { tenant_id: string | null; name: string | null; logo_url: string | null };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Copia por tipo de acción de Auth. Fallback a confirmación si el tipo es desconocido.
const COPY: Record<string, { subject: string; lead: string; cta: string }> = {
  signup: { subject: "Activa tu cuenta", lead: "Activa tu cuenta y comienza a disfrutar de las funciones y beneficios de la plataforma para tu negocio.", cta: "Activar mi cuenta" },
  invite: { subject: "Confirma tu cuenta", lead: "Confirma tu correo para activar tu cuenta.", cta: "Confirmar mi cuenta" },
  magiclink: { subject: "Tu enlace de acceso", lead: "Usa este enlace para iniciar sesión.", cta: "Iniciar sesión" },
  recovery: { subject: "Recupera tu contraseña", lead: "Pediste restablecer tu contraseña.", cta: "Cambiar contraseña" },
  email_change: { subject: "Confirma tu nuevo correo", lead: "Confirma este correo para completar el cambio.", cta: "Confirmar correo" },
};

export function renderAuthEmail(actionType: string, actionUrl: string, brand: Brand): { subject: string; html: string } {
  const c = COPY[actionType] ?? COPY.signup;
  const who = brand.name ? esc(brand.name) : null;
  const subject = who ? `${c.subject} · ${who}` : c.subject;
  const isTenant = !!brand.tenant_id;
  const header = brand.logo_url
    ? `<img src="${esc(brand.logo_url)}" alt="${who ?? ""}" style="${isTenant ? "max-height:48px;max-width:200px;object-fit:contain" : "width:100%;max-width:300px;border-radius:10px"}">`
    : who
      ? `<div style="font-size:20px;font-weight:bold;color:#111827">${who}</div>`
      : "";
  const footer = isTenant
    ? `Este correo fue enviado por la plataforma que ${who} usa para gestionar su negocio.`
    : who
      ? `${who} · nucleoraisen.com`
      : "Este es un correo automático de seguridad de tu cuenta.";
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1f2937">`
    + (header ? `<div style="text-align:center;margin-bottom:20px">${header}</div>` : "")
    + `<p style="font-size:16px">Hola,</p>`
    + `<p style="font-size:16px">${c.lead}</p>`
    + `<p style="text-align:center;margin:28px 0"><a href="${esc(actionUrl)}" `
    + `style="background:#111827;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:bold;display:inline-block">${c.cta}</a></p>`
    + `<p style="font-size:13px;color:#6b7280">Si el botón no funciona, copia y pega este enlace:<br><span style="word-break:break-all">${esc(actionUrl)}</span></p>`
    + `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">`
    + `<p style="font-size:12px;color:#9ca3af">${footer} Si no reconoces esta solicitud, ignora este correo.</p>`
    + `</div>`;
  return { subject, html };
}
