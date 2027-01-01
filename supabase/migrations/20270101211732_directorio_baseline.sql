--
-- PostgreSQL database dump
--

\restrict jXYmGU8poUS3TzLblohgNhdCu7LHy9pGWZwVOAXa1lIafI2f1sLXqAAK2ATUUSX

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.12 (Ubuntu 17.12-1.pgdg24.04+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: directorio; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA directorio;


--
-- Name: admin_list_commission_rates(); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.admin_list_commission_rates() RETURNS TABLE(plan_key text, label text, pct numeric, active boolean, updated_at timestamp with time zone)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
begin
  if not public.is_superadmin() then raise exception 'not_superadmin'; end if;
  return query select r.plan_key, r.label, r.pct, r.active, r.updated_at
    from directorio.pro_commission_rate r order by r.plan_key;
end; $$;


--
-- Name: admin_set_commission_rate(text, text, numeric, boolean); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.admin_set_commission_rate(_plan_key text, _label text, _pct numeric, _active boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
begin
  if not public.is_superadmin() then raise exception 'not_superadmin'; end if;
  if _pct < 0 or _pct > 100 then raise exception 'bad_pct'; end if;
  insert into directorio.pro_commission_rate (plan_key, label, pct, active, updated_at, updated_by)
  values (_plan_key, coalesce(_label,''), _pct, coalesce(_active,true), now(), auth.uid())
  on conflict (plan_key) do update set label = excluded.label, pct = excluded.pct,
    active = excluded.active, updated_at = now(), updated_by = auth.uid();
end; $$;


--
-- Name: pro_create_invoice_from_deal(uuid); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_create_invoice_from_deal(_deal_id uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
declare
  v_uid uuid := auth.uid();
  v_deal directorio.deals%rowtype;
  v_quote directorio.pro_quotes%rowtype;
  v_existing uuid;
  v_seq integer;
  v_client text;
  v_service text;
  v_scope text;
  v_total numeric;
  v_quote_id uuid;
  v_id uuid;
begin
  select * into v_deal from directorio.deals where id = _deal_id;
  if not found or v_deal.professional_id <> v_uid then
    raise exception 'not_your_deal';
  end if;

  -- idempotente: un deal = una factura
  select id into v_existing from directorio.pro_invoices where deal_id = _deal_id;
  if v_existing is not null then
    return v_existing;
  end if;

  -- cotización aceptada/convertida de la misma propuesta (si existe) manda total y alcance
  select * into v_quote from directorio.pro_quotes
   where proposal_id = v_deal.proposal_id and professional_id = v_uid
     and status in ('accepted','converted')
   order by created_at desc limit 1;

  if v_quote.id is not null then
    v_total := v_quote.total;
    v_scope := v_quote.scope;
    v_quote_id := v_quote.id;
  else
    v_total := v_deal.agreed_price;
    select p.scope into v_scope from directorio.proposals p where p.id = v_deal.proposal_id;
    v_quote_id := null;
  end if;

  select coalesce(t.legal_name, '—') into v_client from public.tenants t where t.id = v_deal.tenant_id;
  select sr.service_type into v_service from directorio.service_requests sr where sr.id = v_deal.request_id;

  insert into directorio.pro_quote_counters (professional_id, next_seq, next_invoice)
  values (v_uid, 1, 2)
  on conflict (professional_id) do update set next_invoice = directorio.pro_quote_counters.next_invoice + 1
  returning next_invoice - 1 into v_seq;

  insert into directorio.pro_invoices
    (professional_id, deal_id, quote_id, invoice_number, client_name, service_type, scope, total, status)
  values
    (v_uid, _deal_id, v_quote_id, 'FAC-' || lpad(v_seq::text, 4, '0'),
     v_client, coalesce(v_service, '—'), coalesce(v_scope, ''), v_total, 'draft')
  returning id into v_id;

  if v_quote_id is not null then
    update directorio.pro_quotes set status = 'converted' where id = v_quote_id;
  end if;

  return v_id;
end;
$$;


--
-- Name: pro_get_deal_id_for_proposal(uuid); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_get_deal_id_for_proposal(_proposal_id uuid) RETURNS uuid
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
  select id from directorio.deals
  where proposal_id = _proposal_id and professional_id = auth.uid() limit 1;
$$;


--
-- Name: pro_get_proposal_quote(uuid); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_get_proposal_quote(_proposal_id uuid) RETURNS TABLE(id uuid, quote_number text, client_name text, client_phone text, client_email text, client_address text, service_type text, scope text, items jsonb, subtotal numeric, tax_total numeric, total numeric, notes text, terms text, valid_until date, status text, created_at timestamp with time zone, pro_name text, style_primary text, style_accent text, style_logo text, viewed_at timestamp with time zone)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
  select id, quote_number, client_name, client_phone, client_email, client_address, service_type, scope,
         items, subtotal, tax_total, total, notes, terms, valid_until, status, created_at,
         style_name, style_primary, style_accent, style_logo, viewed_at
  from directorio.pro_quotes
  where proposal_id = _proposal_id and professional_id = auth.uid()
  order by created_at desc limit 1;
$$;


--
-- Name: pro_get_quote_style(); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_get_quote_style() RETURNS TABLE(primary_color text, accent_color text, logo_url text)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
  select quote_primary_color, quote_accent_color, quote_logo_url
  from directorio.professionals where user_id = auth.uid();
$$;


--
-- Name: pro_list_invoices(); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_list_invoices() RETURNS TABLE(id uuid, invoice_number text, client_name text, service_type text, scope text, total numeric, status text, created_at timestamp with time zone)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
  select id, invoice_number, client_name, service_type, scope, total, status, created_at
  from directorio.pro_invoices
  where professional_id = auth.uid()
  order by created_at desc;
$$;


--
-- Name: pro_list_quotes(); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_list_quotes() RETURNS TABLE(id uuid, quote_number text, client_name text, client_phone text, client_email text, client_address text, service_type text, scope text, items jsonb, subtotal numeric, tax_total numeric, total numeric, notes text, terms text, valid_until date, status text, created_at timestamp with time zone, pro_name text, style_primary text, style_accent text, style_logo text)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
  select id, quote_number, client_name, client_phone, client_email, client_address, service_type, scope,
         items, subtotal, tax_total, total, notes, terms, valid_until, status, created_at,
         style_name, style_primary, style_accent, style_logo
  from directorio.pro_quotes where professional_id = auth.uid() order by created_at desc;
$$;


--
-- Name: pro_save_quote(uuid, jsonb, text); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
declare
  v_uid uuid := auth.uid();
  v_prop directorio.proposals%rowtype;
  v_q directorio.pro_quotes%rowtype;
  v_seq integer; v_client text; v_service text; v_id uuid;
  v_sname text; v_sprimary text; v_saccent text; v_slogo text;
begin
  if _status not in ('draft','sent') then raise exception 'bad_status'; end if;
  select * into v_prop from directorio.proposals where id = _proposal_id;
  if not found or v_prop.professional_id <> v_uid then raise exception 'not_your_proposal'; end if;

  select * into v_q from directorio.pro_quotes
   where proposal_id = _proposal_id and professional_id = v_uid order by created_at desc limit 1;
  if v_q.id is not null and v_q.status in ('accepted','converted') then raise exception 'quote_locked'; end if;

  v_client := coalesce(nullif(_payload->>'clientName',''), '—');
  select display_name, quote_primary_color, quote_accent_color, quote_logo_url
    into v_sname, v_sprimary, v_saccent, v_slogo
    from directorio.professionals where user_id = v_uid;

  if v_q.id is not null then
    update directorio.pro_quotes set
      client_name = v_client, client_phone = _payload->>'clientPhone', client_email = _payload->>'clientEmail',
      client_address = _payload->>'clientAddress', items = coalesce(_payload->'items','[]'::jsonb),
      subtotal = (_payload->>'subtotal')::numeric, tax_total = (_payload->>'taxTotal')::numeric,
      total = (_payload->>'total')::numeric, notes = _payload->>'notes', terms = _payload->>'terms',
      valid_until = nullif(_payload->>'validUntil','')::date, status = _status,
      style_name = v_sname, style_primary = v_sprimary, style_accent = v_saccent, style_logo = v_slogo,
      viewed_at = null
    where id = v_q.id returning id into v_id;
  else
    select sr.service_type into v_service
      from directorio.service_requests sr join directorio.proposals p on p.request_id = sr.id
     where p.id = _proposal_id;
    insert into directorio.pro_quote_counters (professional_id, next_seq)
    values (v_uid, 2)
    on conflict (professional_id) do update set next_seq = directorio.pro_quote_counters.next_seq + 1
    returning next_seq - 1 into v_seq;
    insert into directorio.pro_quotes
      (professional_id, proposal_id, quote_number, client_name, client_phone, client_email, client_address,
       service_type, scope, items, subtotal, tax_total, total, notes, terms, valid_until, status,
       style_name, style_primary, style_accent, style_logo)
    values
      (v_uid, _proposal_id, 'COT-' || lpad(v_seq::text, 4, '0'), v_client,
       _payload->>'clientPhone', _payload->>'clientEmail', _payload->>'clientAddress',
       coalesce(v_service,'—'), coalesce(_payload->>'scope',''), coalesce(_payload->'items','[]'::jsonb),
       (_payload->>'subtotal')::numeric, (_payload->>'taxTotal')::numeric, (_payload->>'total')::numeric,
       _payload->>'notes', _payload->>'terms', nullif(_payload->>'validUntil','')::date, _status,
       v_sname, v_sprimary, v_saccent, v_slogo)
    returning id into v_id;
  end if;
  return v_id;
end;
$$;


--
-- Name: pro_save_quote_style(text, text, text); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.pro_save_quote_style(_primary text, _accent text, _logo text) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
begin
  update directorio.professionals
     set quote_primary_color = _primary, quote_accent_color = _accent, quote_logo_url = _logo
   where user_id = auth.uid();
  if not found then raise exception 'no_profile'; end if;
  return 'ok';
end;
$$;


--
-- Name: tenant_get_proposal_quote(uuid); Type: FUNCTION; Schema: directorio; Owner: -
--

CREATE FUNCTION directorio.tenant_get_proposal_quote(_proposal_id uuid) RETURNS TABLE(id uuid, quote_number text, client_name text, client_phone text, client_email text, client_address text, service_type text, scope text, items jsonb, subtotal numeric, tax_total numeric, total numeric, notes text, terms text, valid_until date, status text, created_at timestamp with time zone, pro_name text, style_primary text, style_accent text, style_logo text, viewed_at timestamp with time zone)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'directorio'
    AS $$
begin
  update directorio.pro_quotes q set viewed_at = coalesce(q.viewed_at, now())
    from directorio.proposals p join directorio.service_requests sr on sr.id = p.request_id
   where p.id = q.proposal_id and q.proposal_id = _proposal_id
     and sr.tenant_id = current_tenant() and q.status <> 'draft';
  return query
    select q.id, q.quote_number, q.client_name, q.client_phone, q.client_email, q.client_address,
           q.service_type, q.scope, q.items, q.subtotal, q.tax_total, q.total, q.notes, q.terms,
           q.valid_until, q.status, q.created_at,
           coalesce(q.style_name, pr.display_name),
           coalesce(q.style_primary, pr.quote_primary_color),
           coalesce(q.style_accent, pr.quote_accent_color),
           coalesce(q.style_logo, pr.quote_logo_url, pr.avatar_url),
           q.viewed_at
    from directorio.pro_quotes q
    join directorio.proposals p on p.id = q.proposal_id
    join directorio.service_requests sr on sr.id = p.request_id
    left join directorio.professionals pr on pr.user_id = q.professional_id
    where q.proposal_id = _proposal_id and sr.tenant_id = current_tenant() and q.status <> 'draft';
end;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: categories; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.categories (
    key text NOT NULL,
    label_es text NOT NULL,
    label_en text NOT NULL,
    icon text,
    license_board text,
    sort_order integer DEFAULT 100 NOT NULL,
    active boolean DEFAULT true NOT NULL
);


--
-- Name: professionals; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.professionals (
    user_id uuid NOT NULL,
    slug text NOT NULL,
    display_name text NOT NULL,
    avatar_url text,
    category text NOT NULL,
    specialty text NOT NULL,
    services text[] DEFAULT '{}'::text[] NOT NULL,
    license_number text,
    license_board text,
    license_verified boolean DEFAULT false NOT NULL,
    years_experience integer,
    rate_display text,
    rate_min numeric,
    rate_max numeric,
    availability_status text DEFAULT 'disponible'::text NOT NULL,
    availability_note text,
    coverage_zone text DEFAULT 'toda_la_isla'::text NOT NULL,
    bio text,
    rating_avg numeric DEFAULT 0 NOT NULL,
    reviews_count integer DEFAULT 0 NOT NULL,
    tier text DEFAULT 'basico'::text NOT NULL,
    contacts_used_this_month integer DEFAULT 0 NOT NULL,
    source text DEFAULT 'directorio'::text NOT NULL,
    is_tenant boolean DEFAULT false NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    whatsapp text,
    whatsapp_public boolean DEFAULT false NOT NULL,
    availability_hours text[] DEFAULT '{}'::text[] NOT NULL,
    tax_id text,
    coverage_zones text[] DEFAULT '{}'::text[] NOT NULL,
    quote_primary_color text,
    quote_accent_color text,
    quote_logo_url text,
    CONSTRAINT professionals_availability_status_check CHECK ((availability_status = ANY (ARRAY['disponible'::text, 'ocupado'::text, 'no_disponible'::text]))),
    CONSTRAINT professionals_source_check CHECK ((source = ANY (ARRAY['directorio'::text, 'cpa_portal'::text, 'legado'::text]))),
    CONSTRAINT professionals_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'active'::text, 'paused'::text, 'rejected'::text, 'suspended'::text]))),
    CONSTRAINT professionals_tier_check CHECK ((tier = ANY (ARRAY['basico'::text, 'elite'::text, 'premium'::text])))
);


--
-- Name: professionals_public; Type: VIEW; Schema: directorio; Owner: -
--

CREATE VIEW directorio.professionals_public AS
 SELECT slug,
    display_name,
    avatar_url,
    category,
    specialty,
    services,
    license_number,
    license_verified,
    years_experience,
    rate_display,
    availability_status,
    availability_note,
    coverage_zone,
    bio,
    rating_avg,
    reviews_count,
    tier,
    source,
    availability_hours
   FROM directorio.professionals
  WHERE (status = 'active'::text);


--
-- Name: category_proposals; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.category_proposals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    label text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT category_proposals_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


--
-- Name: deal_milestones; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.deal_milestones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deal_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    name text NOT NULL,
    due_date date,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT deal_milestones_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'done'::text])))
);


--
-- Name: deals; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.deals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    request_id uuid NOT NULL,
    proposal_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    professional_id uuid NOT NULL,
    stage text DEFAULT 'awarded'::text NOT NULL,
    agreed_price numeric,
    awarded_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    grants_gl_access boolean DEFAULT false,
    CONSTRAINT deals_stage_check CHECK ((stage = ANY (ARRAY['awarded'::text, 'in_progress'::text, 'delivered'::text, 'completed'::text, 'cancelled'::text])))
);


--
-- Name: messages; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deal_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    sender_user_id uuid NOT NULL,
    body text,
    attachment_path text,
    attachment_name text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    read_at timestamp with time zone
);


--
-- Name: portfolio_items; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.portfolio_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    media_url text NOT NULL,
    media_type text NOT NULL,
    title text,
    taken_on date,
    description text,
    sort integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT portfolio_items_media_type_check CHECK ((media_type = ANY (ARRAY['photo'::text, 'video'::text])))
);


