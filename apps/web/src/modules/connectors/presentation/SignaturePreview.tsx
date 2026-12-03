import { buildSignature, type SigInput, type Template } from "@connectors/application/signature-template";

// Vista previa real de la firma (mismo render que al enviar). Entrada = datos resueltos del empleado/tenant.
export function SignaturePreview({ input, template }: { input: SigInput; template: Template }) {
  const html = buildSignature(input, template).replace(/^<br><br>/, "");
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-background p-3">
      {html ? <div dangerouslySetInnerHTML={{ __html: html }} />
        : <p className="text-xs text-muted-foreground">…</p>}
    </div>
  );
}
