import { useId } from "react";
import { PasswordInput } from "@shared/components/PasswordInput";

// Campos y error del login del staff (/login), presentacionales: el estado y el submit siguen en la ruta.
// Cada campo con su <label> visible asociada por id (useId); el error va en role="alert" para que se anuncie.
// Vive fuera de src/routes/ para probarse sin el plugin del router, que puede trocear los ficheros de ruta.
type Props = {
  email: string;
  password: string;
  error: string | null;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
};

const lbl = "text-xs font-bold text-muted-foreground";

export function LoginFields({ email, password, error, setEmail, setPassword }: Props) {
  const emailId = useId();
  const passwordId = useId();
  return (
    <>
      <label htmlFor={emailId} className={lbl}>correo</label>
      <input
        id={emailId}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="correo"
        autoComplete="email"
        className="w-full rounded-lg bg-secondary text-foreground p-3 font-body"
      />
      <label htmlFor={passwordId} className={lbl}>contraseña</label>
      <PasswordInput
        id={passwordId}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="contraseña"
        autoComplete="current-password"
        className="w-full rounded-lg bg-secondary text-foreground p-3 font-body"
      />
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    </>
  );
}
