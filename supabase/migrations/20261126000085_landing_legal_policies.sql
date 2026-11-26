-- LANDING-LEGAL-1: políticas legales editables por-tenant, visibles en el footer público.
-- (1) 4 políticas (T&C, Privacidad, Datos, Devolución) ES/EN como columnas en tenant_landing_config.
-- (2) RPC público _public_get_landing_legal: devuelve el texto (markdown) al visitante anónimo.
-- (3) _public_resolve_tenant_by_host: añade 'legal' con 4 booleanos (hay contenido) → el footer muestra
--     el link SOLO si la política tiene texto. Tenant nuevo nace vacío → link oculto hasta que escriba.
-- (4) Seed Zafacones Ramos con su texto REAL (T&C 18 cláusulas + Privacidad 12, de sus documentos) +
--     Datos y Devolución redactadas según ley de Puerto Rico (DACO, Ley 148-2004). ES autoritativo; EN cortesía.

alter table public.tenant_landing_config
  add column if not exists legal_terms_es text,
  add column if not exists legal_terms_en text,
  add column if not exists legal_privacy_es text,
  add column if not exists legal_privacy_en text,
  add column if not exists legal_data_es text,
  add column if not exists legal_data_en text,
  add column if not exists legal_refund_es text,
  add column if not exists legal_refund_en text,
  add column if not exists legal_updated_at timestamptz;

