// Lista numerada de solo-lectura (1., 2., …). Vacío → placeholder tenue. El número usa el primary del tema.
export function NumberedList({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ol className="space-y-1">
      {items.map((v, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <span className="font-bold text-primary">{i + 1}.</span>
          <span className={`whitespace-pre-wrap ${v ? "text-foreground" : "text-muted-foreground"}`}>{v || empty}</span>
        </li>
      ))}
    </ol>
  );
}
