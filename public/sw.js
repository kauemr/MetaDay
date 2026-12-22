const CACHE = 'metaday-shell-v3';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll(['./', './manifest.webmanifest', './icon.svg'])
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then(keys =>
        Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
      )
    ])
  );
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const title = payload.title || 'MetaDay';
  const options = {
    body: payload.body || 'Está na hora de conferir suas metas!',
    icon: './icon.svg',
    badge: './icon.svg',
    data: { url: payload.url || './' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const appUrl = new URL(self.registration.scope);
  let targetUrl = appUrl.href;

  try {
    const requestedUrl = new URL(event.notification.data?.url || appUrl.href, appUrl);
    // Notificações só podem abrir páginas dentro do próprio aplicativo.
    if (
      requestedUrl.origin === appUrl.origin &&
      requestedUrl.pathname.startsWith(appUrl.pathname)
    ) {
      targetUrl = requestedUrl.href;
    }
  } catch {
    // Se a URL recebida for inválida, abre a página inicial do app.
  }

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.navigate(targetUrl);
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
      return response;
    }).catch(() => caches.match(event.request))
  );
});
