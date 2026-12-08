import { createContext, useContext } from "react";

// Contexto para reabrir el drawer del Centro de Ayuda desde páginas hijas (p.ej. la flecha "volver"
// de /novedades). AppLayout lo provee; default no-op para uso seguro fuera del layout.
export const SupportDrawerCtx = createContext<{ openDrawer: () => void }>({ openDrawer: () => {} });

export const useSupportDrawer = () => useContext(SupportDrawerCtx);
