// Índice del glosario: une ES/EN. 55 preguntas por agente (15 rutina + 10 avanzadas + 30 premium).
// El modal elige el idioma por el locale de la app. El contenido vive en los archivos .es/.en.
import { ES } from "@cognition/data/agent-glossary.es";
import type { GlossaryCat } from "@cognition/data/agent-glossary.es";
import { EN } from "@cognition/data/agent-glossary.en";

export type AgentGlossary = GlossaryCat;
export const GLOSSARY: Record<"es" | "en", Record<string, GlossaryCat>> = { es: ES, en: EN };
