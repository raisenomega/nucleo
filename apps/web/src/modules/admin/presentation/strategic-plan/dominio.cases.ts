// Casos reales (ampliamente documentados en estrategia) — ilustrativos, no citas. Ganaron por dominar una esquina;
// fracasaron por querer todo a la vez ("stuck in the middle"). Material de referencia, no instrucciones.
export type Caso = { name: string; corner?: string; note: string };

const ES = {
  win: [
    { name: "Walmart", corner: "Precio", note: "Precio bajo siempre: toda la operación optimizada al costo." },
    { name: "Apple", corner: "Calidad", note: "Producto superior; la gente paga más por lo mejor." },
    { name: "Ritz-Carlton", corner: "Servicio", note: "Servicio legendario: damas y caballeros sirviendo a damas y caballeros." },
  ] as Caso[],
  lose: [
    { name: "Sears", note: "Quiso ser todo para todos: perdió en precio contra Walmart y en especialidad contra el resto." },
    { name: "Kmart", note: "Atrapada entre Walmart (precio) y Target (diseño accesible). Sin esquina propia." },
    { name: "JCPenney", note: "Cambió de identidad sin dominar ninguna variable; perdió a sus clientes." },
  ] as Caso[],
};

const EN: typeof ES = {
  win: [
    { name: "Walmart", corner: "Price", note: "Everyday low price: the whole operation optimized for cost." },
    { name: "Apple", corner: "Quality", note: "Superior product; people pay more for the best." },
    { name: "Ritz-Carlton", corner: "Service", note: "Legendary service: ladies and gentlemen serving ladies and gentlemen." },
  ] as Caso[],
  lose: [
    { name: "Sears", note: "Tried to be everything to everyone: lost on price to Walmart and on specialty to the rest." },
    { name: "Kmart", note: "Caught between Walmart (price) and Target (affordable design). No corner of its own." },
    { name: "JCPenney", note: "Switched identity without mastering any variable; lost its customers." },
  ] as Caso[],
};

export type DomCases = typeof ES;
export const domCases = (en: boolean): DomCases => (en ? EN : ES);
