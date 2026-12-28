import { supabase } from "@shared/lib/supabase";

// Auth del profesional del Directorio. signup_source='professional_directory' → handle_new_user NO crea
// tenant/trial/rol (mismo mecanismo que customer_portal). Su ficha directorio.professionals la crea el onboarding (DIR-1d).
export async function signUpProfessional(email: string, password: string): Promise<string | null> {
  const emailRedirectTo = typeof window !== "undefined" ? `${window.location.origin}/pro/login` : undefined;
  const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo, data: { signup_source: "professional_directory" } } });
  return error ? error.message : null;
}
export async function signInProfessional(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? error.message : null;
}
export async function signOutProfessional(): Promise<void> { await supabase.auth.signOut(); }
