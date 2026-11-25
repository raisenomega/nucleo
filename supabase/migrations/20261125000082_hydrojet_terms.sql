-- Términos y Condiciones del servicio Hydro-Jet 250° (limpieza/sanitización de contenedores metálicos).
-- Pedido del dueño: que Hydro-Jet tenga el MISMO patrón que la oferta — poder clickear y LEER los términos,
-- no solo marcar un checkbox. Hallazgo: el form tenía `terms_es/en = 'PENDIENTE_v2b…'` (placeholder que el
-- OrderModal descarta) → solo mostraba el checkbox pelado del campo `termsAccepted`. El frontend YA soporta el
-- patrón: si el form tiene terms reales, `OrderModal` renderiza `FormTermsBlock` (acordeón leíble + checkbox
-- obligatorio, con firma digital = audit + email). Así que esto es SOLO datos:
--  (1) setear los términos reforzados (extraídos del Contrato Unificado de Zafacones Ramos, adaptados al servicio
--      de limpieza de contenedores y REFORZADOS a beneficio/protección de la Compañía: relevo de responsabilidad,
--      indemnización, límite = monto pagado, ley de PR, renuncia a class action y a juicio por jurado);
--  (2) ELIMINAR el campo `termsAccepted` (checkbox redundante — FormTermsBlock ya trae su propio checkbox).
-- `**texto**` = negrita (TermsAccordion lo renderiza). Específico del form de Hydro-Jet (Zafacones).

update public.tenant_order_forms set updated_at = now(),
 terms_es = $es$TÉRMINOS Y CONDICIONES — SERVICIO HYDRO-JET 250° (LIMPIEZA Y SANITIZACIÓN DE CONTENEDORES METÁLICOS / ZAFACONES)

El presente servicio se presta por Zafacones Ramos, entidad organizada bajo las leyes del Estado Libre Asociado de Puerto Rico, con oficinas en Bayamón, PR ("la Compañía"), al cliente que acepta estos términos ("el Cliente").

1. OBJETO. La Compañía presta el servicio Hydro-Jet 250°: lavado a presión a alta temperatura, sanitización y reporte digital por visita, de los contenedores metálicos o zafacones indicados por el Cliente. Para servicio recurrente, se presta en la frecuencia seleccionada por el Cliente, mostrada en el resumen de su pedido.

2. OBLIGACIONES Y DECLARACIONES DEL CLIENTE. **El Cliente declara ser el propietario del contenedor y la propiedad, o contar con autorización expresa del propietario y/o la administración.** El Cliente se obliga a: (a) garantizar acceso libre y seguro al/los contenedor(es) el día del servicio; (b) declarar, antes del servicio, la existencia de materiales peligrosos, residuos no estándar, instalaciones, superficies o condiciones que pudieran verse afectadas. **La falta de declaración de dichas condiciones exime a la Compañía de toda responsabilidad por daños resultantes.**

3. CONDICIONES Y COSTOS ADICIONALES. Si el acceso estuviese bloqueado, el contenedor contuviese residuos peligrosos o no estándar, o las condiciones excedieran lo razonablemente esperado para el servicio, dichos trabajos conllevarán un costo adicional informado al Cliente antes de proceder, o la Compañía podrá reprogramar el servicio.

4. GARANTÍA DE SERVICIO. La Compañía se compromete a prestar el servicio con calidad profesional. Si el Cliente no quedara satisfecho, podrá contactar a la Compañía dentro de las 48 horas siguientes para reprogramación o corrección sin costo adicional. **El servicio de limpieza no garantiza remover ni corrige corrosión, óxido, abolladuras, perforaciones o deterioro preexistente del contenedor, los cuales quedan expresamente excluidos.**

