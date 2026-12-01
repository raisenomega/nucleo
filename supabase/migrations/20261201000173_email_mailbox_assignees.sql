-- C2 · RPC auxiliar: los user_id asignados a un buzón (para precargar el selector de asignación en el panel).
-- Solo CEO/admin (is_ceo_or_above); tenant-scoped.
begin;

create or replace function public.email_mailbox_assignees(p_mailbox uuid)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(a.user_id), '[]'::jsonb)
  from public.email_mailbox_access a
  join public.email_mailbox m on m.id = a.mailbox_id
  where a.mailbox_id = p_mailbox
    and m.tenant_id = public.current_tenant()
    and public.is_ceo_or_above();
$$;

revoke all on function public.email_mailbox_assignees(uuid) from public, anon;
grant execute on function public.email_mailbox_assignees(uuid) to authenticated;

commit;
