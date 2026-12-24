// Encabezado de sección del home: título (custom o fallback i18n, ya resuelto por el caller) + subtítulo opcional.
// Compartido por FeaturedProducts/Services/Packages. Si no hay subtítulo, no renderiza espacio extra.
export function SectionHeading({ title, subtitle, center }: { title: string; subtitle?: string | null; center?: boolean }) {
  return (
    <div className={center ? "mb-6 text-center" : "mb-6"}>
      <h2 style={{ fontSize: "var(--text-h2)" }} className="font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-base text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
