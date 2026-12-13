// Placeholder honesto de una superficie de /forense que aún no aterriza (su fase está marcada).
export function ForenseSoon({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
      {label}
    </div>
  );
}
