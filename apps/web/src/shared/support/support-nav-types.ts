import type { TranslationKey } from "@shared/i18n";
import type { NavItem } from "@shared/components/sidebar.nav";

// Tipos del mapa de Sophia (separados para evitar ciclos entre el ensamblador y los archivos por área).
// NavDest = página (ruta propia). NavSub = pieza DENTRO de una página (chip/tab/card): navega a `to` y
// el `hint` indica el paso; `parent` = página contenedora (para el "cómo llegar").
export type NavDest = { key: TranslationKey; to: NonNullable<NavItem["to"]>; mod?: string; group: TranslationKey };
export type NavSub = { key: TranslationKey; to: NavDest["to"]; mod?: string; parent: TranslationKey; hint: TranslationKey };