--
-- Name: pro_agenda_settings; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_agenda_settings (
    professional_id uuid NOT NULL,
    timezone text DEFAULT 'America/Puerto_Rico'::text NOT NULL,
    buffer_minutes integer DEFAULT 15 NOT NULL,
    weekly_schedule jsonb DEFAULT '{}'::jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: pro_appointments; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_appointments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    service_id uuid,
    title text NOT NULL,
    client_name text,
    client_phone text,
    client_email text,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    status text DEFAULT 'agendada'::text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    reminder_sent_at timestamp with time zone,
    meeting_link text,
    booked_by text DEFAULT 'pro'::text NOT NULL,
    booker_user_id uuid,
    CONSTRAINT pro_appointments_booked_by_chk CHECK ((booked_by = ANY (ARRAY['pro'::text, 'client'::text]))),
    CONSTRAINT pro_appointments_check CHECK ((ends_at > starts_at)),
    CONSTRAINT pro_appointments_status_check CHECK ((status = ANY (ARRAY['agendada'::text, 'confirmada'::text, 'completada'::text, 'cancelada'::text, 'no_show'::text])))
);


--
-- Name: pro_blocked_periods; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_blocked_periods (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    reason text,
    is_full_day boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pro_blocked_periods_check CHECK ((ends_at > starts_at))
);


--
-- Name: pro_commission_rate; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_commission_rate (
    plan_key text NOT NULL,
    label text DEFAULT ''::text NOT NULL,
    pct numeric DEFAULT 0 NOT NULL,
    active boolean DEFAULT true NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    CONSTRAINT pro_commission_rate_pct_check CHECK (((pct >= (0)::numeric) AND (pct <= (100)::numeric)))
);


--
-- Name: pro_invoices; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid DEFAULT auth.uid() NOT NULL,
    deal_id uuid NOT NULL,
    quote_id uuid,
    invoice_number text NOT NULL,
    client_name text NOT NULL,
    service_type text NOT NULL,
    scope text DEFAULT ''::text NOT NULL,
    total numeric,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pro_invoices_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'paid'::text, 'void'::text])))
);


--
-- Name: pro_quote_counters; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_quote_counters (
    professional_id uuid NOT NULL,
    next_seq integer DEFAULT 1 NOT NULL,
    next_invoice integer DEFAULT 1 NOT NULL
);


--
-- Name: pro_quotes; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_quotes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid DEFAULT auth.uid() NOT NULL,
    deal_id uuid,
    quote_number text NOT NULL,
    client_name text NOT NULL,
    service_type text DEFAULT ''::text NOT NULL,
    scope text DEFAULT ''::text NOT NULL,
    total numeric,
    status text DEFAULT 'draft'::text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    proposal_id uuid,
    items jsonb DEFAULT '[]'::jsonb NOT NULL,
    subtotal numeric,
    tax_total numeric,
    client_phone text,
    client_email text,
    client_address text,
    terms text,
    valid_until date,
    style_name text,
    style_primary text,
    style_accent text,
    style_logo text,
    viewed_at timestamp with time zone,
    CONSTRAINT pro_quotes_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'accepted'::text, 'rejected'::text, 'converted'::text])))
);


--
-- Name: pro_services; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.pro_services (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    name text NOT NULL,
    duration_minutes integer DEFAULT 30 NOT NULL,
    reserve_type text DEFAULT 'none'::text NOT NULL,
    reserve_price numeric,
    sort integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pro_services_reserve_type_check CHECK ((reserve_type = ANY (ARRAY['none'::text, 'free'::text, 'deposit'::text, 'full'::text])))
);


--
-- Name: professional_certifications; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.professional_certifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    name text NOT NULL,
    issuer text,
    verified boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: professional_projects; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.professional_projects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    professional_id uuid NOT NULL,
    name text NOT NULL,
    year integer,
    rating integer DEFAULT 5 NOT NULL,
    cover_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: proposal_messages; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.proposal_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    proposal_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    professional_id uuid NOT NULL,
    sender_user_id uuid NOT NULL,
    body text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: proposals; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.proposals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    request_id uuid NOT NULL,
    professional_id uuid NOT NULL,
    scope text NOT NULL,
    price_amount numeric,
    price_note text,
    estimated_days integer,
    status text DEFAULT 'sent'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT proposals_status_check CHECK ((status = ANY (ARRAY['sent'::text, 'accepted'::text, 'declined'::text, 'withdrawn'::text])))
);


--
-- Name: reviews; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deal_id uuid,
    professional_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    rating integer NOT NULL,
    comment text,
    is_public boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: service_requests; Type: TABLE; Schema: directorio; Owner: -
--

CREATE TABLE directorio.service_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    requester_user_id uuid NOT NULL,
    professional_id uuid,
    is_open boolean DEFAULT false NOT NULL,
    category text NOT NULL,
    service_type text NOT NULL,
    detail text NOT NULL,
    contact_phone text,
    urgency text DEFAULT 'normal'::text NOT NULL,
    status text DEFAULT 'new'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '14 days'::interval) NOT NULL,
    CONSTRAINT service_requests_status_check CHECK ((status = ANY (ARRAY['new'::text, 'viewed'::text, 'proposed'::text, 'awarded'::text, 'declined'::text, 'expired'::text, 'completed'::text]))),
    CONSTRAINT service_requests_urgency_check CHECK ((urgency = ANY (ARRAY['baja'::text, 'normal'::text, 'alta'::text])))
);


--
-- Data for Name: categories; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.categories (key, label_es, label_en, icon, license_board, sort_order, active) FROM stdin;
cpa	Contabilidad / CPA	Accounting / CPA	Calculator	junta_contabilidad	10	t
legal	Legal	Legal	Scale	colegio_abogados	20	t
tasacion	Tasación	Appraisal	Home	junta_evaluadores	30	t
seguros	Seguros	Insurance	ShieldCheck	ocs	40	t
notaria	Notaría	Notary	Stamp	colegio_abogados	50	t
consultoria_fiscal	Consultoría fiscal	Tax consulting	FileSearch	\N	60	t
banca	Banca / financiamiento	Banking / financing	Landmark	\N	70	t
nomina_rh	Nómina / RH	Payroll / HR	Users	\N	80	t
permisos	Permisos / licencias	Permits / licensing	FileCheck	\N	90	t
marketing_web	Marketing / Web	Marketing / Web	Megaphone	\N	100	t
\.


--
-- Data for Name: category_proposals; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.category_proposals (id, professional_id, label, status, created_at) FROM stdin;
\.


--
-- Data for Name: deal_milestones; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.deal_milestones (id, deal_id, tenant_id, name, due_date, status, created_at, completed_at) FROM stdin;
dd2dd7a6-ad2e-4b29-ab02-ba60d2e228cc	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	Esta bien.?	2027-01-01	pending	2026-12-31 18:41:38.348192+00	\N
f7315c92-8994-46a9-a648-b01fe94b11d0	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	Hoy .?	2026-12-31	done	2026-12-31 18:41:51.31528+00	2026-12-31 18:42:21.061008+00
\.


--
-- Data for Name: deals; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.deals (id, request_id, proposal_id, tenant_id, professional_id, stage, agreed_price, awarded_at, completed_at, grants_gl_access) FROM stdin;
aed21482-9ef9-4930-82af-f3ec21802f31	dac707a9-60c6-4675-84e5-41e136096161	66663d74-ebad-42d2-b05f-72854c18cdf5	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	delivered	125	2026-12-30 06:19:03.717662+00	\N	f
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.messages (id, deal_id, tenant_id, sender_user_id, body, attachment_path, attachment_name, created_at, read_at) FROM stdin;
dca3a1aa-eed8-457a-ab43-439bdac3f920	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	Que vamos hacer.?	\N	\N	2026-12-31 18:42:06.361363+00	\N
d322be58-ba7d-407f-902d-acccea21289c	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	No se dime tu.!	\N	\N	2026-12-31 18:42:40.071849+00	\N
9cf9aece-854f-4b71-bd35-1c783449ea00	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	\N	aed21482-9ef9-4930-82af-f3ec21802f31/1e173b58-5347-4549-b7a3-272857cb5aff.informe semanal zr pdf	Informe Semanal ZR pdf	2026-12-31 18:47:28.089646+00	\N
6af59662-7f1d-4115-a241-db7ba211ecfa	aed21482-9ef9-4930-82af-f3ec21802f31	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	aqui esta.!	\N	\N	2026-12-31 18:47:38.953477+00	\N
\.


--
-- Data for Name: portfolio_items; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.portfolio_items (id, professional_id, media_url, media_type, title, taken_on, description, sort, created_at) FROM stdin;
ce28ecdc-7de9-487b-8515-f1c25a92c128	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/directorio-portfolio/00ec8f9a-59d3-4962-a09c-9de8cc53ad9d/30813aff-9a4f-42d4-8359-1102c637c03d.png	photo	Reserva	2019-05-03	Esto fue en Rio Grande	0	2026-12-31 00:51:45.025371+00
ca50f76b-7878-4019-8f39-d0370993366b	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/directorio-portfolio/00ec8f9a-59d3-4962-a09c-9de8cc53ad9d/68c34352-f91a-4fc0-b05b-8d4702154199.png	photo	Auditoria Wudy LLC	2015-03-02	Audite Ferreteria de caguas	0	2026-12-31 00:55:50.036388+00
\.


--
-- Data for Name: pro_agenda_settings; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_agenda_settings (professional_id, timezone, buffer_minutes, weekly_schedule, updated_at) FROM stdin;
00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	America/Puerto_Rico	15	{"fri": [{"to": "17:00", "from": "09:00"}], "mon": [{"to": "17:00", "from": "09:00"}], "sat": [{"to": "17:00", "from": "09:00"}], "sun": [{"to": "17:00", "from": "09:00"}], "thu": [{"to": "17:00", "from": "09:00"}], "tue": [{"to": "17:00", "from": "09:00"}], "wed": [{"to": "17:00", "from": "09:00"}]}	2026-12-31 02:40:10.02623+00
\.


--
-- Data for Name: pro_appointments; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_appointments (id, professional_id, service_id, title, client_name, client_phone, client_email, starts_at, ends_at, status, notes, created_at, reminder_sent_at, meeting_link, booked_by, booker_user_id) FROM stdin;
9af7584f-1f44-4435-b7f1-f6aff2065957	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	108896f8-f49a-4d92-9051-db8dd305663a	Consulta inicial	Jorge	7875550000	wudyfit@gmail.com	2026-12-31 13:45:00+00	2026-12-31 14:15:00+00	confirmada	Test	2026-12-31 02:44:36.207495+00	\N	\N	pro	\N
a82c09b1-8723-400a-9210-97f97ff0d9b8	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	108896f8-f49a-4d92-9051-db8dd305663a	Consulta inicial	Johanny lopez	7875132524	wudyfit@gmail.com	2027-01-03 20:30:00+00	2027-01-03 21:00:00+00	confirmada	Test2	2026-12-31 03:21:58.849461+00	\N	https://meet.jit.si/nucleo-281249bd532d49	pro	\N
\.


--
-- Data for Name: pro_blocked_periods; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_blocked_periods (id, professional_id, starts_at, ends_at, reason, is_full_day, created_at) FROM stdin;
\.


--
-- Data for Name: pro_commission_rate; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_commission_rate (plan_key, label, pct, active, updated_at, updated_by) FROM stdin;
default	Por defecto	10	t	2027-01-01 17:56:20.596099+00	\N
\.


--
-- Data for Name: pro_invoices; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_invoices (id, professional_id, deal_id, quote_id, invoice_number, client_name, service_type, scope, total, status, created_at) FROM stdin;
\.


--
-- Data for Name: pro_quote_counters; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_quote_counters (professional_id, next_seq, next_invoice) FROM stdin;
00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	4	1
\.


--
-- Data for Name: pro_quotes; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_quotes (id, professional_id, deal_id, quote_number, client_name, service_type, scope, total, status, notes, created_at, proposal_id, items, subtotal, tax_total, client_phone, client_email, client_address, terms, valid_until, style_name, style_primary, style_accent, style_logo, viewed_at) FROM stdin;
c512e8c5-9735-4e57-88b8-5363db3faf92	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	aed21482-9ef9-4930-82af-f3ec21802f31	COT-0001	Z Ramos Enterprise Corp.	BUsco CONTABLE PARA AUDTORIA	Me inetresa  soy bien profesional	125	draft	\N	2026-12-31 20:50:04.891102+00	\N	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
96e08b6f-f255-49cd-a1b1-9d79a6c6b194	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	\N	COT-0003	Zafacones Ramos	gabintes		613.25	draft	test	2027-01-01 01:09:36.91187+00	58db7ffa-12db-4377-b6c1-c604b7428e5b	[{"taxPct": 11.5, "quantity": 1, "lineTotal": 613.25, "unitPrice": 550, "description": "Asesoria ", "discountPct": 0}]	550	63.25	7875552020	wudyfit@gmail.com	Zona industrial	test	2027-01-17	Wudy Colgate	#ff9500	#0c0c0d	https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/avatars/directorio/00ec8f9a-59d3-4962-a09c-9de8cc53ad9d/quote-logo/b797ecbb-e5af-4333-8e77-6e81a49b586b.png	\N
6bd0156d-900e-4155-b74b-6ed1e67f9d1f	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	\N	COT-0002	Z Ramos Enterprise Corp.	Cierre Fiscal +  IVU	Puedo hacerlo dame acceso a tu data o dame tu factura y recibos 	250	sent	\N	2026-12-31 21:13:27.959334+00	9cc698e5-3a68-4286-a422-df1016e99e9a	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2027-01-01 18:05:55.359457+00
\.


--
-- Data for Name: pro_services; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.pro_services (id, professional_id, name, duration_minutes, reserve_type, reserve_price, sort, created_at) FROM stdin;
108896f8-f49a-4d92-9051-db8dd305663a	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Consulta inicial	30	free	\N	0	2026-12-31 02:39:21.646184+00
bcc033f4-58e7-496d-b3db-de0cb60d70bf	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Seguimiento	35	deposit	25	0	2026-12-31 02:41:17.919674+00
74da8522-3ed7-4c01-83ef-7b2f520c9b2a	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Asesoria directa	60	full	\N	0	2026-12-31 02:41:42.763268+00
\.


--
-- Data for Name: professional_certifications; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.professional_certifications (id, professional_id, name, issuer, verified, created_at) FROM stdin;
09136a16-94aa-4696-84f8-ecade52a8449	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	CPA Colegidado	Colegio de Contadore de Puerto Rico	f	2026-12-30 20:39:18.074247+00
5f91fd55-95da-430b-a3db-55bc136f0e0b	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Administracion de Empresa	UMET	f	2026-12-30 20:39:41.099613+00
\.


--
-- Data for Name: professional_projects; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.professional_projects (id, professional_id, name, year, rating, cover_url, created_at) FROM stdin;
4bf9a120-950f-478e-96d7-5e2adbaf3346	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Audite Hacienda y Municipio	2022	5	\N	2026-12-30 20:38:16.873342+00
000d5e8d-c9a0-4b16-8e1e-cfdb2b2528a7	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Audite Lilly Co.	2023	4	\N	2026-12-30 20:38:51.349727+00
\.


