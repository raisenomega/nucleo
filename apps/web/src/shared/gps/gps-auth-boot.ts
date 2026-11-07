import { supabase } from "@shared/lib/supabase";
import { installAuthStashSync } from "@shared/gps/gps-auth-stash";

// Arranque que corre siempre: lo importa la ruta raíz (__root.tsx), así que va en todo documento, también en
// /login tras un logout offline. Instala el único suscriptor que alinea el espejo de auth del SW GPS con la
// sesión de supabase-js (su INITIAL_SESSION null recoge cualquier logout perdido). En SSR no hace nada.
installAuthStashSync(supabase.auth);
