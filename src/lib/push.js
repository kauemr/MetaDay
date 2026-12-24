export function urlBase64ToUint8Array(base64String) {
  if (typeof base64String !== 'string' || !base64String.trim()) {
    throw new TypeError('A chave pública de notificações está vazia ou inválida.');
  }

  const normalized = base64String.trim().replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new TypeError('A chave pública de notificações possui caracteres inválidos.');
  }

  const unpadded = normalized.replace(/=+$/, '');
  if (unpadded.length % 4 === 1) {
    throw new TypeError('A chave pública de notificações possui um tamanho inválido.');
  }

  const base64 = unpadded + '='.repeat((4 - unpadded.length % 4) % 4);
  const raw = atob(base64);
  return Uint8Array.from(raw, character => character.charCodeAt(0));
}
