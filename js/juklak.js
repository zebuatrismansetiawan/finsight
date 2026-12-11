/* ==========================================================================
   FinSight — juklak.js : v1.14 menu Juklak (petunjuk pelaksanaan) — PDF saja.
   Dua folder kaca: Juklak SME & Juklak SBP.
   - Folder digambar sebagai objek kaca (versi vanilla JS dari komponen "Glass Folder Cards"):
     panel belakang berisi lukisan cair yang dibangkitkan di kanvas (tanpa gambar luar),
     berkas PDF di dalam saku, panel depan kaca buram berengsel di tepi bawah.
     Arahkan kursor → kaca condong & berkas terangkat; klik → folder terbuka & berkas mengipas;
     tombol + (Super Admin) → unggah PDF ke folder itu.
   - Semua pengguna boleh membuka & mengunduh; unggah / ganti / hapus = Super Admin (dicek di server).
   - Berkas disimpan privat di Google Drive & diambil lewat API bertoken (tidak ada tautan publik).
   v1.15: unggah hanya lewat tombol + pada folder (tombol "Unggah PDF" dihapus). Daftar Juklak ikut
     dimuat di belakang layar saat aplikasi dibuka (1 batch) & disimpan per sesi → menu terbuka instan.
     PDF diambil paralel per bagian (≤ 8), disimpan di memori & Cache Storage selama sesi (dihapus saat
     keluar), mulai diambil saat kursor/jari menyentuh berkas, dan menampilkan persen di tab pemuat.
   v1.18: unggah juga untuk RM, PRM / ARM & BBM (tombol + pada folder); ganti hanya berkas sendiri; hapus = Super Admin.
   v1.17: server menyimpan salinan "bagian siap saji" (±1 MB teks base64 per bagian) → tiap bagian dibaca
     langsung tanpa mengolah PDF utuh. Bagian disusun menurut posisi byte (a) & diperiksa kelengkapannya.
     Tab pemuat menampilkan bilah bergerak + detik selama server menyiapkan (tidak lagi diam di "0%").
   v1.20: PDF dibuka DI DALAM aplikasi (penampil JkView + pdf.js, tanpa tab baru) — sama di laptop & HP.
     Unduhan PDF & pustaka penampil berjalan paralel; halaman digambar saat mendekati layar. Tab baru /
     unduh tetap tersedia dari penampil (cetak & cari teks), dan menjadi cadangan bila penampil gagal.
   ========================================================================== */
'use strict';

