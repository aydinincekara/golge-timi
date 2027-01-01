/* Oyunu internetsiz de açar. Dosyalar önce ağdan istenir, ağ yoksa saklanan kopya kullanılır; böylece yeni sürüm hemen gelir.
   Müzik dosyalarına ve başka sitelere (Firebase) karışmaz. */
const DEPO = 'golge-timi-1.0.1';
const DOSYA = ['./', 'index.html', 'stil.css', 'ayarlar.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png',
  ...['three', 'temel', 'model', 'asker', 'doku', 'harita', 'sahne', 'efekt', 'ses', 'muzik', 'telsiz', 'silah', 'oyuncu', 'bot', 'oyun', 'takip', 'alan', 'ekip', 'arayuz', 'kontrol', 'ana'].map(a => `kod/${a}.js`),
  ...['stencil', 'stencil-ek', 'saira-500', 'saira-500-ek', 'saira-700', 'saira-700-ek'].map(a => `yazi/${a}.woff2`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(DEPO).then(d => Promise.all(DOSYA.map(a => d.add(new Request(a, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(a => a.startsWith('golge-timi-') && a !== DEPO).map(a => caches.delete(a)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || u.pathname.includes('/sound/')) return;
  e.respondWith((async () => {
    const d = await caches.open(DEPO), anahtar = e.request.mode === 'navigate' ? './' : u.pathname; try { const k = new AbortController(), z = setTimeout(() => k.abort(), 6000), y = await fetch(e.request, { signal: k.signal, cache: 'no-cache' }); clearTimeout(z); if (y.ok) d.put(anahtar, y.clone()).catch(() => { }); return y; }
    catch (h) { const c = await d.match(anahtar) || await d.match(e.request, { ignoreSearch: true }); if (c) return c; throw h; }
  })());
});
