export const METADAY_TERMS_VERSION = '1.2';
export const METADAY_PRIVACY_VERSION = '2.2';

// This is a self-declaration, not independent age verification.
export const ADULT_AGE_DECLARATION = '18_plus_self_declaration_v1';

export function getSignupAgeEligibility(ageBand) {
  if (ageBand === 'adult') {
    return { eligible: true, message: '' };
  }
  if (ageBand === 'child') {
    return {
      eligible: false,
      message: 'O cadastro para crianças com menos de 12 anos ainda não está disponível. O MetaDay pode guardar informações sobre hábitos, tarefas, metas, rotina, horários e bem-estar. A exposição desses registros pode revelar detalhes da vida da criança, e sequências ou lembretes podem gerar pressão para usar o aplicativo com frequência. Esses são riscos possíveis, não danos inevitáveis. O acesso infantil só poderá ser liberado depois da avaliação e implementação de proteções específicas e de um fluxo com responsável.'
    };
  }
  if (ageBand === 'adolescent') {
    return {
      eligible: false,
      message: 'O cadastro para adolescentes de 12 a 17 anos ainda não está disponível. Registros de rotina e progresso podem revelar informações pessoais, e o uso frequente de sequências ou lembretes pode gerar pressão. Esses são riscos possíveis, não danos inevitáveis. O acesso só poderá ser liberado depois da avaliação e implementação de proteções adequadas à idade e de um fluxo com responsável.'
    };
  }
  return {
    eligible: false,
    message: 'Selecione sua faixa etária para continuar.'
  };
}
