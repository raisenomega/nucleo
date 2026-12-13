-- A2.1 — Publicar una reseña del portal como testimonio del landing público del tenant.
-- El landing lee tenant_landing_testimonials (NO customer_reviews.is_public), así que publicar = copiar
-- la reseña ahí (nombre + foto + estrellas + comentario) y marcar is_public=true. DEFINER + gate CEO+
-- (igual que cr_staff_update y tenant_landing_testimonials_all). Idempotente: no publica dos veces.
-- Procedencia (LEY): el testimonio nace con source='customer_review' + source_url = id de la reseña.
create or replace function public.publish_review_as_testimonial(p_review_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _r public.customer_reviews; _tid uuid := public.current_tenant(); _name text; _photo text;
begin
  if not public.is_ceo_or_above() then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  select * into _r from public.customer_reviews where id = p_review_id and tenant_id = _tid;
  if not found then return jsonb_build_object('ok', false, 'code', 'not_found'); end if;
  if coalesce(_r.comment, '') = '' then return jsonb_build_object('ok', false, 'code', 'no_comment'); end if;
  if _r.is_public then return jsonb_build_object('ok', false, 'code', 'already'); end if;
  select coalesce(nullif(display_name, ''), full_name, 'Cliente'), photo_url into _name, _photo
    from public.customer_profiles where id = _r.customer_profile_id;
  insert into public.tenant_landing_testimonials
    (tenant_id, client_name, client_avatar_url, content, rating, is_active, language, source, source_url)
  values (_tid, _name, _photo, _r.comment, _r.rating, true, 'es', 'customer_review', p_review_id::text);
  update public.customer_reviews set is_public = true where id = p_review_id;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.publish_review_as_testimonial(uuid) from public, anon;
grant execute on function public.publish_review_as_testimonial(uuid) to authenticated;