// ============================================================================
//  GF — folder kaca (tanpa React; hanya DOM, CSS & kanvas)
// ============================================================================
const GF = (() => {
  // ---------- lukisan cair (domain-warped noise, dilukis di kanvas) ----------
  /** Resep warna FinSight: SME = tinta magenta, SBP = guratan violet–biru. */
  const SENI = {
    SME: { style: 'marble', colors: ['#14060f', '#3b0d2c', '#9d174d', '#DB2777', '#F472B6', '#FCE7F3', '#7C3AED'], scale: 0.66, warp: 3.3, angle: -0.4, gloss: 0.5, veins: 0.45 },
    SBP: { style: 'streak', colors: ['#f5f3ff', '#ddd6fe', '#8B5CF6', '#3b0764', '#1e1b4b', '#3B82F6', '#e0f2fe'], scale: 0.7, warp: 1.5, angle: -0.6, gloss: 0.2, veins: 0 }
  };
  function hexToRgb(hex) {
    let h = String(hex).trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hashString(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function makeFbm(seed) {
    const r = rng(seed), perm = new Uint8Array(512), grad = new Float32Array(512), p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; grad[i * 2] = Math.cos(a); grad[i * 2 + 1] = Math.sin(a); }
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const h00 = perm[X + perm[Y]] * 2, h10 = perm[X + 1 + perm[Y]] * 2, h01 = perm[X + perm[Y + 1]] * 2, h11 = perm[X + 1 + perm[Y + 1]] * 2;
      const d00 = grad[h00] * xf + grad[h00 + 1] * yf, d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
      const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1), d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    };
    return (x, y, oct) => {
      let sum = 0, amp = 0.5;
      for (let i = 0; i < oct; i++) { sum += amp * noise(x, y); const nx = 1.6 * x + 1.2 * y + 7.1; y = -1.2 * x + 1.6 * y + 3.3; x = nx; amp *= 0.5; }
      return sum;
    };
  }
  /** Pekerjaan melukis yang bisa dicicil per frame (lihat pump). */
  function createArtJob(width, height, recipe, seed) {
    const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
    const colors = recipe.colors.length >= 2 ? recipe.colors : ['#111111', '#eeeeee'];
    const stops = colors.map((c, i) => ({ t: i / (colors.length - 1), c: hexToRgb(c) }));
    const scale = recipe.scale ?? 0.7, warp = recipe.warp ?? 3, gloss = recipe.gloss ?? 0.4, veins = recipe.veins ?? 0, streak = recipe.style === 'streak';
    const fbm = makeFbm(seed * 977 + 13), r = rng(seed + 1), ox = r() * 50, oy = r() * 50;
    const angle = (recipe.angle ?? 0) + (r() - 0.5) * 0.5, ca = Math.cos(angle), sa = Math.sin(angle), m = Math.min(w, h);
    const gw = Math.ceil(w / 2) + 3, gh = Math.ceil(h / 2) + 3;
    const G = new Float32Array(gw * gh), GQ = new Float32Array(gw * gh), F = new Float32Array(w * h), Q = new Float32Array(w * h);
    const pixels = new Uint8ClampedArray(w * h * 4);
    let row = 0;
    const field = (gy) => {
      for (let gx = 0; gx < gw; gx++) {
        const u = ((gx - 1) * 2 - w / 2) / m, v = ((gy - 1) * 2 - h / 2) / m;
        let px = (u * ca - v * sa) * scale, py = (u * sa + v * ca) * scale;
        if (streak) { px *= 0.14; py *= 2.2; }
        px += ox; py += oy;
        const qx = fbm(px, py, 3), qy = fbm(px + 5.2, py + 1.3, 3);
        const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3), ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
        G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
        GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
      }
    };
    const upsample = () => {
      const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16, T = new Float32Array(w * gh);
      for (let gy = 0; gy < gh; gy++) { const rr = gy * gw; for (let x = 0; x < w; x++) { const c = (x >> 1) + 1; T[gy * w + x] = x & 1 ? cr(G[rr + c - 1], G[rr + c], G[rr + c + 1], G[rr + c + 2]) : G[rr + c]; } }
      for (let y = 0; y < h; y++) {
        const c = (y >> 1) + 1;
        for (let x = 0; x < w; x++) {
          F[y * w + x] = y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
          const gx = (x >> 1) + 1, q0 = GQ[c * gw + gx], qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0;
          const q1 = y & 1 ? (x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx]) : qx;
          Q[y * w + x] = (qx + q1) / 2;
        }
      }
    };
    const colorize = () => {
      const sample = [], stride = Math.max(1, Math.floor(F.length / 4096));
      for (let i = 0; i < F.length; i += stride) sample.push(F[i]);
      sample.sort((a, b) => a - b);
      const lo = sample[Math.floor(sample.length * 0.02)], hi = sample[Math.floor(sample.length * 0.98)], k = 1 / (hi - lo || 1);
      const lx = -0.55, ly = -0.65, lz = 0.52, slope = k * m * 0.012;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          let t = (F[i] - lo) * k; t = t < 0 ? 0 : t > 1 ? 1 : t;
          let j = 1; while (j < stops.length - 1 && stops[j].t < t) j++;
          const a = stops[j - 1], b = stops[j];
          let f = (t - a.t) / (b.t - a.t || 1); f = f < 0 ? 0 : f > 1 ? 1 : f; f = f * f * (3 - 2 * f);
          const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope, gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
          const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
          const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255;
          const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24), vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
          const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
          pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec;
          pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec;
          pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec;
          pixels[i * 4 + 3] = 255;
        }
      }
    };
    const step = (rows) => {
      if (row >= gh) return true;
      const end = Math.min(gh, row + Math.max(1, rows));
      while (row < end) field(row++);
      if (row < gh) return false;
      upsample(); colorize();
      return true;
    };
    return { width: w, height: h, pixels, step };
  }
  // Satu pelukis bersama: tiap folder mengantre, antrean memakai ±7 ms per frame (halaman tidak tersendat).
  const artCache = new Map(), queue = [];
  let pumping = false;
  function pump() {
    if (pumping) return;
    pumping = true;
    const tick = () => {
      const until = performance.now() + 7;
      while (queue.length && performance.now() < until) {
        const head = queue[0];
        if (head.job.step(4)) {
          queue.shift();
          const c = document.createElement('canvas'); c.width = head.job.width; c.height = head.job.height;
          const g = c.getContext('2d'); if (g) g.putImageData(new ImageData(head.job.pixels, c.width, c.height), 0, 0);
          head.done(c);
        }
      }
      if (queue.length) requestAnimationFrame(tick); else pumping = false;
    };
    requestAnimationFrame(tick);
  }
  function paint(recipe, seed, w, h) {
    const key = JSON.stringify([recipe, seed, w, h]);
    let p = artCache.get(key);
    if (!p) { p = new Promise((done) => { queue.push({ job: createArtJob(w, h, recipe, seed), done }); pump(); }); artCache.set(key, p); }
    return p;
  }

  // ---------- geometri (satuan folder 340 × 272, diskalakan ke lebar) ----------
  const W = 340, H = 272, HEADROOM = 54, FRONT_TOP = 74, FRONT_H = H - FRONT_TOP, MAX_VISIBLE = 4;
  const BACK_PATH = 'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
  const FRONT_PATH = 'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 ' + (FRONT_H - 22) + 'A22 22 0 0 1 318 ' + FRONT_H + 'L22 ' + FRONT_H + 'A22 22 0 0 1 0 ' + (FRONT_H - 22) + 'Z';
  const fanSlot = (i, n) => (n <= 1 ? 0 : (i / (n - 1)) * 2 - 1);
  let uidSeq = 0;
  const reduksi = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Bangun 1 folder di dalam `host`.
   * o = { label, seg, files:[{id,name,meta}], width, add:boolean, addLabel, open, appear, appearDelay, onOpenChange(open), onFileSelect(file), onAdd() }
   * Mengembalikan { el, setFiles(files, dropId), setOpen(b), setBusy(b), setWidth(px) }.
   */
  function buat(host, o) {
    const esc = U.esc, uid = 'gf' + (++uidSeq);
    let files = (o.files || []).slice(), open = !!o.open, entered = !o.appear, busy = false, dropped = null;
    let width = o.width || W;
    const root = document.createElement('div');
    root.className = 'gf-root';
    root.dataset.seg = o.seg || '';
    root.innerHTML = `
      <div class="gf-stage">
        <div class="gf-tilt">
          <div class="gf-shadow" aria-hidden="true"></div>
          <div class="gf-back" style="clip-path:path('${BACK_PATH}')" aria-hidden="true"><canvas class="gf-art"></canvas><div class="gf-back-sheen"></div></div>
          <svg class="gf-rim gf-back-rim" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${BACK_PATH}"/></svg>
          <div class="gf-front" style="clip-path:path('${FRONT_PATH}')">
            <div class="gf-tint" aria-hidden="true"></div><div class="gf-spec" aria-hidden="true"></div>
            <svg class="gf-rim gf-front-rim" viewBox="0 0 ${W} ${FRONT_H}" aria-hidden="true"><defs><linearGradient id="${uid}-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0.12"/></linearGradient></defs><path d="${FRONT_PATH}" stroke="url(#${uid}-rim)"/></svg>
            <button type="button" class="gf-hit"></button>
            <div class="gf-label"><span class="gf-title">${esc(o.label)}</span><span class="gf-meta"></span></div>
          </div>
          <div class="gf-files" role="list" aria-label="${esc(o.label)} — isi"></div>
          ${o.add ? `<button type="button" class="gf-key gf-key--add" aria-label="${esc(o.addLabel || 'Tambah berkas')}"><svg class="gf-glyph gf-glyph--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"/></svg><span class="gf-key-spin" aria-hidden="true"></span></button>` : ''}
        </div>
      </div>`;
    host.innerHTML = '';
    host.appendChild(root);
    const $q = (s) => root.querySelector(s);
    const stage = $q('.gf-stage'), hit = $q('.gf-hit'), filesEl = $q('.gf-files'), meta = $q('.gf-meta'), key = $q('.gf-key'), front = $q('.gf-front');

    function ukur() {
      const k = width / W;
      root.style.width = width + 'px';
      root.style.height = (H + HEADROOM) * k + 'px';
      stage.style.transform = `translateY(${HEADROOM * k}px) scale(${k})`;
      return k;
    }
    // lukisan panel belakang (dilukis sekali per resep & ukuran, dipakai ulang)
    function lukis() {
      const k = ukur(), dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)) * k;
      const cv = $q('.gf-art'), w = W + 24, h = H + 24, pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      const resep = SENI[o.seg] || SENI.SME;
      paint(resep, o.seed || 3, pw, ph).then((src) => {
        if (!cv.isConnected && !root.isConnected) return;
        cv.width = src.width; cv.height = src.height;
        const g = cv.getContext('2d'); if (g) g.drawImage(src, 0, 0);
        cv.dataset.ready = '1';
      });
    }

    function label() {
      const n = files.length;
      meta.textContent = n + ' berkas';
      meta.style.animation = 'none'; void meta.offsetWidth; meta.style.animation = '';
      hit.setAttribute('aria-expanded', open ? 'true' : 'false');
      hit.setAttribute('aria-label', (open ? 'Tutup ' : 'Buka ') + o.label + ', ' + n + ' berkas');
    }
    function gambarBerkas() {
      const start = Math.max(0, files.length - MAX_VISIBLE), vis = files.slice(start);
      filesEl.innerHTML = vis.map((f, v) => {
        const j = rng(hashString(String(f.name)) + v), slot = fanSlot(v, vis.length);
        const gaya = `--gf-slot:${slot};--gf-depth:${vis.length - 1 - v};--gf-jx:${((j() - 0.5) * 10).toFixed(2)}px;--gf-jr:${((j() - 0.5) * 3.2).toFixed(2)}deg;z-index:${v + 1}`;
        return `<div role="listitem" class="gf-sheet-slot"><button type="button" class="gf-sheet${f.id === dropped ? ' gf-sheet--drop' : ''}" data-id="${esc(f.id)}" style="${gaya}" aria-label="Buka ${esc(f.name)}">
          <span class="gf-lines" aria-hidden="true"><i style="width:86%"></i><i style="width:92%"></i><i style="width:64%"></i><i style="width:88%"></i><i style="width:42%"></i></span>
          <span class="gf-sheet-head"><span class="gf-sheet-name">${esc(f.name)}</span>${f.meta ? `<span class="gf-sheet-meta">${esc(f.meta)}</span>` : ''}</span>
          <span class="gf-pdf" aria-hidden="true">PDF</span></button></div>`;
      }).join('');
      if (open) filesEl.removeAttribute('inert'); else filesEl.setAttribute('inert', '');
    }
    function terapkan() {
      root.toggleAttribute('data-open', open);
      root.toggleAttribute('data-entered', entered);
      if (open) filesEl.removeAttribute('inert'); else filesEl.setAttribute('inert', '');
      label();
      if (open) pasangLuar(); else lepasLuar();
    }
    function setOpen(b, dariPengguna) {
      b = !!b;
      if (b === open) return;
      open = b; terapkan();
      if (dariPengguna && o.onOpenChange) o.onOpenChange(open);
    }
    // Escape & tekan di luar → tutup (pendengar dokumen hanya terpasang selama terbuka)
    const onKey = (e) => { if (!root.isConnected) return lepasLuar(); if (e.key === 'Escape') { setOpen(false, true); hit.focus(); } };
    const onDown = (e) => { if (!root.isConnected) return lepasLuar(); if (!root.contains(e.target)) setOpen(false, true); };
    let luar = false;
    function pasangLuar() { if (luar) return; luar = true; document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onDown); }
    function lepasLuar() { if (!luar) return; luar = false; document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); }

    hit.addEventListener('click', () => setOpen(!open, true));
    filesEl.addEventListener('click', (e) => {
      const b = e.target.closest('.gf-sheet');
      if (!b || !open) return;
      const f = files.find((x) => String(x.id) === b.dataset.id);
      if (f && o.onFileSelect) o.onFileSelect(f);
    });
    // v1.15: kursor / jari menyentuh lembar berkas → beri tahu halaman (PDF mulai diambil sebelum diklik)
    const niat = (e) => {
      const b = e.target.closest && e.target.closest('.gf-sheet');
      if (!b || !open || !o.onFileHover) return;
      const f = files.find((x) => String(x.id) === b.dataset.id);
      if (f) o.onFileHover(f);
    };
    filesEl.addEventListener('pointerover', niat, { passive: true });
    filesEl.addEventListener('touchstart', niat, { passive: true });
    filesEl.addEventListener('animationend', (e) => { if (e.target.classList.contains('gf-sheet--drop')) { e.target.classList.remove('gf-sheet--drop'); dropped = null; } });
    if (key) key.addEventListener('click', () => { if (!busy && o.onAdd) o.onAdd(); });

    // cahaya & paralaks mengikuti kursor (tanpa render ulang)
    let raf = 0, px = 0, py = 0;
    const tulis = () => { raf = 0; root.style.setProperty('--gf-px', px.toFixed(3)); root.style.setProperty('--gf-py', py.toFixed(3)); };
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = root.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1; py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tulis);
    });
    root.addEventListener('pointerleave', () => { px = 0; py = 0; if (!raf) raf = requestAnimationFrame(tulis); });

    // masuk: folder "merakit diri" saat pertama terlihat
    if (!entered) {
      if (typeof IntersectionObserver === 'undefined' || reduksi()) entered = true;
      else {
        const io = new IntersectionObserver((ent) => {
          if (!ent.some((x) => x.isIntersecting)) return;
          io.disconnect();
          setTimeout(() => { entered = true; root.setAttribute('data-entered', ''); }, o.appearDelay || 0);
        }, { threshold: 0.25 });
        io.observe(root);
      }
    }

    gambarBerkas(); terapkan(); lukis();
    return {
      el: root,
      setFiles(baru, dropId) {
        const tambah = baru.length > files.length;
        files = baru.slice(); dropped = dropId || null;
        gambarBerkas(); label();
        if (tambah && dropId && !reduksi()) { front.classList.remove('gf-front--bump'); void front.offsetWidth; front.classList.add('gf-front--bump'); }
      },
      setOpen: (b) => setOpen(b, false),
      get open() { return open; },
      setBusy(b) { busy = !!b; if (key) { key.classList.toggle('busy', busy); key.disabled = busy; } },
      setWidth(px2) { if (Math.abs(px2 - width) < 2) return; width = px2; lukis(); }
    };
  }
  return { buat, SENI };
})();

