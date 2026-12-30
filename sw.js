// Offline helper for the Sudoku app. Upload it next to index.html; nothing to edit.
// It opens the saved copy straight away, then quietly fetches any newer version
// for next time, so changes you make to index.html reach her on the next launch.
const CACHE = 'moms-sudoku';
const PAGE = new URL('./', self.location).href;

const refresh = async () => {
  const res = await fetch(PAGE, { cache: 'no-cache' });
  if (res.ok && !res.redirected) await (await caches.open(CACHE)).put(PAGE, res.clone());
  return res;
};

self.addEventListener('install', e => e.waitUntil(refresh().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), root = new URL(PAGE).pathname;
  if (e.request.mode !== 'navigate' || (url.pathname !== root && url.pathname !== root + 'index.html')) return;
  const fresh = refresh();
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(PAGE)).then(hit => hit || fresh));
});
