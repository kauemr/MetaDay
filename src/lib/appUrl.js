const DEFAULT_APP_URL = 'https://kauemr.github.io/MetaDay/';

export function resolveAppUrl(value) {
  const candidate = typeof value === 'string' && value.trim()
    ? value.trim()
    : DEFAULT_APP_URL;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('VITE_APP_URL precisa ser uma URL absoluta válida.');
  }

  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  const isSecureProtocol = parsed.protocol === 'https:'
    || (parsed.protocol === 'http:' && isLocalhost);

  if (!isSecureProtocol) {
    throw new Error('VITE_APP_URL deve usar HTTPS (HTTP só é permitido em localhost).');
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('VITE_APP_URL não pode conter credenciais, query string ou fragmento.');
  }

  let path = parsed.pathname;
  while (path.endsWith('/')) path = path.slice(0, -1);
  return `${parsed.origin}${path}/`;
}
