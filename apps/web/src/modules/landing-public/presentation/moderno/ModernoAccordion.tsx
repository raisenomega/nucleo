import { useState } from "react";

export interface AccordionPanel { id: string; title: string; imageUrl: string | null; videoUrl?: string | null; }

// Acordeón de imágenes interactivo (hover expande el panel). Patrón 21st.dev inline-ado como NUESTRO:
// tipado estricto, sin imágenes externas — usa las del tenant y cae a un gradiente con sus colores. Máx 5.
export function ModernoAccordion({ items }: { items: AccordionPanel[] }) {
  const panels = items.slice(0, 5);
  const [active, setActive] = useState(panels.length - 1);
  if (panels.length === 0) return null;
  return (
    <div className="flex h-full flex-row items-stretch justify-center gap-3 overflow-hidden">
      {panels.map((p, i) => {
        const on = i === active;
        return (
          <div key={p.id} onMouseEnter={() => setActive(i)}
            className={`relative h-full cursor-pointer overflow-hidden rounded-2xl transition-all duration-700 ease-in-out ${on ? "w-[280px]" : "w-[56px]"}`}>
            {p.videoUrl
              ? <video src={p.videoUrl} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
              : p.imageUrl
                ? <img src={p.imageUrl} alt={p.title} className="absolute inset-0 h-full w-full object-cover" />
                : <div className="absolute inset-0" style={{ background: "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))" }} aria-hidden />}
            <div className="absolute inset-0 bg-black/40" aria-hidden />
            <span className={`absolute whitespace-nowrap text-lg font-semibold text-white transition-all duration-300 ease-in-out ${on ? "bottom-5 left-1/2 -translate-x-1/2 rotate-0" : "bottom-24 left-1/2 -translate-x-1/2 rotate-90"}`}>{p.title}</span>
          </div>
        );
      })}
    </div>
  );
}
