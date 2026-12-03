import { useMemo, useState } from "react";
import { ImageOff } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Render HTML enriquecido del correo (R3) AISLADO: iframe sandbox SIN scripts ni same-origin,
// base target=_blank y referrer no-referrer. Imágenes remotas bloqueadas por defecto (fail-safe/privacidad).
const hasRemote = (h: string) => /<img\b[^>]*?\ssrc=["']?https?:\/\//i.test(h) || /url\(\s*['"]?https?:\/\//i.test(h);
// Placeholder gris (como Gmail) para imágenes bloqueadas: recuadro + icono de imagen (colores CSS, sin hex).
const PH_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 80'><rect width='120' height='80' fill='whitesmoke' stroke='silver'/><circle cx='38' cy='28' r='8' fill='silver'/><path d='M20 64 L48 40 L70 60 L88 44 L104 64 Z' fill='silver'/></svg>";
const PH = `data:image/svg+xml,${encodeURIComponent(PH_SVG)}`;
const blockImgs = (h: string) => h.replace(/(<img\b[^>]*?)\ssrc=(["'])https?:\/\/[^"']*\2/gi, `$1 src="${PH}" data-blocked`).replace(/url\(\s*(['"]?)https?:\/\/[^)'"]*\1\s*\)/gi, "url()");
const STYLE = "body{font-family:system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.5;background:white;color:black;margin:12px;overflow-wrap:anywhere}img{max-width:100%;height:auto}blockquote{border-left:3px solid gray;margin:0;padding-left:12px;color:gray}";

export function HtmlBody({ html }: { html: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [showImgs, setShowImgs] = useState(false);
  const remote = useMemo(() => hasRemote(html), [html]);
  const doc = useMemo(() => {
    const safeBody = showImgs ? html : blockImgs(html);
    return `<!doctype html><html><head><base target="_blank"><meta name="referrer" content="no-referrer"><style>${STYLE}</style></head><body>${safeBody}</body></html>`;
  }, [html, showImgs]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {remote && !showImgs && (
        <button type="button" onClick={() => setShowImgs(true)}
          className="flex items-center gap-1.5 border-b border-border bg-secondary px-4 py-2 text-xs font-bold text-foreground hover:bg-background">
          <ImageOff className="h-3.5 w-3.5 text-muted-foreground" />
          {es ? "Imágenes bloqueadas — Mostrar imágenes" : "Images blocked — Show images"}
        </button>
      )}
      <iframe title={es ? "Contenido del correo" : "Email content"} sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={doc} className="min-h-0 w-full flex-1 bg-white" />
    </div>
  );
}
