const CACHE = 'metaday-shell-v5';
const APP_SHELL = new URL('./', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', './manifest.webmanifest', './icon.svg']);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('metaday-') && key !== CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 80) : '';
  const body = typeof payload.body === 'string' ? payload.body.trim().slice(0, 240) : '';

  event.waitUntil(self.registration.showNotification(title || 'MetaDay', {
    body: body || 'Está na hora de conferir suas metas!',
    icon: './icon.svg',
    badge: './icon.svg',
    data: { url: typeof payload.url === 'string' ? payload.url.slice(0, 500) : './' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const appUrl = new URL(self.registration.scope);
  let targetUrl = appUrl.href;

  try {
    const requestedUrl = new URL(event.notification.data?.url || appUrl.href, appUrl);
    if (
      requestedUrl.origin === appUrl.origin &&
      requestedUrl.pathname.startsWith(appUrl.pathname)
    ) {
      targetUrl = requestedUrl.href;
    }
  } catch {
    // Invalid notification links open the application home instead.
  }

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        try {
          await client.navigate(targetUrl);
        } catch {
          // The existing app window can still be focused if navigation is unavailable.
        }
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (
    request.method !== 'GET' ||
    requestUrl.origin !== self.location.origin ||
    request.headers.has('range')
  ) return;

  event.respondWith((async () => {
    let cache = null;
    try {
      cache = await caches.open(CACHE);
    } catch {
      // The app should still work online when Cache Storage is unavailable.
    }

    try {
      const response = await fetch(request);

      // Never cache callback URLs or requests that may contain temporary auth codes.
      if (cache && !requestUrl.search && response.ok && response.type === 'basic') {
        try {
          await cache.put(request, response.clone());
        } catch {
          // A cache quota or storage error must not interrupt the network response.
        }
      }
      return response;
    } catch {
      if (cache) {
        try {
          const cached = await cache.match(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            const shell = await cache.match(APP_SHELL);
            if (shell) return shell;
          }
        } catch {
          // Storage failures fall through to a network error response.
        }
      }
      return Response.error();
    }
  })());
});
