export const MIN_LOGIN_PASSWORD_LENGTH = 6;
export const MIN_NEW_PASSWORD_LENGTH = 8;

export function isNewPasswordValid(password) {
  return typeof password === 'string' && password.length >= MIN_NEW_PASSWORD_LENGTH;
}
