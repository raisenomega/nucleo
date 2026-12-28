import { supabase } from "@shared/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Auth del profesional del Directorio. signup_source='professional_directory' → handle_new_user NO crea
// tenant/trial/rol (mismo mecanismo que customer_portal). Su ficha directorio.professionals la crea el onboarding (DIR-1d).
// RAÍZ: validar ANTES de Supabase — el SDK enruta por `'email' in credentials`, no por valor, así que un email vacío
// con sign-ins anónimos ON acuñaría una sesión anónima sin error. Devuelve "invalid_input" si algo no es válido.
export async function signUpProfessional(name: string, email: string, password: string): Promise<string | null> {
  const e = email.trim();
  if (!name.trim() || !EMAIL_RE.test(e) || password.length < 8) return "invalid_input";
  const emailRedirectTo = typeof window !== "undefined" ? `${window.location.origin}/pro/login` : undefined;
  const { error } = await supabase.auth.signUp({
    email: e, password,
    options: { emailRedirectTo, data: { signup_source: "professional_directory", display_name: name.trim() } },
  });
  return error ? error.message : null;
}
export async function signInProfessional(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? error.message : null;
}
export async function signOutProfessional(): Promise<void> { await supabase.auth.signOut(); }