5. RELEVO DE RESPONSABILIDAD Y ASUNCIÓN DE RIESGO. **En la máxima medida permitida por la ley, el Cliente libera y exime a Zafacones Ramos, sus dueños, fundadores, empleados, contratistas, subcontratistas y representantes, de toda responsabilidad por reclamos, daños, pérdidas, demandas o procedimientos de cualquier naturaleza que surjan de:** condiciones preexistentes, corrosión o deterioro del contenedor; instalaciones, superficies o elementos no declarados por el Cliente; el uso, movimiento, abandono o falta de mantenimiento del contenedor una vez finalizado el servicio; y cualquier daño a propiedad de terceros no atribuible a negligencia grave o dolo de la Compañía. Esta cláusula no releva a la Compañía por negligencia grave, dolo, ni por responsabilidades que no puedan renunciarse válidamente conforme a la ley.

6. INDEMNIZACIÓN. **El Cliente se obliga a indemnizar, defender y mantener libre de responsabilidad a Zafacones Ramos** frente a cualquier reclamación, demanda, multa o gasto (incluyendo honorarios legales razonables) de terceros que surja de: información falsa o incompleta provista por el Cliente; la falta de autorizaciones necesarias; el incumplimiento del Cliente; o el uso indebido del contenedor o área.

7. LIMITACIÓN DE RESPONSABILIDAD. **En caso de determinarse responsabilidad de la Compañía, esta no excederá en ningún caso el monto total efectivamente pagado por el Cliente por el servicio objeto de este contrato.** La Compañía no será responsable por daños indirectos, incidentales, especiales, consecuentes ni punitivos.

8. FUERZA MAYOR. Ninguna de las Partes será responsable por incumplimientos o retrasos causados por eventos fuera de su control razonable (fenómenos atmosféricos, actos gubernamentales, huelgas, pandemias o cualquier caso fortuito o de fuerza mayor).

9. FACTURACIÓN RECURRENTE (SI APLICA). Para servicio recurrente, **el Cliente autoriza expresamente el cobro automático recurrente, en la frecuencia elegida y mostrada en el resumen de su pedido, al método de pago registrado,** vigente hasta que el Cliente cancele activamente. El Cliente puede actualizar su método de pago o cancelar en cualquier momento según las condiciones del servicio.

10. LEY APLICABLE Y RESOLUCIÓN DE DISPUTAS. Este contrato se rige por las leyes del Estado Libre Asociado de Puerto Rico. Las Partes acuerdan resolver de buena fe cualquier controversia antes de acudir a los tribunales competentes de Puerto Rico, los cuales tendrán jurisdicción exclusiva. **El Cliente renuncia expresamente a cualquier acción colectiva (class action) y acepta que toda reclamación se manejará de forma individual.**

11. RENUNCIA A JUICIO POR JURADO. **Ambas Partes renuncian voluntariamente, en la medida permitida por ley, al derecho a juicio por jurado** en cualquier litigio o procedimiento que surja de o esté relacionado con este contrato.

12. DIVISIBILIDAD Y ACUERDO ÍNTEGRO. Si alguna disposición fuese declarada inválida, las demás permanecerán en pleno vigor. Este documento, junto con los Términos de Servicio y la Política de Privacidad de la Compañía, constituye el acuerdo íntegro entre las Partes.

13. ACEPTACIÓN ELECTRÓNICA. **Al marcar la casilla de aceptación y proceder al pago, el Cliente manifiesta su aceptación expresa, informada y libre de estos términos,** con plena validez legal bajo la Ley Núm. 148 de 2004. Un registro digital de esta aceptación (fecha, hora, IP) se conservará como constancia.

Zafacones Ramos · Bayamón, Puerto Rico · (787) 603-3581 · servicio@zramos.com$es$,
 terms_en = $en$TERMS AND CONDITIONS — HYDRO-JET 250° SERVICE (CLEANING & SANITIZATION OF METAL CONTAINERS / BINS)

This service is provided by Zafacones Ramos, an entity organized under the laws of the Commonwealth of Puerto Rico, with offices in Bayamón, PR ("the Company"), to the customer who accepts these terms ("the Customer").

1. SCOPE. The Company provides the Hydro-Jet 250° service: high-temperature pressure washing, sanitization, and a digital report per visit, of the metal containers or bins indicated by the Customer. For recurring service, it is provided at the frequency selected by the Customer, shown in the order summary.

