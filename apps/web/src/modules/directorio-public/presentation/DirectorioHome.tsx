import { currentLang } from "@shared/seo/lang";
import { DirectorioLanding } from "@directorio-public/presentation/DirectorioLanding";
import { useDirectorioHome } from "@directorio-public/presentation/useDirectorioHome.hook";

// Conector de la ruta "/" en el subdominio del Directorio: carga datos (hook) y los pasa al presentacional.
export function DirectorioHome() {
  const { categories, professionals } = useDirectorioHome();
  const lang = currentLang() === "en" ? "en" : "es";
  return <DirectorioLanding lang={lang} categories={categories} professionals={professionals} />;
}