--
-- Data for Name: professionals; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.professionals (user_id, slug, display_name, avatar_url, category, specialty, services, license_number, license_board, license_verified, years_experience, rate_display, rate_min, rate_max, availability_status, availability_note, coverage_zone, bio, rating_avg, reviews_count, tier, contacts_used_this_month, source, is_tenant, status, created_at, updated_at, whatsapp, whatsapp_public, availability_hours, tax_id, coverage_zones, quote_primary_color, quote_accent_color, quote_logo_url) FROM stdin;
00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	buzones-2671ae	Wudy Colgate	https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/avatars/directorio/00ec8f9a-59d3-4962-a09c-9de8cc53ad9d/078b0b49-edf6-47ec-b007-429bb935e3dc.png	cpa	Soy contable con 20 anos de experiencia especializado  cumplimientos y derechos anuales de LLC	{Planillas,certificaciones,decretos,empresa}	#12345	colegio de cpa-pr	t	20	$ 150/hora	100	250	disponible	Solo llamadas 	Zona Metro 	"Portal único" no significa un segundo repo ni un segundo deploy. Es el mismo app, el mismo deploy de Vercel y el mismo Supabase, servido también en el subdominio; el app detecta el host (directorio.nucleoraisen.com) y renderiza la superficie del profesional. Eso es exactamente el discriminador por host (lo que el doc llamaba portal_scope) que la auditoría confirmó que hoy no existe — es net-new, pero chico, y vive en la capa de routing (DIR-1), no en la base de datos.\n	5.00	1	basico	0	directorio	f	active	2026-12-28 04:27:49.08182+00	2026-12-30 20:39:43.58089+00	\N	f	{lun_vie,fines_semana,noches,24_7,emergencias}	SS 66-789 23 56	{}	#ff9500	#0c0c0d	https://ultwflbebsdhkphntjkw.supabase.co/storage/v1/object/public/avatars/directorio/00ec8f9a-59d3-4962-a09c-9de8cc53ad9d/quote-logo/b797ecbb-e5af-4333-8e77-6e81a49b586b.png
\.


--
-- Data for Name: proposal_messages; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.proposal_messages (id, proposal_id, tenant_id, professional_id, sender_user_id, body, created_at) FROM stdin;
bdc10d88-1925-4934-84db-60c9479a4caf	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	No se dame una mejor oferta	2026-12-29 22:58:03.816265+00
09c103e2-8456-4721-b660-9dc32fea95fb	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	te bajo 50 dolares	2026-12-29 23:09:55.453243+00
9fe40e8c-0e2d-4fb1-8b30-9988fffa4ab5	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	me parece podemos	2026-12-29 23:10:20.202209+00
07efecd1-1981-491a-a19c-bc94c3bce8ec	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	vamos a darle si me parece	2026-12-29 23:10:46.062354+00
36843822-5735-4181-8fa3-e1e00ad37381	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Una cosa mas cuanto tiempo son	2026-12-29 23:10:58.964389+00
22eb009d-413e-4df6-abc5-98eb7c610f4b	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	ok vamos	2026-12-29 23:11:17.967905+00
074a0355-0ecc-44bc-84c9-96a38365f780	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	dale pues!	2026-12-30 00:12:54.321774+00
40962ae4-eea6-448c-b13a-2a5b4abd2299	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Mierda	2026-12-30 00:13:11.997194+00
4fb9a238-05b4-4350-9b4f-26de6dd830b9	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	Sobate	2026-12-30 00:19:53.644773+00
5005363a-33a7-4d3f-85a7-4d19a47c1f73	9cc698e5-3a68-4286-a422-df1016e99e9a	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	Sobate 2 veces	2026-12-30 00:20:13.971683+00
83f86c6c-4caf-4404-8bc3-b2d4c92e813d	58db7ffa-12db-4377-b6c1-c604b7428e5b	61205cb9-1418-4bfa-a029-bbb44d4e4310	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	jbvcujNBDSKJVb .kjd v	2026-12-30 00:31:03.685049+00
\.


--
-- Data for Name: proposals; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.proposals (id, request_id, professional_id, scope, price_amount, price_note, estimated_days, status, created_at) FROM stdin;
9cc698e5-3a68-4286-a422-df1016e99e9a	e53fbd72-0fb3-4acb-ae29-58b83dc9903b	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Puedo hacerlo dame acceso a tu data o dame tu factura y recibos 	250	Por dia	5	sent	2026-12-29 21:22:58.281393+00
58db7ffa-12db-4377-b6c1-c604b7428e5b	ac72e61b-a7ec-4b95-be44-1819368eda5c	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	htrsrnjdhtjnydjmndythjn	\N	symnhjjythmtuy	\N	sent	2026-12-30 00:23:48.219407+00
66663d74-ebad-42d2-b05f-72854c18cdf5	dac707a9-60c6-4675-84e5-41e136096161	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	Me inetresa  soy bien profesional	125	ME dejar saber	5	accepted	2026-12-30 00:33:41.981376+00
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.reviews (id, deal_id, professional_id, tenant_id, rating, comment, is_public, created_at) FROM stdin;
7a3b0fa3-9a5e-4ba4-a740-4ad8d57221dd	\N	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	61205cb9-1418-4bfa-a029-bbb44d4e4310	5	Excelente servicio	t	2026-12-30 23:05:25.240873+00
\.


--
-- Data for Name: service_requests; Type: TABLE DATA; Schema: directorio; Owner: -
--

COPY directorio.service_requests (id, tenant_id, requester_user_id, professional_id, is_open, category, service_type, detail, contact_phone, urgency, status, created_at, expires_at) FROM stdin;
e53fbd72-0fb3-4acb-ae29-58b83dc9903b	61205cb9-1418-4bfa-a029-bbb44d4e4310	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	f	cpa	Cierre Fiscal +  IVU	Cuadrar los últimos 3 meses	787 555 00 00	alta	proposed	2026-12-29 21:21:35.755832+00	2027-01-12 21:21:35.755832+00
ac72e61b-a7ec-4b95-be44-1819368eda5c	61205cb9-1418-4bfa-a029-bbb44d4e4310	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	00ec8f9a-59d3-4962-a09c-9de8cc53ad9d	f	cpa	gabintes	gmuchas cosa por hace r	7875552020	baja	proposed	2026-12-28 15:01:28.970869+00	2027-01-11 15:01:28.970869+00
dac707a9-60c6-4675-84e5-41e136096161	61205cb9-1418-4bfa-a029-bbb44d4e4310	fb9be0cb-d5c9-4bf7-b522-93614d09ba1c	\N	t	cpa	BUsco CONTABLE PARA AUDTORIA	HAY QUE TRABAJAR MUCHO	\N	alta	awarded	2026-12-30 00:17:18.533804+00	2027-01-13 00:17:18.533804+00
\.


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (key);


--
-- Name: category_proposals category_proposals_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.category_proposals
    ADD CONSTRAINT category_proposals_pkey PRIMARY KEY (id);


--
-- Name: deal_milestones deal_milestones_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deal_milestones
    ADD CONSTRAINT deal_milestones_pkey PRIMARY KEY (id);


--
-- Name: deals deals_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_pkey PRIMARY KEY (id);


--
-- Name: deals deals_request_id_key; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_request_id_key UNIQUE (request_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: portfolio_items portfolio_items_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.portfolio_items
    ADD CONSTRAINT portfolio_items_pkey PRIMARY KEY (id);


--
-- Name: pro_agenda_settings pro_agenda_settings_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_agenda_settings
    ADD CONSTRAINT pro_agenda_settings_pkey PRIMARY KEY (professional_id);


--
-- Name: pro_appointments pro_appointments_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_appointments
    ADD CONSTRAINT pro_appointments_pkey PRIMARY KEY (id);


--
-- Name: pro_blocked_periods pro_blocked_periods_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_blocked_periods
    ADD CONSTRAINT pro_blocked_periods_pkey PRIMARY KEY (id);


--
-- Name: pro_commission_rate pro_commission_rate_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_commission_rate
    ADD CONSTRAINT pro_commission_rate_pkey PRIMARY KEY (plan_key);


--
-- Name: pro_invoices pro_invoices_deal_id_key; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_invoices
    ADD CONSTRAINT pro_invoices_deal_id_key UNIQUE (deal_id);


--
-- Name: pro_invoices pro_invoices_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_invoices
    ADD CONSTRAINT pro_invoices_pkey PRIMARY KEY (id);


--
-- Name: pro_quote_counters pro_quote_counters_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quote_counters
    ADD CONSTRAINT pro_quote_counters_pkey PRIMARY KEY (professional_id);


--
-- Name: pro_quotes pro_quotes_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quotes
    ADD CONSTRAINT pro_quotes_pkey PRIMARY KEY (id);


--
-- Name: pro_services pro_services_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_services
    ADD CONSTRAINT pro_services_pkey PRIMARY KEY (id);


--
-- Name: professional_certifications professional_certifications_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professional_certifications
    ADD CONSTRAINT professional_certifications_pkey PRIMARY KEY (id);


--
-- Name: professional_projects professional_projects_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professional_projects
    ADD CONSTRAINT professional_projects_pkey PRIMARY KEY (id);


--
-- Name: professionals professionals_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professionals
    ADD CONSTRAINT professionals_pkey PRIMARY KEY (user_id);


--
-- Name: professionals professionals_slug_key; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professionals
    ADD CONSTRAINT professionals_slug_key UNIQUE (slug);


--
-- Name: proposal_messages proposal_messages_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposal_messages
    ADD CONSTRAINT proposal_messages_pkey PRIMARY KEY (id);


--
-- Name: proposals proposals_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposals
    ADD CONSTRAINT proposals_pkey PRIMARY KEY (id);


--
-- Name: proposals proposals_request_id_professional_id_key; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposals
    ADD CONSTRAINT proposals_request_id_professional_id_key UNIQUE (request_id, professional_id);


--
-- Name: reviews reviews_deal_id_key; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.reviews
    ADD CONSTRAINT reviews_deal_id_key UNIQUE (deal_id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: service_requests service_requests_pkey; Type: CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.service_requests
    ADD CONSTRAINT service_requests_pkey PRIMARY KEY (id);


--
-- Name: idx_cat_proposals_status; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_cat_proposals_status ON directorio.category_proposals USING btree (status);


--
-- Name: idx_dir_ms_deal; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_dir_ms_deal ON directorio.deal_milestones USING btree (deal_id);


--
-- Name: idx_dir_msg_deal; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_dir_msg_deal ON directorio.messages USING btree (deal_id, created_at);


--
-- Name: idx_dir_pro_category; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_dir_pro_category ON directorio.professionals USING btree (category);


--
-- Name: idx_dir_pro_status; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_dir_pro_status ON directorio.professionals USING btree (status);


--
-- Name: idx_dir_pro_tier; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_dir_pro_tier ON directorio.professionals USING btree (tier);


--
-- Name: idx_prof_certs_pro; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_prof_certs_pro ON directorio.professional_certifications USING btree (professional_id);


--
-- Name: idx_prof_projects_pro; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_prof_projects_pro ON directorio.professional_projects USING btree (professional_id);


--
-- Name: idx_proposal_messages_proposal; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_proposal_messages_proposal ON directorio.proposal_messages USING btree (proposal_id, created_at);


--
-- Name: idx_req_pro; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_req_pro ON directorio.service_requests USING btree (professional_id, status);


--
-- Name: idx_req_tenant; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX idx_req_tenant ON directorio.service_requests USING btree (tenant_id, status);


--
-- Name: pro_appointments_booker_idx; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX pro_appointments_booker_idx ON directorio.pro_appointments USING btree (booker_user_id);


--
-- Name: pro_appointments_pro_idx; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX pro_appointments_pro_idx ON directorio.pro_appointments USING btree (professional_id, starts_at);


--
-- Name: pro_blocked_periods_pro_idx; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX pro_blocked_periods_pro_idx ON directorio.pro_blocked_periods USING btree (professional_id, starts_at);


--
-- Name: pro_services_pro_idx; Type: INDEX; Schema: directorio; Owner: -
--

CREATE INDEX pro_services_pro_idx ON directorio.pro_services USING btree (professional_id, sort, created_at);


--
-- Name: reviews_direct_unique; Type: INDEX; Schema: directorio; Owner: -
--

CREATE UNIQUE INDEX reviews_direct_unique ON directorio.reviews USING btree (professional_id, tenant_id) WHERE (deal_id IS NULL);


--
-- Name: category_proposals category_proposals_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.category_proposals
    ADD CONSTRAINT category_proposals_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: deal_milestones deal_milestones_deal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deal_milestones
    ADD CONSTRAINT deal_milestones_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES directorio.deals(id) ON DELETE CASCADE;


--
-- Name: deal_milestones deal_milestones_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deal_milestones
    ADD CONSTRAINT deal_milestones_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: deals deals_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id);


--
-- Name: deals deals_proposal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_proposal_id_fkey FOREIGN KEY (proposal_id) REFERENCES directorio.proposals(id);


--
-- Name: deals deals_request_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_request_id_fkey FOREIGN KEY (request_id) REFERENCES directorio.service_requests(id);


--
-- Name: deals deals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.deals
    ADD CONSTRAINT deals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: messages messages_deal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.messages
    ADD CONSTRAINT messages_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES directorio.deals(id) ON DELETE CASCADE;


--
-- Name: messages messages_sender_user_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.messages
    ADD CONSTRAINT messages_sender_user_id_fkey FOREIGN KEY (sender_user_id) REFERENCES auth.users(id);


--
-- Name: messages messages_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.messages
    ADD CONSTRAINT messages_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: portfolio_items portfolio_items_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.portfolio_items
    ADD CONSTRAINT portfolio_items_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: pro_agenda_settings pro_agenda_settings_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_agenda_settings
    ADD CONSTRAINT pro_agenda_settings_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: pro_appointments pro_appointments_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_appointments
    ADD CONSTRAINT pro_appointments_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: pro_appointments pro_appointments_service_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_appointments
    ADD CONSTRAINT pro_appointments_service_id_fkey FOREIGN KEY (service_id) REFERENCES directorio.pro_services(id) ON DELETE SET NULL;


--
-- Name: pro_blocked_periods pro_blocked_periods_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_blocked_periods
    ADD CONSTRAINT pro_blocked_periods_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: pro_invoices pro_invoices_deal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_invoices
    ADD CONSTRAINT pro_invoices_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES directorio.deals(id) ON DELETE CASCADE;


--
-- Name: pro_invoices pro_invoices_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_invoices
    ADD CONSTRAINT pro_invoices_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: pro_invoices pro_invoices_quote_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_invoices
    ADD CONSTRAINT pro_invoices_quote_id_fkey FOREIGN KEY (quote_id) REFERENCES directorio.pro_quotes(id) ON DELETE SET NULL;


--
-- Name: pro_quote_counters pro_quote_counters_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quote_counters
    ADD CONSTRAINT pro_quote_counters_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: pro_quotes pro_quotes_deal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quotes
    ADD CONSTRAINT pro_quotes_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES directorio.deals(id) ON DELETE CASCADE;


--
-- Name: pro_quotes pro_quotes_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quotes
    ADD CONSTRAINT pro_quotes_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: pro_quotes pro_quotes_proposal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_quotes
    ADD CONSTRAINT pro_quotes_proposal_id_fkey FOREIGN KEY (proposal_id) REFERENCES directorio.proposals(id) ON DELETE CASCADE;


--
-- Name: pro_services pro_services_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.pro_services
    ADD CONSTRAINT pro_services_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: professional_certifications professional_certifications_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professional_certifications
    ADD CONSTRAINT professional_certifications_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: professional_projects professional_projects_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professional_projects
    ADD CONSTRAINT professional_projects_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id) ON DELETE CASCADE;


--
-- Name: professionals professionals_category_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professionals
    ADD CONSTRAINT professionals_category_fkey FOREIGN KEY (category) REFERENCES directorio.categories(key);


--
-- Name: professionals professionals_user_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.professionals
    ADD CONSTRAINT professionals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: proposal_messages proposal_messages_proposal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposal_messages
    ADD CONSTRAINT proposal_messages_proposal_id_fkey FOREIGN KEY (proposal_id) REFERENCES directorio.proposals(id) ON DELETE CASCADE;


--
-- Name: proposal_messages proposal_messages_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposal_messages
    ADD CONSTRAINT proposal_messages_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: proposals proposals_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposals
    ADD CONSTRAINT proposals_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id);


