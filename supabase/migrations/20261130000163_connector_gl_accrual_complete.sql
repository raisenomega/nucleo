-- CONNECTOR HUB · COMPLETAR DEVENGO DE FACTURAS IMPORTADAS (consistencia del Libro Mayor).
-- Hallazgo de verificación post-auditoría: el modelo del tenant es DEVENGO (el cobro postea DR 1119 Efectivo /
-- CR 1120 CxC), pero las facturas importadas de QuickBooks NUNCA devengaron (0 asientos de factura) mientras los
-- cobros SÍ acreditaron CxC → la CxC de QB quedó NEGATIVA. La migr162 devengó las 16 con IVU; esto completa las
-- que faltan para que TODA factura importada devengue (igual que las facturas nativas de núcleo).
-- Resultado consistente: CxC 1120 = facturado − cobrado; Ingreso 4100 = facturado − IVU; IVU 2120 = IVU.
-- Idempotente: solo devenga las que AÚN no tienen asiento de factura posteado. No toca cobros ni caja.

do $$
declare _r record;
begin
  for _r in
    select i.id, coalesce(i.total,0) as total, coalesce(i.tax,0) as tax, i.created_by, i.tenant_id,
           i.created_at, i.invoice_number, i.client_name
    from public.invoices i
    where i.id in (select target_id from public.connector_record_map
                   where connector_key='quickbooks' and entity_type='Invoice' and target_table='invoices')
      and i.status not in ('draft','cancelled')
      and not exists (select 1 from public.journal_entries je
                      where je.source_type='invoice' and je.source_id=i.id and je.status='posted')
  loop
    perform public._gl_post(_r.tenant_id, coalesce(_r.created_at::date, current_date),
      'Factura '||coalesce(_r.invoice_number,'')||' — '||coalesce(_r.client_name,''), 'invoice', _r.id,
      jsonb_build_array(
        jsonb_build_object('account_code','1120','debit',_r.total,'credit',0,'description','Cuenta por cobrar'),
        jsonb_build_object('account_code','4100','debit',0,'credit',round(_r.total-_r.tax,2),'description','Ingreso devengado'),
        jsonb_build_object('account_code','2120','debit',0,'credit',round(_r.tax,2),'description','IVU por pagar')
      ), _r.created_by);
  end loop;
end $$;
