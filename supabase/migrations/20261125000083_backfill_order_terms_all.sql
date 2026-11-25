-- Backfill de Términos y Condiciones en TODOS los forms de pedido de Zafacones que aún no tienen (placeholder
-- PENDIENTE_/PENDING_ o null). Hallazgo (test 2026-11-25): ninguno de los 6 forms tenía T&C reales → cada compra
-- en LIVE sería un cobro sin contrato aceptado (exposición legal). El OrderModal ya renderiza FormTermsBlock
-- (acordeón leíble + checkbox con firma digital = audit + email) cuando el form tiene terms reales.
--
-- Se aplica un MAESTRO general fuerte (extraído del Contrato Unificado de Zafacones, `~/Escritorio/ZR/
-- Contrato_Zafacones_1pag_A.pdf`, reforzado a beneficio/protección de la Compañía: relevo de responsabilidad,
-- indemnización, límite = monto pagado, fuerza mayor, cobro recurrente autorizado si aplica, ley de PR, renuncia
-- a class action y a juicio por jurado, aceptación electrónica Ley 148/2004). Hydro-Jet conserva su versión
-- específica (migr 82): el WHERE excluye los que ya tienen terms reales. `**texto**` = negrita (TermsAccordion).
-- Idempotente: solo toca forms con placeholder/null. Específico del tenant Zafacones.

update public.tenant_order_forms set updated_at = now(),
 terms_es = $es$TÉRMINOS Y CONDICIONES DE SERVICIO — ZAFACONES RAMOS

El presente servicio o producto se contrata con Zafacones Ramos, entidad organizada bajo las leyes del Estado Libre Asociado de Puerto Rico, con oficinas en Bayamón, PR ("la Compañía"), por el cliente que acepta estos términos ("el Cliente").

1. OBJETO. La Compañía prestará el/los servicio(s) o entregará el/los producto(s) seleccionados por el Cliente, conforme a las especificaciones acordadas y mostradas en el resumen de su pedido. Para servicios de limpieza/sanitización el alcance incluye el trabajo y reporte por visita; para instalación, la excavación, instalación y acabado básico del área; para orientación o asesoría, la información provista, sin responsabilidad sobre las decisiones del Cliente; para productos, la entrega del artículo seleccionado.

2. OBLIGACIONES Y DECLARACIONES DEL CLIENTE. **El Cliente declara ser el propietario de la propiedad/artículo o contar con autorización expresa del propietario y/o la administración.** El Cliente se obliga a garantizar acceso seguro el día del servicio y a declarar, antes del inicio, la existencia de tuberías, líneas eléctricas, cables subterráneos, materiales peligrosos o cualquier condición que pudiera verse afectada. **La falta de declaración de dichas condiciones exime a la Compañía de toda responsabilidad por daños resultantes.**

3. CONDICIONES Y COSTOS ADICIONALES. Si el acceso estuviese bloqueado, el terreno resultara excesivamente rocoso, fuese necesario romper piso o remover obstáculos, o las condiciones excedieran lo razonablemente esperado, dichos trabajos conllevarán un costo adicional informado al Cliente antes de proceder, o la Compañía podrá reprogramar.

4. GARANTÍA DE SERVICIO. La Compañía se compromete a prestar el servicio con calidad profesional. Si el Cliente no quedara satisfecho, podrá contactar dentro de las 48 horas siguientes para reprogramación o corrección sin costo adicional. **Quedan excluidos de toda garantía el desgaste, corrosión, óxido o deterioro preexistente, así como daños por uso, terceros o causas ajenas a la Compañía.**

5. RELEVO DE RESPONSABILIDAD Y ASUNCIÓN DE RIESGO. **En la máxima medida permitida por la ley, el Cliente libera y exime a Zafacones Ramos, sus dueños, fundadores, empleados, contratistas, subcontratistas y representantes, de toda responsabilidad por reclamos, daños, pérdidas, demandas o procedimientos que surjan de:** instalaciones o condiciones no declaradas por el Cliente; condiciones preexistentes de la propiedad o infraestructura; movimiento o asentamiento del terreno tras el servicio por causas ajenas a la Compañía; el uso, abandono o falta de mantenimiento posterior; decisiones del Cliente basadas en orientación de la Compañía; y daños a propiedad de terceros no atribuibles a negligencia grave o dolo de la Compañía. Esta cláusula no releva a la Compañía por negligencia grave, dolo, ni por responsabilidades que no puedan renunciarse válidamente conforme a la ley.

