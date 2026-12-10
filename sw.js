/* ==========================================================================
   FinSight — Service Worker (PWA)
   - Cangkang aplikasi (HTML/CSS/JS/ikon) disajikan dari cache → buka instan,
     lalu diperbarui di latar belakang (stale-while-revalidate).
   - Panggilan ke Google Apps Script TIDAK PERNAH di-cache (data rahasia & selalu terbaru).
   - Naikkan VERSI setiap kali merilis perubahan frontend.
   ========================================================================== */
const VERSI = 'finsight-v1.18.0';
const ASET = ['./', './index.html', './css/style.css?v=1.18.0', './js/config.js?v=1.18.0', './js/icons.js?v=1.18.0', './js/util.js?v=1.18.0',
  './js/api.js?v=1.18.0', './js/qr.js?v=1.18.0', './js/xlsx.js?v=1.18.0', './js/charts.js?v=1.18.0', './js/laporan.js?v=1.18.0', './js/auth.js?v=1.18.0', './js/pages.js?v=1.18.0', './js/surat.js?v=1.18.0', './js/pak.js?v=1.18.0', './js/pakui.js?v=1.18.0', './js/akses.js?v=1.18.0', './js/xlkur-data.js?v=1.18.0', './js/xlkur.js?v=1.18.0', './js/analisa.js?v=1.18.0', './js/pipeline.js?v=1.18.0', './js/juklak.js?v=1.18.0', './js/performa.js?v=1.18.0',
  './js/app.js?v=1.18.0', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET)).then(() => self.skipWaiting()));
});
// v1.14.0: ikon aplikasi terpasang mengikuti logo halaman login. Halaman menyimpan ikon (PNG) di cache IKON;
// manifest.json asli tetap sumber semua isian lain — hanya daftar "icons" yang diganti. Tanpa logo kustom → manifest asli.
const IKON = 'finsight-ikon';
function manifestMerek(req) {
  const asli = caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VERSI).then((c) => c.put(req, cp)); } return res; }).catch(() => hit);
    return hit || net;
  });
  const ikon = caches.open(IKON).then((c) => c.match(new URL('./ikon-merek.json', self.location.href).href)).then((r) => (r ? r.json() : null)).catch(() => null);
  return Promise.all([asli, ikon]).then(([res, d]) => {
    if (!res || !res.ok || !d || !Array.isArray(d.icons) || !d.icons.length) return res;
    return res.clone().json().then((m) => { m.icons = d.icons; return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json' } }); }).catch(() => res);
  });
}

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI && k !== IKON).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                                  // POST API → langsung ke jaringan
  const url = new URL(req.url);
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return; // API GAS: jangan di-cache
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  if (!font && url.pathname.endsWith('/manifest.json')) { e.respondWith(manifestMerek(req)); return; }   // v1.14.0
  if (url.pathname.endsWith('/js/config.js') || req.mode === 'navigate') {
    // network-first: konfigurasi & halaman selalu yang terbaru bila online
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VERSI).then((c) => c.put(req, cp)); } return res; })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))));
    return;
  }
  // v1.11.2: hanya respons sukses (res.ok) yang di-cache — tidak ada lagi respons opaque.
  // Font Google dimuat dengan crossorigin (lihat index.html) → respons CORS biasa, tetap ter-cache.
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VERSI).then((c) => c.put(req, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
