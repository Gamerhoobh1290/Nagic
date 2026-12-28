const CACHE_NAMESPACE = 'nexplay-web-';
const LEGACY_CACHE_NAMESPACES = Object.freeze(['nexplay-shell-']);
const CACHE_VERSION = '3f18466ba2fe7f9d';
const CACHE_NAME = `${CACHE_NAMESPACE}shell-${CACHE_VERSION}`;
const NAVIGATION_TIMEOUT_MS = 4500;
const CRITICAL_ASSETS = Object.freeze([
  "./",
  "./404.html",
  "./assets/NexPlay_N_final_256.ico",
  "./components/layout.html",
  "./components/modals.html",
  "./components/player.html",
  "./components/sidebar.html",
  "./css/animations.css",
  "./css/base.css",
  "./css/components.css",
  "./css/tailwind.generated.css",
  "./css/theme.css",
  "./index.html",
  "./js/app.js",
  "./js/bootstrap.js",
  "./js/core/account-sync.js",
  "./js/core/audio-context.js",
  "./js/core/audio.js",
  "./js/core/error-boundary.js",
  "./js/core/firebase-config.js",
  "./js/core/state.js",
  "./js/core/storage.js",
  "./js/features/account-sync.js",
  "./js/features/modals.js",
  "./js/features/player.js",
  "./js/features/playlists.js",
  "./js/features/queue.js",
  "./js/features/search.js",
  "./js/features/sidebar.js",
  "./js/features/stats.js",
  "./js/features/visualizer.js",
  "./js/legacy-api.js",
  "./js/legacy/app-init.js",
  "./js/legacy/helpers.js",
  "./js/legacy/library.js",
  "./js/legacy/modals-and-modes.js",
  "./js/legacy/online-music.js",
  "./js/legacy/online-playlists.js",
  "./js/legacy/player.js",
  "./js/legacy/queue.js",
  "./js/legacy/rendering.js",
  "./js/legacy/runtime-config.js",
  "./js/legacy/runtime-state.js",
  "./js/legacy/settings-and-video.js",
  "./js/legacy/smart-playlists.js",
  "./js/legacy/theme-and-shortcuts.js",
  "./js/legacy/visualizer.js",
  "./js/ui/dialog-focus.js",
  "./js/ui/dom-utils.js",
  "./js/ui/layout.js",
  "./js/ui/setting-help-tooltips.js",
  "./js/ui/theme.js",
  "./js/ui/toast.js",
  "./js/utils/helpers.js",
  "./js/utils/keyboard-shortcuts.js",
  "./manifest.iphone.webmanifest",
  "./manifest.webmanifest",
  "./Nagic.html",
  "./Nagic.mobile.html",
  "./nexplay-icon-brand.png",
  "./nexplay-next/audio-queue-engine.js",
  "./nexplay-next/bootstrap.file.js",
  "./nexplay-next/bootstrap.js",
  "./nexplay-next/core/feature-flags.js",
  "./nexplay-next/core/playback-engine.js",
  "./nexplay-next/core/plugin-registry.js",
  "./nexplay-next/core/selectors.js",
  "./nexplay-next/core/store.js",
  "./nexplay-next/core/types.js",
  "./nexplay-next/electron-preload.cjs",
  "./nexplay-next/google-signin.js",
  "./nexplay-next/legacy-online-music-helpers.js",
  "./nexplay-next/loader.js",
  "./nexplay-next/protocol-manifest.js",
  "./nexplay-next/services/automation-engine.js",
  "./nexplay-next/services/background-jobs.js",
  "./nexplay-next/services/enrichment-worker-client.js",
  "./nexplay-next/services/file-system-library.js",
  "./nexplay-next/services/indexeddb-storage.js",
  "./nexplay-next/services/observability.js",
  "./nexplay-next/services/pwa.js",
  "./nexplay-next/services/security.js",
  "./nexplay-next/services/semantic-intelligence.js",
  "./nexplay-next/services/storage-adapter.js",
  "./nexplay-next/services/supabase-sync-service.js",
  "./nexplay-next/services/sync-service.js",
  "./nexplay-next/ui/action-registry.js",
  "./nexplay-next/ui/command-palette.js",
  "./nexplay-next/ui/focus-trap.js",
  "./nexplay-next/ui/rules-panel.js",
  "./nexplay-next/ui/virtualized-track-list.js",
  "./nexplay-next/workers/enrichment.worker.js",
  "./NexPlay.html",
  "./NexPlay.mobile.html",
  "./vendor/chart/chart.umd.min.js",
  "./vendor/firebase/sdk.js",
  "./vendor/fonts/outfit/300.css",
  "./vendor/fonts/outfit/500.css",
  "./vendor/fonts/outfit/700.css",
  "./vendor/fonts/outfit/900.css",
  "./vendor/fonts/outfit/files/outfit-latin-100-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-100-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-200-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-200-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-300-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-300-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-400-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-400-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-500-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-500-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-600-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-600-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-700-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-700-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-800-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-800-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-900-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-900-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-100-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-100-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-200-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-200-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-300-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-300-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-400-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-400-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-500-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-500-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-600-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-600-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-700-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-700-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-800-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-800-normal.woff2",
  "./vendor/fonts/outfit/files/outfit-latin-ext-900-normal.woff",
  "./vendor/fonts/outfit/files/outfit-latin-ext-900-normal.woff2",
  "./vendor/fonts/space-mono/400-italic.css",
  "./vendor/fonts/space-mono/400.css",
  "./vendor/fonts/space-mono/700.css",
  "./vendor/fonts/space-mono/files/space-mono-latin-400-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-400-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-400-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-400-normal.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-700-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-700-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-700-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-700-normal.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-400-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-400-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-400-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-400-normal.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-700-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-700-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-700-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-latin-ext-700-normal.woff2",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-400-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-400-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-400-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-400-normal.woff2",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-700-italic.woff",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-700-italic.woff2",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-700-normal.woff",
  "./vendor/fonts/space-mono/files/space-mono-vietnamese-700-normal.woff2",
  "./vendor/lucide/lucide.min.js"
]);
const SCOPE_URL = new URL(self.registration.scope);
const CRITICAL_PATHS = new Set(
  CRITICAL_ASSETS.map((asset) => new URL(asset, SCOPE_URL).pathname)
);
const MEDIA_DESTINATIONS = new Set(['audio', 'video']);
const MEDIA_EXTENSION_PATTERN = /\.(?:aac|flac|m3u8|m4a|mp3|mp4|oga|ogg|opus|ts|wav|webm)(?:$|[?#])/i;

function isYouTubeHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  return host === 'youtu.be'
    || host === 'youtube.com'
    || host.endsWith('.youtube.com')
    || host === 'youtube-nocookie.com'
    || host.endsWith('.youtube-nocookie.com')
    || host === 'googlevideo.com'
    || host.endsWith('.googlevideo.com')
    || host === 'ytimg.com'
    || host.endsWith('.ytimg.com');
}

function isMediaOrRangeRequest(request, requestUrl) {
  const headers = request.headers;
  if (headers && typeof headers.has === 'function' && headers.has('range')) return true;
  if (MEDIA_DESTINATIONS.has(request.destination)) return true;
  const accept = headers && typeof headers.get === 'function' ? String(headers.get('accept') || '') : '';
  return /(?:audio|video)\//i.test(accept) || MEDIA_EXTENSION_PATTERN.test(requestUrl.pathname);
}

function isCriticalRequest(requestUrl) {
  return CRITICAL_PATHS.has(requestUrl.pathname);
}

async function installCriticalShell() {
  const cache = await caches.open(CACHE_NAME);
  const requests = CRITICAL_ASSETS.map((asset) => new Request(
    new URL(asset, SCOPE_URL).href,
    { cache: 'reload', credentials: 'same-origin' }
  ));
  try {
    await cache.addAll(requests);
  } catch (error) {
    await caches.delete(CACHE_NAME);
    throw error;
  }
  await self.skipWaiting();
}

self.addEventListener('install', (event) => {
  event.waitUntil(installCriticalShell());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => (
        (name.startsWith(CACHE_NAMESPACE) && name !== CACHE_NAME)
        || LEGACY_CACHE_NAMESPACES.some((namespace) => name.startsWith(namespace))
      ))
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), NAVIGATION_TIMEOUT_MS);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function navigationNetworkFirst(request) {
  try {
    const response = await fetchWithTimeout(request);
    if (Number(response?.status || 0) >= 500) {
      throw new Error(`Navigation server error: ${response.status}`);
    }
    return response;
  } catch (_) {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(request, { ignoreSearch: true })
      || await cache.match(new URL('./Nagic.html', SCOPE_URL).href)
      || await cache.match(new URL('./index.html', SCOPE_URL).href)
      || await cache.match(new URL('./Nagic.mobile.html', SCOPE_URL).href)
      || new Response('Nagic is offline and no cached shell is available.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
  }
}

async function criticalCacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  return cached || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (!request || request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.protocol !== 'http:' && requestUrl.protocol !== 'https:') return;
  if (requestUrl.origin !== self.location.origin) return;
  if (isYouTubeHost(requestUrl.hostname)) return;
  if (isMediaOrRangeRequest(request, requestUrl)) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationNetworkFirst(request));
    return;
  }

  if (isCriticalRequest(requestUrl)) {
    event.respondWith(criticalCacheFirst(request));
  }
});
