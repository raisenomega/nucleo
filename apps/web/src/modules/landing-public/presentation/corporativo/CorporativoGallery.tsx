import { useI18n } from "@shared/i18n";

// Galería Corporativo (ADN Ritz): mosaico de imágenes reales del tenant. Se oculta si no hay fotos.
export function CorporativoGallery({ images }: { images: string[] }) {
  const { t } = useI18n();
  if (!images.length) return null;
  return (
    <section id="galeria" className="scroll-mt-24 px-6 py-24 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-center font-serif text-3xl tracking-wide text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpNavGallery")}</h2>
        <div className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-3">
          {images.slice(0, 9).map((src, k) => (
            <div key={k} className="aspect-square overflow-hidden">
              <img src={src} alt="" className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.05]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
