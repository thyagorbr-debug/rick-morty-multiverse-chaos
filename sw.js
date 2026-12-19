/* Service worker: cache offline do jogo (PWA) */
const CACHE = 'multiverse-chaos-v8';
const ASSETS = ['./', 'index.html', 'css/style.css', 'src/data/levels.js', 'src/core/save.js', 'src/audio/audio.js', 'src/core/input.js', 'src/core/state.js', 'src/ui/screens.js', 'src/core/flow.js', 'src/systems/combat.js', 'src/systems/physics-ai.js', 'src/ui/render.js', 'src/systems/world-v2.js', 'src/gta/city.js', 'src/core/main.js', 'manifest.webmanifest', 'icon.svg', 'assets/rick-mockup.jpg', 'assets/rick/front.png', 'assets/rick/idle.png', 'assets/rick/portal.png', 'assets/rick/shoot.png', 'assets/rick/run.png', 'assets/rick/teleport-in.png', 'assets/rick/teleport-out.png', 'assets/rick/hurt.png', 'assets/rick/victory.png', 'assets/morty-mockup.jpg', 'assets/morty/front.png', 'assets/morty/idle.png', 'assets/morty/portal.png', 'assets/morty/shoot.png', 'assets/morty/run.png', 'assets/morty/special.png', 'assets/morty/hover.png', 'assets/morty/hurt.png', 'assets/morty/victory.png', 'assets/beth-mockup.jpg', 'assets/beth/front.png', 'assets/beth/idle.png', 'assets/beth/run.png', 'assets/beth/hover.png', 'assets/beth/shoot.png', 'assets/beth/special.png', 'assets/beth/hurt.png', 'assets/beth/victory.png', 'assets/summer-mockup.jpg', 'assets/summer/front.png', 'assets/summer/idle.png', 'assets/summer/run.png', 'assets/summer/hover.png', 'assets/summer/shoot.png', 'assets/summer/special.png', 'assets/summer/hurt.png', 'assets/summer/victory.png', 'assets/poopy-mockup.jpg', 'assets/poopy/front.png', 'assets/poopy/idle.png', 'assets/poopy/run.png', 'assets/poopy/hover.png', 'assets/poopy/shoot.png', 'assets/poopy/special.png', 'assets/poopy/hurt.png', 'assets/poopy/victory.png'];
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
