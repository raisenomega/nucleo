// Header de cada sección, espejo de la cabecera de cada página del PDF (NÚCLEO. + tag a la derecha + línea).
export function SectionHeader({ tag }: { tag: string }) {
  return (
    <>
      <div className="flex items-center justify-between pb-4">
        <span className="text-lg font-bold">NÚCLEO<span className="text-amber-500">.</span></span>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-neutral-400">{tag}</span>
      </div>
      <div className="h-px w-full bg-neutral-200" />
    </>
  );
}
