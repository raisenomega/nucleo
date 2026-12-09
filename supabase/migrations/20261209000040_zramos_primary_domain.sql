-- PILOTO · Agente Web / white-label zramos.com — cablear primary_domain del tenant piloto.
-- SSOT: docs-nucleo/agente-chat.md.
--
-- El landing resuelve el tenant por allowed_origins (ya seteado para zramos en la migr 132), pero hay un
-- SEGUNDO riel (ver patrón demo wudy, migr 20261127000110): primary_domain alimenta (a) el CORS de las Edge
-- Functions (_shared/cors.ts valida el Origin contra primary_domain) y (b) el branding pre-login + los links
-- públicos de factura/orden/cotización. La migr 132 seteó allowed_origins pero NUNCA el primary_domain de
-- roy-ramos, así que el navegador bloqueaba por CORS la respuesta del Edge web-agent-chat y el widget del
-- chat no aparecía en el landing. Esta migración completa el cableado.
--
-- SOLO toca roy-ramos. Idempotente. Respeta el índice único parcial en primary_domain (guarda anti-colisión).
do $$
begin
  if exists (select 1 from public.tenants where lower(primary_domain) = 'zramos.com' and slug <> 'roy-ramos') then
    raise exception 'ABORT: zramos.com ya pertenece a otro tenant (primary_domain). Revisar antes de continuar.';
  end if;
  update public.tenants set primary_domain = 'zramos.com' where slug = 'roy-ramos';
end $$;
