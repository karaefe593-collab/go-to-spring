// Sayfa önce ağdan gelir (güncellemeler görünsün), internet yoksa kayıtlı kopya açılır.
const AD = 'gts-2';
const DOSYALAR = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gts-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const sakla = (anahtar, r) => {
    if (r.ok || r.type === 'opaque') { const k = r.clone(); e.waitUntil(caches.open(AD).then(c => c.put(anahtar, k)).catch(() => {})); }
    return r;
  };
  const kok = self.registration.scope, adres = q.url.split(/[?#]/)[0];
  if (q.mode === 'navigate') {
    if (adres !== kok && adres !== kok + 'index.html') return;
    e.respondWith(fetch(q.url, { cache: 'no-cache' }).then(r => sakla('./', r)).catch(() => caches.match('./')));
  } else if (FONT.test(q.url) || DOSYALAR.some(d => d !== './' && adres === kok + d)) {
    e.respondWith(caches.match(q).then(r => r || fetch(q).then(y => sakla(q, y))));
  }
});