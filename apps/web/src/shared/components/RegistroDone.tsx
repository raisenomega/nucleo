import { Link } from "@tanstack/react-router";

// Pantalla de éxito del alta (/registro). Extraída para mantener registro.tsx ≤75 líneas. Sin lógica.
export function RegistroDone() {
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="max-w-sm text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-foreground">¡Cuenta creada!</h1>
        <p className="font-body text-muted-foreground">
          Revisa tu correo para confirmar tu email. Después podrás iniciar sesión.
        </p>
        <Link to="/login" className="inline-block text-foreground font-body font-bold">Ir a iniciar sesión</Link>
      </div>
    </main>
  );
}