// ============================================================================
//  Halaman Juklak
// ============================================================================
const JUKLAK = { data: null, muat: false, t: 0, galat: '', lama: false, blob: new Map(), sibuk: '', jalan: new Map() };
const JK_BAG = 900 * 1024, JK_MAKS_BAG = 8, JK_CACHE = 'fs-juklak';    // v1.15: ukuran per bagian unduhan paralel

/** v1.15: daftar Juklak disimpan per sesi (sessionStorage, awalan fs_cache_ → ikut terhapus saat keluar). */
const JkSesi = {
  kunci() { const me = (typeof Api !== 'undefined' && Api.sesi && Api.sesi.me) || {}; return 'fs_cache_jkl_' + (Api.DEMO ? 'demo_' : '') + (me.npp || 'x'); },
  simpan() { try { if (JUKLAK.data) sessionStorage.setItem(this.kunci(), JSON.stringify({ t: JUKLAK.t, d: JUKLAK.data })); } catch (e) { /* kuota penuh / diblokir */ } },
  pulihkan() {
    if (JUKLAK.data) return;
    try { const c = JSON.parse(sessionStorage.getItem(this.kunci()) || 'null'); if (c && c.d && Array.isArray(c.d.files)) { JUKLAK.data = c.d; JUKLAK.t = c.t || 0; } } catch (e) { /* abaikan */ }
  },
  /** Dipanggil saat keluar / ganti pengguna. */
  hapus() {
    if (typeof JkView !== 'undefined') JkView.tutup();                // v1.20: keluar → penampil ditutup
    JUKLAK.data = null; JUKLAK.t = 0; JUKLAK.galat = ''; JUKLAK.blob.clear(); JUKLAK.jalan.clear();
    try { if (window.caches) caches.delete(JK_CACHE); } catch (e) { /* abaikan */ }
  }
};
/** v1.15: PDF disimpan di Cache Storage selama sesi (F5 / buka ulang = instan). Kunci memuat ukuran & waktu unggah. */
const JkCache = {
  url(f) { return new URL('./__fs-juklak/' + encodeURIComponent(f.id) + '?u=' + (f.ukuran || 0) + '&d=' + encodeURIComponent(String(f.diunggah || '')), location.href).href; },
  async ambil(f) {
    try { if (!window.caches) return null; const r = await (await caches.open(JK_CACHE)).match(this.url(f)); return r ? await r.blob() : null; } catch (e) { return null; }
  },
  async simpan(f, blob) {
    try {
      if (!window.caches) return;
      const c = await caches.open(JK_CACHE), ks = await c.keys();
      for (const k of ks) if (k.url.indexOf('/__fs-juklak/' + encodeURIComponent(f.id) + '?') > -1) await c.delete(k);   // versi lama berkas yang sama
      const sisa = await c.keys(); if (sisa.length >= 6) await c.delete(sisa[0]);                                         // maks. 6 PDF
      await c.put(this.url(f), new Response(blob, { headers: { 'Content-Type': 'application/pdf' } }));
    } catch (e) { /* Cache Storage tidak tersedia → cukup memori */ }
  }
};
/**
 * v1.20 — Penampil PDF DI DALAM aplikasi (tanpa tab baru).
 * - Berkas diambil lewat jalur yang sama (Cache Storage → instan bila pernah dibuka; bagian paralel dari server).
 * - Digambar dengan pdf.js (Mozilla, Apache-2.0) di js/vendor/pdfjs — dimuat malas saat PDF pertama dibuka,
 *   lalu tersimpan di cache service worker. Pustaka diunduh BERSAMAAN dengan PDF (paralel).
 * - Halaman digambar hanya saat mendekati layar & dilepas saat jauh (hemat memori HP). Zoom −/+, nomor halaman.
 * - Tombol Kembali HP / Esc menutup penampil. Gagal memuat pustaka → cara lama (tab baru / unduh).
 */
