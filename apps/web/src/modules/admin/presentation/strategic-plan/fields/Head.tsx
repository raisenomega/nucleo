// Encabezado de campo (strings ya resueltos → desacoplado de cualquier diccionario). tip = leyenda en ámbar.
export function Head({ title, hint, tip }: { title: string; hint?: string; tip?: string }) {
  return (
    <div className="mb-1 leading-tight">
      <span className="font-display text-xs font-bold text-foreground">{title}</span>
      {hint && <span className="ml-1.5 text-[11px] text-muted-foreground">{hint}</span>}
      {tip && <span className="ml-1.5 text-[11px] font-bold text-primary">· {tip}</span>}
    </div>
  );
}
