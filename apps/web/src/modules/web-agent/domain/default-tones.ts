// Tonos de servicio POR DEFECTO (T.3.2): se siembran al entrar a Entrenamiento si el tenant no los tiene,
// así el dueño ya ve/elige todos sin crearlos uno a uno. El ADN nace vacío y se destila practicando.
export const DEFAULT_TONES: { name: string; whenToUse: string }[] = [
  { name: "Consultivo-cálido", whenToUse: "Para cliente curioso-indeciso" },
  { name: "Directo-eficiente", whenToUse: "Para cliente apurado que quiere el grano" },
  { name: "Premium-formal", whenToUse: "Para cliente que valora estatus y formalidad" },
  { name: "Caribeño-cercano", whenToUse: "Para cliente local, trato familiar" },
  { name: "Educador-didáctico", whenToUse: "Para cliente que necesita que le expliquen" },
];