2. CUSTOMER OBLIGATIONS AND REPRESENTATIONS. **The Customer represents being the owner of the container and property, or having express authorization from the owner and/or management.** The Customer agrees to: (a) ensure free and safe access to the container(s) on the service day; (b) declare, before the service, any hazardous materials, non-standard waste, installations, surfaces, or conditions that could be affected. **Failure to declare such conditions releases the Company from all liability for resulting damages.**

3. CONDITIONS AND ADDITIONAL COSTS. If access is blocked, the container holds hazardous or non-standard waste, or conditions exceed what is reasonably expected, such work will carry an additional cost disclosed to the Customer before proceeding, or the Company may reschedule.

4. SERVICE GUARANTEE. The Company commits to professional-quality service. If not satisfied, the Customer may contact the Company within 48 hours for rescheduling or correction at no additional cost. **The cleaning service does not guarantee to remove or correct corrosion, rust, dents, perforations, or pre-existing container deterioration, which are expressly excluded.**

5. RELEASE OF LIABILITY AND ASSUMPTION OF RISK. **To the maximum extent permitted by law, the Customer releases and holds harmless Zafacones Ramos, its owners, founders, employees, contractors, subcontractors, and representatives from all liability** for claims, damages, losses, demands, or proceedings arising from: pre-existing conditions, corrosion, or deterioration of the container; installations, surfaces, or elements not declared by the Customer; use, movement, abandonment, or lack of maintenance of the container after service; and any damage to third-party property not attributable to the Company's gross negligence or willful misconduct. This clause does not release the Company for gross negligence, willful misconduct, or liabilities that cannot validly be waived under applicable law.

6. INDEMNIFICATION. **The Customer agrees to indemnify, defend, and hold Zafacones Ramos harmless** against any third-party claim, demand, fine, or expense (including reasonable legal fees) arising from: false or incomplete information provided by the Customer; lack of required authorizations; Customer breach; or misuse of the container or area.

7. LIMITATION OF LIABILITY. **Should the Company be found liable, such liability shall in no case exceed the total amount actually paid by the Customer for the service under this contract.** The Company shall not be liable for indirect, incidental, special, consequential, or punitive damages.

8. FORCE MAJEURE. Neither Party shall be liable for breaches or delays caused by events beyond its reasonable control (weather, governmental acts, strikes, pandemics, or any act of God or force majeure).

9. RECURRING BILLING (IF APPLICABLE). For recurring service, **the Customer expressly authorizes recurring automatic charging, at the chosen frequency shown in the order summary, to the registered payment method,** valid until the Customer actively cancels. The Customer may update the payment method or cancel at any time under the service conditions.

10. GOVERNING LAW AND DISPUTE RESOLUTION. This contract is governed by the laws of the Commonwealth of Puerto Rico. The Parties agree to resolve any controversy in good faith before resorting to the competent courts of Puerto Rico, which shall have exclusive jurisdiction. **The Customer expressly waives any class action and agrees that any claim shall be handled individually.**

11. WAIVER OF JURY TRIAL. **Both Parties voluntarily waive, to the extent permitted by law, the right to a jury trial** in any litigation or proceeding arising from or related to this contract.

12. SEVERABILITY AND ENTIRE AGREEMENT. If any provision is held invalid, the rest remain in full force. This document, together with the Company's Terms of Service and Privacy Policy, constitutes the entire agreement between the Parties.

13. ELECTRONIC ACCEPTANCE. **By checking the acceptance box and proceeding to payment, the Customer manifests express, informed, and free acceptance of these terms,** with full legal validity under Act No. 148 of 2004. A digital record of this acceptance (date, time, IP) will be kept as proof.

Zafacones Ramos · Bayamón, Puerto Rico · (787) 603-3581 · servicio@zramos.com$en$
where id = '44444444-0000-4000-a000-000000000001' and tenant_id = '61205cb9-1418-4bfa-a029-bbb44d4e4310';

-- Quita el checkbox redundante: FormTermsBlock (que ahora se mostrará) ya trae su propio checkbox obligatorio
-- con firma digital (audit + email). Dejar ambos mostraría dos casillas de aceptación.
delete from public.tenant_order_form_fields
 where form_id = '44444444-0000-4000-a000-000000000001' and field_key = 'termsAccepted';