-- (3) Resolver de marca: añade 'legal' (4 booleanos) — true si la política tiene texto en ES o EN.
create or replace function public._public_resolve_tenant_by_host(_hostname text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':resolve',300) then return jsonb_build_object('status','error','code','rate_limited','message','rate'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','landing_disabled','message','Landing no disponible'); end if;
  select jsonb_build_object('tenant_id',t.id,'slug',t.slug,'display_name',coalesce(nullif(trim(t.display_name),''),t.legal_name),
    'landing_enabled',t.landing_enabled,'stripe_enabled',t.stripe_enabled,'default_language','es',
    'primary_color',th.primary_color,'accent_color',th.accent_color,'logo_url',th.logo_url,'favicon_url',th.favicon_url,
    'contact_phone',coalesce(cfg.public_phone,t.contact_phone),'contact_email',cfg.public_email,
    'social_links',jsonb_build_object('facebook',cfg.social_facebook,'instagram',cfg.social_instagram,'youtube',cfg.social_youtube,
      'tiktok',cfg.social_tiktok,'linkedin',cfg.social_linkedin,'x',cfg.social_x),
    'legal',jsonb_build_object(
      'terms',(coalesce(nullif(btrim(cfg.legal_terms_es),''),nullif(btrim(cfg.legal_terms_en),'')) is not null),
      'privacy',(coalesce(nullif(btrim(cfg.legal_privacy_es),''),nullif(btrim(cfg.legal_privacy_en),'')) is not null),
      'data',(coalesce(nullif(btrim(cfg.legal_data_es),''),nullif(btrim(cfg.legal_data_en),'')) is not null),
      'refund',(coalesce(nullif(btrim(cfg.legal_refund_es),''),nullif(btrim(cfg.legal_refund_en),'')) is not null)))
  into _r from public.tenants t
    left join public.tenant_themes th on th.tenant_id=t.id
    left join public.tenant_landing_config cfg on cfg.tenant_id=t.id
  where t.id=_t;
  return _r;
end $function$;

-- (2) Página pública legal: devuelve las 4 políticas (ES/EN markdown) del tenant resuelto por hostname.
create or replace function public._public_get_landing_legal(_hostname text)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions'
as $function$
declare _t uuid; _r jsonb;
begin
  if not public._landing_rl(_hostname||':legal',120) then return jsonb_build_object('status','rate_limited'); end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','landing_disabled'); end if;
  select jsonb_build_object('status','valid',
    'terms_es',cfg.legal_terms_es,'terms_en',cfg.legal_terms_en,
    'privacy_es',cfg.legal_privacy_es,'privacy_en',cfg.legal_privacy_en,
    'data_es',cfg.legal_data_es,'data_en',cfg.legal_data_en,
    'refund_es',cfg.legal_refund_es,'refund_en',cfg.legal_refund_en,
    'updated_at',cfg.legal_updated_at)
  into _r from public.tenant_landing_config cfg where cfg.tenant_id=_t;
  return _r;
end $function$;
revoke execute on function public._public_get_landing_legal(text) from public;
grant execute on function public._public_get_landing_legal(text) to anon, authenticated;

-- (4) Seed Zafacones Ramos (tenant 61205cb9-1418-4bfa-a029-bbb44d4e4310).
update public.tenant_landing_config set
  legal_updated_at = now(),
  legal_terms_es = $md$# Términos y Condiciones Generales de Uso

**Zafacones Ramos LLC** — Última actualización: noviembre 2026

Estos Términos y Condiciones Generales (los "Términos") rigen el acceso y uso del sitio web zramos.com y la contratación de los servicios ofrecidos por Zafacones Ramos LLC ("la Compañía", "Nosotros"). Al acceder al sitio, contactarnos o contratar un servicio, usted acepta quedar obligado por estos Términos. Si no está de acuerdo con alguna parte, no debe utilizar el Servicio.

## 1. Definiciones
- **Compañía:** Zafacones Ramos LLC, entidad organizada bajo las leyes de Puerto Rico, con oficinas en Bayamón.
- **Servicio:** el sitio web zramos.com y los servicios de instalación de zafacones soterrados, limpieza, Hydro-Jet, mantenimiento y membresías.
- **Cliente / Usted:** la persona natural o jurídica que contrata o utiliza el Servicio.
- **Orden de Servicio:** la solicitud de instalación, limpieza o membresía realizada por el Cliente.
- **País:** Puerto Rico (PR).

## 2. Aceptación de los Términos
Estos Términos constituyen el acuerdo completo entre usted y la Compañía. Aplican a todos los visitantes, clientes y usuarios, incluyendo quienes soliciten información por redes sociales o WhatsApp. Usted declara ser mayor de 18 años o contar con autorización de su padre, madre o tutor legal. El uso del Servicio también está condicionado a la aceptación de nuestra Política de Privacidad.

## 3. Descripción del Servicio
La Compañía ofrece instalación de zafacones soterrados, limpieza y sanitización (incluyendo Hydro-Jet) y membresías de mantenimiento recurrente. Las condiciones específicas de garantía y mantenimiento se rigen adicionalmente por los Términos y Condiciones de Servicio de Zafacones Ramos, que forman parte integral de este acuerdo.

## 4. Solicitud y Contratación de Servicios
Al solicitar una Orden de Servicio usted declara tener capacidad legal para contratar y que la información suministrada —incluyendo dirección de instalación, **tuberías o servicios subterráneos existentes**— es correcta y completa. La Compañía se reserva el derecho de rechazar o cancelar una Orden por disponibilidad, errores en la descripción o precios, sospecha de fraude, o cuando la dirección no sea viable técnicamente.

## 5. Precios, Pagos y Membresías
La Compañía puede revisar sus precios en cualquier momento antes de aceptar una Orden. Las membresías se facturan de forma recurrente según el plan contratado. Los pagos se procesan a través de los métodos disponibles. **La Compañía no almacena datos de tarjetas;** estos son procesados directamente por proveedores de pago externos conforme a los estándares PCI-DSS.

## 6. Cancelaciones
Las cancelaciones de membresía o de una Orden de Servicio antes de iniciado el trabajo se rigen por la política de cancelación vigente informada al Cliente. **Una vez iniciado un servicio de instalación (incluyendo excavación), los costos incurridos hasta ese momento no son reembolsables.** Vea nuestra Política de Devolución y Reembolso.

## 7. Propiedad Intelectual
El Servicio, su contenido, marcas, logotipos y materiales de mercadeo son propiedad exclusiva de Zafacones Ramos LLC. Ninguna disposición de estos Términos le otorga derecho sobre las marcas o el contenido sin autorización previa por escrito.

## 8. Exclusión de Garantías
Salvo lo indicado expresamente en los Términos y Condiciones de Servicio (garantía de instalación), el Servicio se provee "TAL CUAL" y "SEGÚN DISPONIBILIDAD", sin garantías de ningún tipo, en la medida máxima permitida por la ley.

## 9. Limitación de Responsabilidad
En la máxima medida permitida por la ley, la responsabilidad total de Zafacones Ramos LLC frente a cualquier reclamo se limitará al monto efectivamente pagado por el servicio específico que dio origen al reclamo. En ningún caso la Compañía será responsable por daños indirectos, incidentales, especiales o consecuentes, incluyendo pérdida de ingresos o datos.

## 10. Indemnización
Usted acepta indemnizar y mantener libre de responsabilidad a Zafacones Ramos LLC, sus dueños, empleados y contratistas, frente a cualquier reclamo que surja de: (i) información incorrecta o incompleta, incluyendo la **no declaración de tuberías o servicios subterráneos**; (ii) el incumplimiento de estos Términos; o (iii) el uso indebido del Servicio.

## 11. Ley Aplicable y Resolución de Disputas
Estos Términos se rigen por las leyes del Estado Libre Asociado de Puerto Rico. Ante cualquier controversia, las partes acuerdan intentar primero una solución informal contactando directamente a la Compañía antes de iniciar cualquier acción legal.

## 12. Cambios a estos Términos
La Compañía se reserva el derecho de modificar estos Términos en cualquier momento. Los cambios materiales se notificarán con antelación razonable a través del sitio web. El uso continuado del Servicio constituye la aceptación de los nuevos Términos.

## 13. Contacto
Para preguntas sobre estos Términos, puede contactarnos a través de zramos.com o nuestros canales oficiales.$md$,
  legal_terms_en = $md$# General Terms and Conditions of Use

**Zafacones Ramos LLC** — Last updated: November 2026

*This is a courtesy translation. The Spanish version prevails in case of discrepancy, and these Terms are governed by the laws of Puerto Rico.*

These General Terms and Conditions (the "Terms") govern access to and use of the zramos.com website and the contracting of services offered by Zafacones Ramos LLC ("the Company", "We"). By accessing the site, contacting us, or contracting a service, you agree to be bound by these Terms. If you do not agree with any part, you must not use the Service.

## 1. Definitions
- **Company:** Zafacones Ramos LLC, organized under the laws of Puerto Rico, with offices in Bayamón.
- **Service:** the zramos.com website and the underground bin installation, cleaning, Hydro-Jet, maintenance, and membership services.
- **Client / You:** the natural or legal person who contracts or uses the Service.
- **Service Order:** the installation, cleaning, or membership request made by the Client.

## 2. Acceptance of the Terms
These Terms constitute the entire agreement between you and the Company. You represent that you are over 18 or have the authorization of your parent or legal guardian. Use of the Service is also conditioned on acceptance of our Privacy Policy.

## 3. Description of the Service
The Company offers underground bin installation, cleaning and sanitizing (including Hydro-Jet), and recurring maintenance memberships. Warranty and maintenance conditions are additionally governed by the Zafacones Ramos Service Terms, which form an integral part of this agreement.

## 4. Service Requests
When requesting a Service Order you represent that the information provided —including installation address and **existing pipes or underground utilities**— is correct and complete. The Company may reject or cancel an Order due to availability, description or pricing errors, suspected fraud, or technical unviability.

## 5. Prices, Payments and Memberships
The Company may revise prices at any time before accepting an Order. Memberships are billed recurrently per the contracted plan. **The Company does not store card data;** payments are processed directly by external PCI-DSS compliant payment providers.

## 6. Cancellations
Cancellations before work begins are governed by the cancellation policy in effect. **Once an installation service (including excavation) has begun, the costs incurred are non-refundable.** See our Refund Policy.

## 7. Intellectual Property
The Service, its content, trademarks and logos are the exclusive property of Zafacones Ramos LLC.

## 8. Disclaimer of Warranties
Except as expressly stated in the Service Terms (installation warranty), the Service is provided "AS IS" and "AS AVAILABLE", without warranties of any kind, to the maximum extent permitted by law.

## 9. Limitation of Liability
To the maximum extent permitted by law, the total liability of Zafacones Ramos LLC shall be limited to the amount actually paid for the specific service giving rise to the claim. The Company shall not be liable for indirect, incidental, special or consequential damages.

## 10. Indemnification
You agree to indemnify and hold Zafacones Ramos LLC harmless from any claim arising from: (i) incorrect or incomplete information, including the **failure to declare pipes or underground utilities**; (ii) breach of these Terms; or (iii) misuse of the Service.

## 11. Governing Law
These Terms are governed by the laws of the Commonwealth of Puerto Rico. The parties agree to first attempt an informal resolution by contacting the Company before any legal action.

## 12. Changes to these Terms
The Company may modify these Terms at any time. Material changes will be notified via the website.

## 13. Contact
For questions about these Terms, contact us through zramos.com or our official channels.$md$,
  legal_privacy_es = $md$# Política de Privacidad

**Zafacones Ramos LLC** — Última actualización: noviembre 2026

Esta Política describe cómo Zafacones Ramos LLC ("la Compañía", "Nosotros"), operando bajo el nombre comercial Solución Integral, recopila, usa y divulga su información al utilizar nuestro sitio web, canales de comunicación (WhatsApp, redes sociales) y servicios. Al usar el Servicio, usted acepta la recopilación y el uso de información conforme a esta Política.

## 1. Datos que Recopilamos
- **Datos Personales:** nombre y apellido, correo electrónico, teléfono, dirección física de la propiedad, municipio y código postal, y datos de facturación necesarios para procesar el pago.
- **Datos de Uso:** información recopilada automáticamente al visitar zramos.com (dirección IP, tipo y versión de navegador, páginas visitadas, fecha, hora y tiempo de permanencia).
- **Redes Sociales y WhatsApp:** si nos contacta por Facebook, Instagram, Google Business o WhatsApp, podemos recopilar la información que usted decida compartir (nombre, contacto, mensajes).

## 2. Cookies y Tecnologías de Seguimiento
Usamos cookies para operar el sitio, recordar sus preferencias y analizar el tráfico. Usted puede configurar su navegador para rechazarlas; algunas funciones podrían no estar disponibles. Usamos cookies necesarias, de preferencias y de análisis/rendimiento (terceros).

## 3. Uso de sus Datos Personales
- Coordinar, confirmar y dar seguimiento a los servicios de instalación, limpieza y membresía.
- Procesar pagos y facturación a través de nuestros proveedores de pago.
- Comunicarnos con usted por teléfono, WhatsApp, SMS o correo sobre citas, recordatorios o cambios.
- Enviar promociones relacionadas con nuestros servicios, salvo que usted indique que no desea recibirlas.
- Cumplir con obligaciones legales, contables y regulatorias aplicables en Puerto Rico.

## 4. Retención y Eliminación de Datos
Conservamos sus Datos Personales solo durante el tiempo necesario para los propósitos descritos, incluyendo la **garantía de instalación (5 años)** y obligaciones legales o contables. Usted puede solicitar en cualquier momento la corrección o eliminación de su información, salvo que debamos conservarla por obligación legal.

## 5. Divulgación de Datos Personales
**La Compañía no vende sus Datos Personales.** Podemos divulgarlos: (i) a proveedores que nos asisten en la operación (procesadores de pago, plataformas de mercadeo); (ii) cuando la ley lo requiera o ante autoridades públicas; (iii) para proteger derechos, propiedad o seguridad; o (iv) en caso de una fusión, adquisición o venta de activos.

## 6. Seguridad de sus Datos
Usamos medidas razonables y comercialmente aceptables para proteger sus datos. Ningún método de transmisión por internet es 100% seguro, por lo que no podemos garantizar seguridad absoluta. **No almacenamos números de tarjetas;** esta información es manejada directamente por procesadores de pago externos.

## 7. Proveedores y Servicios de Terceros
Podemos usar servicios de terceros como Google Analytics, Meta Ads (Facebook/Instagram) y plataformas de facturación, que procesan datos conforme a sus propias políticas de privacidad.

## 8. Política de Menores
Nuestro Servicio no está dirigido a menores de 18 años y no recopilamos conscientemente su información. Un padre, madre o tutor puede contactarnos para solicitar su eliminación.

## 9. Cambios a esta Política
Podemos actualizar esta Política periódicamente, publicando la nueva versión en zramos.com y actualizando la fecha de "Última actualización".

## 10. Contacto
Si tiene preguntas sobre esta Política, puede contactarnos a través de zramos.com o de nuestros canales oficiales de WhatsApp y redes sociales.$md$,
  legal_privacy_en = $md$# Privacy Policy

**Zafacones Ramos LLC** — Last updated: November 2026

*This is a courtesy translation; the Spanish version prevails.*

This Policy describes how Zafacones Ramos LLC ("the Company", "We"), operating under the trade name Solución Integral, collects, uses and discloses your information when you use our website, communication channels (WhatsApp, social media) and services. By using the Service, you consent to the collection and use of information under this Policy.

## 1. Data We Collect
- **Personal Data:** name, email, phone, physical property address, municipality and ZIP code, and billing data needed to process payment.
- **Usage Data:** collected automatically when visiting zramos.com (IP address, browser type/version, pages visited, date, time, and dwell time).
- **Social Media and WhatsApp:** if you contact us via Facebook, Instagram, Google Business or WhatsApp, we may collect the information you choose to share.

## 2. Cookies and Tracking
We use cookies to operate the site, remember preferences and analyze traffic. You may set your browser to reject them; some features may not be available. We use necessary, preference, and analytics/performance (third-party) cookies.

## 3. Use of your Personal Data
- Coordinate, confirm and follow up on installation, cleaning and membership services.
- Process payments and billing through our payment providers.
- Communicate with you by phone, WhatsApp, SMS or email about appointments, reminders or changes.
- Send promotions related to our services, unless you opt out.
- Comply with legal, accounting and regulatory obligations applicable in Puerto Rico.

## 4. Retention and Deletion
We retain your Personal Data only as long as necessary for the described purposes, including the **installation warranty (5 years)** and legal or accounting obligations. You may request correction or deletion at any time, unless we must retain it by legal obligation.

## 5. Disclosure of Personal Data
**The Company does not sell your Personal Data.** We may disclose it: (i) to providers who assist our operations (payment processors, marketing platforms); (ii) when required by law or public authorities; (iii) to protect rights, property or safety; or (iv) in a merger, acquisition or sale of assets.

## 6. Security of your Data
We use reasonable, commercially acceptable measures to protect your data. No method of transmission over the internet is 100% secure. **We do not store card numbers;** this is handled directly by external payment processors.

## 7. Third-Party Services
We may use third-party services such as Google Analytics, Meta Ads and billing platforms, which process data under their own privacy policies.

## 8. Children's Policy
Our Service is not directed to minors under 18 and we do not knowingly collect their information. A parent or guardian may contact us to request deletion.

## 9. Changes to this Policy
We may update this Policy periodically, posting the new version on zramos.com.

## 10. Contact
If you have questions about this Policy, contact us through zramos.com or our official channels.$md$,
  legal_data_es = $md$# Política de Protección de Datos

**Zafacones Ramos LLC** — Última actualización: noviembre 2026

Esta Política de Protección de Datos complementa nuestra Política de Privacidad y resume, de forma clara, cómo tratamos la información personal de nuestros clientes en Puerto Rico y los derechos que usted tiene sobre ella.

## 1. Responsable del Tratamiento
El responsable del tratamiento de sus datos es **Zafacones Ramos LLC**, con oficinas en Bayamón, Puerto Rico. Para cualquier asunto relacionado con sus datos, contáctenos a través de zramos.com o nuestros canales oficiales.

## 2. Qué Datos Tratamos y Para Qué
Tratamos únicamente los datos necesarios para prestarle el servicio: datos de identificación y contacto, dirección de la propiedad, historial de servicios y datos de facturación. Las finalidades son: coordinar y ejecutar el servicio contratado, facturar y cobrar, cumplir la garantía, y cumplir obligaciones legales y contables.

## 3. Base del Tratamiento
Tratamos sus datos sobre la base de: (i) la ejecución del contrato de servicio que usted solicita; (ii) su consentimiento para comunicaciones promocionales; y (iii) el cumplimiento de obligaciones legales aplicables en Puerto Rico.

## 4. Conservación
Conservamos sus datos mientras exista relación de servicio y, posteriormente, durante los plazos exigidos por la **garantía de instalación (5 años)** y las obligaciones legales, contables y fiscales. Cumplidos esos plazos, los datos se eliminan o anonimizan.

## 5. Seguridad
Aplicamos medidas técnicas y organizativas razonables para proteger sus datos contra acceso, alteración o divulgación no autorizados. **No almacenamos números de tarjeta;** los pagos los procesan proveedores externos certificados PCI-DSS.

## 6. No Venta de Datos
**No vendemos sus datos personales.** Solo los compartimos con proveedores que nos asisten en la operación (pagos, mensajería, mercadeo) bajo sus propias obligaciones de confidencialidad, o cuando la ley lo exija.

## 7. Sus Derechos
Usted tiene derecho a: **acceder** a sus datos, solicitar su **corrección** cuando sean inexactos, solicitar su **eliminación** (salvo obligación legal de conservarlos), **oponerse** al uso de sus datos para mercadeo, y **retirar su consentimiento** en cualquier momento. Para ejercerlos, contáctenos; responderemos en un plazo razonable.

## 8. Reclamaciones
Si entiende que sus derechos no han sido atendidos, puede acudir al Departamento de Asuntos del Consumidor (DACO) de Puerto Rico o a la autoridad competente.

## 9. Contacto
Para ejercer sus derechos o hacer preguntas sobre sus datos, contáctenos a través de zramos.com o nuestros canales oficiales.$md$,
  legal_data_en = $md$# Data Protection Policy

**Zafacones Ramos LLC** — Last updated: November 2026

*This is a courtesy translation; the Spanish version prevails.*

This Data Protection Policy complements our Privacy Policy and summarizes how we handle our clients' personal information in Puerto Rico and the rights you have over it.

## 1. Data Controller
The controller of your data is **Zafacones Ramos LLC**, with offices in Bayamón, Puerto Rico. For any matter related to your data, contact us through zramos.com or our official channels.

## 2. What Data We Process and Why
We process only the data needed to provide the service: identification and contact data, property address, service history and billing data. Purposes: coordinate and perform the contracted service, bill and collect, honor the warranty, and comply with legal and accounting obligations.

## 3. Basis for Processing
We process your data based on: (i) performance of the service contract you request; (ii) your consent for promotional communications; and (iii) compliance with applicable legal obligations in Puerto Rico.

## 4. Retention
We retain your data while a service relationship exists and thereafter for the periods required by the **installation warranty (5 years)** and legal, accounting and tax obligations. After those periods, data is deleted or anonymized.

## 5. Security
We apply reasonable technical and organizational measures to protect your data. **We do not store card numbers;** payments are processed by external PCI-DSS certified providers.

## 6. No Sale of Data
**We do not sell your personal data.** We only share it with providers who assist our operations under confidentiality obligations, or when required by law.

## 7. Your Rights
You have the right to: **access** your data, request its **correction**, request its **deletion** (unless a legal obligation requires retention), **object** to its use for marketing, and **withdraw consent** at any time. To exercise them, contact us.

## 8. Complaints
If you believe your rights have not been addressed, you may contact the Puerto Rico Department of Consumer Affairs (DACO) or the competent authority.

## 9. Contact
To exercise your rights or ask questions, contact us through zramos.com or our official channels.$md$,
  legal_refund_es = $md$# Política de Devolución y Reembolso

**Zafacones Ramos LLC** — Última actualización: noviembre 2026

Esta Política explica cómo manejamos cancelaciones, devoluciones y reembolsos, en cumplimiento con la Ley de 2026 y la reglamentación del Departamento de Asuntos del Consumidor (DACO) de Puerto Rico.

## 1. Cancelación Antes de Iniciar el Servicio
Usted puede cancelar una Orden de Servicio **antes de que comiencen los trabajos** y recibir el reembolso del monto pagado, menos cualquier costo razonable ya incurrido (por ejemplo, materiales adquiridos a pedido o visitas de evaluación coordinadas).

## 2. Servicios de Instalación Ya Iniciados
**Una vez iniciado un servicio de instalación, incluyendo la excavación, los costos incurridos hasta ese momento no son reembolsables.** Esto se debe a la naturaleza del trabajo (mano de obra, maquinaria y materiales ya comprometidos). Cualquier balance no ejecutado se evaluará caso por caso.

## 3. Servicios de Limpieza y Hydro-Jet
Los servicios de limpieza y Hydro-Jet se consideran prestados una vez realizada la visita y el trabajo. Si usted no queda satisfecho, contáctenos dentro de **7 días** para evaluar una re-inspección o corrección según nuestra garantía de servicio.

## 4. Membresías de Mantenimiento
Las membresías son recurrentes. Usted puede **cancelar en cualquier momento**; la cancelación detiene los cobros futuros y la membresía permanece activa hasta el final del período ya pagado. **Los períodos ya facturados y los ciclos ya prestados no son reembolsables.** Las ofertas con compromiso mínimo (por ejemplo, 3 ciclos) se rigen por los términos aceptados al contratar.

## 5. Productos
Los productos adquiridos pueden devolverse dentro de **15 días** si están sin usar y en su empaque original. Los productos personalizados o instalados no son elegibles para devolución. Los costos de envío o traslado no son reembolsables.

## 6. Cómo Solicitar un Reembolso
Contáctenos a través de zramos.com o nuestros canales oficiales indicando su número de orden y el motivo. Los reembolsos aprobados se procesan **al mismo método de pago original** dentro de un plazo razonable (sujeto a los tiempos del procesador de pago).

## 7. Sus Derechos como Consumidor
Esta Política no limita los derechos que le correspondan bajo la ley de Puerto Rico. Ante cualquier controversia, intentaremos primero una solución directa; usted también puede acudir al **DACO**.

## 8. Contacto
Para cancelaciones, devoluciones o reembolsos, contáctenos a través de zramos.com o nuestros canales oficiales.$md$,
  legal_refund_en = $md$# Refund and Cancellation Policy

**Zafacones Ramos LLC** — Last updated: November 2026

*This is a courtesy translation; the Spanish version prevails.*

This Policy explains how we handle cancellations, returns and refunds, in compliance with the regulations of the Puerto Rico Department of Consumer Affairs (DACO).

## 1. Cancellation Before Service Begins
You may cancel a Service Order **before work begins** and receive a refund of the amount paid, less any reasonable costs already incurred (e.g., made-to-order materials or coordinated evaluation visits).

## 2. Installation Services Already Started
**Once an installation service, including excavation, has begun, the costs incurred are non-refundable** due to the nature of the work (labor, machinery and committed materials). Any unperformed balance is assessed case by case.

## 3. Cleaning and Hydro-Jet Services
Cleaning and Hydro-Jet services are considered rendered once the visit and work are completed. If you are not satisfied, contact us within **7 days** to assess a re-inspection or correction under our service warranty.

## 4. Maintenance Memberships
Memberships are recurring. You may **cancel at any time**; cancellation stops future charges and the membership remains active until the end of the already-paid period. **Already-billed periods and already-rendered cycles are non-refundable.** Offers with a minimum commitment (e.g., 3 cycles) are governed by the terms accepted at signup.

## 5. Products
Purchased products may be returned within **15 days** if unused and in original packaging. Customized or installed products are not eligible. Shipping or transport costs are non-refundable.

## 6. How to Request a Refund
Contact us through zramos.com or our official channels with your order number and reason. Approved refunds are processed **to the original payment method** within a reasonable time (subject to the payment processor).

## 7. Your Consumer Rights
This Policy does not limit your rights under Puerto Rico law. For any dispute, we will first attempt a direct resolution; you may also contact **DACO**.

## 8. Contact
For cancellations, returns or refunds, contact us through zramos.com or our official channels.$md$
where tenant_id = '61205cb9-1418-4bfa-a029-bbb44d4e4310';
