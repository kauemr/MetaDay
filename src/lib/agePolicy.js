export const METADAY_TERMS_VERSION = '1.4';
export const METADAY_PRIVACY_VERSION = '2.4';

// This is an explicit self-declaration, not independent age verification.
export const MINIMUM_AGE_12_PLUS_DECLARATION = '12_plus_self_declaration_v1';

export function getSignupAgeEligibility(ageBand) {
  if (ageBand === '12_plus') {
    return {
      eligible: true,
      message: 'Você declarou ter 12 anos ou mais. O MetaDay não solicita documento, selfie nem data completa de nascimento para essa declaração. Ela é uma autodeclaração, não uma comprovação independente de idade.'
    };
  }
  if (ageBand === 'under_12') {
    return {
      eligible: false,
      message: 'O cadastro com conta sincronizada está disponível somente para quem declara ter 12 anos ou mais. Se você tem menos de 12 anos, não crie uma conta; converse com um adulto responsável. Você pode conhecer a demonstração temporária sem criar conta e sem inserir informações pessoais.'
    };
  }
  return {
    eligible: false,
    message: 'Confirme se você tem 12 anos ou mais para continuar.'
  };
}
