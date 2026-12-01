import { useI18n } from "@shared/i18n";
import { MailboxesPanel } from "@connectors/presentation/MailboxesPanel";

// Tarjeta "Correo corporativo": buzones del dominio propio del tenant (Hostinger, Zoho, cPanel, Microsoft 365…)
// por IMAP/SMTP con autodetección — SIN Google, SIN consolas. Separada de Google Workspace a propósito (honestidad).
export function CorporateEmailPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {es
          ? "Conectá los correos de tu dominio (ventas@tudominio.com). Escribí la dirección y tocá «Buscar»: Núcleo detecta solo el servidor por el DNS y vos solo pones la contraseña. Funciona con Hostinger, Zoho, cPanel, Microsoft 365 y más."
          : "Connect your domain mailboxes (sales@yourdomain.com). Type the address and tap “Find”: Núcleo auto-detects the server via DNS and you just enter the password. Works with Hostinger, Zoho, cPanel, Microsoft 365 and more."}
      </p>
      <MailboxesPanel provider="imap" />
    </div>
  );
}
