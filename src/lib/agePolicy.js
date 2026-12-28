export const METADAY_TERMS_VERSION = '1.1';
export const METADAY_PRIVACY_VERSION = '2.1';

// This is a self-declaration, not independent age verification.
export const ADULT_AGE_DECLARATION = '18_plus_self_declaration_v1';

export function getSignupAgeEligibility(ageBand) {
  if (ageBand === 'adult') {
    return { eligible: true, message: '' };
  }
  if (ageBand === 'minor') {
    return {
      eligible: false,
      message: 'O cadastro de menores de 18 anos ainda não está disponível. O MetaDay está preparando um processo seguro de participação e autorização de responsáveis. Não tente criar uma conta adulta em nome de outra pessoa.'
    };
  }
  return {
    eligible: false,
    message: 'Selecione sua faixa etária para continuar.'
  };
}