--
-- Name: proposals proposals_request_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.proposals
    ADD CONSTRAINT proposals_request_id_fkey FOREIGN KEY (request_id) REFERENCES directorio.service_requests(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_deal_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.reviews
    ADD CONSTRAINT reviews_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES directorio.deals(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.reviews
    ADD CONSTRAINT reviews_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id);


--
-- Name: reviews reviews_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.reviews
    ADD CONSTRAINT reviews_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: service_requests service_requests_professional_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.service_requests
    ADD CONSTRAINT service_requests_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES directorio.professionals(user_id);


--
-- Name: service_requests service_requests_requester_user_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.service_requests
    ADD CONSTRAINT service_requests_requester_user_id_fkey FOREIGN KEY (requester_user_id) REFERENCES auth.users(id);


--
-- Name: service_requests service_requests_tenant_id_fkey; Type: FK CONSTRAINT; Schema: directorio; Owner: -
--

ALTER TABLE ONLY directorio.service_requests
    ADD CONSTRAINT service_requests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: categories; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: category_proposals; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.category_proposals ENABLE ROW LEVEL SECURITY;

--
-- Name: category_proposals catprop_pro_own; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY catprop_pro_own ON directorio.category_proposals FOR SELECT USING ((professional_id = auth.uid()));


--
-- Name: professional_certifications cert_pro_own; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY cert_pro_own ON directorio.professional_certifications FOR SELECT USING ((professional_id = auth.uid()));


--
-- Name: deal_milestones; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.deal_milestones ENABLE ROW LEVEL SECURITY;

--
-- Name: deals deal_parties; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY deal_parties ON directorio.deals FOR SELECT USING (((professional_id = auth.uid()) OR (tenant_id = public.current_tenant())));


--
-- Name: deals; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.deals ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: deal_milestones ms_parties_read; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY ms_parties_read ON directorio.deal_milestones FOR SELECT TO authenticated USING (((tenant_id = public.current_tenant()) OR (EXISTS ( SELECT 1
   FROM directorio.deals d
  WHERE ((d.id = deal_milestones.deal_id) AND (d.professional_id = auth.uid()))))));


--
-- Name: messages msg_parties_read; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY msg_parties_read ON directorio.messages FOR SELECT TO authenticated USING (((tenant_id = public.current_tenant()) OR (EXISTS ( SELECT 1
   FROM directorio.deals d
  WHERE ((d.id = messages.deal_id) AND (d.professional_id = auth.uid()))))));


--
-- Name: proposal_messages pmsg_parties_read; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pmsg_parties_read ON directorio.proposal_messages FOR SELECT USING (((tenant_id = public.current_tenant()) OR (professional_id = auth.uid())));


--
-- Name: portfolio_items; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.portfolio_items ENABLE ROW LEVEL SECURITY;

--
-- Name: portfolio_items portfolio_pro_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY portfolio_pro_self ON directorio.portfolio_items TO authenticated USING ((professional_id = auth.uid())) WITH CHECK ((professional_id = auth.uid()));


--
-- Name: pro_agenda_settings; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_agenda_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_agenda_settings pro_agenda_settings_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_agenda_settings_self ON directorio.pro_agenda_settings TO authenticated USING ((professional_id = auth.uid())) WITH CHECK ((professional_id = auth.uid()));


--
-- Name: pro_appointments; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_appointments ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_appointments pro_appointments_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_appointments_self ON directorio.pro_appointments FOR SELECT TO authenticated USING ((professional_id = auth.uid()));


--
-- Name: pro_blocked_periods; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_blocked_periods ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_blocked_periods pro_blocked_periods_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_blocked_periods_self ON directorio.pro_blocked_periods TO authenticated USING ((professional_id = auth.uid())) WITH CHECK ((professional_id = auth.uid()));


--
-- Name: pro_commission_rate; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_commission_rate ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_invoices; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_invoices ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_invoices pro_invoices_owner; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_invoices_owner ON directorio.pro_invoices USING ((professional_id = auth.uid())) WITH CHECK ((professional_id = auth.uid()));


--
-- Name: pro_quote_counters; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_quote_counters ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_quotes; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_quotes ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_quotes pro_quotes_owner; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_quotes_owner ON directorio.pro_quotes TO authenticated USING ((professional_id = auth.uid())) WITH CHECK ((professional_id = auth.uid()));


--
-- Name: professionals pro_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_self ON directorio.professionals USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));


--
-- Name: pro_services; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.pro_services ENABLE ROW LEVEL SECURITY;

--
-- Name: pro_services pro_services_self; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY pro_services_self ON directorio.pro_services FOR SELECT TO authenticated USING ((professional_id = auth.uid()));


--
-- Name: professional_certifications; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.professional_certifications ENABLE ROW LEVEL SECURITY;

--
-- Name: professional_projects; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.professional_projects ENABLE ROW LEVEL SECURITY;

--
-- Name: professionals; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.professionals ENABLE ROW LEVEL SECURITY;

--
-- Name: professional_projects proj_pro_own; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY proj_pro_own ON directorio.professional_projects FOR SELECT USING ((professional_id = auth.uid()));


--
-- Name: proposals prop_pro_own; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY prop_pro_own ON directorio.proposals FOR SELECT USING ((professional_id = auth.uid()));


--
-- Name: proposal_messages; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.proposal_messages ENABLE ROW LEVEL SECURITY;

--
-- Name: proposals; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.proposals ENABLE ROW LEVEL SECURITY;

--
-- Name: service_requests req_pro_inbox; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY req_pro_inbox ON directorio.service_requests FOR SELECT USING ((professional_id = auth.uid()));


--
-- Name: service_requests req_tenant_own; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY req_tenant_own ON directorio.service_requests FOR SELECT USING (((tenant_id = public.current_tenant()) OR (requester_user_id = auth.uid())));


--
-- Name: reviews; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.reviews ENABLE ROW LEVEL SECURITY;

--
-- Name: reviews reviews_parties_read; Type: POLICY; Schema: directorio; Owner: -
--

CREATE POLICY reviews_parties_read ON directorio.reviews FOR SELECT USING (((tenant_id = public.current_tenant()) OR (professional_id = auth.uid())));


--
-- Name: service_requests; Type: ROW SECURITY; Schema: directorio; Owner: -
--

ALTER TABLE directorio.service_requests ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA directorio; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA directorio TO authenticated;
GRANT USAGE ON SCHEMA directorio TO service_role;


--
-- Name: FUNCTION pro_create_invoice_from_deal(_deal_id uuid); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_create_invoice_from_deal(_deal_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_create_invoice_from_deal(_deal_id uuid) TO authenticated;


--
-- Name: FUNCTION pro_get_quote_style(); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_get_quote_style() FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_get_quote_style() TO authenticated;


--
-- Name: FUNCTION pro_list_invoices(); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_list_invoices() FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_list_invoices() TO authenticated;


--
-- Name: FUNCTION pro_list_quotes(); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_list_quotes() FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_list_quotes() TO authenticated;


--
-- Name: FUNCTION pro_save_quote(_proposal_id uuid, _payload jsonb, _status text); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text) FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text) TO authenticated;


--
-- Name: FUNCTION pro_save_quote_style(_primary text, _accent text, _logo text); Type: ACL; Schema: directorio; Owner: -
--

REVOKE ALL ON FUNCTION directorio.pro_save_quote_style(_primary text, _accent text, _logo text) FROM PUBLIC;
GRANT ALL ON FUNCTION directorio.pro_save_quote_style(_primary text, _accent text, _logo text) TO authenticated;


--
-- PostgreSQL database dump complete
--

\unrestrict jXYmGU8poUS3TzLblohgNhdCu7LHy9pGWZwVOAXa1lIafI2f1sLXqAAK2ATUUSX


--
-- Wrappers public del Directorio (exponen las RPC de directorio al Data API)
--

CREATE OR REPLACE FUNCTION public._directorio_send_due_reminders(p_max integer DEFAULT 25)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public, extensions'
AS $function$
declare
  r record; _key text; _from text := 'NÚCLEO <noreply@raisen.agency>';
  _subj text := 'Recordatorio de tu cita · NÚCLEO'; _html text; _when text;
  _status int; _sent int := 0; _any boolean;
begin
  select decrypted_secret into _key from vault.decrypted_secrets where name = 'resend_api_key';
  if _key is null then raise warning '_directorio_send_due_reminders: falta resend_api_key'; return 0; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  for r in
    select pa.id, pa.title, pa.starts_at, pa.client_email, pa.meeting_link,
           p.display_name as pro_name, u.email as pro_email, coalesce(pas.timezone,'America/Puerto_Rico') as tz
    from directorio.pro_appointments pa
    join directorio.professionals p on p.user_id = pa.professional_id
    left join auth.users u on u.id = pa.professional_id
    left join directorio.pro_agenda_settings pas on pas.professional_id = pa.professional_id
    where pa.reminder_sent_at is null
      and pa.status in ('agendada','confirmada')
      and pa.starts_at > now() and pa.starts_at <= now() + interval '24 hours'
    order by pa.starts_at asc limit p_max
  loop
    _when := to_char(r.starts_at at time zone r.tz, 'DD/MM/YYYY HH12:MI AM');
    _html := '<div style="font-family:system-ui,Arial,sans-serif;max-width:480px;margin:auto;color:#111">'
      || '<p style="font-weight:700;font-size:18px;letter-spacing:.04em">NÚCLEO</p>'
      || '<p>Te recordamos tu cita:</p>'
      || '<p style="font-size:16px"><b>' || coalesce(r.title,'Cita') || '</b><br>' || _when || '</p>'
      || '<p style="color:#555">Profesional: ' || coalesce(r.pro_name,'') || '</p>'
      || case when coalesce(btrim(r.meeting_link),'') <> ''
              then '<p><a href="' || r.meeting_link || '" style="color:#2563eb">Unirse a la reunión</a></p>' else '' end
      || '</div>';
    _any := false;
    if coalesce(btrim(r.client_email),'') <> '' then
      begin
        select status into _status from http(('POST','https://api.resend.com/emails',
          array[http_header('Authorization','Bearer '||_key)], 'application/json',
          jsonb_build_object('from',_from,'to',r.client_email,'subject',_subj,'html',_html)::text)::http_request);
        if _status between 200 and 299 then _any := true; end if;
      exception when others then raise warning 'reminder client email fallo apt=% msg=%', r.id, sqlerrm; end;
    end if;
    if coalesce(btrim(r.pro_email),'') <> '' then
      begin
        select status into _status from http(('POST','https://api.resend.com/emails',
          array[http_header('Authorization','Bearer '||_key)], 'application/json',
          jsonb_build_object('from',_from,'to',r.pro_email,'subject',_subj,'html',_html)::text)::http_request);
        if _status between 200 and 299 then _any := true; end if;
      exception when others then raise warning 'reminder pro email fallo apt=% msg=%', r.id, sqlerrm; end;
    end if;
    if _any then update directorio.pro_appointments set reminder_sent_at = now() where id = r.id; _sent := _sent + 1; end if;
  end loop;
  return _sent;
exception when others then raise warning '_directorio_send_due_reminders EXCEPTION %', sqlerrm; return _sent;
end $function$
;
revoke all on function public._directorio_send_due_reminders(p_max integer) from public;

CREATE OR REPLACE FUNCTION public._public_list_directorio_categories()
 RETURNS SETOF directorio.categories
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select * from directorio.categories where active = true order by sort_order, key;
$function$
;
revoke all on function public._public_list_directorio_categories() from public;
grant execute on function public._public_list_directorio_categories() to anon;
grant execute on function public._public_list_directorio_categories() to authenticated;

