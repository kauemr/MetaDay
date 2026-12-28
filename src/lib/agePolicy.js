export const METADAY_TERMS_VERSION = '1.3';
export const METADAY_PRIVACY_VERSION = '2.3';

// A self-declaration is not an age-assurance mechanism.
export const ADULT_AGE_DECLARATION = '18_plus_self_declaration_v1';

export function getSignupAgeEligibility(ageBand) {
  if (ageBand === 'adult') {
    return {
      eligible: false,
      message: 'Novos cadastros em nuvem estão temporariamente pausados. Declarar ter 18 anos ou mais, por si só, não comprova a idade. O MetaDay só reabrirá novos cadastros depois de concluir a avaliação de risco, definir um mecanismo de aferição proporcional e validar as proteções necessárias. Contas existentes continuam podendo entrar; para conhecer o aplicativo sem criar conta, use o modo de sessão temporária.'
    };
  }
  if (ageBand === 'child') {
    return {
      eligible: false,
      message: 'O cadastro para crianças com menos de 12 anos ainda não está disponível. O MetaDay pode guardar informações sobre hábitos, tarefas, metas, rotina e horários. A exposição desses registros pode revelar detalhes da vida da criança, e sequências ou lembretes podem gerar pressão para usar o aplicativo com frequência. São riscos possíveis, não danos inevitáveis. Para experimentar sem criar conta, use o modo de sessão temporária com orientação de um adulto responsável.'
    };
  }
  if (ageBand === 'adolescent') {
    return {
      eligible: false,
      message: 'O cadastro para adolescentes de 12 a 17 anos ainda não está disponível. Registros de rotina e progresso podem revelar informações pessoais, e o uso frequente de sequências ou lembretes pode gerar pressão. São riscos possíveis, não danos inevitáveis. Para experimentar sem criar conta, use o modo de sessão temporária e evite inserir informações privadas.'
    };
  }
  return {
    eligible: false,
    message: 'Selecione sua faixa etária para continuar.'
  };
}