const JK_PDFJS_V = '6.2.108';
const JK_PDFJS = './js/vendor/pdfjs/pdf.min.js?v=' + JK_PDFJS_V, JK_PDFJS_W = './js/vendor/pdfjs/pdf.worker.min.js?v=' + JK_PDFJS_V;
const JK_ZOOM = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
const JkView = {
  el: null, f: null, url: '', blob: null, doc: null, task: null, seq: 0, z: 2, io: null, riwayat: false, _lib: null, halN: 0, gbr: new Map(),
  pustaka() {
    if (!this._lib) {
      this._lib = import(new URL(JK_PDFJS, location.href).href).then((m) => {
        m.GlobalWorkerOptions.workerSrc = new URL(JK_PDFJS_W, location.href).href;
        return m;
      });
      this._lib.catch(() => { this._lib = null; });                  // dicoba lagi pada pembukaan berikutnya
    }
    return this._lib;
  },
  /** Muat pustaka di latar saat ada niat membuka (kursor / sentuhan pada berkas) — klik terasa instan. */
  siapkan() { if (!(navigator.connection && navigator.connection.saveData)) this.pustaka().catch(() => { /* saat dibuka */ }); },
  q(s) { return this.el ? this.el.querySelector(s) : null; },
  buka(f) {
    const { esc, ic } = U;
    const lanjutRiwayat = this.riwayat;
    this.tutup({ ganti: true });
    const seq = ++this.seq;
    this.f = f; this.z = 2; this.halN = 0;
    const el = document.createElement('div');
    el.className = 'jkv';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Juklak ' + f.nama);
    el.innerHTML = `<div class="jkv-bar">
        <span class="jk-ic jkv-ic">${ic('pdf', 18)}</span>
        <div class="jkv-t"><b title="${esc(f.nama)}">${esc(f.nama)}</b><small class="muted tnum" id="jkvInfo">${esc(Pages.juklak.ukuran(Number(f.ukuran) || 0))}</small></div>
        <div class="jkv-z" hidden><button type="button" class="btn-icon sm" data-v="zkurang" aria-label="Perkecil">−</button><button type="button" class="jkv-zl tnum" data-v="zpas" title="Pas lebar layar">100%</button><button type="button" class="btn-icon sm" data-v="ztambah" aria-label="Perbesar">+</button></div>
        <button type="button" class="btn btn-sm btn-secondary" data-v="unduh" aria-label="Unduh ${esc(f.nama)}">${ic('download', 15)}<span class="hide-m">Unduh</span></button>
        <button type="button" class="btn-icon sm hide-m" data-v="tab" title="Buka di tab baru (cetak / cari teks)" aria-label="Buka di tab baru" disabled>${ic('ext', 15)}</button>
        <button type="button" class="btn-icon sm jkv-x" data-v="tutup" aria-label="Tutup penampil">${ic('x', 16)}</button>
      </div>
      <div class="jkv-isi" tabindex="-1"><div class="jkv-muat"><b id="jkvMsg">Menyiapkan ${esc(f.nama)}…</b><progress max="100"></progress><small class="muted" id="jkvSub"></small></div></div>`;
    document.body.appendChild(el);
    this.el = el;
    document.documentElement.classList.add('jkv-on');
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b && !b.disabled) this.aksi(b.dataset.v, b); });
    this._key = (e) => { if (e.key === 'Escape') { e.preventDefault(); this.tutup(); } };
    document.addEventListener('keydown', this._key);
    if (!lanjutRiwayat) { try { history.pushState(Object.assign({}, history.state, { jkv: 1 }), ''); this.riwayat = true; } catch (e) { this.riwayat = false; } }
    else this.riwayat = true;
    this._pop = () => { this.riwayat = false; this.tutup({ pop: true }); };
    addEventListener('popstate', this._pop);
    this._hash = () => { this.riwayat = false; this.tutup({ pop: true }); };
    addEventListener('hashchange', this._hash);
    requestAnimationFrame(() => { el.classList.add('show'); const x = this.q('[data-v=tutup]'); if (x) x.focus(); });
    // pustaka & PDF diunduh paralel
    const lib = this.pustaka();
    lib.catch(() => { /* ditangani saat tampil */ });
    const mulai = Date.now();
    let pct = 0;
    const jam = setInterval(() => { if (seq !== this.seq || pct >= 100) return clearInterval(jam); this.progres(seq, pct, mulai); }, 1000);
    this.progres(seq, 0, mulai);
    Pages.juklak.ambil(f.id, (p) => { pct = p; this.progres(seq, p, mulai); })
      .then((blob) => { clearInterval(jam); if (seq === this.seq) return this.tampil(seq, blob, lib); })
      .catch((e) => { clearInterval(jam); if (seq === this.seq) this.galat(e && e.message ? e.message : 'Berkas tidak dapat diambil.'); });
  },
  progres(seq, p, mulai) {
    if (seq !== this.seq || !this.el) return;
    const bar = this.q('.jkv-muat progress'), msg = this.q('#jkvMsg'), sub = this.q('#jkvSub');
    if (!bar) return;
    if (p > 0) bar.value = p; else bar.removeAttribute('value');
    const dtk = Math.floor((Date.now() - mulai) / 1000), f = this.f;
    msg.textContent = (p >= 100 ? 'Membuka ' : p > 0 ? 'Mengunduh ' : 'Menyiapkan ') + f.nama + (p > 0 && p < 100 ? ' — ' + p + '%' : '…');
    sub.textContent = p >= 100 ? '' : Pages.juklak.ukuran(Number(f.ukuran) || 0) + (dtk ? ' • ' + dtk + ' dtk' : '') + (dtk >= 8 && p === 0 ? ' • koneksi lambat, mohon tunggu' : '');
  },
  async tampil(seq, blob, libP) {
    this.blob = blob;
    try { this.url = URL.createObjectURL(blob); } catch (e) { this.url = ''; }
    const tab = this.q('[data-v=tab]'); if (tab && this.url) tab.disabled = false;
    this.progres(seq, 100, Date.now());
    let lib;
    try { lib = await libP; } catch (e) { return this.galat('Penampil PDF tidak dapat dimuat di perangkat ini.', true); }
    if (seq !== this.seq) return;
    try {
      const data = new Uint8Array(await blob.arrayBuffer());
      this.task = lib.getDocument({ data, standardFontDataUrl: new URL('./js/vendor/pdfjs/standard_fonts/', location.href).href, useWasm: false, enableXfa: false, isEvalSupported: false });
      const doc = await this.task.promise;
      if (seq !== this.seq) { try { doc.destroy(); } catch (e) { /* abaikan */ } return; }
      this.doc = doc;
      const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 });
      if (seq !== this.seq) return;
      this.rasio = v1.height / v1.width;
      this.halN = doc.numPages;
      const isi = this.q('.jkv-isi');
      isi.innerHTML = `<div class="jkv-hal">${Array.from({ length: doc.numPages }, (_, i) => `<div class="jkv-p" data-n="${i + 1}" aria-label="Halaman ${i + 1}"><span class="jkv-pn tnum">${i + 1}</span></div>`).join('')}</div>`;
      this.q('.jkv-z').hidden = false;
      this.atur();
      this.io = new IntersectionObserver((es) => es.forEach((e) => { const n = Number(e.target.dataset.n); if (e.isIntersecting) this.gambar(n, seq); else this.lepas(n); }), { root: isi, rootMargin: '120% 0px' });
      isi.querySelectorAll('.jkv-p').forEach((x) => this.io.observe(x));
      this._gulir = () => { if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = 0; this.nomor(); }); };
      isi.addEventListener('scroll', this._gulir, { passive: true });
      this._ukur = U.debounce(() => { if (this.el && this.doc) this.atur(true); }, 150);
      addEventListener('resize', this._ukur);
      this.nomor();
      isi.focus({ preventScroll: true });
    } catch (e) {
      if (seq !== this.seq) return;
      console.warn('[Juklak] pdf.js:', e);
      this.galat(/password/i.test(String(e && e.name) + String(e && e.message)) ? 'PDF ini dilindungi kata sandi — unduh untuk membukanya.' : 'PDF tidak dapat ditampilkan di dalam aplikasi.', true);
    }
  },
  /** Lebar halaman (CSS px) pada zoom sekarang. */
  lebar() {
    const isi = this.q('.jkv-isi');
    const w = Math.max(240, (isi ? isi.clientWidth : 800) - 24);
    return Math.round(Math.min(w, 1000) * JK_ZOOM[this.z]);
  },
  /** Ukuran semua kotak halaman (tanpa menggambar) + jaga posisi gulir saat zoom / layar berubah. */
  atur(jaga) {
    const isi = this.q('.jkv-isi');
    if (!isi) return;
    const rel = jaga && isi.scrollHeight ? isi.scrollTop / isi.scrollHeight : 0;
    const w = this.lebar(), h = Math.round(w * (this.rasio || 1.414));
    isi.querySelectorAll('.jkv-p').forEach((x) => {
      x.style.width = w + 'px';
      if (!x.dataset.r) x.style.height = h + 'px';
      else x.style.height = Math.round(w * Number(x.dataset.r)) + 'px';
    });
    const zl = this.q('.jkv-zl'); if (zl) zl.textContent = Math.round(JK_ZOOM[this.z] * 100) + '%';
    const zk = this.q('[data-v=zkurang]'), zt = this.q('[data-v=ztambah]');
    if (zk) zk.disabled = this.z <= 0; if (zt) zt.disabled = this.z >= JK_ZOOM.length - 1;
    if (jaga) {
      isi.scrollTop = rel * isi.scrollHeight;
      this.gbr.forEach((v, n) => { const b = isi.querySelector(`.jkv-p[data-n="${n}"]`); if (b && Number(b.dataset.w) !== w) { b.dataset.w = ''; this.gambar(n, this.seq, true); } });
    }
  },
  async gambar(n, seq, paksa) {
    if (seq !== this.seq || !this.doc) return;
    const box = this.q(`.jkv-p[data-n="${n}"]`);
    if (!box) return;
    const w = this.lebar();
    if (!paksa && Number(box.dataset.w) === w && box.querySelector('canvas')) return;
    const lama = this.gbr.get(n);
    if (lama && lama.task) { try { lama.task.cancel(); } catch (e) { /* abaikan */ } }
    const job = { task: null };
    this.gbr.set(n, job);
    try {
      const page = await this.doc.getPage(n);
      if (seq !== this.seq || this.gbr.get(n) !== job) return;
      const v0 = page.getViewport({ scale: 1 }), css = w / v0.width;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const vp = page.getViewport({ scale: css * dpr });
      const cv = document.createElement('canvas');
      cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
      cv.style.width = w + 'px'; cv.style.height = Math.round(v0.height * css) + 'px';
      box.dataset.r = String(v0.height / v0.width); box.style.height = Math.round(v0.height * css) + 'px';
      job.task = page.render({ canvas: cv, viewport: vp });
      await job.task.promise;
      if (seq !== this.seq || this.gbr.get(n) !== job) return;
      const ada = box.querySelector('canvas');
      if (ada) ada.replaceWith(cv); else box.appendChild(cv);
      box.dataset.w = String(w);
      box.classList.add('siap');
    } catch (e) {
      if (e && e.name === 'RenderingCancelledException') return;
      console.warn('[Juklak] halaman ' + n + ':', e);
    }
  },
  /** Halaman jauh dari layar → kanvas dilepas (memori HP). */
  lepas(n) {
    const job = this.gbr.get(n);
    if (job && job.task) { try { job.task.cancel(); } catch (e) { /* abaikan */ } }
    this.gbr.delete(n);
    const box = this.q(`.jkv-p[data-n="${n}"]`);
    if (!box) return;
    const cv = box.querySelector('canvas');
    if (cv) { cv.width = 0; cv.height = 0; cv.remove(); }
    box.dataset.w = ''; box.classList.remove('siap');
  },
  nomor() {
    const isi = this.q('.jkv-isi'), info = this.q('#jkvInfo');
    if (!isi || !info || !this.halN) return;
    const tengah = isi.scrollTop + isi.clientHeight / 3;
    let hal = 1;
    isi.querySelectorAll('.jkv-p').forEach((x) => { if (x.offsetTop <= tengah) hal = Number(x.dataset.n); });
    info.textContent = 'Hal. ' + hal + ' / ' + this.halN + ' • ' + Pages.juklak.ukuran(Number(this.f.ukuran) || 0);
  },
  galat(pesan, bisaUnduh) {
    const isi = this.q('.jkv-isi');
    if (!isi) return;
    const { esc, ic } = U;
    isi.innerHTML = `<div class="jkv-muat jkv-gagal">${ic('alertc', 26)}<b>${esc(pesan)}</b>
      <div class="jkv-ga">${bisaUnduh || this.blob ? `<button type="button" class="btn btn-primary btn-sm" data-v="unduh">${ic('download', 15)} Unduh PDF</button>` : ''}
      ${this.url ? `<button type="button" class="btn btn-secondary btn-sm" data-v="tab">${ic('ext', 15)} Buka di tab baru</button>` : `<button type="button" class="btn btn-secondary btn-sm" data-v="ulang">${ic('refresh', 15)} Coba lagi</button>`}</div></div>`;
  },
  aksi(v, b) {
    if (v === 'tutup') return this.tutup();
    if (v === 'unduh') { const f = this.f; if (this.blob) U.unduh(this.blob, f.nama); else Pages.juklak.unduhBerkas(f, b.closest('.jkv-bar') ? b : null); return; }
    if (v === 'tab') { if (this.url) { let w = null; try { w = window.open(this.url, '_blank'); } catch (e) { w = null; } if (!w) { U.unduh(this.blob, this.f.nama); U.toast('Browser memblokir tab baru — berkas diunduh.', 'info'); } } return; }
    if (v === 'ulang') { const f = this.f; return this.buka(f); }
    if (v === 'zkurang' || v === 'ztambah' || v === 'zpas') {
      const z = v === 'zpas' ? 2 : Math.max(0, Math.min(JK_ZOOM.length - 1, this.z + (v === 'ztambah' ? 1 : -1)));
      if (z === this.z) return;
      this.z = z;
      this.atur(true);
    }
  },
  /** Tutup penampil. o.pop = ditutup oleh tombol Kembali; o.ganti = membuka berkas lain (riwayat dipakai ulang). */
  tutup(o) {
    o = o || {};
    if (!this.el) return;
    this.seq++;
    removeEventListener('popstate', this._pop); removeEventListener('hashchange', this._hash);
    document.removeEventListener('keydown', this._key);
    if (this._ukur) removeEventListener('resize', this._ukur);
    if (this.io) { this.io.disconnect(); this.io = null; }
    this.gbr.forEach((j) => { if (j.task) try { j.task.cancel(); } catch (e) { /* abaikan */ } });
    this.gbr.clear();
    if (this.task) { try { this.task.destroy(); } catch (e) { /* abaikan */ } this.task = null; }
    this.doc = null;
    const url = this.url; this.url = ''; this.blob = null;
    if (url) setTimeout(() => URL.revokeObjectURL(url), 60000);           // tab baru yang dibuka dari penampil tetap bisa memuat
    const el = this.el; this.el = null;
    el.classList.remove('show');
    el.querySelectorAll('canvas').forEach((c) => { c.width = 0; c.height = 0; });
    setTimeout(() => el.remove(), 180);
    if (!o.ganti) {
      document.documentElement.classList.remove('jkv-on');
      if (this.riwayat && !o.pop) { this.riwayat = false; try { history.back(); } catch (e) { /* abaikan */ } }
      const asal = document.querySelector(`.jk-t[data-id="${CSS.escape(this.f ? this.f.id : '')}"]`);
      if (asal) try { asal.focus({ preventScroll: true }); } catch (e) { /* abaikan */ }
    }
  }
};
const JUKLAK_SEG = ['SME', 'SBP'];

