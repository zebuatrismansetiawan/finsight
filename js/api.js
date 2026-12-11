/* ==========================================================================
   FinSight — api.js : klien REST ke Google Apps Script
   - POST text/plain (tanpa preflight CORS), token sesi di BODY (bukan URL)
   - Deduplikasi request kembar, batch beberapa aksi baca, retry jaringan
   - Mode demo otomatis bila GAS_URL belum diisi (data fiktif di browser)
   ========================================================================== */
'use strict';

const Api = (() => {
  const cfg = window.APP_CONFIG || {};
  const qs = new URLSearchParams(location.search);
  const belumDiatur = !cfg.GAS_URL || /GANTI|XXXX/i.test(cfg.GAS_URL);
  // v1.11.2: ?demo hanya berlaku di komputer lokal; di domain lain diabaikan bila GAS_URL sudah terisi
  const lokal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const DEMO = belumDiatur || (qs.has('demo') && lokal);
  const BACA = /^(boot|sync\.|data\.|log\.list|template\.list|user\.list|setting\.get|blast\.status|auth\.me|juklak\.(list|ambil)$|performa\.rincian$)/;   // v1.15: + juklak · v1.22: + rincian Performance (dedupe & ulang 1×)
  const KUNCI_SESI = 'fs_sesi' + (DEMO ? '_demo' : '');

  /** v1.11.1 (keamanan NV-2): hapus kunci berawalan tertentu dari sebuah storage. */
  function hapusAwalan(store, awalan) {
    try { Object.keys(store).filter((k) => awalan.some((a) => k.indexOf(a) === 0)).forEach((k) => store.removeItem(k)); } catch (e) { /* storage diblokir */ }
  }
  const AWALAN_RAHASIA = ['fs_sesi', 'fs_cache_'];
  /** Hapus token sesi & cache dataset dari sessionStorage dan sisa versi lama di localStorage. */
  function bersihkanSesiLokal() { hapusAwalan(sessionStorage, AWALAN_RAHASIA); hapusAwalan(localStorage, AWALAN_RAHASIA); }

  // v1.11.1: token & cache dataset kini hanya di sessionStorage (hilang saat tab/browser ditutup).
  // Sisa dari versi lama di localStorage dihapus setiap aplikasi dibuka.
  hapusAwalan(localStorage, AWALAN_RAHASIA);
  let sesi = null;
  try { sesi = JSON.parse(sessionStorage.getItem(KUNCI_SESI) || 'null'); } catch (e) { sesi = null; }
  if (!sesi || (sesi.exp && sesi.exp < Date.now())) { sesi = null; hapusAwalan(sessionStorage, AWALAN_RAHASIA); }

  const inflight = {};
  let epoch = 0, verServer = '';
  const pendengar = { auth: [], net: [] };

  function simpanSesi(token, me, exp) {
    sesi = token ? { token, me, exp: exp || Date.now() + 8 * 3600e3 } : null;
    try { if (sesi) sessionStorage.setItem(KUNCI_SESI, JSON.stringify(sesi)); else sessionStorage.removeItem(KUNCI_SESI); } catch (e) { /* storage diblokir */ }
  }
  function expDariToken(t) {
    try { const b = t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(atob(b + '==='.slice((b.length + 3) % 4))).x; }
    catch (e) { return 0; }
  }

  /** v1.8: jelaskan halaman HTML dari Apps Script (batas waktu / kuota / akses deployment) */
  function galatHtml(t) {
    t = String(t || '');
    if (!/<html|<!doctype/i.test(t)) return 'Respons server tidak valid.';
    if (/maximum execution time|batas waktu/i.test(t)) return 'Proses di server melebihi batas waktu Apps Script. Coba lagi; untuk data sangat besar jalankan per bagian.';
    if (/too many times|quota|Service invoked/i.test(t)) return 'Kuota harian Google Apps Script sedang habis/terbatas. Tunggu beberapa menit lalu coba lagi.';
    if (/accounts\.google\.com|ServiceLogin|Request Access|You need access/i.test(t)) return 'Respons server bukan JSON. Pastikan Web App di-deploy dengan akses "Anyone".';
    return 'Apps Script mengembalikan halaman galat (bukan JSON). Coba lagi beberapa saat.';
  }

  async function kirim(body, timeout = 45000) {
    if (DEMO) {
      if (!window.DemoAPI) throw new Error('Modul demo belum termuat.');
      return window.DemoAPI.handle(body);
    }
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeout);
    try {
      const res = await fetch(cfg.GAS_URL, {
        method: 'POST', redirect: 'follow', signal: ctl.signal,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // WAJIB text/plain (hindari preflight)
        body: JSON.stringify(body)
      });
      const txt = await res.text();
      let j;
      try { j = JSON.parse(txt); }
      catch (e) { throw new Error(galatHtml(txt)); }
      if (j && j.v) verServer = String(j.v);               // v1.10: versi backend (fitur baru dipakai hanya bila server mendukung)
      return j;
    } finally { clearTimeout(t); }
  }

  async function jalankan(action, data, opts = {}) {
    const body = { action, data: data || {}, token: opts.token !== undefined ? opts.token : (sesi && sesi.token) };
    let res, err;
    for (let coba = 0; coba < (BACA.test(action) ? 2 : 1); coba++) {
      try { res = await kirim(body, opts.timeout); err = null; break; }
      catch (e) {
        err = e;
        if (e.name === 'AbortError') err = new Error('Waktu tunggu habis. Periksa koneksi lalu coba lagi.');
        else if (/Failed to fetch|NetworkError|Load failed/i.test(e.message)) err = new Error(navigator.onLine ? 'Tidak dapat terhubung ke server.' : 'Anda sedang offline.');
        await new Promise((r) => setTimeout(r, 700));
      }
    }
    if (err) { pendengar.net.forEach((f) => f(false)); return { success: false, message: err.message, code: 'NET' }; }
    pendengar.net.forEach((f) => f(true));
    if (res && res.code === 'AUTH' && !opts.publik) pendengar.auth.forEach((f) => f(res.message));
    return res || { success: false, message: 'Respons kosong.' };
  }

  /** Panggil API. Aksi baca kembar yang sedang berjalan berbagi satu promise. */
  function call(action, data, opts) {
    if (!BACA.test(action)) { epoch++; return jalankan(action, data, opts); }
    const k = epoch + '|' + action + '|' + JSON.stringify(data || {});
    if (inflight[k]) return inflight[k];
    const p = jalankan(action, data, opts);
    inflight[k] = p;
    p.finally(() => delete inflight[k]);
    return p;
  }

  /** Gabungkan beberapa aksi BACA dalam satu eksekusi server. */
  async function batchCalls(calls) {
    const body = { action: 'batch', calls, token: sesi && sesi.token };
    try {
      const res = await kirim(body);
      if (res && res.code === 'AUTH') pendengar.auth.forEach((f) => f(res.message));
      pendengar.net.forEach((f) => f(true));
      return res;
    } catch (e) { pendengar.net.forEach((f) => f(false)); return { success: false, message: e.message, code: 'NET' }; }
  }

  return {
    DEMO, belumDiatur, call, batch: batchCalls,
    get sesi() { return sesi; }, get verServer() { return verServer; }, simpanSesi, expDariToken, bersihkanSesiLokal,
    /** v1.10: versi backend ≥ v (mis. '1.10.0')? Mode demo selalu true. */
    serverMin: (v) => { if (DEMO) return true; const a = verServer.split('.').map(Number), b = String(v).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); } return true; },
    onAuth: (f) => pendengar.auth.push(f), onNet: (f) => pendengar.net.push(f)
  };
})();