6. INDEMNIZACIÓN. **El Cliente se obliga a indemnizar, defender y mantener libre de responsabilidad a Zafacones Ramos** frente a cualquier reclamación, demanda, multa o gasto (incluyendo honorarios legales razonables) de terceros que surja de: información falsa o incompleta del Cliente; la falta de autorizaciones necesarias; el incumplimiento del Cliente; o el uso indebido del área, equipo o producto.

7. LIMITACIÓN DE RESPONSABILIDAD. **En caso de determinarse responsabilidad de la Compañía, esta no excederá en ningún caso el monto total efectivamente pagado por el Cliente por el servicio o producto objeto de este contrato.** La Compañía no será responsable por daños indirectos, incidentales, especiales, consecuentes ni punitivos.

8. FUERZA MAYOR. Ninguna de las Partes será responsable por incumplimientos o retrasos causados por eventos fuera de su control razonable (fenómenos atmosféricos, actos gubernamentales, huelgas, pandemias o cualquier caso fortuito o de fuerza mayor).

9. FACTURACIÓN RECURRENTE (SI APLICA). Para servicios recurrentes, **el Cliente autoriza expresamente el cobro automático recurrente, en la frecuencia elegida y mostrada en el resumen de su pedido, al método de pago registrado,** vigente hasta cancelación activa. El Cliente puede actualizar su método de pago o cancelar según las condiciones del servicio.

10. LEY APLICABLE Y RESOLUCIÓN DE DISPUTAS. Este contrato se rige por las leyes del Estado Libre Asociado de Puerto Rico. Las Partes acuerdan resolver de buena fe cualquier controversia antes de acudir a los tribunales competentes de Puerto Rico, los cuales tendrán jurisdicción exclusiva. **El Cliente renuncia expresamente a cualquier acción colectiva (class action) y acepta que toda reclamación se manejará de forma individual.**

11. RENUNCIA A JUICIO POR JURADO. **Ambas Partes renuncian voluntariamente, en la medida permitida por ley, al derecho a juicio por jurado** en cualquier litigio o procedimiento que surja de o esté relacionado con este contrato.

12. DIVISIBILIDAD Y ACUERDO ÍNTEGRO. Si alguna disposición fuese declarada inválida, las demás permanecerán en pleno vigor. Este documento, junto con los Términos de Servicio y la Política de Privacidad de la Compañía, constituye el acuerdo íntegro entre las Partes.

13. ACEPTACIÓN ELECTRÓNICA. **Al marcar la casilla de aceptación y proceder al pago, el Cliente manifiesta su aceptación expresa, informada y libre de estos términos,** con plena validez legal bajo la Ley Núm. 148 de 2004. Un registro digital de esta aceptación (fecha, hora, IP) se conservará como constancia.

Zafacones Ramos · Bayamón, Puerto Rico · (787) 603-3581 · servicio@zramos.com$es$,
 terms_en = $en$TERMS AND CONDITIONS OF SERVICE — ZAFACONES RAMOS

This service or product is contracted with Zafacones Ramos, an entity organized under the laws of the Commonwealth of Puerto Rico, with offices in Bayamón, PR ("the Company"), by the customer who accepts these terms ("the Customer").

1. SCOPE. The Company will provide the service(s) or deliver the product(s) selected by the Customer, per the agreed specifications shown in the order summary. For cleaning/sanitization, the scope includes the work and a per-visit report; for installation, excavation, installation, and basic finishing of the area; for guidance or advisory, the information provided, with no liability for the Customer's decisions; for products, delivery of the selected item.

2. CUSTOMER OBLIGATIONS AND REPRESENTATIONS. **The Customer represents being the owner of the property/item or having express authorization from the owner and/or management.** The Customer agrees to ensure safe access on the service day and to declare, before the work begins, any pipes, electrical lines, underground cables, hazardous materials, or conditions that could be affected. **Failure to declare such conditions releases the Company from all liability for resulting damages.**

