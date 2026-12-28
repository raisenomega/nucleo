import { Calculator, Scale, Home, ShieldCheck, Stamp, FileSearch, Landmark, Users, FileCheck, Megaphone, BookUser, type LucideIcon } from "lucide-react";

// name de directorio.categories.icon → componente lucide. Fallback BookUser (ícono del Directorio).
const DIR_ICONS: Record<string, LucideIcon> = { Calculator, Scale, Home, ShieldCheck, Stamp, FileSearch, Landmark, Users, FileCheck, Megaphone };
export const dirIcon = (name: string): LucideIcon => DIR_ICONS[name] ?? BookUser;
