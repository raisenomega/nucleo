// Drawer plegable EN BLANCO para /planes. Mismo mecanismo visual que /agentes: colapsa el ancho a 0
// con transición. Fondo blanco. El contenido (menú sidebar coherente con planes y precios) lo define
// el dueño después — por ahora el aside va vacío a propósito (sin bullets ni botones).
export function PlanesDrawer({ open, side }: { open: boolean; side: "left" | "right" }) {
  const w = side === "left" ? "w-64" : "w-72";
  const edge = side === "left" ? "border-r" : "border-l";
  return (
    <aside className={`no-scrollbar shrink-0 overflow-y-auto bg-white transition-all duration-200 ${open ? `${w} ${edge}` : "w-0"}`} />
  );
}
