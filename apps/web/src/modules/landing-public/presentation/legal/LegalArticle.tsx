import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Artículo legal: markdown seguro (sin HTML crudo) con el aesthetic de la landing pública (lp-fg / lp-muted).
const PROSE = "space-y-4 text-sm leading-relaxed text-[color:hsl(var(--lp-muted))] [&_h1]:mt-0 [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-[color:hsl(var(--lp-fg))] [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[color:hsl(var(--lp-fg))] [&_a]:text-primary [&_a]:underline [&_strong]:text-[color:hsl(var(--lp-fg))] [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1 [&_blockquote]:border-l-2 [&_blockquote]:border-[color:var(--glass-border)] [&_blockquote]:pl-4";

export function LegalArticle({ content }: { content: string }) {
  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <div className={PROSE}><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>
    </article>
  );
}
