import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Render de respuestas estilo "Balance General": títulos en negrita (font-display), body normal,
// números tabulares, tablas y viñetas limpias, fondo transparente.
const C: Components = {
  h1: ({ node, ...p }) => <h3 className="mb-2 mt-4 font-display text-base font-bold text-foreground" {...p} />,
  h2: ({ node, ...p }) => <h3 className="mb-2 mt-4 font-display text-base font-bold text-foreground" {...p} />,
  h3: ({ node, ...p }) => <h4 className="mb-1 mt-3 font-display text-sm font-bold text-foreground" {...p} />,
  p: ({ node, ...p }) => <p className="my-2 text-sm leading-relaxed text-foreground" {...p} />,
  strong: ({ node, ...p }) => <strong className="font-bold text-foreground" {...p} />,
  ul: ({ node, ...p }) => <ul className="my-2 list-disc space-y-1 pl-5 text-sm text-foreground" {...p} />,
  ol: ({ node, ...p }) => <ol className="my-2 list-decimal space-y-1 pl-5 text-sm text-foreground" {...p} />,
  li: ({ node, ...p }) => <li className="text-foreground" {...p} />,
  table: ({ node, ...p }) => <div className="my-3 overflow-x-auto"><table className="w-full border-collapse text-sm" {...p} /></div>,
  thead: ({ node, ...p }) => <thead className="border-b border-border text-left text-xs uppercase text-muted-foreground" {...p} />,
  th: ({ node, ...p }) => <th className="px-2 py-1 font-bold" {...p} />,
  td: ({ node, ...p }) => <td className="border-b border-border px-2 py-1 tabular-nums text-foreground" {...p} />,
  code: ({ node, ...p }) => <code className="rounded bg-secondary px-1 py-0.5 text-xs tabular-nums" {...p} />,
  a: ({ node, ...p }) => <a className="text-accent underline" {...p} />,
  hr: () => <hr className="my-3 border-border" />,
};

export function AgentMarkdown({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={C}>{text}</ReactMarkdown>;
}
