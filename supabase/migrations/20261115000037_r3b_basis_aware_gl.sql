-- R3b · GL basis-aware (ver docs-nucleo/AUDIT-FLUJO-VENTA.md, decisión C). SALUD DE PLATAFORMA: hace que
-- el posteo respete tenants.accounting_basis. ANTES el GL era DEVENGADO hardcodeado e IGNORABA el setting
-- (un tenant en 'cash' igual se contabilizaba devengado → el problema que hereda cualquier tenant futuro).
-- Una venta = UN revenue según SU base. EFECTIVO: reconoce al cobrar (income); factura y pago-de-factura
-- NO devengan. DEVENGADO: reconoce al facturar; income ligado a factura NO re-reconoce (+ guard nuevo
-- invoices.linked_income_id, defensivo). NOTA: NO había doble conteo real (verificado: las facturas web
-- devengaron y su income se saltó, neto = una reconocimiento); esto solo alinea cada tenant a SU base.
-- Se preserva TAL CUAL la lógica de void-on-cancel / void-on-delete; solo se gatea por base el DEVENGO.

-- 1) Factura: devenga solo en DEVENGADO.
create or replace function public._gl_post_invoice()
returns trigger language plpgsql security definer set search_path = public as $$
declare _accrue boolean := false; _rev numeric; _tax numeric;
begin
  if not coalesce((select gl_enabled from public.tenants where id = NEW.tenant_id), false) then return NEW; end if;
  if tg_op = 'INSERT' then
    _accrue := NEW.status not in ('draft','cancelled');
  else
    if NEW.status = 'cancelled' and OLD.status <> 'cancelled' then
      update public.journal_entries set status='voided', voided_at=now(), voided_by=auth.uid(), void_reason='Factura cancelada'
        where tenant_id=NEW.tenant_id and source_type='invoice' and source_id=NEW.id and status='posted';
      return NEW;
    end if;
    _accrue := OLD.status = 'draft' and NEW.status not in ('draft','cancelled');
  end if;
  -- Base EFECTIVO: la factura NO devenga (el revenue se reconoce al cobrar, vía income).
  if _accrue and coalesce((select accounting_basis from public.tenants where id = NEW.tenant_id),'cash') = 'cash' then
    _accrue := false;
  end if;
  if not _accrue then return NEW; end if;
  if exists (select 1 from public.journal_entries where tenant_id=NEW.tenant_id and source_type='invoice' and source_id=NEW.id and status='posted') then return NEW; end if;
  _tax := round(coalesce(NEW.tax,0),2);
  _rev := round(coalesce(NEW.total,0) - _tax, 2);
  perform public._gl_post(NEW.tenant_id, coalesce(NEW.created_at::date, current_date),
    'Factura '||coalesce(NEW.invoice_number,'')||' — '||coalesce(NEW.client_name,''), 'invoice', NEW.id,
    jsonb_build_array(
      jsonb_build_object('account_code','1120','debit',NEW.total,'credit',0,'description','Cuenta por cobrar'),
      jsonb_build_object('account_code','4100','debit',0,'credit',_rev,'description','Ingreso devengado'),
      jsonb_build_object('account_code','2120','debit',0,'credit',_tax,'description','IVU por pagar')
    ), NEW.created_by);
  return NEW;
end $$;

-- 2) Ingreso: DEVENGADO salta el ingreso ligado a factura (ya devengada; + NUEVO guard invoices.linked_income_id
--    que tapa el web). EFECTIVO reconoce todo cobro.
create or replace function public._gl_post_income()
returns trigger language plpgsql security definer set search_path = public as $$
declare _code text;
begin
  if not coalesce((select gl_enabled from public.tenants where id = NEW.tenant_id), false) then return NEW; end if;
  if coalesce((select accounting_basis from public.tenants where id = NEW.tenant_id),'cash') = 'accrual'
     and ( exists (select 1 from public.invoice_payments p where p.linked_income_id = NEW.id)
        or exists (select 1 from public.invoices i where i.linked_income_id = NEW.id)
        or exists (select 1 from public.categories c where c.id = NEW.category_id and c.kind='income' and c.label='Facturación') ) then
    return NEW;  -- cobro de factura: ya devengado al emitir
  end if;
  _code := public._category_to_account_code(NEW.category_id);
  perform public._gl_post(NEW.tenant_id, NEW.income_date, coalesce(nullif(NEW.notes,''), 'Ingreso'), 'income', NEW.id,
    jsonb_build_array(
      jsonb_build_object('account_code','1119','debit',NEW.amount,'credit',0,'description','Entrada de efectivo'),
      jsonb_build_object('account_code',_code,'debit',0,'credit',NEW.amount,'description',NEW.notes)
    ), NEW.created_by);
  return NEW;
end $$;

-- 3) Pago de factura: EFECTIVO no postea acá (el income acompañante reconoce). DEVENGADO: DR Caja / CR CxC.
create or replace function public._gl_post_invoice_payment()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if coalesce((select gl_enabled from public.tenants where id = OLD.tenant_id), false) then
      update public.journal_entries set status='voided', voided_at=now(), voided_by=auth.uid(), void_reason='Pago anulado'
        where tenant_id=OLD.tenant_id and source_type='invoice_payment' and source_id=OLD.id and status='posted';
    end if;
    return OLD;
  end if;
  if not coalesce((select gl_enabled from public.tenants where id = NEW.tenant_id), false) then return NEW; end if;
  if coalesce((select accounting_basis from public.tenants where id = NEW.tenant_id),'cash') = 'cash' then return NEW; end if;
  perform public._gl_post(NEW.tenant_id, NEW.payment_date, 'Cobro de factura', 'invoice_payment', NEW.id,
    jsonb_build_array(
      jsonb_build_object('account_code','1119','debit',NEW.amount,'credit',0,'description','Entrada de efectivo'),
      jsonb_build_object('account_code','1120','debit',0,'credit',NEW.amount,'description','Reduce cuenta por cobrar')
    ), NEW.created_by);
  return NEW;
end $$;

-- (Sin fix histórico: se verificó read-only que NO existe doble conteo — 6 facturas web devengaron y su
--  income se saltó, neto = una reconocimiento. Como esas ventas se pagaron al instante, devengado ≈ efectivo
--  para ellas; la historia queda intacta y el futuro se contabiliza según la base elegida.)