CREATE OR REPLACE FUNCTION public._public_list_professional_certifications(_slug text)
 RETURNS TABLE(id uuid, name text, issuer text, verified boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select c.id, c.name, c.issuer, c.verified
  from directorio.professional_certifications c
  join directorio.professionals pr on pr.user_id = c.professional_id
  where pr.slug = _slug and pr.status = 'active'
  order by c.created_at desc
  limit 50;
$function$
;
revoke all on function public._public_list_professional_certifications(_slug text) from public;
grant execute on function public._public_list_professional_certifications(_slug text) to anon;
grant execute on function public._public_list_professional_certifications(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_list_professional_portfolio(_slug text)
 RETURNS TABLE(id uuid, media_url text, media_type text, title text, taken_on date, description text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select pi.id, pi.media_url, pi.media_type, pi.title, pi.taken_on, pi.description
  from directorio.portfolio_items pi
  join directorio.professionals p on p.user_id = pi.professional_id
  where p.slug = _slug and p.status = 'active'
  order by pi.sort, pi.created_at desc
  limit 60;
$function$
;
revoke all on function public._public_list_professional_portfolio(_slug text) from public;
grant execute on function public._public_list_professional_portfolio(_slug text) to anon;
grant execute on function public._public_list_professional_portfolio(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_list_professional_projects(_slug text)
 RETURNS TABLE(id uuid, name text, year integer, rating integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select p.id, p.name, p.year, p.rating
  from directorio.professional_projects p
  join directorio.professionals pr on pr.user_id = p.professional_id
  where pr.slug = _slug and pr.status = 'active'
  order by p.year desc nulls last, p.created_at desc
  limit 50;
$function$
;
revoke all on function public._public_list_professional_projects(_slug text) from public;
grant execute on function public._public_list_professional_projects(_slug text) to anon;
grant execute on function public._public_list_professional_projects(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_list_professional_reviews(_slug text)
 RETURNS TABLE(rating integer, comment text, created_at timestamp with time zone, reviewer_name text, reviewer_logo text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select r.rating::int, r.comment, r.created_at,
         coalesce(t.display_name, t.legal_name) as reviewer_name,
         tt.logo_url as reviewer_logo
  from directorio.reviews r
  join directorio.professionals p on p.user_id = r.professional_id
  join public.tenants t on t.id = r.tenant_id
  left join public.tenant_themes tt on tt.tenant_id = r.tenant_id
  where p.slug = _slug and p.status = 'active' and r.is_public = true
  order by r.created_at desc
  limit 50;
$function$
;
revoke all on function public._public_list_professional_reviews(_slug text) from public;
grant execute on function public._public_list_professional_reviews(_slug text) to anon;
grant execute on function public._public_list_professional_reviews(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_list_professionals(_category text DEFAULT NULL::text)
 RETURNS SETOF directorio.professionals_public
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select * from directorio.professionals_public
  where (_category is null or category = _category)
  order by tier desc, rating_avg desc;
$function$
;
revoke all on function public._public_list_professionals(_category text) from public;
grant execute on function public._public_list_professionals(_category text) to anon;
grant execute on function public._public_list_professionals(_category text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_pro_booking(_slug text)
 RETURNS TABLE(timezone text, buffer_minutes integer, weekly_schedule jsonb, services jsonb)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select coalesce(pas.timezone, 'America/Puerto_Rico'),
         coalesce(pas.buffer_minutes, 15),
         coalesce(pas.weekly_schedule, '{}'::jsonb),
         coalesce((
           select jsonb_agg(jsonb_build_object(
             'id', ps.id, 'name', ps.name, 'duration_minutes', ps.duration_minutes,
             'reserve_type', ps.reserve_type, 'reserve_price', ps.reserve_price)
             order by ps.sort, ps.created_at)
           from directorio.pro_services ps where ps.professional_id = p.user_id), '[]'::jsonb)
  from directorio.professionals p
  left join directorio.pro_agenda_settings pas on pas.professional_id = p.user_id
  where p.slug = _slug and p.status = 'active';
$function$
;
revoke all on function public._public_pro_booking(_slug text) from public;
grant execute on function public._public_pro_booking(_slug text) to anon;
grant execute on function public._public_pro_booking(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public._public_pro_busy(_slug text, _from timestamp with time zone, _to timestamp with time zone)
 RETURNS TABLE(starts_at timestamp with time zone, ends_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select bp.starts_at, bp.ends_at
  from directorio.pro_blocked_periods bp
  join directorio.professionals p on p.user_id = bp.professional_id
  where p.slug = _slug and p.status = 'active' and bp.starts_at < _to and bp.ends_at > _from
  union all
  select pa.starts_at, pa.ends_at
  from directorio.pro_appointments pa
  join directorio.professionals p on p.user_id = pa.professional_id
  where p.slug = _slug and p.status = 'active' and pa.status <> 'cancelada'
    and pa.starts_at < _to and pa.ends_at > _from;
$function$
;
revoke all on function public._public_pro_busy(_slug text, _from timestamp with time zone, _to timestamp with time zone) from public;
grant execute on function public._public_pro_busy(_slug text, _from timestamp with time zone, _to timestamp with time zone) to anon;
grant execute on function public._public_pro_busy(_slug text, _from timestamp with time zone, _to timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION public._public_professional_whatsapp(_slug text)
 RETURNS text
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select p.whatsapp from directorio.professionals p
  where p.slug = _slug and p.status = 'active' and p.whatsapp_public = true and p.whatsapp is not null
  limit 1;
$function$
;
revoke all on function public._public_professional_whatsapp(_slug text) from public;
grant execute on function public._public_professional_whatsapp(_slug text) to anon;
grant execute on function public._public_professional_whatsapp(_slug text) to authenticated;

CREATE OR REPLACE FUNCTION public.accept_proposal(_proposal_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _t uuid := public.current_tenant(); _rid uuid; _pro uuid; _price numeric; _deal uuid;
BEGIN
  IF _t IS NULL THEN RAISE EXCEPTION 'unauthorized'; END IF;
  SELECT pr.request_id, pr.professional_id, pr.price_amount INTO _rid, _pro, _price
  FROM directorio.proposals pr JOIN directorio.service_requests r ON r.id = pr.request_id
  WHERE pr.id = _proposal_id AND r.tenant_id = _t AND r.status IN ('new','viewed','proposed');
  IF _rid IS NULL THEN RAISE EXCEPTION 'proposal_not_acceptable'; END IF;
  INSERT INTO directorio.deals(request_id, proposal_id, tenant_id, professional_id, agreed_price)
    VALUES (_rid, _proposal_id, _t, _pro, _price) RETURNING id INTO _deal;
  UPDATE directorio.proposals SET status = 'accepted' WHERE id = _proposal_id;
  UPDATE directorio.proposals SET status = 'declined' WHERE request_id = _rid AND id <> _proposal_id AND status = 'sent';
  UPDATE directorio.service_requests SET status = 'awarded' WHERE id = _rid;
  RETURN _deal;
END; $function$
;
revoke all on function public.accept_proposal(_proposal_id uuid) from public;
grant execute on function public.accept_proposal(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.add_deal_milestone(_deal_id uuid, _name text, _due_date date)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid(); _tenant uuid; _pro uuid; _id uuid;
begin
  select tenant_id, professional_id into _tenant, _pro from directorio.deals where id = _deal_id;
  if _tenant is null then raise exception 'deal_not_found'; end if;
  if not (_tenant = public.current_tenant() or _pro = _uid) then raise exception 'forbidden'; end if;
  if coalesce(length(btrim(_name)), 0) < 1 then raise exception 'empty_name'; end if;
  insert into directorio.deal_milestones (deal_id, tenant_id, name, due_date)
  values (_deal_id, _tenant, btrim(_name), _due_date) returning id into _id;
  return _id;
end; $function$
;
revoke all on function public.add_deal_milestone(_deal_id uuid, _name text, _due_date date) from public;
grant execute on function public.add_deal_milestone(_deal_id uuid, _name text, _due_date date) to authenticated;

CREATE OR REPLACE FUNCTION public.admin_approve_category_proposal(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _label text; _key text;
begin
  if not public.is_superadmin() then return 'forbidden'; end if;
  select label into _label from directorio.category_proposals where id = _id and status = 'pending';
  if _label is null then return 'not_found'; end if;
  _key := trim(both '_' from regexp_replace(lower(btrim(_label)), '[^a-z0-9]+', '_', 'g'));
  if _key = '' then _key := 'otros'; end if;
  insert into directorio.categories (key, label_es, label_en, icon, license_board, sort_order, active)
  values (_key, _label, _label, 'briefcase', '', 999, true)
  on conflict (key) do update set active = true;
  update directorio.category_proposals set status = 'approved' where id = _id;
  return 'ok';
end;
$function$
;
revoke all on function public.admin_approve_category_proposal(_id uuid) from public;
grant execute on function public.admin_approve_category_proposal(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_category_proposals()
 RETURNS TABLE(id uuid, label text, professional_name text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select cp.id, cp.label, coalesce(pf.display_name, ''), cp.created_at
  from directorio.category_proposals cp
  left join directorio.professionals pf on pf.user_id = cp.professional_id
  where cp.status = 'pending' and public.is_superadmin()
  order by cp.created_at desc;
$function$
;
revoke all on function public.admin_list_category_proposals() from public;
grant execute on function public.admin_list_category_proposals() to authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_commission_rates()
 RETURNS TABLE(plan_key text, label text, pct numeric, active boolean, updated_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select * from directorio.admin_list_commission_rates();
$function$
;
revoke all on function public.admin_list_commission_rates() from public;
grant execute on function public.admin_list_commission_rates() to authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_professionals(_status text DEFAULT 'pending'::text)
 RETURNS TABLE(user_id uuid, slug text, display_name text, category text, specialty text, services text[], license_number text, license_board text, years_experience integer, rate_display text, coverage_zone text, bio text, status text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'directorio', 'public', 'extensions'
AS $function$
begin
  if not public.is_superadmin() then raise exception 'forbidden'; end if;
  return query
    select p.user_id, p.slug, p.display_name, p.category, p.specialty, p.services,
      p.license_number, p.license_board, p.years_experience, p.rate_display,
      p.coverage_zone, p.bio, p.status, p.created_at
    from directorio.professionals p
    where _status is null or p.status = _status
    order by p.created_at asc;
end $function$
;
revoke all on function public.admin_list_professionals(_status text) from public;
grant execute on function public.admin_list_professionals(_status text) to authenticated;

CREATE OR REPLACE FUNCTION public.admin_reject_category_proposal(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  if not public.is_superadmin() then return 'forbidden'; end if;
  update directorio.category_proposals set status = 'rejected' where id = _id and status = 'pending';
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.admin_reject_category_proposal(_id uuid) from public;
grant execute on function public.admin_reject_category_proposal(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_commission_rate(_plan_key text, _label text, _pct numeric, _active boolean)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select directorio.admin_set_commission_rate(_plan_key, _label, _pct, _active);
$function$
;
revoke all on function public.admin_set_commission_rate(_plan_key text, _label text, _pct numeric, _active boolean) from public;
grant execute on function public.admin_set_commission_rate(_plan_key text, _label text, _pct numeric, _active boolean) to authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_professional_status(_user_id uuid, _status text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'directorio', 'public', 'extensions'
AS $function$
begin
  if not public.is_superadmin() then raise exception 'forbidden'; end if;
  if _status not in ('pending','active','paused','rejected','suspended') then
    raise exception 'invalid_status'; end if;
  update directorio.professionals
     set status = _status,
         license_verified = (license_verified or _status = 'active'),
         updated_at = now()
   where user_id = _user_id;
  if not found then raise exception 'not_found'; end if;
  return _status;
end $function$
;
revoke all on function public.admin_set_professional_status(_user_id uuid, _status text) from public;
grant execute on function public.admin_set_professional_status(_user_id uuid, _status text) to authenticated;

CREATE OR REPLACE FUNCTION public.apply_to_opportunity(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _pro uuid; _cat text; _ok boolean;
BEGIN
  _pro := auth.uid();
  IF _pro IS NULL THEN RETURN 'forbidden'; END IF;
  SELECT category INTO _cat FROM directorio.professionals WHERE user_id = _pro AND status = 'active';
  IF _cat IS NULL THEN RETURN 'no_profile'; END IF;
  IF length(btrim(coalesce(_scope,''))) < 10 THEN RETURN 'scope_short'; END IF;
  SELECT true INTO _ok FROM directorio.service_requests
    WHERE id = _request_id AND is_open = true AND status IN ('new','viewed')
      AND category = _cat AND (expires_at IS NULL OR expires_at > now());
  IF _ok IS NULL THEN RETURN 'not_available'; END IF;
  INSERT INTO directorio.proposals (request_id, professional_id, scope, price_amount, price_note, estimated_days)
    VALUES (_request_id, _pro, btrim(_scope), _price_amount, nullif(btrim(coalesce(_price_note,'')),''), _estimated_days)
    ON CONFLICT (request_id, professional_id) DO NOTHING;
  IF NOT FOUND THEN RETURN 'already_applied'; END IF;
  RETURN 'ok';
END; $function$
;
revoke all on function public.apply_to_opportunity(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer) from public;
grant execute on function public.apply_to_opportunity(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer) to authenticated;

CREATE OR REPLACE FUNCTION public.book_appointment(_slug text, _service_id uuid, _starts_at timestamp with time zone, _client_name text, _client_phone text, _client_email text, _notes text, _meeting_link text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _pid uuid; _dur int; _title text; _ends timestamptz;
begin
  select user_id into _pid from directorio.professionals where slug = _slug and status = 'active';
  if _pid is null then return 'not_found'; end if;
  select duration_minutes, name into _dur, _title
  from directorio.pro_services where id = _service_id and professional_id = _pid;
  if _dur is null then return 'bad_service'; end if;
  if _starts_at is null then return 'bad_range'; end if;
  _ends := _starts_at + make_interval(mins => greatest(_dur, 5));
  if exists (
    select 1 from directorio.pro_appointments pa
    where pa.professional_id = _pid and pa.status <> 'cancelada'
      and _starts_at < pa.ends_at and pa.starts_at < _ends
  ) then return 'conflict'; end if;
  if exists (
    select 1 from directorio.pro_blocked_periods bp
    where bp.professional_id = _pid and _starts_at < bp.ends_at and bp.starts_at < _ends
  ) then return 'blocked'; end if;
  insert into directorio.pro_appointments(professional_id, service_id, title, client_name, client_phone, client_email, starts_at, ends_at, status, notes, meeting_link, booked_by, booker_user_id)
  values (_pid, _service_id, _title, coalesce(nullif(btrim(_client_name), ''), 'Cliente'),
          _client_phone, _client_email, _starts_at, _ends, 'agendada', _notes, nullif(btrim(_meeting_link),''), 'client', auth.uid());
  return 'ok';
end;
$function$
;
revoke all on function public.book_appointment(_slug text, _service_id uuid, _starts_at timestamp with time zone, _client_name text, _client_phone text, _client_email text, _notes text, _meeting_link text) from public;
grant execute on function public.book_appointment(_slug text, _service_id uuid, _starts_at timestamp with time zone, _client_name text, _client_phone text, _client_email text, _notes text, _meeting_link text) to authenticated;

CREATE OR REPLACE FUNCTION public.confirm_deal_completed(_deal_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _tid uuid; _stage text;
BEGIN
  SELECT tenant_id, stage INTO _tid, _stage FROM directorio.deals WHERE id = _deal_id;
  IF _tid IS NULL THEN RETURN 'not_found'; END IF;
  IF _tid <> public.current_tenant() THEN RETURN 'forbidden'; END IF;
  IF _stage <> 'delivered' THEN RETURN 'bad_stage'; END IF;
  UPDATE directorio.deals SET stage = 'completed', completed_at = now() WHERE id = _deal_id;
  RETURN 'ok';
END; $function$
;
revoke all on function public.confirm_deal_completed(_deal_id uuid) from public;
grant execute on function public.confirm_deal_completed(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.create_opportunity(_category text, _service_type text, _detail text, _urgency text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _tid uuid;
BEGIN
  _tid := public.current_tenant();
  IF _tid IS NULL THEN RETURN 'forbidden'; END IF;
  IF NOT EXISTS (SELECT 1 FROM directorio.categories WHERE key = _category) THEN RETURN 'bad_category'; END IF;
  IF btrim(coalesce(_service_type,'')) = '' THEN RETURN 'empty_type'; END IF;
  IF length(btrim(coalesce(_detail,''))) < 10 THEN RETURN 'detail_short'; END IF;
  IF _urgency NOT IN ('baja','normal','alta') THEN _urgency := 'normal'; END IF;
  INSERT INTO directorio.service_requests
    (tenant_id, requester_user_id, professional_id, is_open, category, service_type, detail, urgency)
    VALUES (_tid, auth.uid(), NULL, true, _category, btrim(_service_type), btrim(_detail), _urgency);
  RETURN 'ok';
END; $function$
;
revoke all on function public.create_opportunity(_category text, _service_type text, _detail text, _urgency text) from public;
grant execute on function public.create_opportunity(_category text, _service_type text, _detail text, _urgency text) to authenticated;

CREATE OR REPLACE FUNCTION public.create_proposal(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _pro uuid := auth.uid();
BEGIN
  IF _pro IS NULL THEN RAISE EXCEPTION 'unauthorized'; END IF;
  IF coalesce(trim(_scope),'') = '' THEN RAISE EXCEPTION 'scope_required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM directorio.service_requests
    WHERE id = _request_id AND professional_id = _pro AND status IN ('new','viewed'))
  THEN RAISE EXCEPTION 'request_not_open'; END IF;
  INSERT INTO directorio.proposals(request_id, professional_id, scope, price_amount, price_note, estimated_days)
  VALUES (_request_id, _pro, _scope, _price_amount, _price_note, _estimated_days);
  UPDATE directorio.service_requests SET status = 'proposed' WHERE id = _request_id;
END; $function$
;
revoke all on function public.create_proposal(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer) from public;
grant execute on function public.create_proposal(_request_id uuid, _scope text, _price_amount numeric, _price_note text, _estimated_days integer) to authenticated;

CREATE OR REPLACE FUNCTION public.create_service_request(_slug text, _service_type text, _detail text, _contact_phone text, _urgency text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _pro uuid; _cat text; _tenant uuid; _id uuid;
BEGIN
  _tenant := public.current_tenant();
  IF _tenant IS NULL THEN RAISE EXCEPTION 'no_tenant'; END IF;
  SELECT user_id, category INTO _pro, _cat
    FROM directorio.professionals WHERE slug = _slug AND status = 'active';
  IF _pro IS NULL THEN RAISE EXCEPTION 'professional_not_found'; END IF;
  IF coalesce(btrim(_service_type),'') = '' OR length(btrim(_detail)) < 10 THEN
    RAISE EXCEPTION 'invalid_input';
  END IF;
  INSERT INTO directorio.service_requests
    (tenant_id, requester_user_id, professional_id, category, service_type, detail, contact_phone, urgency)
  VALUES (_tenant, auth.uid(), _pro, _cat, btrim(_service_type), btrim(_detail),
          nullif(btrim(_contact_phone),''), coalesce(_urgency,'normal'))
  RETURNING id INTO _id;
  RETURN _id;
END $function$
;
revoke all on function public.create_service_request(_slug text, _service_type text, _detail text, _contact_phone text, _urgency text) from public;
grant execute on function public.create_service_request(_slug text, _service_type text, _detail text, _contact_phone text, _urgency text) to authenticated;

CREATE OR REPLACE FUNCTION public.decline_proposal(_proposal_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _ten uuid;
begin
  select sr.tenant_id into _ten
  from directorio.proposals p
  join directorio.service_requests sr on sr.id = p.request_id
  where p.id = _proposal_id;
  if _ten is null then return 'not_found'; end if;
  if public.current_tenant() <> _ten then return 'forbidden'; end if;
  update directorio.proposals set status = 'declined'
   where id = _proposal_id and status <> 'accepted';
  return 'ok';
end; $function$
;
revoke all on function public.decline_proposal(_proposal_id uuid) from public;
grant execute on function public.decline_proposal(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_deal(_deal_id uuid)
 RETURNS TABLE(id uuid, stage text, agreed_price numeric, awarded_at timestamp with time zone, completed_at timestamp with time zone, grants_gl_access boolean, service_type text, detail text, category text, scope text, price_note text, estimated_days integer, professional_name text, professional_slug text, tenant_name text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select d.id, d.stage, d.agreed_price, d.awarded_at, d.completed_at, d.grants_gl_access,
         sr.service_type, sr.detail, sr.category,
         pp.scope, pp.price_note, pp.estimated_days,
         pr.display_name, pr.slug, coalesce(t.display_name, t.legal_name)
  from directorio.deals d
  join directorio.service_requests sr on sr.id = d.request_id
  join directorio.proposals pp on pp.id = d.proposal_id
  join directorio.professionals pr on pr.user_id = d.professional_id
  join public.tenants t on t.id = d.tenant_id
  where d.id = _deal_id
    and (d.tenant_id = public.current_tenant() or d.professional_id = auth.uid());
$function$
;
revoke all on function public.get_deal(_deal_id uuid) from public;
grant execute on function public.get_deal(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_deal_review(_deal_id uuid)
 RETURNS TABLE(rating integer, comment text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT r.rating, r.comment, r.created_at
  FROM directorio.reviews r
  JOIN directorio.deals d ON d.id = r.deal_id
  WHERE r.deal_id = _deal_id
    AND (d.tenant_id = public.current_tenant() OR d.professional_id = auth.uid());
$function$
;
revoke all on function public.get_deal_review(_deal_id uuid) from public;
grant execute on function public.get_deal_review(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_availability()
 RETURNS TABLE(status text, note text, hours text[])
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select availability_status, availability_note, availability_hours
  from directorio.professionals where user_id = auth.uid();
$function$
;
revoke all on function public.get_my_availability() from public;
grant execute on function public.get_my_availability() to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_professional()
 RETURNS TABLE(slug text, display_name text, category text, specialty text, status text, license_verified boolean, tier text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'directorio', 'public', 'extensions'
AS $function$
  select slug, display_name, category, specialty, status, license_verified, tier
  from directorio.professionals where user_id = auth.uid();
$function$
;
revoke all on function public.get_my_professional() from public;
grant execute on function public.get_my_professional() to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_professional_edit()
 RETURNS TABLE(display_name text, category text, specialty text, services text[], license_number text, license_board text, years_experience integer, rate_display text, coverage_zone text, bio text, tax_id text, coverage_zones text[])
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select display_name, category, specialty, services, license_number, license_board,
         years_experience, rate_display, coverage_zone, bio, tax_id, coverage_zones
  from directorio.professionals where user_id = auth.uid();
$function$
;
revoke all on function public.get_my_professional_edit() from public;
grant execute on function public.get_my_professional_edit() to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_proposal_id(_request_id uuid)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id from directorio.proposals
  where request_id = _request_id and professional_id = auth.uid()
  limit 1;
$function$
;
revoke all on function public.get_my_proposal_id(_request_id uuid) from public;
grant execute on function public.get_my_proposal_id(_request_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_rate()
 RETURNS TABLE(rate_min numeric, rate_max numeric)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select rate_min, rate_max from directorio.professionals where user_id = auth.uid();
$function$
;
revoke all on function public.get_my_rate() from public;
grant execute on function public.get_my_rate() to authenticated;

CREATE OR REPLACE FUNCTION public.get_my_whatsapp()
 RETURNS TABLE(whatsapp text, whatsapp_public boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select whatsapp, whatsapp_public from directorio.professionals where user_id = auth.uid();
$function$
;
revoke all on function public.get_my_whatsapp() from public;
grant execute on function public.get_my_whatsapp() to authenticated;

CREATE OR REPLACE FUNCTION public.is_deal_party_path(_name text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM directorio.deals d
    WHERE d.id::text = (storage.foldername(_name))[1]
      AND (d.professional_id = auth.uid() OR d.tenant_id = public.current_tenant())
  );
$function$
;
revoke all on function public.is_deal_party_path(_name text) from public;
grant execute on function public.is_deal_party_path(_name text) to authenticated;

CREATE OR REPLACE FUNCTION public.list_deal_messages(_deal_id uuid)
 RETURNS TABLE(id uuid, body text, created_at timestamp with time zone, mine boolean, attachment_path text, attachment_name text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT m.id, m.body, m.created_at, (m.sender_user_id = auth.uid()), m.attachment_path, m.attachment_name
  FROM directorio.messages m
  JOIN directorio.deals d ON d.id = m.deal_id
  WHERE m.deal_id = _deal_id
    AND (d.tenant_id = public.current_tenant() OR d.professional_id = auth.uid())
  ORDER BY m.created_at ASC;
$function$
;
revoke all on function public.list_deal_messages(_deal_id uuid) from public;
grant execute on function public.list_deal_messages(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.list_deal_milestones(_deal_id uuid)
 RETURNS TABLE(id uuid, name text, due_date date, status text, completed_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select m.id, m.name, m.due_date, m.status, m.completed_at
  from directorio.deal_milestones m
  join directorio.deals d on d.id = m.deal_id
  where m.deal_id = _deal_id
    and (d.tenant_id = public.current_tenant() or d.professional_id = auth.uid())
  order by m.due_date asc nulls last, m.created_at asc;
$function$
;
revoke all on function public.list_deal_milestones(_deal_id uuid) from public;
grant execute on function public.list_deal_milestones(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.list_my_deals()
 RETURNS TABLE(id uuid, stage text, agreed_price numeric, awarded_at timestamp with time zone, service_type text, professional_name text, professional_slug text, tenant_name text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select d.id, d.stage, d.agreed_price, d.awarded_at,
         sr.service_type, pr.display_name, pr.slug,
         coalesce(t.display_name, t.legal_name)
  from directorio.deals d
  join directorio.service_requests sr on sr.id = d.request_id
  join directorio.professionals pr on pr.user_id = d.professional_id
  join public.tenants t on t.id = d.tenant_id
  where d.tenant_id = public.current_tenant() or d.professional_id = auth.uid()
  order by d.awarded_at desc;
$function$
;
revoke all on function public.list_my_deals() from public;
grant execute on function public.list_my_deals() to authenticated;

CREATE OR REPLACE FUNCTION public.list_proposal_messages(_proposal_id uuid)
 RETURNS TABLE(id uuid, body text, created_at timestamp with time zone, mine boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select pm.id, pm.body, pm.created_at, (pm.sender_user_id = auth.uid()) as mine
  from directorio.proposal_messages pm
  where pm.proposal_id = _proposal_id
    and (pm.tenant_id = public.current_tenant() or pm.professional_id = auth.uid())
  order by pm.created_at asc;
$function$
;
revoke all on function public.list_proposal_messages(_proposal_id uuid) from public;
grant execute on function public.list_proposal_messages(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.mark_deal_delivered(_deal_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _pro uuid; _stage text;
BEGIN
  SELECT professional_id, stage INTO _pro, _stage FROM directorio.deals WHERE id = _deal_id;
  IF _pro IS NULL THEN RETURN 'not_found'; END IF;
  IF _pro <> auth.uid() THEN RETURN 'forbidden'; END IF;
  IF _stage NOT IN ('awarded','in_progress') THEN RETURN 'bad_stage'; END IF;
  UPDATE directorio.deals SET stage = 'delivered' WHERE id = _deal_id;
  RETURN 'ok';
END; $function$
;
revoke all on function public.mark_deal_delivered(_deal_id uuid) from public;
grant execute on function public.mark_deal_delivered(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.my_directorio_bookings()
 RETURNS TABLE(id uuid, pro_name text, pro_slug text, pro_avatar text, service_name text, starts_at timestamp with time zone, ends_at timestamp with time zone, status text, meeting_link text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select pa.id, pr.display_name, pr.slug, pr.avatar_url,
         ps.name, pa.starts_at, pa.ends_at, pa.status, pa.meeting_link
  from directorio.pro_appointments pa
  join directorio.professionals pr on pr.user_id = pa.professional_id
  left join directorio.pro_services ps on ps.id = pa.service_id
  where pa.booker_user_id = auth.uid()
  order by pa.starts_at desc;
$function$
;
revoke all on function public.my_directorio_bookings() from public;
grant execute on function public.my_directorio_bookings() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_add_blocked_period(_starts_at timestamp with time zone, _ends_at timestamp with time zone, _reason text, _is_full_day boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _uid uuid;
BEGIN
  _uid := auth.uid();
  IF _uid IS NULL THEN RETURN 'no_session'; END IF;
  IF _ends_at <= _starts_at THEN RETURN 'bad_range'; END IF;
  INSERT INTO directorio.pro_blocked_periods (professional_id, starts_at, ends_at, reason, is_full_day)
    VALUES (_uid, _starts_at, _ends_at, nullif(btrim(_reason),''), coalesce(_is_full_day,false));
  RETURN 'ok';
END; $function$
;
revoke all on function public.pro_add_blocked_period(_starts_at timestamp with time zone, _ends_at timestamp with time zone, _reason text, _is_full_day boolean) from public;
grant execute on function public.pro_add_blocked_period(_starts_at timestamp with time zone, _ends_at timestamp with time zone, _reason text, _is_full_day boolean) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_add_certification(_name text, _issuer text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals
                 where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_name), '') = '' then
    return 'empty_name';
  end if;
  insert into directorio.professional_certifications (professional_id, name, issuer, verified)
  values (_uid, btrim(_name), nullif(btrim(coalesce(_issuer, '')), ''), false);
  return 'ok';
end;
$function$
;
revoke all on function public.pro_add_certification(_name text, _issuer text) from public;
grant execute on function public.pro_add_certification(_name text, _issuer text) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_add_portfolio_item(_media_url text, _media_type text, _title text, _taken_on date, _description text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _uid uuid;
BEGIN
  _uid := auth.uid();
  IF _uid IS NULL THEN RETURN 'no_session'; END IF;
  IF _media_type NOT IN ('photo','video') THEN RETURN 'bad_type'; END IF;
  IF coalesce(btrim(_media_url),'') = '' THEN RETURN 'bad_url'; END IF;
  INSERT INTO directorio.portfolio_items (professional_id, media_url, media_type, title, taken_on, description)
    VALUES (_uid, _media_url, _media_type, nullif(btrim(_title),''), _taken_on, nullif(btrim(_description),''));
  RETURN 'ok';
END; $function$
;
revoke all on function public.pro_add_portfolio_item(_media_url text, _media_type text, _title text, _taken_on date, _description text) from public;
grant execute on function public.pro_add_portfolio_item(_media_url text, _media_type text, _title text, _taken_on date, _description text) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_add_project(_name text, _year integer, _rating integer)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals
                 where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_name), '') = '' then
    return 'empty_name';
  end if;
  insert into directorio.professional_projects (professional_id, name, year, rating)
  values (_uid, btrim(_name), _year, greatest(1, least(5, coalesce(_rating, 5))));
  return 'ok';
end;
$function$
;
revoke all on function public.pro_add_project(_name text, _year integer, _rating integer) from public;
grant execute on function public.pro_add_project(_name text, _year integer, _rating integer) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_name), '') = '' then return 'empty_name'; end if;
  if coalesce(_reserve_type, '') not in ('none','free','deposit','full') then return 'bad_type'; end if;
  insert into directorio.pro_services(professional_id, name, duration_minutes, reserve_type, reserve_price)
  values (_uid, btrim(_name), greatest(coalesce(_duration_minutes, 30), 5),
          _reserve_type, case when _reserve_type = 'deposit' then _reserve_price else null end);
  return 'ok';
end;
$function$
;
revoke all on function public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric) from public;
grant execute on function public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_create_invoice_from_deal(_deal_id uuid)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select directorio.pro_create_invoice_from_deal(_deal_id);
$function$
;
revoke all on function public.pro_create_invoice_from_deal(_deal_id uuid) from public;
grant execute on function public.pro_create_invoice_from_deal(_deal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_create_quote_from_proposal(_proposal_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid(); _rid uuid; _tenant uuid; _price numeric; _svc text; _scope text; _client text; _seq integer; _num text; _q uuid;
begin
  if _uid is null then raise exception 'unauthorized'; end if;
  select pr.request_id, r.tenant_id, pr.price_amount, r.service_type, pr.scope
    into _rid, _tenant, _price, _svc, _scope
  from directorio.proposals pr join directorio.service_requests r on r.id = pr.request_id
  where pr.id = _proposal_id and pr.professional_id = _uid;
  if _rid is null then raise exception 'not_your_proposal'; end if;
  select coalesce(nullif(t.legal_name,''),'Cliente') into _client from public.tenants t where t.id = _tenant;
  insert into directorio.pro_quote_counters (professional_id, next_seq) values (_uid, 2)
    on conflict (professional_id) do update set next_seq = directorio.pro_quote_counters.next_seq + 1
    returning next_seq - 1 into _seq;
  _num := 'COT-' || lpad(_seq::text, 4, '0');
  insert into directorio.pro_quotes (professional_id, deal_id, proposal_id, quote_number, client_name, service_type, scope, total, status)
    values (_uid, null, _proposal_id, _num, coalesce(_client,'Cliente'), coalesce(_svc,''), coalesce(_scope,''), _price, 'sent')
    returning id into _q;
  return _q;
end; $function$
;
revoke all on function public.pro_create_quote_from_proposal(_proposal_id uuid) from public;
grant execute on function public.pro_create_quote_from_proposal(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_appointment(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  delete from directorio.pro_appointments where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_delete_appointment(_id uuid) from public;
grant execute on function public.pro_delete_appointment(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_blocked_period(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
BEGIN
  DELETE FROM directorio.pro_blocked_periods WHERE id = _id AND professional_id = auth.uid();
  RETURN CASE WHEN FOUND THEN 'ok' ELSE 'not_found' END;
END; $function$
;
revoke all on function public.pro_delete_blocked_period(_id uuid) from public;
grant execute on function public.pro_delete_blocked_period(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_certification(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  delete from directorio.professional_certifications
  where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_delete_certification(_id uuid) from public;
grant execute on function public.pro_delete_certification(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_portfolio_item(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
BEGIN
  DELETE FROM directorio.portfolio_items WHERE id = _id AND professional_id = auth.uid();
  RETURN CASE WHEN FOUND THEN 'ok' ELSE 'not_found' END;
END; $function$
;
revoke all on function public.pro_delete_portfolio_item(_id uuid) from public;
grant execute on function public.pro_delete_portfolio_item(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_project(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  delete from directorio.professional_projects
  where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_delete_project(_id uuid) from public;
grant execute on function public.pro_delete_project(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_delete_service(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  delete from directorio.pro_services where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_delete_service(_id uuid) from public;
grant execute on function public.pro_delete_service(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_get_agenda_settings()
 RETURNS TABLE(timezone text, buffer_minutes integer, weekly_schedule jsonb)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select coalesce(s.timezone,'America/Puerto_Rico'), coalesce(s.buffer_minutes,15), coalesce(s.weekly_schedule,'{}'::jsonb)
  from (select auth.uid() as uid) q
  left join directorio.pro_agenda_settings s on s.professional_id = q.uid;
$function$
;
revoke all on function public.pro_get_agenda_settings() from public;
grant execute on function public.pro_get_agenda_settings() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_get_deal_id_for_proposal(_proposal_id uuid)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select directorio.pro_get_deal_id_for_proposal(_proposal_id);
$function$
;
revoke all on function public.pro_get_deal_id_for_proposal(_proposal_id uuid) from public;
grant execute on function public.pro_get_deal_id_for_proposal(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_get_proposal_quote(_proposal_id uuid)
 RETURNS TABLE(id uuid, quote_number text, client_name text, client_phone text, client_email text, client_address text, service_type text, scope text, items jsonb, subtotal numeric, tax_total numeric, total numeric, notes text, terms text, valid_until date, status text, created_at timestamp with time zone, pro_name text, style_primary text, style_accent text, style_logo text, viewed_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select * from directorio.pro_get_proposal_quote(_proposal_id);
$function$
;
revoke all on function public.pro_get_proposal_quote(_proposal_id uuid) from public;
grant execute on function public.pro_get_proposal_quote(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_get_quote_style()
 RETURNS TABLE(primary_color text, accent_color text, logo_url text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select primary_color, accent_color, logo_url from directorio.pro_get_quote_style();
$function$
;
revoke all on function public.pro_get_quote_style() from public;
grant execute on function public.pro_get_quote_style() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_blocked_periods()
 RETURNS TABLE(id uuid, starts_at timestamp with time zone, ends_at timestamp with time zone, reason text, is_full_day boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id, starts_at, ends_at, reason, is_full_day
  from directorio.pro_blocked_periods where professional_id = auth.uid()
  order by starts_at desc;
$function$
;
revoke all on function public.pro_list_blocked_periods() from public;
grant execute on function public.pro_list_blocked_periods() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_invoices()
 RETURNS TABLE(id uuid, invoice_number text, client_name text, service_type text, scope text, total numeric, status text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id, invoice_number, client_name, service_type, scope, total, status, created_at
  from directorio.pro_list_invoices();
$function$
;
revoke all on function public.pro_list_invoices() from public;
grant execute on function public.pro_list_invoices() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_appointments()
 RETURNS TABLE(id uuid, service_id uuid, title text, client_name text, client_phone text, client_email text, starts_at timestamp with time zone, ends_at timestamp with time zone, status text, notes text, meeting_link text, service_name text, booked_by text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select pa.id, pa.service_id, pa.title, pa.client_name, pa.client_phone, pa.client_email,
         pa.starts_at, pa.ends_at, pa.status, pa.notes, pa.meeting_link, ps.name, pa.booked_by
  from directorio.pro_appointments pa
  left join directorio.pro_services ps on ps.id = pa.service_id
  where pa.professional_id = auth.uid()
  order by pa.starts_at desc;
$function$
;
revoke all on function public.pro_list_my_appointments() from public;
grant execute on function public.pro_list_my_appointments() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_category_proposals()
 RETURNS TABLE(id uuid, label text, status text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id, label, status from directorio.category_proposals
  where professional_id = auth.uid() order by created_at desc;
$function$
;
revoke all on function public.pro_list_my_category_proposals() from public;
grant execute on function public.pro_list_my_category_proposals() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_certifications()
 RETURNS TABLE(id uuid, name text, issuer text, verified boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select c.id, c.name, c.issuer, c.verified
  from directorio.professional_certifications c
  where c.professional_id = auth.uid()
  order by c.created_at desc;
$function$
;
revoke all on function public.pro_list_my_certifications() from public;
grant execute on function public.pro_list_my_certifications() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_portfolio()
 RETURNS TABLE(id uuid, media_url text, media_type text, title text, taken_on date, description text, sort integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id, media_url, media_type, title, taken_on, description, sort
  from directorio.portfolio_items where professional_id = auth.uid()
  order by sort, created_at desc;
$function$
;
revoke all on function public.pro_list_my_portfolio() from public;
grant execute on function public.pro_list_my_portfolio() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_projects()
 RETURNS TABLE(id uuid, name text, year integer, rating integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select p.id, p.name, p.year, p.rating
  from directorio.professional_projects p
  where p.professional_id = auth.uid()
  order by p.year desc nulls last, p.created_at desc;
$function$
;
revoke all on function public.pro_list_my_projects() from public;
grant execute on function public.pro_list_my_projects() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_my_services()
 RETURNS TABLE(id uuid, name text, duration_minutes integer, reserve_type text, reserve_price numeric)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select id, name, duration_minutes, reserve_type, reserve_price
  from directorio.pro_services
  where professional_id = auth.uid()
  order by sort, created_at;
$function$
;
revoke all on function public.pro_list_my_services() from public;
grant execute on function public.pro_list_my_services() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_opportunities()
 RETURNS TABLE(id uuid, category text, service_type text, detail text, contact_phone text, urgency text, status text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT sr.id, sr.category, sr.service_type, sr.detail, sr.contact_phone, sr.urgency, sr.status, sr.created_at
  FROM directorio.service_requests sr
  WHERE sr.is_open = true
    AND sr.status IN ('new','viewed')
    AND (sr.expires_at IS NULL OR sr.expires_at > now())
    AND sr.category = (SELECT p.category FROM directorio.professionals p WHERE p.user_id = auth.uid() AND p.status = 'active')
    AND NOT EXISTS (SELECT 1 FROM directorio.proposals pr WHERE pr.request_id = sr.id AND pr.professional_id = auth.uid())
  ORDER BY sr.created_at DESC;
$function$
;
revoke all on function public.pro_list_opportunities() from public;
grant execute on function public.pro_list_opportunities() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_quotes()
 RETURNS TABLE(id uuid, quote_number text, client_name text, service_type text, scope text, total numeric, status text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select q.id, q.quote_number, q.client_name, q.service_type, q.scope, q.total, q.status, q.created_at
  from directorio.pro_quotes q where q.professional_id = auth.uid() order by q.created_at desc;
$function$
;
revoke all on function public.pro_list_quotes() from public;
grant execute on function public.pro_list_quotes() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_list_requests()
 RETURNS TABLE(id uuid, category text, service_type text, detail text, contact_phone text, urgency text, status text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT id, category, service_type, detail, contact_phone, urgency, status, created_at
  FROM directorio.service_requests
  WHERE professional_id = auth.uid()
  ORDER BY created_at DESC;
$function$
;
revoke all on function public.pro_list_requests() from public;
grant execute on function public.pro_list_requests() to authenticated;

CREATE OR REPLACE FUNCTION public.pro_mark_request_viewed(_request_id uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  UPDATE directorio.service_requests SET status = 'viewed'
  WHERE id = _request_id AND professional_id = auth.uid() AND status = 'new';
$function$
;
revoke all on function public.pro_mark_request_viewed(_request_id uuid) from public;
grant execute on function public.pro_mark_request_viewed(_request_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_request_client(_request_id uuid)
 RETURNS TABLE(name text, logo_url text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select coalesce(t.display_name, t.legal_name), tt.logo_url
  from directorio.service_requests sr
  join public.tenants t on t.id = sr.tenant_id
  left join public.tenant_themes tt on tt.tenant_id = sr.tenant_id
  where sr.id = _request_id
    and sr.professional_id = auth.uid();
$function$
;
revoke all on function public.pro_request_client(_request_id uuid) from public;
grant execute on function public.pro_request_client(_request_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_save_appointment(_id uuid, _service_id uuid, _title text, _client_name text, _client_phone text, _client_email text, _starts_at timestamp with time zone, _ends_at timestamp with time zone, _status text, _notes text, _meeting_link text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_title), '') = '' then return 'empty_title'; end if;
  if coalesce(_status, '') not in ('agendada','confirmada','completada','cancelada','no_show') then return 'bad_status'; end if;
  if _starts_at is null or _ends_at is null or _ends_at <= _starts_at then return 'bad_range'; end if;
  if exists (
    select 1 from directorio.pro_appointments pa
    where pa.professional_id = _uid and pa.status <> 'cancelada'
      and pa.id <> coalesce(_id, '00000000-0000-0000-0000-000000000000'::uuid)
      and _starts_at < pa.ends_at and pa.starts_at < _ends_at
  ) then return 'conflict'; end if;
  if exists (
    select 1 from directorio.pro_blocked_periods bp
    where bp.professional_id = _uid and _starts_at < bp.ends_at and bp.starts_at < _ends_at
  ) then return 'blocked'; end if;
  if _id is null then
    insert into directorio.pro_appointments(professional_id, service_id, title, client_name, client_phone, client_email, starts_at, ends_at, status, notes, meeting_link)
    values (_uid, _service_id, btrim(_title), _client_name, _client_phone, _client_email, _starts_at, _ends_at, _status, _notes, nullif(btrim(_meeting_link),''));
  else
    update directorio.pro_appointments
    set service_id = _service_id, title = btrim(_title), client_name = _client_name, client_phone = _client_phone,
        client_email = _client_email, starts_at = _starts_at, ends_at = _ends_at, status = _status, notes = _notes,
        meeting_link = nullif(btrim(_meeting_link),'')
    where id = _id and professional_id = _uid;
    if not found then return 'not_found'; end if;
  end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_save_appointment(_id uuid, _service_id uuid, _title text, _client_name text, _client_phone text, _client_email text, _starts_at timestamp with time zone, _ends_at timestamp with time zone, _status text, _notes text, _meeting_link text) from public;
grant execute on function public.pro_save_appointment(_id uuid, _service_id uuid, _title text, _client_name text, _client_phone text, _client_email text, _starts_at timestamp with time zone, _ends_at timestamp with time zone, _status text, _notes text, _meeting_link text) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select directorio.pro_save_quote(_proposal_id, _payload, _status);
$function$
;
revoke all on function public.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text) from public;
grant execute on function public.pro_save_quote(_proposal_id uuid, _payload jsonb, _status text) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_save_quote_style(_primary text, _accent text, _logo text)
 RETURNS text
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select directorio.pro_save_quote_style(_primary, _accent, _logo);
$function$
;
revoke all on function public.pro_save_quote_style(_primary text, _accent text, _logo text) from public;
grant execute on function public.pro_save_quote_style(_primary text, _accent text, _logo text) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_send_to_deal_room(_proposal_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _rid uuid; _pro uuid; _price numeric; _t uuid; _deal uuid;
BEGIN
  SELECT pr.request_id, pr.professional_id, pr.price_amount, r.tenant_id
    INTO _rid, _pro, _price, _t
  FROM directorio.proposals pr
  JOIN directorio.service_requests r ON r.id = pr.request_id
  JOIN directorio.professionals p ON p.user_id = pr.professional_id
  WHERE pr.id = _proposal_id AND p.user_id = auth.uid();
  IF _rid IS NULL THEN RAISE EXCEPTION 'not_your_proposal'; END IF;

  SELECT id INTO _deal FROM directorio.deals WHERE proposal_id = _proposal_id;
  IF _deal IS NOT NULL THEN RETURN _deal; END IF;

  INSERT INTO directorio.deals(request_id, proposal_id, tenant_id, professional_id, agreed_price)
    VALUES (_rid, _proposal_id, _t, _pro, _price) RETURNING id INTO _deal;
  RETURN _deal;
END; $function$
;
revoke all on function public.pro_send_to_deal_room(_proposal_id uuid) from public;
grant execute on function public.pro_send_to_deal_room(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_set_agenda_settings(_timezone text, _buffer_minutes integer, _weekly_schedule jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _uid uuid;
BEGIN
  _uid := auth.uid();
  IF _uid IS NULL THEN RETURN 'no_session'; END IF;
  IF coalesce(_buffer_minutes,0) < 0 OR coalesce(_buffer_minutes,0) > 240 THEN RETURN 'bad_buffer'; END IF;
  INSERT INTO directorio.pro_agenda_settings (professional_id, timezone, buffer_minutes, weekly_schedule, updated_at)
    VALUES (_uid, coalesce(nullif(btrim(_timezone),''),'America/Puerto_Rico'), coalesce(_buffer_minutes,15), coalesce(_weekly_schedule,'{}'::jsonb), now())
    ON CONFLICT (professional_id) DO UPDATE
      SET timezone = excluded.timezone, buffer_minutes = excluded.buffer_minutes,
          weekly_schedule = excluded.weekly_schedule, updated_at = now();
  RETURN 'ok';
END; $function$
;
revoke all on function public.pro_set_agenda_settings(_timezone text, _buffer_minutes integer, _weekly_schedule jsonb) from public;
grant execute on function public.pro_set_agenda_settings(_timezone text, _buffer_minutes integer, _weekly_schedule jsonb) to authenticated;

CREATE OR REPLACE FUNCTION public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  if coalesce(_reserve_type, '') not in ('none','free','deposit','full') then return 'bad_type'; end if;
  update directorio.pro_services
  set duration_minutes = greatest(coalesce(_duration_minutes, 30), 5),
      reserve_type = _reserve_type,
      reserve_price = case when _reserve_type = 'deposit' then _reserve_price else null end
  where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric) from public;
grant execute on function public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric) to authenticated;

CREATE OR REPLACE FUNCTION public.propose_category(_label text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_label), '') = '' then
    return 'empty_label';
  end if;
  if exists (select 1 from directorio.category_proposals
             where professional_id = _uid and lower(btrim(label)) = lower(btrim(_label)) and status = 'pending') then
    return 'ok';  -- dedupe: ya tiene esa propuesta pendiente
  end if;
  insert into directorio.category_proposals (professional_id, label) values (_uid, btrim(_label));
  return 'ok';
end;
$function$
;
revoke all on function public.propose_category(_label text) from public;
grant execute on function public.propose_category(_label text) to authenticated;

CREATE OR REPLACE FUNCTION public.register_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'directorio', 'public', 'extensions'
AS $function$
declare _uid uuid := auth.uid(); _slug text; _status text;
begin
  if _uid is null then raise exception 'not_authenticated'; end if;
  if coalesce(trim(_display_name),'') = '' or coalesce(trim(_category),'') = ''
     or coalesce(trim(_specialty),'') = '' then raise exception 'missing_fields'; end if;
  if not exists (select 1 from directorio.categories where key = _category) then
    raise exception 'invalid_category'; end if;

  -- ¿ya tiene ficha? devolver su estado sin duplicar
  select status into _status from directorio.professionals where user_id = _uid;
  if _status is not null then return _status; end if;

  _slug := lower(regexp_replace(trim(_display_name), '[^a-zA-Z0-9]+', '-', 'g'))
           || '-' || substr(replace(gen_random_uuid()::text,'-',''),1,6);

  insert into directorio.professionals (
    user_id, slug, display_name, category, specialty, services,
    license_number, license_board, years_experience,
    rate_display, coverage_zone, bio, status, source
  ) values (
    _uid, _slug, trim(_display_name), _category, trim(_specialty), coalesce(_services,'{}'),
    nullif(trim(_license_number),''), nullif(trim(_license_board),''), _years_experience,
    nullif(trim(_rate_display),''), coalesce(nullif(trim(_coverage_zone),''),'toda_la_isla'),
    nullif(trim(_bio),''), 'pending', 'directorio'
  );
  return 'pending';
end $function$
;
revoke all on function public.register_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text) from public;
grant execute on function public.register_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text) to authenticated;

CREATE OR REPLACE FUNCTION public.respond_quote(_quote_id uuid, _accept boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _t uuid := public.current_tenant(); _rid uuid; _pid uuid; _pro uuid; _price numeric; _reqstatus text; _deal uuid;
begin
  if _t is null then raise exception 'unauthorized'; end if;
  select pr.request_id, q.proposal_id, pr.professional_id, q.total, r.status
    into _rid, _pid, _pro, _price, _reqstatus
  from directorio.pro_quotes q
    join directorio.proposals pr on pr.id = q.proposal_id
    join directorio.service_requests r on r.id = pr.request_id
  where q.id = _quote_id and r.tenant_id = _t;
  if _rid is null then raise exception 'not_your_quote'; end if;
  if not _accept then
    update directorio.pro_quotes set status = 'rejected' where id = _quote_id;
    return null;
  end if;
  if _reqstatus not in ('new','viewed','proposed') then raise exception 'request_not_open'; end if;
  insert into directorio.deals (request_id, proposal_id, tenant_id, professional_id, agreed_price)
    values (_rid, _pid, _t, _pro, _price) returning id into _deal;
  update directorio.proposals set status = 'accepted' where id = _pid;
  update directorio.proposals set status = 'declined' where request_id = _rid and id <> _pid and status = 'sent';
  update directorio.service_requests set status = 'awarded' where id = _rid;
  update directorio.pro_quotes set status = 'accepted', deal_id = _deal where id = _quote_id;
  return _deal;
end; $function$
;
revoke all on function public.respond_quote(_quote_id uuid, _accept boolean) from public;
grant execute on function public.respond_quote(_quote_id uuid, _accept boolean) to authenticated;

CREATE OR REPLACE FUNCTION public.send_deal_attachment(_deal_id uuid, _body text, _attachment_path text, _attachment_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _t uuid; _mid uuid;
BEGIN
  SELECT d.tenant_id INTO _t FROM directorio.deals d
   WHERE d.id = _deal_id AND (d.tenant_id = public.current_tenant() OR d.professional_id = auth.uid());
  IF _t IS NULL THEN RAISE EXCEPTION 'not_a_party'; END IF;
  IF _attachment_path IS NULL OR _attachment_name IS NULL THEN RAISE EXCEPTION 'attachment_required'; END IF;
  INSERT INTO directorio.messages(deal_id, tenant_id, sender_user_id, body, attachment_path, attachment_name)
    VALUES (_deal_id, _t, auth.uid(), NULLIF(btrim(COALESCE(_body,'')), ''), _attachment_path, _attachment_name)
    RETURNING id INTO _mid;
  RETURN _mid;
END; $function$
;
revoke all on function public.send_deal_attachment(_deal_id uuid, _body text, _attachment_path text, _attachment_name text) from public;
grant execute on function public.send_deal_attachment(_deal_id uuid, _body text, _attachment_path text, _attachment_name text) to authenticated;

CREATE OR REPLACE FUNCTION public.send_deal_message(_deal_id uuid, _body text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid(); _tenant uuid; _pro uuid; _msg uuid;
begin
  select tenant_id, professional_id into _tenant, _pro from directorio.deals where id = _deal_id;
  if _tenant is null then raise exception 'deal_not_found'; end if;
  if not (_tenant = public.current_tenant() or _pro = _uid) then raise exception 'forbidden'; end if;
  if coalesce(length(btrim(_body)), 0) < 1 then raise exception 'empty_body'; end if;
  insert into directorio.messages (deal_id, tenant_id, sender_user_id, body)
  values (_deal_id, _tenant, _uid, btrim(_body)) returning id into _msg;
  return _msg;
end; $function$
;
revoke all on function public.send_deal_message(_deal_id uuid, _body text) from public;
grant execute on function public.send_deal_message(_deal_id uuid, _body text) to authenticated;

CREATE OR REPLACE FUNCTION public.send_proposal_message(_proposal_id uuid, _body text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _pro uuid; _ten uuid; _b text := btrim(coalesce(_body, ''));
begin
  select p.professional_id, sr.tenant_id into _pro, _ten
  from directorio.proposals p
  join directorio.service_requests sr on sr.id = p.request_id
  where p.id = _proposal_id;
  if _pro is null then return 'not_found'; end if;
  if not (public.current_tenant() = _ten or auth.uid() = _pro) then return 'forbidden'; end if;
  if _b = '' then return 'empty_body'; end if;
  insert into directorio.proposal_messages(proposal_id, tenant_id, professional_id, sender_user_id, body)
  values (_proposal_id, _ten, _pro, auth.uid(), _b);
  return 'ok';
end; $function$
;
revoke all on function public.send_proposal_message(_proposal_id uuid, _body text) from public;
grant execute on function public.send_proposal_message(_proposal_id uuid, _body text) to authenticated;

CREATE OR REPLACE FUNCTION public.set_my_availability(_status text, _note text, _hours text[])
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  if _status is not null and _status not in ('disponible','ocupado','no_disponible') then
    return 'invalid_status';
  end if;
  update directorio.professionals set
    availability_status = coalesce(_status, availability_status),
    availability_note = _note,
    availability_hours = coalesce(_hours, '{}'),
    updated_at = now()
  where user_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.set_my_availability(_status text, _note text, _hours text[]) from public;
grant execute on function public.set_my_availability(_status text, _note text, _hours text[]) to authenticated;

CREATE OR REPLACE FUNCTION public.set_my_pro_avatar(_url text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  update directorio.professionals set avatar_url = nullif(_url,''), updated_at = now()
  where user_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.set_my_pro_avatar(_url text) from public;
grant execute on function public.set_my_pro_avatar(_url text) to authenticated;

CREATE OR REPLACE FUNCTION public.set_my_rate(_min numeric, _max numeric)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  if _min is not null and _min < 0 then return 'invalid_rate'; end if;
  if _max is not null and _max < 0 then return 'invalid_rate'; end if;
  if _min is not null and _max is not null and _max < _min then return 'invalid_rate'; end if;
  update directorio.professionals set rate_min = _min, rate_max = _max, updated_at = now()
  where user_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.set_my_rate(_min numeric, _max numeric) from public;
grant execute on function public.set_my_rate(_min numeric, _max numeric) to authenticated;

CREATE OR REPLACE FUNCTION public.set_my_whatsapp(_whatsapp text, _public boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _n int;
begin
  update directorio.professionals
     set whatsapp = nullif(btrim(coalesce(_whatsapp, '')), ''),
         whatsapp_public = coalesce(_public, false)
   where user_id = auth.uid();
  get diagnostics _n = row_count;
  if _n = 0 then return 'not_found'; end if;
  return 'ok';
end; $function$
;
revoke all on function public.set_my_whatsapp(_whatsapp text, _public boolean) from public;
grant execute on function public.set_my_whatsapp(_whatsapp text, _public boolean) to authenticated;

CREATE OR REPLACE FUNCTION public.submit_deal_review(_deal_id uuid, _rating integer, _comment text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _tid uuid; _pro uuid; _stage text;
BEGIN
  SELECT tenant_id, professional_id, stage INTO _tid, _pro, _stage FROM directorio.deals WHERE id = _deal_id;
  IF _tid IS NULL THEN RETURN 'not_found'; END IF;
  IF _tid <> public.current_tenant() THEN RETURN 'forbidden'; END IF;
  IF _stage <> 'completed' THEN RETURN 'bad_stage'; END IF;
  IF _rating < 1 OR _rating > 5 THEN RETURN 'bad_rating'; END IF;
  INSERT INTO directorio.reviews (deal_id, professional_id, tenant_id, rating, comment)
    VALUES (_deal_id, _pro, _tid, _rating, nullif(btrim(_comment), ''))
    ON CONFLICT (deal_id) DO NOTHING;
  IF NOT FOUND THEN RETURN 'already_reviewed'; END IF;
  UPDATE directorio.professionals p
    SET reviews_count = sub.cnt, rating_avg = sub.avg
    FROM (SELECT count(*) AS cnt, round(avg(rating)::numeric, 2) AS avg
          FROM directorio.reviews WHERE professional_id = _pro) sub
    WHERE p.user_id = _pro;
  RETURN 'ok';
END; $function$
;
revoke all on function public.submit_deal_review(_deal_id uuid, _rating integer, _comment text) from public;
grant execute on function public.submit_deal_review(_deal_id uuid, _rating integer, _comment text) to authenticated;

CREATE OR REPLACE FUNCTION public.submit_professional_review(_slug text, _rating integer, _comment text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
DECLARE _tid uuid; _pro uuid;
BEGIN
  _tid := public.current_tenant();
  IF _tid IS NULL THEN RETURN 'forbidden'; END IF;
  IF _rating < 1 OR _rating > 5 THEN RETURN 'bad_rating'; END IF;
  SELECT user_id INTO _pro FROM directorio.professionals WHERE slug = _slug AND status = 'active';
  IF _pro IS NULL THEN RETURN 'not_found'; END IF;
  INSERT INTO directorio.reviews (deal_id, professional_id, tenant_id, rating, comment, is_public)
    VALUES (NULL, _pro, _tid, _rating, nullif(btrim(_comment), ''), true)
    ON CONFLICT (professional_id, tenant_id) WHERE deal_id IS NULL
    DO UPDATE SET rating = excluded.rating, comment = excluded.comment;
  UPDATE directorio.professionals p
    SET reviews_count = sub.cnt, rating_avg = sub.avg
    FROM (SELECT count(*) AS cnt, round(avg(rating)::numeric, 2) AS avg
          FROM directorio.reviews WHERE professional_id = _pro) sub
    WHERE p.user_id = _pro;
  RETURN 'ok';
END; $function$
;
revoke all on function public.submit_professional_review(_slug text, _rating integer, _comment text) from public;
grant execute on function public.submit_professional_review(_slug text, _rating integer, _comment text) to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_cancel_booking(_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _n int;
begin
  update directorio.pro_appointments
     set status = 'cancelada'
   where id = _id and booker_user_id = auth.uid()
     and status not in ('cancelada','completada');
  get diagnostics _n = row_count;
  if _n = 0 then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.tenant_cancel_booking(_id uuid) from public;
grant execute on function public.tenant_cancel_booking(_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_get_proposal_quote(_proposal_id uuid)
 RETURNS TABLE(id uuid, quote_number text, client_name text, client_phone text, client_email text, client_address text, service_type text, scope text, items jsonb, subtotal numeric, tax_total numeric, total numeric, notes text, terms text, valid_until date, status text, created_at timestamp with time zone, pro_name text, style_primary text, style_accent text, style_logo text, viewed_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select * from directorio.tenant_get_proposal_quote(_proposal_id);
$function$
;
revoke all on function public.tenant_get_proposal_quote(_proposal_id uuid) from public;
grant execute on function public.tenant_get_proposal_quote(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_list_opportunities()
 RETURNS TABLE(id uuid, category text, service_type text, detail text, urgency text, status text, created_at timestamp with time zone, proposals_count integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT sr.id, sr.category, sr.service_type, sr.detail, sr.urgency, sr.status, sr.created_at,
         (SELECT count(*)::int FROM directorio.proposals p WHERE p.request_id = sr.id) AS proposals_count
  FROM directorio.service_requests sr
  WHERE sr.tenant_id = public.current_tenant()
    AND sr.is_open = true
  ORDER BY sr.created_at DESC;
$function$
;
revoke all on function public.tenant_list_opportunities() from public;
grant execute on function public.tenant_list_opportunities() to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_list_proposals(_request_id uuid)
 RETURNS TABLE(id uuid, professional_slug text, professional_name text, avatar_url text, scope text, price_amount numeric, price_note text, estimated_days integer, status text, created_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select pr.id, pf.slug, pf.display_name, pf.avatar_url, pr.scope, pr.price_amount,
         pr.price_note, pr.estimated_days, pr.status, pr.created_at
  from directorio.proposals pr
  join directorio.professionals pf on pf.user_id = pr.professional_id
  join directorio.service_requests r on r.id = pr.request_id
  where pr.request_id = _request_id and r.tenant_id = public.current_tenant()
  order by pr.created_at desc;
$function$
;
revoke all on function public.tenant_list_proposals(_request_id uuid) from public;
grant execute on function public.tenant_list_proposals(_request_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_list_requests()
 RETURNS TABLE(id uuid, category text, service_type text, detail text, urgency text, status text, created_at timestamp with time zone, proposals_count bigint)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  SELECT r.id, r.category, r.service_type, r.detail, r.urgency, r.status, r.created_at,
         (SELECT count(*) FROM directorio.proposals p WHERE p.request_id = r.id)
  FROM directorio.service_requests r
  WHERE r.tenant_id = public.current_tenant()
  ORDER BY r.created_at DESC;
$function$
;
revoke all on function public.tenant_list_requests() from public;
grant execute on function public.tenant_list_requests() to authenticated;

CREATE OR REPLACE FUNCTION public.tenant_reschedule_booking(_id uuid, _starts_at timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _pid uuid; _span interval; _ends timestamptz;
begin
  select professional_id, (ends_at - starts_at) into _pid, _span
  from directorio.pro_appointments
  where id = _id and booker_user_id = auth.uid() and status not in ('cancelada','completada');
  if _pid is null then return 'not_found'; end if;
  if _starts_at is null or _starts_at < now() then return 'bad_range'; end if;
  _ends := _starts_at + _span;
  if exists (select 1 from directorio.pro_appointments pa
             where pa.professional_id = _pid and pa.id <> _id and pa.status <> 'cancelada'
               and _starts_at < pa.ends_at and pa.starts_at < _ends) then return 'conflict'; end if;
  if exists (select 1 from directorio.pro_blocked_periods bp
             where bp.professional_id = _pid and _starts_at < bp.ends_at and bp.starts_at < _ends) then return 'blocked'; end if;
  update directorio.pro_appointments
     set starts_at = _starts_at, ends_at = _ends, status = 'agendada'
   where id = _id;
  return 'ok';
end;
$function$
;
revoke all on function public.tenant_reschedule_booking(_id uuid, _starts_at timestamp with time zone) from public;
grant execute on function public.tenant_reschedule_booking(_id uuid, _starts_at timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION public.toggle_deal_milestone(_milestone_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid(); _tenant uuid; _pro uuid; _new text;
begin
  select d.tenant_id, d.professional_id into _tenant, _pro
  from directorio.deal_milestones m join directorio.deals d on d.id = m.deal_id
  where m.id = _milestone_id;
  if _tenant is null then raise exception 'milestone_not_found'; end if;
  if not (_tenant = public.current_tenant() or _pro = _uid) then raise exception 'forbidden'; end if;
  update directorio.deal_milestones
  set status = case when status = 'done' then 'pending' else 'done' end,
      completed_at = case when status = 'done' then null else now() end
  where id = _milestone_id
  returning status into _new;
  return _new;
end; $function$
;
revoke all on function public.toggle_deal_milestone(_milestone_id uuid) from public;
grant execute on function public.toggle_deal_milestone(_milestone_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.unread_proposal_messages(_proposal_id uuid)
 RETURNS integer
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
  select count(*)::int
  from directorio.proposal_messages pm
  where pm.proposal_id = _proposal_id
    and pm.sender_user_id <> auth.uid()
    and (pm.tenant_id = public.current_tenant() or pm.professional_id = auth.uid())
    and pm.created_at > coalesce(
      (select max(me.created_at) from directorio.proposal_messages me
        where me.proposal_id = _proposal_id and me.sender_user_id = auth.uid()),
      'epoch'::timestamptz);
$function$
;
revoke all on function public.unread_proposal_messages(_proposal_id uuid) from public;
grant execute on function public.unread_proposal_messages(_proposal_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.update_my_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text, _tax_id text, _coverage_zones text[])
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'directorio'
AS $function$
begin
  if coalesce(_display_name,'') = '' or coalesce(_specialty,'') = '' then
    return 'missing_fields';
  end if;
  if not exists (select 1 from directorio.categories where key = _category) then
    return 'invalid_category';
  end if;
  update directorio.professionals set
    display_name = _display_name, category = _category, specialty = _specialty,
    services = coalesce(_services, '{}'), license_number = _license_number,
    license_board = _license_board, years_experience = _years_experience,
    rate_display = _rate_display,
    coverage_zone = coalesce(nullif(_coverage_zone,''), 'toda_la_isla'),
    bio = _bio,
    tax_id = nullif(_tax_id, ''),
    coverage_zones = coalesce(_coverage_zones, '{}'),
    updated_at = now()
  where user_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$
;
revoke all on function public.update_my_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text, _tax_id text, _coverage_zones text[]) from public;
grant execute on function public.update_my_professional(_display_name text, _category text, _specialty text, _services text[], _license_number text, _license_board text, _years_experience integer, _rate_display text, _coverage_zone text, _bio text, _tax_id text, _coverage_zones text[]) to authenticated;

