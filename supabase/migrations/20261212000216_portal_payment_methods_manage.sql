-- R-Pay2: listar / eliminar / marcar predeterminada las tarjetas guardadas del cliente del portal.
-- Mismo patron que ..215: Stripe via http desde Postgres, secreto del tenant desde Vault, tenant por auth.uid().
-- detach/set-default VERIFICAN que el PM pertenece al Stripe Customer del que llama (no se toca lo ajeno).

create or replace function public.portal_list_payment_methods()
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _tid uuid; _cid text; _name text; _sk text; _resp text; _def text; _arr jsonb;
begin
  if _uid is null then raise exception 'no auth'; end if;
  select tenant_id, stripe_customer_id into _tid, _cid from public.customer_profiles where user_id = _uid limit 1;
  if _cid is null then return '[]'::jsonb; end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _tid and stripe_enabled;
  if _name is null then return '[]'::jsonb; end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then return '[]'::jsonb; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/customers/'||_cid,
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  _def := (_resp::jsonb)#>>'{invoice_settings,default_payment_method}';
  select content into _resp from http(('GET','https://api.stripe.com/v1/payment_methods?customer='||_cid||'&type=card&limit=20',
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e->>'id', 'brand', e#>>'{card,brand}', 'last4', e#>>'{card,last4}',
    'exp_month', (e#>>'{card,exp_month}')::int, 'exp_year', (e#>>'{card,exp_year}')::int,
    'is_default', (e->>'id' = _def))), '[]'::jsonb) into _arr
  from jsonb_array_elements((_resp::jsonb)->'data') e;
  return _arr;
end $$;

-- Resuelve el secreto + customer del que llama y confirma que p_pm es suyo. Devuelve (sk, cid).
create or replace function public.portal_pm_guard(p_pm text, out _sk text, out _cid text)
  language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _tid uuid; _name text; _resp text;
begin
  if _uid is null then raise exception 'no auth'; end if;
  select tenant_id, stripe_customer_id into _tid, _cid from public.customer_profiles where user_id = _uid limit 1;
  if _cid is null then raise exception 'sin customer'; end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _tid and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then raise exception 'sin secreto'; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/payment_methods/'||p_pm,
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  if ((_resp::jsonb)->>'customer') is distinct from _cid then raise exception 'pm ajeno'; end if;
end $$;

create or replace function public.portal_detach_payment_method(p_pm text)
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _sk text; _cid text; _st int;
begin
  select g._sk, g._cid into _sk, _cid from public.portal_pm_guard(p_pm) g;
  select status into _st from http(('POST','https://api.stripe.com/v1/payment_methods/'||p_pm||'/detach',
    array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded','')::http_request);
  if _st <> 200 then raise exception 'detach %', _st; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.portal_set_default_payment_method(p_pm text)
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _sk text; _cid text; _st int;
begin
  select g._sk, g._cid into _sk, _cid from public.portal_pm_guard(p_pm) g;
  select status into _st from http(('POST','https://api.stripe.com/v1/customers/'||_cid,
    array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
    'invoice_settings[default_payment_method]='||p_pm)::http_request);
  if _st <> 200 then raise exception 'setdefault %', _st; end if;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.portal_list_payment_methods() from public, anon;
revoke execute on function public.portal_pm_guard(text) from public, anon;
revoke execute on function public.portal_detach_payment_method(text) from public, anon;
revoke execute on function public.portal_set_default_payment_method(text) from public, anon;
grant execute on function public.portal_list_payment_methods() to authenticated;
grant execute on function public.portal_detach_payment_method(text) to authenticated;
grant execute on function public.portal_set_default_payment_method(text) to authenticated;
