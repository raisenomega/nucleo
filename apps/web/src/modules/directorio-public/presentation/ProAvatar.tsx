// DIR-A3 · Avatar del profesional con fallback a iniciales (sin foto).
const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase() || "?";

export function ProAvatar({ name, src, size = "h-9 w-9" }: { name: string; src?: string; size?: string }) {
  if (src) return <img src={src} alt="" className={`${size} shrink-0 rounded-full object-cover`} />;
  return (
    <span className={`${size} inline-flex shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-foreground`}>
      {initials(name)}
    </span>
  );
}
