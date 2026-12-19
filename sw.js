/* Service worker: cache offline do jogo (PWA) */
const CACHE = 'multiverse-chaos-v4';
const ASSETS = ['./', 'index.html', 'css/style.css', 'src/data/levels.js', 'src/core/save.js', 'src/audio/audio.js', 'src/core/input.js', 'src/core/state.js', 'src/ui/screens.js', 'src/core/flow.js', 'src/systems/combat.js', 'src/systems/physics-ai.js', 'src/ui/render.js', 'src/systems/world-v2.js', 'src/core/main.js', 'manifest.webmanifest', 'icon.svg', 'assets/rick-mockup.jpg', 'assets/rick/front.png', 'assets/rick/idle.png', 'assets/rick/portal.png', 'assets/rick/shoot.png', 'assets/rick/run.png', 'assets/rick/teleport-in.png', 'assets/rick/teleport-out.png', 'assets/rick/hurt.png', 'assets/rick/victory.png', 'assets/morty-mockup.jpg', 'assets/morty/front.png', 'assets/morty/idle.png', 'assets/morty/portal.png', 'assets/morty/shoot.png', 'assets/morty/run.png', 'assets/morty/special.png', 'assets/morty/hover.png', 'assets/morty/hurt.png', 'assets/morty/victory.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        if (new URL(e.request.url).origin === location.origin)
          caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match('index.html'))
    )
  );
});