3. CONDITIONS AND ADDITIONAL COSTS. If access is blocked, the ground is excessively rocky, floor-breaking or obstacle removal is required, or conditions exceed what is reasonably expected, such work will carry an additional cost disclosed to the Customer before proceeding, or the Company may reschedule.

4. SERVICE GUARANTEE. The Company commits to professional-quality service. If not satisfied, the Customer may contact the Company within 48 hours for rescheduling or correction at no additional cost. **Wear, corrosion, rust, or pre-existing deterioration, as well as damage from use, third parties, or causes outside the Company, are excluded from any guarantee.**

5. RELEASE OF LIABILITY AND ASSUMPTION OF RISK. **To the maximum extent permitted by law, the Customer releases and holds harmless Zafacones Ramos, its owners, founders, employees, contractors, subcontractors, and representatives from all liability** for claims, damages, losses, demands, or proceedings arising from: installations or conditions not declared by the Customer; pre-existing property or infrastructure conditions; ground movement or settling after service due to causes outside the Company; subsequent use, abandonment, or lack of maintenance; Customer decisions based on the Company's guidance; and damage to third-party property not attributable to the Company's gross negligence or willful misconduct. This clause does not release the Company for gross negligence, willful misconduct, or liabilities that cannot validly be waived under applicable law.

6. INDEMNIFICATION. **The Customer agrees to indemnify, defend, and hold Zafacones Ramos harmless** against any third-party claim, demand, fine, or expense (including reasonable legal fees) arising from: false or incomplete information from the Customer; lack of required authorizations; Customer breach; or misuse of the area, equipment, or product.

7. LIMITATION OF LIABILITY. **Should the Company be found liable, such liability shall in no case exceed the total amount actually paid by the Customer for the service or product under this contract.** The Company shall not be liable for indirect, incidental, special, consequential, or punitive damages.

8. FORCE MAJEURE. Neither Party shall be liable for breaches or delays caused by events beyond its reasonable control (weather, governmental acts, strikes, pandemics, or any act of God or force majeure).

9. RECURRING BILLING (IF APPLICABLE). For recurring services, **the Customer expressly authorizes recurring automatic charging, at the chosen frequency shown in the order summary, to the registered payment method,** valid until active cancellation. The Customer may update the payment method or cancel per the service conditions.

10. GOVERNING LAW AND DISPUTE RESOLUTION. This contract is governed by the laws of the Commonwealth of Puerto Rico. The Parties agree to resolve any controversy in good faith before resorting to the competent courts of Puerto Rico, which shall have exclusive jurisdiction. **The Customer expressly waives any class action and agrees that any claim shall be handled individually.**

11. WAIVER OF JURY TRIAL. **Both Parties voluntarily waive, to the extent permitted by law, the right to a jury trial** in any litigation or proceeding arising from or related to this contract.

12. SEVERABILITY AND ENTIRE AGREEMENT. If any provision is held invalid, the rest remain in full force. This document, together with the Company's Terms of Service and Privacy Policy, constitutes the entire agreement between the Parties.

13. ELECTRONIC ACCEPTANCE. **By checking the acceptance box and proceeding to payment, the Customer manifests express, informed, and free acceptance of these terms,** with full legal validity under Act No. 148 of 2004. A digital record of this acceptance (date, time, IP) will be kept as proof.

Zafacones Ramos · Bayamón, Puerto Rico · (787) 603-3581 · servicio@zramos.com$en$
where tenant_id = '61205cb9-1418-4bfa-a029-bbb44d4e4310'
  and (terms_es is null or terms_es like 'PENDIENTE_%' or terms_es like 'PENDING_%');

-- Quita cualquier campo termsAccepted redundante de los forms que ahora mostrarán FormTermsBlock (su propio checkbox).
delete from public.tenant_order_form_fields f
 where f.field_key = 'termsAccepted'
   and f.tenant_id = '61205cb9-1418-4bfa-a029-bbb44d4e4310'
   and exists (select 1 from public.tenant_order_forms o where o.id = f.form_id
               and o.terms_es is not null and o.terms_es not like 'PENDIENTE_%' and o.terms_es not like 'PENDING_%');
