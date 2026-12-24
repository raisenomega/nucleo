import { useI18n } from "@shared/i18n";
import { ImageUploadWithCrop } from "@shared/components/ImageUploadWithCrop";
import type { HeroMediaItem } from "@landing/domain/landing-style-overrides.types";

// Hasta 5 medios (foto o video) para el hero del estilo (p.ej. acordeón del Moderno). Reusa ImageUploadWithCrop
// (enableVideo): foto ≤10MB se recorta a WebP, video ≤20MB se sube crudo. El kind se deduce de la extensión.
// Se compacta al guardar (sin huecos); el orden de los slots = el orden en el carrusel del hero.
const SLOTS = [0, 1, 2, 3, 4];
const isVid = (u: string) => /\.(mp4|webm|mov)$/i.test(u);

export function HeroMediaField({ value, onChange }: { value: HeroMediaItem[]; onChange: (next: HeroMediaItem[]) => void }) {
  const { t } = useI18n();
  const setAt = (i: number, url: string | null) => {
    const arr: (HeroMediaItem | null)[] = SLOTS.map((j) => value[j] ?? null);
    arr[i] = url ? { url, kind: isVid(url) ? "video" : "image" } : null;
    onChange(arr.filter((m): m is HeroMediaItem => !!m));
  };
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {SLOTS.map((i) => (
        <div key={i}>
          <span className="mb-1 block text-xs font-medium text-muted-foreground">{t("swHeroMediaSlot", { n: i + 1 })}</span>
          <ImageUploadWithCrop entityType="hero" aspectRatio={3 / 4} enableVideo maxSizeMb={10} maxVideoSizeMb={20}
            value={value[i]?.url ?? null} onUploaded={(u) => setAt(i, u)} />
        </div>
      ))}
    </div>
  );
}
