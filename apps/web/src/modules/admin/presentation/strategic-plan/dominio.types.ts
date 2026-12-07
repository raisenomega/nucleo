// OPSP · hoja VARIABLES DE DOMINIO. Triángulo Precio/Calidad/Servicio (Disciplinas de Valor: Treacy & Wiersema).
// Cada variable recibe un rol: dominar (donde ganas) · mantener (suficiente) · sacrificar (sueltas) · sin (sin elegir).
export type Rol = "dominar" | "mantener" | "sacrificar" | "sin";
export type Variable = "precio" | "calidad" | "servicio";

export const ROLES: Rol[] = ["dominar", "mantener", "sacrificar"];
export const VARIABLES: Variable[] = ["precio", "calidad", "servicio"];

export type DominioData = {
  precio: Rol; calidad: Rol; servicio: Rol;
  mejorEn: string; buenoEn: string; sacrificas: string; defineNegocio: string;
  aprendi: string; enfoque: string;
};

export function emptyDominio(): DominioData {
  return {
    precio: "sin", calidad: "sin", servicio: "sin",
    mejorEn: "", buenoEn: "", sacrificas: "", defineNegocio: "",
    aprendi: "", enfoque: "",
  };
}