Pages.juklak = {
  judul: 'Juklak',
  aktif: 'SME',          // folder yang daftarnya ditampilkan
  buka: '',              // folder yang sedang terbuka (dipulihkan saat halaman digambar ulang)
  sudahMasuk: false,     // animasi "merakit diri" hanya sekali per sesi
  folder: {},
  admin() { return !!(JUKLAK.data && JUKLAK.data.bolehUbah); },                       // hapus berkas = Super Admin
  /** v1.18: boleh mengunggah (Super Admin, RM, PRM / ARM, BBM) — dari server; server lama → Super Admin saja. */
  bolehUnggah() { const d = JUKLAK.data; return !!d && (d.bolehUnggah !== undefined ? !!d.bolehUnggah : !!d.bolehUbah); },
  files(seg) { return ((JUKLAK.data && JUKLAK.data.files) || []).filter((f) => f.seg === seg); },
  ukuran(b) { return b >= 1048576 ? U.dec(b / 1048576, 1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; },
  render() {
    const { esc, ic } = U;
    JkSesi.pulihkan();                                                // v1.15: tampil seketika dari sesi, diperbarui di latar
    const D = JUKLAK.data;
    let h = UI.head({ crumb: ['Dokumen', 'Juklak'], title: 'Juklak', sub: 'Petunjuk pelaksanaan (Juklak) kredit segmen <b>SME</b> dan <b>SBP</b> dalam bentuk PDF. Klik folder untuk membuka, lalu klik berkas untuk membacanya.' });
    if (!D) {
      const pesan = JUKLAK.lama
        ? `<div class="alert alert-warn">${ic('alertc', 16)}<div>Server FinSight belum diperbarui ke <b>v1.14.0</b>, sehingga menu Juklak belum dapat dipakai. Minta Super Admin menjalankan langkah backend di panduan instalasi.</div></div>`
        : JUKLAK.galat ? `<div class="alert alert-neg">${ic('alertc', 16)}<div>${esc(JUKLAK.galat)} <button class="btn-link" data-act="muatUlang">Coba lagi</button></div></div>` : '<span class="spin"></span> Memuat Juklak…';
      return h + `<div class="card pad">${pesan}</div>`;
    }
    h += `<section class="jk-meja" aria-label="Folder Juklak">${JUKLAK_SEG.map((g) => `<div class="jk-f${this.aktif === g ? ' on' : ''}" data-seg="${g}"></div>`).join('')}</section>`;
    h += `<input type="file" id="jkFile" accept="application/pdf,.pdf" hidden>`;
    h += `<section class="card jk-daftar" id="jkDaftar">${this.daftar()}</section>`;
    return h;
  },
  daftar() {
    const { esc, ic } = U;
    const g = this.aktif, L = this.files(g).slice().reverse(), admin = this.admin(), unggah = this.bolehUnggah();
    const tab = JUKLAK_SEG.map((s) => `<a href="#" data-act="pilih" data-seg="${s}" class="${s === g ? 'on' : ''}">${ic(s === 'SME' ? 'building' : 'store', 16)}<span>Juklak ${s}</span><em>${U.num(this.files(s).length)}</em></a>`).join('');
    const isi = L.length ? `<ul class="jk-l">${L.map((f) => `<li class="jk-i">
        <span class="jk-ic">${ic('pdf', 20)}</span>
        <button type="button" class="jk-t" data-act="buka" data-id="${esc(f.id)}" title="Buka ${esc(f.nama)}"><b>${esc(f.nama)}</b><small class="muted tnum">${this.ukuran(f.ukuran)} • ${esc(U.tglJam(f.diunggah))}${f.oleh ? ' • ' + esc(String(f.oleh).replace(/^\d+\s+/, '')) : ''}</small></button>
        <span class="jk-a"><button class="btn btn-sm btn-secondary" data-act="buka" data-id="${esc(f.id)}">${ic('eye', 15)}<span class="hide-m">Buka</span></button>
          <button class="btn btn-sm btn-secondary" data-act="unduh" data-id="${esc(f.id)}" aria-label="Unduh ${esc(f.nama)}">${ic('download', 15)}<span class="hide-m">Unduh</span></button>
          ${admin ? `<button class="btn-icon sm jk-del" data-act="hapus" data-id="${esc(f.id)}" aria-label="Hapus ${esc(f.nama)}" title="Hapus">${ic('trash', 15)}</button>` : ''}</span></li>`).join('')}</ul>`
      : `<div class="jk-kosong">${ic('filetext', 26)}<b>Belum ada Juklak ${esc(g)}</b><span class="muted">${unggah ? 'Unggah berkas PDF lewat tombol <b>+</b> pada folder Juklak ' + esc(g) + ' di atas.' : 'Berkas akan tampil di sini setelah diunggah.'}</span></div>`;
    return `<div class="card-h pad"><div><h3>${ic('bookopen', 18, 'pink')} Isi folder Juklak ${esc(g)}</h3><p>${U.num(L.length)} berkas PDF${unggah ? ` • maks. ${this.ukuran((JUKLAK.data && JUKLAK.data.maks) || 6291456)} per berkas` : ''}</p></div>
      <nav class="subnav jk-tab" aria-label="Pilih folder">${tab}</nav></div>${isi}`;
  },
  /** Lebar folder: 340 px di layar lebar, menyesuaikan layar HP. */
  lebar(host) {
    const w = (host && host.clientWidth) || 340;
    return Math.max(240, Math.min(340, w - 8));
  },
  async mount(root) {
    pasangAksi(root, this);
    const inp = root.querySelector('#jkFile');
    if (inp) inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; if (f) this.unggah(f, this.target || this.aktif); };
    this.folder = {};
    const admin = this.bolehUnggah();                                       // v1.18: tombol + untuk semua yang boleh mengunggah
    root.querySelectorAll('.jk-f').forEach((host, i) => {
      const seg = host.dataset.seg;
      this.folder[seg] = GF.buat(host, {
        seg, label: 'Juklak ' + seg, seed: seg === 'SME' ? 3 : 11, width: this.lebar(host),
        files: this.files(seg).map((f) => ({ id: f.id, name: f.nama, meta: this.ukuran(f.ukuran) })),
        add: admin, addLabel: 'Unggah PDF ke Juklak ' + seg,
        open: this.buka === seg, appear: !this.sudahMasuk, appearDelay: i * 140,
        onOpenChange: (b) => {
          if (b) {
            this.buka = seg; JUKLAK_SEG.forEach((s) => { if (s !== seg && this.folder[s]) this.folder[s].setOpen(false); }); this.pilih(seg);
            // v1.15: folder dibuka = hampir pasti membuka berkas → PDF terbaru (≤ 4 MB) mulai diambil di latar
            clearTimeout(this._tSiap);
            this._tSiap = setTimeout(() => { const L = this.files(seg); if (this.buka === seg && L.length && (L[L.length - 1].ukuran || 0) <= 4194304) this.siapkan(L[L.length - 1].id); }, 450);
          }
          else if (this.buka === seg) this.buka = '';
        },
        onFileSelect: (f) => this.bukaPdf(f.id),
        onFileHover: (f) => this.siapkan(f.id),
        onAdd: () => this.pilihBerkas(seg)
      });
      if (JUKLAK.sibuk === seg) this.folder[seg].setBusy(true);
    });
    if (JUKLAK.data) this.sudahMasuk = true;
    // v1.15: niat membuka (kursor / jari menyentuh berkas di daftar) → PDF mulai diambil sebelum diklik
    if (!root._jkNiat) {
      root._jkNiat = true;
      const niat = (e) => {
        if (App.halaman !== 'juklak' || !e.target.closest) return;
        const el = e.target.closest('[data-act="buka"], [data-act="unduh"]');
        if (el && el.dataset.id && root.contains(el)) this.siapkan(el.dataset.id);
      };
      root.addEventListener('pointerover', niat, { passive: true });
      root.addEventListener('touchstart', niat, { passive: true });
      root.addEventListener('focusin', niat);
    }
    // ukuran folder mengikuti lebar layar (putar HP / ubah jendela)
    if (this._ro) this._ro.disconnect();
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => { root.querySelectorAll('.jk-f').forEach((host) => { const c = this.folder[host.dataset.seg]; if (c && host.isConnected) c.setWidth(this.lebar(host)); }); });
      root.querySelectorAll('.jk-f').forEach((host) => this._ro.observe(host));
    }
    if ((!JUKLAK.data || Date.now() - JUKLAK.t > 60000) && !JUKLAK.muat) await this.muatData();
  },
  async muatData() {
    JUKLAK.muat = true;
    const r = await Api.call('juklak.list', {});
    JUKLAK.muat = false;
    this.terima(r);
  },
  /**
   * v1.15: terapkan hasil juklak.list (dari menu ini atau dari batch latar saat aplikasi dibuka).
   * diam = hasil latar: galat tidak ditampilkan (menu akan mencoba lagi saat dibuka).
   */
  terima(r, diam) {
    if (r && r.success) {
      const lama = JSON.stringify(JUKLAK.data);
      JUKLAK.data = r.data; JUKLAK.t = Date.now(); JUKLAK.galat = ''; JUKLAK.lama = false; JkSesi.simpan();
      if (App.halaman === 'juklak' && lama !== JSON.stringify(r.data)) this.segarkan(false);   // berubah saja → diperbarui di tempat
      return;
    }
    if (diam) return;
    JUKLAK.t = Date.now();
    if (!JUKLAK.data) { JUKLAK.galat = (r && r.message) || 'Gagal memuat Juklak.'; JUKLAK.lama = !!r && r.code === 'UNKNOWN'; }
    else if (r && r.message) U.toast(r.message, 'err');
    if (App.halaman === 'juklak') this.segarkan(false);
  },
  /** Perbarui folder & daftar di tempat (tanpa menggambar ulang folder — animasi tetap halus). */
  segarkan(penuh, dropId) {
    const view = document.getElementById('view');
    if (!view || App.halaman !== 'juklak') return;
    if (penuh || !view.querySelector('.jk-meja')) { App.render({ tetap: true }); return; }
    JUKLAK_SEG.forEach((g) => {
      const c = this.folder[g];
      if (c) c.setFiles(this.files(g).map((f) => ({ id: f.id, name: f.nama, meta: this.ukuran(f.ukuran) })), dropId && this.files(g).some((f) => f.id === dropId) ? dropId : null);
      const host = view.querySelector(`.jk-f[data-seg="${g}"]`); if (host) host.classList.toggle('on', g === this.aktif);
    });
    const d = view.querySelector('#jkDaftar'); if (d) d.innerHTML = this.daftar();
  },
  pilih(seg) { if (this.aktif === seg) return; this.aktif = seg; this.segarkan(false); },
  pilihBerkas(seg) {
    if (JUKLAK.sibuk) return U.toast('Tunggu unggahan sebelumnya selesai.', 'info');
    this.target = seg; this.pilih(seg);
    const inp = document.getElementById('jkFile'); if (inp) inp.click();
  },
  /** Validasi di browser (server tetap memeriksa ulang): PDF asli & ukuran ≤ batas. */
  async unggah(file, seg) {
    const maks = (JUKLAK.data && JUKLAK.data.maks) || 6 * 1024 * 1024;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return U.toast('Juklak hanya menerima file PDF (.pdf).', 'err');
    if (file.size > maks) return U.toast(`Berkas terlalu besar (${this.ukuran(file.size)}). Maksimal ${this.ukuran(maks)} per PDF.`, 'err');
    const buf = new Uint8Array(await file.arrayBuffer());
    const teks = (a, b) => { let s = ''; for (let i = a; i < b; i++) s += String.fromCharCode(buf[i]); return s; };
    if (buf.length < 64 || teks(0, Math.min(1029, buf.length)).indexOf('%PDF-') === -1 || teks(Math.max(0, buf.length - 2048), buf.length).indexOf('%%EOF') === -1) {
      return U.toast('Berkas bukan PDF yang valid. Simpan / ekspor dokumen sebagai PDF lalu unggah lagi.', 'err');
    }
    const nama = file.name.replace(/\.pdf$/i, '') + '.pdf';
    let ganti = false;
    const sama = this.files(seg).find((f) => f.nama.toLowerCase() === nama.toLowerCase());
    // v1.18: selain Super Admin hanya boleh mengganti berkas unggahannya sendiri (server memeriksa ulang)
    if (sama && !this.admin() && String(sama.oleh || '').slice(0, 5) !== String((JUKLAK.data && JUKLAK.data.npp) || '')) {
      return U.toast(`Berkas "${nama}" sudah ada di folder Juklak ${seg} dan diunggah pengguna lain. Ganti nama berkas Anda, atau minta Super Admin untuk menggantinya.`, 'err', 7000);
    }
    if (sama) {
      if (!await U.konfirmasi({ title: 'Ganti berkas lama?', body: `Folder <b>Juklak ${U.esc(seg)}</b> sudah berisi <b>${U.esc(nama)}</b>. Berkas lama akan diganti dengan yang baru (berkas lama dipindah ke Sampah Google Drive).`, ok: 'Ganti berkas' })) return;
      ganti = true;
    }
    const b64 = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).replace(/^data:[^,]*,/, '')); fr.onerror = () => no(fr.error); fr.readAsDataURL(file); });
    JUKLAK.sibuk = seg;
    if (this.folder[seg]) this.folder[seg].setBusy(true);
    this.segarkan(false);
    U.toast(`Mengunggah ${nama} (${this.ukuran(file.size)})…`, 'info', 4000);
    let r = await Api.call('juklak.unggah', { seg, nama, base64: b64, ganti }, { timeout: 180000 });
    if (!r.success && r.code === 'DUPLIKAT' && await U.konfirmasi({ title: 'Ganti berkas lama?', body: U.esc(r.message) + ' Ganti dengan berkas yang baru?', ok: 'Ganti berkas' })) {
      r = await Api.call('juklak.unggah', { seg, nama, base64: b64, ganti: true }, { timeout: 180000 });
    }
    JUKLAK.sibuk = '';
    if (this.folder[seg]) this.folder[seg].setBusy(false);
    if (r.success) { JUKLAK.data.files = r.data.files; JUKLAK.t = Date.now(); JkSesi.simpan(); U.toast(r.message, 'ok'); this.aktif = seg; this.segarkan(false, r.data.id); }
    else { if (r.code !== 'DUPLIKAT') U.toast(r.message || 'Unggah gagal.', 'err'); this.segarkan(false); }
  },
  cari(id) { return ((JUKLAK.data && JUKLAK.data.files) || []).find((x) => x.id === id) || null; },
  /**
   * Ambil PDF. Lapis 1: memori (maks. 4). Lapis 2: Cache Storage sesi. Lapis 3: server — dipecah
   * ≤ 8 bagian (±900 KB) yang diambil PARALEL, sehingga respons tiap eksekusi kecil & total jauh lebih cepat.
   * Permintaan kembar (niat + klik) berbagi satu proses; onPct menerima persen 0–100.
   */
  ambil(id, onPct) {
    if (JUKLAK.blob.has(id)) { if (onPct) onPct(100); return Promise.resolve(JUKLAK.blob.get(id)); }
    let j = JUKLAK.jalan.get(id);
    if (!j) {
      const f = this.cari(id);
      if (!f) return Promise.reject(new Error('Berkas Juklak tidak ditemukan (mungkin sudah dihapus). Muat ulang halaman.'));
      j = { dengar: new Set(), pct: 0 };
      const lapor = (p) => { j.pct = p; j.dengar.forEach((fn) => { try { fn(p); } catch (e) { /* abaikan */ } }); };
      j.p = this.tarik(f, lapor).then((blob) => {
        if (JUKLAK.blob.size >= 4) JUKLAK.blob.delete(JUKLAK.blob.keys().next().value);   // maks. 4 PDF di memori (hemat memori HP)
        JUKLAK.blob.set(id, blob);
        return blob;
      }).finally(() => JUKLAK.jalan.delete(id));
      JUKLAK.jalan.set(id, j);
    }
    if (onPct) { j.dengar.add(onPct); onPct(j.pct); }
    return j.p;
  },
  async tarik(f, lapor) {
    const simpanan = await JkCache.ambil(f);
    if (simpanan) { lapor(100); return simpanan; }
    // v1.17: server punya bagian siap saji → jumlah bagian dari server; server ≥ v1.15 → bagian ±900 KB; lebih lama → utuh
    const siap = Api.serverMin('1.17.0') && (Number(f.bag) || 0) > 1;
    const n = siap ? Math.min(JK_MAKS_BAG, Number(f.bag)) : Api.serverMin('1.15.0') ? Math.max(1, Math.min(JK_MAKS_BAG, Math.ceil((Number(f.ukuran) || 0) / JK_BAG))) : 1;
    const uk = siap ? Number((JUKLAK.data && JUKLAK.data.bagByte) || 786432) : 0;
    const t0 = Date.now();
    let selesai = 0;
    lapor(0);
    const satu = async (bag) => {
      const r = await Api.call('juklak.ambil', n > 1 ? Object.assign({ id: f.id, bag, dari: n }, uk ? { uk } : {}) : { id: f.id }, { timeout: 120000 });
      if (!r.success) throw new Error(r.message || 'Berkas tidak dapat diambil.');
      lapor(Math.round(++selesai / n * 100));
      return r.data;
    };
    const hasil = await Promise.all(Array.from({ length: n }, (_, i) => satu(i)));
    let blob;
    if (hasil.length > 1 && hasil.every((x) => typeof x.a === 'number')) {
      // v1.17: susun menurut posisi byte & pastikan tidak ada celah / tumpang tindih
      const L = hasil.map((x) => ({ a: x.a, b: U.b64ToBlob(x.base64 || '', 'application/pdf') })).sort((p, q) => p.a - q.a);
      let pos = 0;
      for (const x of L) { if (x.a !== pos) throw new Error('Berkas terunduh tidak lengkap. Coba buka sekali lagi.'); pos += x.b.size; }
      if (hasil[0].ukuran && pos !== Number(hasil[0].ukuran)) throw new Error('Ukuran berkas tidak cocok. Coba buka sekali lagi.');
      blob = new Blob(L.map((x) => x.b), { type: 'application/pdf' });
    } else {
      const bagian = hasil[0].bag === undefined ? [hasil[0]] : hasil.slice().sort((a, b) => a.bag - b.bag);
      blob = new Blob(bagian.map((x) => U.b64ToBlob(x.base64 || '', 'application/pdf')), { type: 'application/pdf' });
    }
    const ms = Date.now() - t0;
    if (ms > 4000) console.info(`[Juklak] ${f.nama}: ${n} bagian${siap ? ' siap saji' : ''}, ${U.dec(blob.size / 1048576, 1)} MB, ${U.dec(ms / 1000, 1)} dtk`);
    JkCache.simpan(f, blob);
    return blob;
  },
  /** v1.15: ambil di latar saat ada niat membuka (tanpa pesan; dilewati bila mode hemat data / berkas > 8 MB). */
  siapkan(id) {
    JkView.siapkan();                                                 // v1.20: pustaka penampil ikut disiapkan
    if (!id || JUKLAK.blob.has(id) || JUKLAK.jalan.has(id)) return;
    const f = this.cari(id);
    if (!f || (Number(f.ukuran) || 0) > 8388608 || (navigator.connection && navigator.connection.saveData)) return;
    this.ambil(id).catch(() => { /* dicoba lagi saat diklik */ });
  },
  /** v1.20: PDF dibuka DI DALAM aplikasi (penampil JkView). Perangkat tanpa dukungan modul JS → cara lama. */
  bukaPdf(id) {
    const f = this.cari(id);
    if (!f) return;
    if (typeof IntersectionObserver === 'undefined' || !('noModule' in document.createElement('script'))) return this.bukaTab(id);
    JkView.buka(f);
  },
  /**
   * Cara lama (sebelum v1.20, kini cadangan): buka di tab baru (tab dibuka dulu saat klik agar tidak diblokir)
   * + persen pemuatan. HP tanpa penampil PDF bawaan (mis. Chrome Android) → langsung diunduh.
   */
  async bukaTab(id) {
    const f = this.cari(id);
    if (!f) return;
    if (navigator.pdfViewerEnabled === false) return this.unduhBerkas(f, null);
    let w = null, tulis = null;
    if (!JUKLAK.blob.has(id)) {
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      if (w) tulis = this.tabPemuat(w, f);
    }
    try {
      const blob = await this.ambil(id, tulis), url = URL.createObjectURL(blob);
      if (!w) { try { w = window.open(url, '_blank'); } catch (e) { w = null; } if (!w) { U.unduh(blob, f.nama); U.toast('Browser memblokir tab baru — berkas diunduh.', 'info'); } }
      else {
        if (tulis) tulis(100, url);
        w.location.href = url;
      }
      setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch (e) {
      if (w) try { w.close(); } catch (x) { /* abaikan */ }
      U.toast(e.message, 'err');
    }
  },
  /**
   * Isi tab pemuat: nama berkas + bilah. v1.17: selama server menyiapkan (belum ada bagian selesai) bilah
   * bergerak (indeterminate) + hitungan detik, lalu persen per bagian; saat selesai disertai tautan unduh cadangan.
   */
  tabPemuat(w, f) {
    try {
      const d = w.document, mulai = Date.now();
      d.title = 'Memuat ' + f.nama;
      d.body.style.cssText = 'font:15px system-ui,sans-serif;padding:24px;color:#64748B;max-width:560px';
      d.body.textContent = '';
      const p = d.createElement('p'), bar = d.createElement('progress'), a = d.createElement('p'), k = d.createElement('small');
      p.style.cssText = 'margin:0 0 10px;color:#334155';
      bar.max = 100; bar.removeAttribute('value'); bar.style.cssText = 'width:100%;height:10px';
      k.style.cssText = 'display:block;margin-top:8px';
      d.body.append(p, bar, k, a);
      let pct = 0, habis = false;
      const ukuran = this.ukuran(Number(f.ukuran) || 0);
      const teks = () => {
        const dtk = Math.floor((Date.now() - mulai) / 1000);
        p.textContent = (pct >= 100 ? 'Membuka ' : pct > 0 ? 'Mengunduh ' : 'Menyiapkan ') + f.nama + (pct > 0 && pct < 100 ? ' — ' + pct + '%' : '…');
        k.textContent = pct >= 100 ? '' : ukuran + (dtk ? ' • ' + dtk + ' dtk' : '') + (dtk >= 8 && pct === 0 ? ' • koneksi lambat, mohon tunggu' : '');
      };
      teks();
      const jam = setInterval(() => { try { if (habis || w.closed) { clearInterval(jam); return; } teks(); } catch (e) { clearInterval(jam); } }, 1000);
      return (x, url) => {
        try {
          pct = x;
          if (pct > 0) bar.value = pct; else bar.removeAttribute('value');
          if (pct >= 100) { habis = true; clearInterval(jam); }
          teks();
          if (url) {
            a.textContent = 'Bila PDF tidak tampil otomatis, ';
            const l = d.createElement('a'); l.href = url; l.download = f.nama; l.textContent = 'unduh berkas di sini';
            a.append(l, '.');
          }
        } catch (e) { clearInterval(jam); /* tab ditutup pengguna */ }
      };
    } catch (e) { return null; }
  },
  /** Unduh dengan persen pada tombol (atau notifikasi bila tanpa tombol). */
  async unduhBerkas(f, el) {
    const asli = el ? el.innerHTML : '';
    if (el) el.disabled = true;
    const besar = !JUKLAK.blob.has(f.id) && !el;
    if (besar) U.toast(`Mengunduh ${f.nama} (${this.ukuran(f.ukuran)})…`, 'info', 4000);
    try {
      const blob = await this.ambil(f.id, el ? (p) => { if (el.isConnected && p < 100) el.innerHTML = '<span class="spin"></span>' + (p > 0 ? '<span class="tnum">' + p + '%</span>' : ''); } : null);
      U.unduh(blob, f.nama);
      if (besar) U.toast('Berkas diunduh. Buka dari notifikasi / folder Unduhan.', 'ok');
    } catch (e) { U.toast(e.message, 'err'); }
    if (el && el.isConnected) { el.disabled = false; el.innerHTML = asli; }
  },
  act: {
    pilih: (el) => Pages.juklak.pilih(el.dataset.seg),
    buka: (el) => Pages.juklak.bukaPdf(el.dataset.id),
    unduh: (el) => { const f = Pages.juklak.cari(el.dataset.id); if (f) Pages.juklak.unduhBerkas(f, el); },
    hapus: async (el) => {
      const f = ((JUKLAK.data && JUKLAK.data.files) || []).find((x) => x.id === el.dataset.id);
      if (!f || !await U.konfirmasi({ title: 'Hapus berkas Juklak?', body: `<b>${U.esc(f.nama)}</b> akan dihapus dari folder <b>Juklak ${U.esc(f.seg)}</b> untuk semua pengguna. Berkas dipindah ke Sampah Google Drive (dapat dipulihkan pemilik Drive dalam 30 hari).`, ok: 'Hapus', bahaya: true })) return;
      el.disabled = true;
      const r = await Api.call('juklak.hapus', { id: f.id });
      U.toast(r.message, r.success ? 'ok' : 'err');
      if (r.success) { JUKLAK.data.files = r.data.files; JUKLAK.blob.delete(f.id); JkSesi.simpan(); Pages.juklak.segarkan(false); }
      else if (el.isConnected) el.disabled = false;
    },
    muatUlang: () => { JUKLAK.galat = ''; App.render({ tetap: true }); Pages.juklak.muatData(); }
  }
};
