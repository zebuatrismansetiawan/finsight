/* ==========================================================================
   FinSight — performa.js : v1.17 menu Performance — Movement SME (RM) & SBP (PRM / ARM)
   Mengikuti Excel "Movement SME" & "Movement SBP":
   - Sub-page SME & SBP. Grafik garis Baki Debet Januari–Desember tahun berjalan
     (pimpinan: total segmen; RM / PRM / ARM: miliknya sendiri).
   - Tabel Movement: Baki Debet posisi akhir bulan (v1.22: Dec 25, Jan 26 … Nov 26) + kolom terkini (mis. 02 Dec 26)
     langsung dari database, kenaikan / penurunan (▲ / ▼) dibanding bulan sebelumnya. Bulan yang tampil
     bisa dipilih / diciutkan (bawaan: 3 bulan terakhir + terkini).
   - SME : Proyeksi BD = BD akhir bulan lalu + Pipeline − Angsuran − Penurunan + Pencairan Eksisting + Optimalisasi (v1.18)
     SBP : Proyeksi BD = BD akhir bulan lalu + Pipeline − Angsuran (Angsuran otomatis dari database)
     Proyeksi vs Baki Debet = Proyeksi BD − BD akhir bulan lalu.
   - Isian manual lewat jendela "Isi" per baris (Rupiah penuh). Hak lihat & ubah ditentukan server.
     v1.18: BBM, SME Credit Risk & Branch Manager → sub-page SBP hanya PRM / ARM bawahannya.
   - Data dimuat di belakang layar saat aplikasi dibuka (1 panggilan, paralel), disimpan per sesi.
   - v1.20 (gas-scale-turbo): isian diketik langsung berpemisah ribuan (5.000.000); Simpan = instan
     (jendela langsung tertutup, angka & proyeksi tabel berubah seketika, server menyimpan di latar;
     gagal → angka dikembalikan + pesan). Baris RM / PRM / ARM dengan Baki Debet 0 (terkini & bulan lalu)
     tanpa isian disembunyikan — bisa ditampilkan lagi; total tetap mencakup semua.
   - v1.22 (gas-scale-turbo): rincian ▲ / ▼ diambil saat kursor / jari mendekat (niat), klik berbagi proses yang
     sama & hasil disimpan per sesi; server menyajikan dari cache (0 bacaan sheet). Header tabel rata tengah.
   - v1.23: grafik Pergerakan Total Baki Debet diawali Desember tahun lalu (Dec 25 … Dec 26); kalimat petunjuk
     isian & catatan rumus di bawah tabel Movement dihilangkan.
   ========================================================================== */
'use strict';

const PERF = { d: null, t: 0, jalan: null, galat: '', lama: false, seg: '', bulan: null, antre: {}, nSimpan: 0, bd0: false };
const PERF_SEGAR = 60000;
const PERF_BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
/** 'yyyy-MM' → "Jan 26" */
const perfLbl = (p) => { const m = Number(String(p).slice(5, 7)); return m ? PERF_BLN[m - 1] + ' ' + String(p).slice(2, 4) : String(p); };
/** 'yyyy-MM-dd' → "02 Dec 26" */
const perfTgl = (t) => { const m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + ' ' + PERF_BLN[Number(m[2]) - 1] + ' ' + m[1].slice(2) : '—'; };
/** Nominal ringkas tanpa awalan (untuk ▲ / ▼ & sumbu grafik): "2,1 M" */
const perfS = (n) => U.rpS(n).replace('Rp. ', '');

const PerfData = {
  kunci() { const me = (typeof Api !== 'undefined' && Api.sesi && Api.sesi.me) || {}; return 'fs_cache_pmv_' + (Api.DEMO ? 'demo_' : '') + (me.npp || 'x'); },
  /** F5: tampil seketika dari sesi (ditandai basi → disegarkan di latar). Awalan fs_cache_ → terhapus saat keluar. */
  pulihkan() {
    if (PERF.d) return;
    try { const c = JSON.parse(sessionStorage.getItem(this.kunci()) || 'null'); if (c && c.d && c.d.seg) { PERF.d = c.d; PERF.t = 0; } } catch (e) { /* abaikan */ }
  },
  simpan() { try { if (PERF.d) sessionStorage.setItem(this.kunci(), JSON.stringify({ d: PERF.d })); } catch (e) { /* kuota penuh */ } },
  perlu() { return Api.serverMin('1.17.0') && !PERF.jalan && (!PERF.d || Date.now() - PERF.t > PERF_SEGAR); },
  sedang() { return !!PERF.jalan; },
  /** Muat dari server (1 proses untuk permintaan kembar). diam = latar: galat tidak ditampilkan. */
  muat(diam) {
    if (PERF.jalan) return PERF.jalan;
    if (!Api.serverMin('1.17.0')) {
      PERF.lama = true;
      if (App.halaman === 'performance') App.render({ tetap: true });
      return Promise.resolve(null);
    }
    PERF.jalan = Api.call('performa.movement', {}).then((r) => { PERF.jalan = null; Pages.performance.terima(r, diam); return r; }, (e) => { PERF.jalan = null; throw e; });
    return PERF.jalan;
  },
  /** Keluar / ganti pengguna. */
  hapus() { Object.assign(PERF, { d: null, t: 0, jalan: null, galat: '', lama: false, seg: '', bulan: null, antre: {}, nSimpan: 0, bd0: false, rinci: null, rinciJalan: null }); }
};

/** Garis halus monoton (Fritsch–Carlson) untuk deret titik [[x, y], …]. */
function perfJalur(P) {
  if (P.length < 2) return P.length ? `M${P[0][0]},${P[0][1]}` : '';
  const n = P.length, dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${(P[i][0] + h).toFixed(1)},${(P[i][1] + t[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)},${(P[i + 1][1] - t[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)},${P[i + 1][1].toFixed(1)}`;
  }
  return d;
}
function perfLangkah(max) {
  if (max <= 0) return 1;
  const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

Pages.performance = {
  judul: 'Performance',
  /** Hasil performa.movement (menu ini, simpan isian, atau muat latar saat aplikasi dibuka). */
  terima(r, diam) {
    if (r && r.success) {
      const lama = PERF.d ? JSON.stringify(PERF.d) : '';
      PERF.d = r.data; PERF.t = Date.now(); PERF.galat = ''; PERF.lama = false;
      if (lama !== JSON.stringify(r.data)) PERF.rinci = null;          // v1.21: rincian ▲ / ▼ diambil ulang bila data berubah
      this.tambalAntre();                                              // v1.20: isian yang masih tersimpan di latar tetap tampil
      PerfData.simpan();
      if (App.halaman === 'performance' && lama !== JSON.stringify(r.data) && !document.querySelector('.modal-wrap')) App.render({ tetap: true });
      return;
    }
    if (diam) return;
    PERF.t = Date.now();
    if (!PERF.d) { PERF.galat = (r && r.message) || 'Gagal memuat Performance.'; PERF.lama = !!r && r.code === 'UNKNOWN'; }
    else if (r && r.message) U.toast(r.message, 'err');
    if (App.halaman === 'performance') App.render({ tetap: true });
  },
  seg(D) {
    const L = (D.tampil || []).filter((s) => D.seg && D.seg[s]);
    if (!L.includes(PERF.seg)) PERF.seg = L[0] || 'SME';
    return L;
  },
  /** Bulan yang ditampilkan. Bawaan: 3 bulan terakhir yang berisi data (+ kolom terkini selalu tampil). */
  bulan(D) {
    const semua = D.kolom.map((k) => k.p);
    if (PERF.bulan) { const s = new Set([...PERF.bulan].filter((p) => semua.includes(p))); PERF.bulan = s; return s; }
    const ada = D.kolom.filter((k) => k.t).map((k) => k.p);
    PERF.bulan = new Set((ada.length ? ada : semua).slice(-3));
    return PERF.bulan;
  },
  render() {
    const { esc, ic } = U;
    PerfData.pulihkan();
    const D = PERF.d;
    const aksi = D && D.admin ? `<button class="btn btn-secondary" data-act="riwayat">${ic('history', 16)}<span class="hide-m">Riwayat bulan lalu</span></button>` : '';
    let h = UI.head({ crumb: ['Portofolio Kredit', 'Performance'], title: 'Performance', sub: 'Movement Baki Debet per <b>RM</b> (SME) dan <b>PRM / ARM</b> (SBP): posisi akhir bulan, pipeline & proyeksi.', actions: aksi });
    if (!D) {
      const msg = PERF.lama ? `<div class="alert alert-warn">${ic('alertc', 16)}<div>Server FinSight belum diperbarui ke <b>v1.17.0</b>, sehingga tampilan Performance baru belum dapat dipakai. Minta Super Admin menjalankan langkah backend di panduan instalasi.</div></div>`
        : PERF.galat ? `<div class="alert alert-neg">${ic('alertc', 16)}<div>${esc(PERF.galat)} <button class="btn-link" data-act="muatUlang">Coba lagi</button></div></div>` : '<span class="spin"></span> Memuat Performance…';
      return h + `<div class="card pad">${msg}</div>`;
    }
    const segs = this.seg(D), S = D.seg[PERF.seg], sbp = PERF.seg === 'SBP';
    h += '<div class="pv">';
    if (segs.length > 1) {
      h += `<nav class="subnav pv-tab" aria-label="Pilih segmen">${segs.map((s) => `<a href="#" data-act="seg" data-seg="${s}" class="${s === PERF.seg ? 'on' : ''}">${ic(s === 'SBP' ? 'store' : 'building', 16)}<span>${s === 'SBP' ? 'SBP · PRM / ARM' : 'SME · RM'}</span><em>${U.num(this.tampak(D, s).length)}</em></a>`).join('')}</nav>`;
    }
    h += `<div class="pv-info"><span class="pf-tgl">${ic('calendar', 13)} Posisi terkini <b>${esc(perfTgl(D.tgl))}</b></span><span class="pf-tgl">${ic('target', 13)} Dasar proyeksi <b>${D.dasar.kini ? 'BD terkini' : esc(perfTgl(D.dasar.t) !== '—' ? perfTgl(D.dasar.t) : perfLbl(D.dasar.p))}</b></span><span class="pf-tgl">${ic('edit', 13)} Isian periode <b>${esc(perfLbl(D.per))}</b></span>${PerfData.sedang() ? '<span class="spin sm" title="Memperbarui…"></span>' : ''}</div>`;
    if (D.menghitung) h += `<div class="alert alert-info pf-note">${ic('info', 16)}<div>Posisi akhir bulan sebelumnya sedang dihitung otomatis dari base data (±5 menit). Kolom bulan akan terisi setelah halaman dimuat ulang nanti.</div></div>`;
    if (D.dasar.kini) h += `<div class="alert alert-warn pf-note">${ic('alertc', 16)}<div>Posisi akhir bulan lalu (${esc(perfLbl(D.dasar.p))}) belum tersedia, sehingga Proyeksi sementara memakai <b>Baki Debet terkini</b>.${D.admin ? ' Lengkapi lewat tombol <b>Riwayat bulan lalu</b>.' : ''}</div></div>`;
    if (!S.rows.length) {
      h += `<div class="card pad pf-kosong">${ic('users', 26)}<b>Belum ada data Performance ${esc(PERF.seg)}</b><span class="muted">${S.belum ? 'Belum ada PRM / ARM bawahan yang diatur untuk akun Anda. Minta Super Admin mengisi <b>Upliner (atasan langsung)</b> PRM / ARM di menu <b>Pengguna & Peran</b>.' : S.bawahan ? 'PRM / ARM bawahan Anda belum memiliki data di base data maupun riwayat.' : D.semua ? 'Belum ada ' + (sbp ? 'PRM / ARM' : 'RM') + ' di base data maupun riwayat.' : 'NPP Anda belum tercatat sebagai ' + (sbp ? 'PRM / ARM' : 'RM') + ' di kolom <b>NPP_RM</b> base data. Hubungi Super Admin bila seharusnya ada.'}</span></div>`;
      return h + '</div>';
    }
    h += this.grafik(D, S);
    h += this.tabel(D, S, sbp);
    return h + '</div>';
  },
  // ---------------------------------------------------------------- grafik Jan–Des
  titik(D, S) {
    const kini = D.tgl.slice(0, 4) === D.tahun ? Number(D.per.slice(5, 7)) - 1 : -1;
    const tAkhir = {}; D.kolom.forEach((k) => { tAkhir[k.p] = k.t; });
    const B = S.grafik.map((v, i) => { const p = D.tahun + '-' + String(i + 1).padStart(2, '0'); return { p, v, kini: i === kini, t: i === kini ? D.tgl : tAkhir[p] || '' }; });
    // v1.23: titik Desember tahun lalu (mis. Dec 25) di depan — nilainya = total kolom Dec 25 tabel Movement
    // (riwayat akhir bulan dari database; kosong bila belum ada). Server lama tanpa kolom itu → 12 titik seperti dulu.
    const pL = (Number(D.tahun) - 1) + '-12', iL = D.kolom.findIndex((k) => k.p === pL);
    if (iL > -1) {
      const v = S.total && Array.isArray(S.total.bd) ? S.total.bd[iL] : null;
      B.unshift({ p: pL, v: v === undefined ? null : v, kini: false, t: tAkhir[pL] || '', lalu: true });
    }
    return B;
  },
  grafik(D, S) {
    const { esc, ic } = U;
    const B = this.titik(D, S), ada = B.filter((b) => b.v !== null);
    const iK = B.findIndex((b) => b.kini), kini = iK > -1 ? B[iK].v : (ada.length ? ada[ada.length - 1].v : 0);
    const dasar = S.total.dasar, ubah = !D.dasar.kini && dasar ? (kini - dasar) / dasar * 100 : null;
    const judul = D.semua ? `Pergerakan Total Baki Debet ${PERF.seg} ${D.tahun}` : `Pergerakan Baki Debet ${D.tahun}`;
    const rentang = B[0] && B[0].lalu ? `${esc(perfLbl(B[0].p))} – ${esc(perfLbl(B[B.length - 1].p))}` : 'Januari–Desember';   // v1.23: Dec 25 – Dec 26
    const sub = D.semua ? `Total ${S.rows.length} ${PERF.seg === 'SBP' ? 'PRM / ARM' : 'RM'}${S.bawahan ? ' bawahan Anda' : ''} • posisi akhir bulan ${rentang}, ${esc(perfLbl(D.per))} = posisi terkini ${esc(perfTgl(D.tgl))}.` : `${esc(S.rows[0].nama)} • posisi akhir bulan ${rentang}, ${esc(perfLbl(D.per))} = posisi terkini ${esc(perfTgl(D.tgl))}.`;
    return `<section class="card pf-grf"><div class="card-h pad"><div><h3>${ic('up', 18, 'pink')} ${esc(judul)}</h3><p>${sub}</p></div>
      <div class="pf-angka"><b class="tnum">${U.rpS(kini)}</b>${ubah === null ? '' : `<span class="pill ${ubah >= 0 ? 'pill-pos' : 'pill-neg'}" title="${esc(perfTgl(D.tgl))} dibanding ${esc(perfLbl(D.dasar.p))}">${ubah >= 0 ? '▲' : '▼'} ${perfS(Math.abs(kini - dasar))} (${U.dec(Math.abs(ubah), 1)}%) vs ${esc(perfLbl(D.dasar.p))}</span>`}</div></div>
      <div class="pf-lg"><span><i class="pf-lg-a"></i>Baki Debet akhir bulan</span><span><i class="pv-lg-k"></i>Posisi terkini (${esc(perfTgl(D.tgl))})</span></div>
      <div class="pf-chart" id="pfChart" role="img" aria-label="${esc(judul + ': ' + ada.map((b) => (b.kini ? perfTgl(b.t) : perfLbl(b.p)) + ' ' + U.rpS(b.v)).join(', '))}">${ada.length ? this.svgGaris(B) : `<div class="pf-kosong sm">${ic('up', 22)}<span class="muted">Belum ada Baki Debet tahun ${esc(D.tahun)}.</span></div>`}<div class="pf-tt" hidden></div></div></section>`;
  },
  /** W = lebar wadah sebenarnya (digambar ulang saat ukuran berubah) agar teks tidak melar. */
  svgGaris(B, W) {
    W = Math.max(280, Math.round(W || 720));
    const sempit = W < 520, H = sempit ? 230 : 280, L = sempit ? 52 : 70, R = sempit ? 12 : 18, T = 18, Bw = 30;
    const vals = B.filter((b) => b.v !== null).map((b) => b.v);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi === lo) { hi = hi ? hi * 1.05 : 1; lo = lo * 0.95; }
    const pad = (hi - lo) * 0.12;
    lo = Math.max(0, lo - pad); hi = hi + pad;
    const st = perfLangkah(hi - lo), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
    const nX = Math.max(1, B.length - 1);                               // v1.23: 12 atau 13 titik (Dec tahun lalu)
    const x = (i) => L + (W - L - R) * (i / nX), y = (v) => T + (H - T - Bw) * (1 - (v - y0) / (y1 - y0 || 1));
    const lbl = (b, i) => (B.length > 12 ? perfLbl(b.p) : PERF_BLN[i]);   // 13 titik → "Dec 25, Jan 26 … Dec 26"
    let g = '';
    for (let v = y0; v <= y1 + st / 2; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="pf-grid"/><text x="${L - 10}" y="${(y(v) + 4).toFixed(1)}" class="pf-tick" text-anchor="end">${U.esc(perfS(v))}</text>`;
    B.forEach((b, i) => { if (!sempit || i % 2 === 0 || b.kini) g += `<text x="${x(i).toFixed(1)}" y="${H - 8}" class="pf-tick${b.kini ? ' pv-tk' : ''}" text-anchor="middle">${U.esc(lbl(b, i))}</text>`; });
    const seg = []; let cur = [];
    B.forEach((b, i) => { if (b.v === null) { if (cur.length) seg.push(cur); cur = []; } else cur.push([x(i), y(b.v)]); });
    if (cur.length) seg.push(cur);
    let path = '', area = '';
    seg.forEach((P) => {
      const d = perfJalur(P);
      path += `<path d="${d}" class="pf-ln"/>`;
      if (P.length > 1) area += `<path d="${d} L${P[P.length - 1][0].toFixed(1)},${H - Bw} L${P[0][0].toFixed(1)},${H - Bw} Z" class="pf-ar"/>`;
    });
    const dot = B.map((b, i) => (b.v === null ? '' : `<circle cx="${x(i).toFixed(1)}" cy="${y(b.v).toFixed(1)}" r="${b.kini ? 5 : 3.5}" class="pf-dot${b.kini ? ' pv-dk' : ''}" data-i="${i}"/>`)).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="pf-svg" aria-hidden="true" data-l="${L}" data-r="${R}" data-w="${W}" data-h="${H}">
      <defs><linearGradient id="pfGs" x1="0" x2="1"><stop offset="0" stop-color="#F43F7A"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
      <linearGradient id="pfGa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F43F7A" stop-opacity=".18"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient></defs>
      ${g}${area}${path}<line class="pf-kursor" x1="0" x2="0" y1="${T}" y2="${H - Bw}" visibility="hidden"/>${dot}<circle class="pf-aktif" r="6" cx="0" cy="0" visibility="hidden"/></svg>`;
  },
  /** Tooltip grafik: kursor / sentuhan → bulan terdekat yang berisi data. */
  pasangGrafik(root) {
    const host = root.querySelector('#pfChart');
    let svg = host && host.querySelector('svg');
    if (!svg) return;
    const D = PERF.d, B = this.titik(D, D.seg[PERF.seg]), tt = host.querySelector('.pf-tt');
    const gambar = () => {
      const w = Math.round(host.clientWidth - 20);
      if (w > 0 && Math.abs(w - Number(svg.dataset.w)) > 2) { const t = document.createElement('div'); t.innerHTML = this.svgGaris(B, w); svg.replaceWith(t.firstElementChild); svg = host.querySelector('svg'); pasang(); }
    };
    if (this._roG) this._roG.disconnect();
    if (typeof ResizeObserver !== 'undefined') { this._roG = new ResizeObserver(U.debounce(() => { if (host.isConnected) gambar(); }, 80)); this._roG.observe(host); }
    const pasang = () => {
      const W = Number(svg.dataset.w), L = Number(svg.dataset.l), R = Number(svg.dataset.r), Hh = Number(svg.dataset.h);
      const kur = svg.querySelector('.pf-kursor'), akt = svg.querySelector('.pf-aktif');
      const sembunyi = () => { tt.hidden = true; kur.setAttribute('visibility', 'hidden'); akt.setAttribute('visibility', 'hidden'); };
      const gerak = (e) => {
        const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
        const nX = Math.max(1, B.length - 1);                           // v1.23: 12 / 13 titik
        let i = Math.max(0, Math.min(nX, Math.round((px - L) / ((W - L - R) / nX))));
        if (B[i].v === null) {
          let best = -1;
          B.forEach((b, j) => { if (b.v !== null && (best < 0 || Math.abs(j - i) < Math.abs(best - i))) best = j; });
          if (best < 0) return sembunyi();
          i = best;
        }
        const dot = svg.querySelector(`.pf-dot[data-i="${i}"]`);
        const cx = Number(dot.getAttribute('cx')), cy = Number(dot.getAttribute('cy'));
        kur.setAttribute('x1', cx); kur.setAttribute('x2', cx); kur.setAttribute('visibility', 'visible');
        akt.setAttribute('cx', cx); akt.setAttribute('cy', cy); akt.setAttribute('visibility', 'visible');
        const b = B[i];
        let j = i - 1; while (j >= 0 && B[j].v === null) j--;
        const sel = j >= 0 ? b.v - B[j].v : null;
        tt.innerHTML = `<b>${U.esc(b.kini ? perfTgl(b.t) + ' (terkini)' : perfLbl(b.p))}</b><small>${b.kini ? 'Posisi data terbaru' : b.t ? 'Posisi akhir bulan ' + U.esc(perfTgl(b.t)) : 'Posisi akhir bulan'}</small>
          <div><i class="pf-lg-a"></i>Baki Debet <b class="tnum">${U.esc(U.rp(b.v))}</b></div>
          ${sel === null ? '' : `<div class="${sel >= 0 ? 'pos' : 'neg'}">${sel >= 0 ? '▲' : '▼'} vs ${U.esc(perfLbl(B[j].p))} <b class="tnum">${sel >= 0 ? '+' : '−'}${U.esc(perfS(Math.abs(sel)))}${B[j].v ? ' (' + U.dec(Math.abs(sel) / B[j].v * 100, 1) + '%)' : ''}</b></div>`}`;
        tt.hidden = false;
        const hr = host.getBoundingClientRect(), ox = r.left - hr.left, oy = r.top - hr.top;
        const hx = ox + cx / W * r.width, kiri = hx > hr.width * 0.6;
        tt.style.left = (kiri ? Math.max(4, hx - tt.offsetWidth - 14) : Math.min(hr.width - tt.offsetWidth - 4, hx + 14)) + 'px';
        tt.style.top = Math.max(4, oy + cy / Hh * r.height - tt.offsetHeight / 2) + 'px';
      };
      let jenis = '';                                              // sentuhan: tooltip tetap sampai ketukan berikutnya
      svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && jenis === 'touch') return; jenis = e.pointerType; gerak(e); });
      svg.addEventListener('pointerdown', (e) => { jenis = e.pointerType; gerak(e); });
      svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && jenis === 'mouse') sembunyi(); });
    };
    pasang();
    gambar();
  },
  // ---------------------------------------------------------------- tabel Movement
  /** v1.20: baris BD 0 — Baki Debet terkini & bulan lalu 0, tanpa isian / proyeksi (baris milik sendiri selalu tampil). */
  bd0(r) {
    const me = (Api.sesi && Api.sesi.me) || {};
    if (r.np && r.np === String(me.npp || '')) return false;
    return !Number(r.kini) && !Number(r.dasar) && !Number(r.proy) && !Number(r.pipe) && !Number(r.an) && !Number(r.turun) && !Number(r.cair) && !Number(r.opt);
  },
  /** Baris yang tampil di tabel (BD 0 disembunyikan kecuali pengguna memilih "Tampilkan"). */
  tampak(D, s) {
    const L = (D.seg[s] && D.seg[s].rows) || [];
    return PERF.bd0 ? L : L.filter((r) => !this.bd0(r));
  },
  tabel(D, S, sbp) {
    const { esc, ic } = U;
    const pilih = this.bulan(D);
    const rows = this.tampak(D, PERF.seg), nBd0 = S.rows.filter((r) => this.bd0(r)).length;
    const K = D.kolom.map((k, i) => Object.assign({ i }, k)).filter((k) => pilih.has(k.p));
    const kolIsi = sbp ? [['pipe', 'Pipeline'], ['an', 'Angsuran']] : [['pipe', 'Pipeline'], ['an', 'Angsuran'], ['turun', 'Penurunan'], ['cair', 'Pencairan Eksisting'], ['opt', 'Optimalisasi']];
    // v1.21: ▲ / ▼ bisa diklik → rincian debitur (bila posisi akhir bulan per rekening tersedia di Riwayat_Debitur)
    const delta = (v, lalu, k, p) => {
      if (v === null || v === undefined || lalu === null || lalu === undefined) return '';
      const d = v - lalu;
      const isi = d === 0 ? '= 0' : `${d > 0 ? '▲' : '▼'} ${perfS(Math.abs(d))}`, cls = `pv-d${d > 0 ? ' pos' : d < 0 ? ' neg' : ''}`;
      if (!k || !this.bisaRinci(D, p)) return `<small class="${cls}">${isi}</small>`;
      return `<button type="button" class="${cls} pv-dk" data-act="rinci" data-k="${esc(k)}" data-p="${esc(p)}" title="Lihat debitur yang naik / turun">${isi}</button>`;
    };
    const rp = (v) => (v === null || v === undefined ? '<span class="muted">–</span>' : U.rpS(v));
    const sel = (v) => `<b class="${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v > 0 ? '+' : ''}${U.rpS(v)}</b>`;
    const lalu = (bd, i) => (i > 0 ? bd[i - 1] : null);
    const dsr = (r) => (D.dasar.kini ? null : r.dasar);
    const chips = D.kolom.map((k) => `<button type="button" class="chip sm${pilih.has(k.p) ? ' on' : ''}${k.t ? '' : ' kosong'}" data-act="bln" data-p="${k.p}" aria-pressed="${pilih.has(k.p)}" title="${k.t ? 'Posisi ' + esc(perfTgl(k.t)) : 'Belum ada data bulan ini'}">${esc(perfLbl(k.p))}</button>`).join('');
    const baris = (r) => {
      const isi = (f) => {
        if (sbp && f === 'an') return `<td class="num">${U.rpS(r.an)}</td>`;                       // v1.22: tanpa tulisan "otomatis"
        // v1.24 / v1.25: Pipeline, Penurunan, Pencairan Eksisting & Optimalisasi dari menu Pipeline → tidak diketik di sini
        if (this.oto(r, f)) return `<td class="num"><span class="pv-oto" title="${esc(this.otoKet(r, f, sbp))}">${ic('list', 12)}${U.rpS(r[f])}</span></td>`;
        return r.ubah ? `<td class="num"><button type="button" class="pv-isi" data-act="isi" data-k="${esc(r.k)}" title="Isi / ubah">${U.rpS(r[f])}</button></td>` : `<td class="num">${U.rpS(r[f])}</td>`;
      };
      return `<tr${r._sync ? ' class="pv-sync" title="Menyimpan…"' : ''}>
        <td class="pv-nm"><div class="pv-nm-i"><div><b>${esc(r.nama)}</b><small class="muted">${r.np ? 'NPP ' + esc(r.np) + ' • ' : ''}${U.num(r.n)} debitur${r._sync ? ' • <span class="pv-sv"><span class="spin sm"></span> menyimpan</span>' : ''}</small></div>${r.ubah ? `<button type="button" class="btn-icon sm" data-act="isi" data-k="${esc(r.k)}" aria-label="Isi angka ${esc(r.nama)}" title="${esc(this.judulIsi(r, sbp))}">${ic('edit', 15)}</button>` : ''}</div></td>
        ${K.map((k) => `<td class="num">${rp(r.bd[k.i])}${delta(r.bd[k.i], lalu(r.bd, k.i), r.k, k.p)}</td>`).join('')}
        <td class="num pv-kini">${U.rpS(r.kini)}${delta(r.kini, dsr(r), r.k, 'kini')}</td>
        ${kolIsi.map(([f]) => isi(f)).join('')}
        <td class="num pv-proy">${U.rpS(r.proy)}</td><td class="num">${sel(r.sel)}</td></tr>`;
    };
    const T = S.total;
    const total = D.semua && S.rows.length > 1 ? `<tfoot><tr class="tot"><td class="pv-nm"><b>Total ${esc(PERF.seg)}</b></td>
        ${K.map((k) => `<td class="num"><b>${rp(T.bd[k.i])}</b>${delta(T.bd[k.i], lalu(T.bd, k.i), '*', k.p)}</td>`).join('')}
        <td class="num pv-kini"><b>${U.rpS(T.kini)}</b>${delta(T.kini, D.dasar.kini ? null : T.dasar, '*', 'kini')}</td>
        ${kolIsi.map(([f]) => `<td class="num"><b>${U.rpS(T[f])}</b></td>`).join('')}
        <td class="num pv-proy"><b>${U.rpS(T.proy)}</b></td><td class="num">${sel(T.sel)}</td></tr></tfoot>` : '';
    return `<section class="card pv-mv"><div class="card-h pad"><div><h3>${ic('list', 18, 'pink')} Movement ${sbp ? 'PRM / ARM SBP' : 'RM SME'}</h3><p>${S.bawahan ? 'PRM / ARM bawahan Anda' : D.semua ? 'Semua ' + (sbp ? 'PRM / ARM' : 'RM') + ' di database' : 'Performance Anda'} • nominal dalam Rp (Jt / M) • ▲ / ▼ = naik / turun dibanding bulan sebelumnya.</p></div></div>
      <div class="pv-bln"><span class="lbl">${ic('calendar', 13)} Bulan</span><div class="pv-chips">${chips}</div>
        <div class="pv-bln-a"><button type="button" class="btn-link" data-act="blnN" data-n="3">3 terakhir</button><button type="button" class="btn-link" data-act="blnN" data-n="99">Semua</button><button type="button" class="btn-link" data-act="blnN" data-n="0">Ciutkan</button></div></div>
      <div class="tbl-wrap pv-wrap"><table class="tbl sm pv-t">
        <thead><tr><th rowspan="2" class="pv-nm">Nama ${sbp ? 'PRM / ARM' : 'RM'}</th><th colspan="${K.length + 1}" class="pv-grp">Baki Debet</th>
          ${kolIsi.map(([, l]) => `<th rowspan="2" class="num">${l}</th>`).join('')}<th rowspan="2" class="num">Proyeksi BD</th><th rowspan="2" class="num">Proyeksi Vs<br>Baki Debet</th></tr>
          <tr>${K.map((k) => `<th class="num" title="${k.t ? 'Posisi ' + esc(perfTgl(k.t)) : 'Belum ada data'}">${esc(perfLbl(k.p))}</th>`).join('')}<th class="num pv-kini">${esc(perfTgl(D.tgl))}</th></tr></thead>
        <tbody>${rows.length ? rows.map(baris).join('') : `<tr><td class="pv-nm muted" colspan="${K.length + kolIsi.length + 4}">Semua ${sbp ? 'PRM / ARM' : 'RM'} di sini ber-Baki Debet 0.</td></tr>`}</tbody>${total}</table></div>
      ${nBd0 ? `<div class="pv-bd0">${ic(PERF.bd0 ? 'eye' : 'eyeoff', 14)}<span>${PERF.bd0 ? `Menampilkan <b>${U.num(nBd0)}</b> baris Baki Debet 0.` : `<b>${U.num(nBd0)}</b> ${sbp ? 'PRM / ARM' : 'RM'} dengan Baki Debet 0 (terkini & ${esc(perfLbl(D.dasar.p))}) tanpa isian disembunyikan.`}${S.rows.length > 1 && D.semua ? ' Total tetap mencakup semua.' : ''}</span><button type="button" class="btn-link" data-act="bd0">${PERF.bd0 ? 'Sembunyikan' : 'Tampilkan'}</button></div>` : ''}
    </section>`;                                                         // v1.23: tanpa catatan rumus Proyeksi BD di bawah tabel (SME & SBP)
  },
  // ---------------------------------------------------------------- v1.21: rincian ▲ / ▼ per debitur
  /** Kolom p ('yyyy-MM' / 'kini') bisa dirinci? Butuh posisi per rekening bulan itu & bulan sebelumnya. */
  bisaRinci(D, p) {
    const L = Array.isArray(D.rinci) ? D.rinci : [];
    if (p === 'kini') return !D.dasar.kini && L.includes(D.dasar.p);
    const y = Number(String(p).slice(0, 4)), m = Number(String(p).slice(5, 7));
    const prev = m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0');
    return L.includes(p) && L.includes(prev);
  },
  /**
   * v1.24 / v1.25: kolom otomatis dari menu Pipeline? Server v1.25 mengirim xOto (jumlah baris daftar, 0 = kosong) untuk
   * Pipeline / Penurunan / Pencairan Eksisting / Optimalisasi; server v1.24 hanya mengirimnya bila daftar terisi.
   */
  /** v1.25: keterangan tombol isi — hanya kolom yang masih diisi manual (SME v1.25: Angsuran saja). */
  judulIsi(r, sbp) {
    const L = (sbp ? [['pipe', 'Pipeline']] : [['pipe', 'Pipeline'], ['an', 'Angsuran'], ['turun', 'Penurunan'], ['cair', 'Pencairan Eksisting'], ['opt', 'Optimalisasi']]).filter(([f]) => !this.oto(r, f)).map((x) => x[1]);
    return 'Isi ' + (L.length > 1 ? L.slice(0, -1).join(', ') + ' & ' + L[L.length - 1] : L[0] || 'Performance');
  },
  oto(r, f) { return f !== 'an' && r[f + 'Oto'] !== undefined && r[f + 'Oto'] !== null && r[f + 'Oto'] !== false; },
  otoKet(r, f, sbp) {
    const n = Number(r[f + 'Oto']) || 0;
    if (f === 'pipe') return `Dari Daftar Pipeline ${sbp ? 'SBP (Σ Net Baki Debet)' : 'SME (Σ Rencana Pencairan)'} • ${n ? U.num(n) + ' pipeline' : 'belum ada pipeline'}`;
    const L = { turun: 'Rencana Penurunan/Pelunasan', cair: 'Pencairan Eksisting', opt: 'Rencana Optimalisasi' }[f];
    return `Dari menu Pipeline SME — ${L} • ${n ? U.num(n) + ' debitur' : 'belum ada data'}`;
  },
  /** v1.22: kunci rincian per sesi (segmen, RM, kolom, posisi data). */
  kunciRinci(k, p) { const D = PERF.d; return [PERF.seg, k, p, D ? D.tgl : '', ((D && D.rinci) || []).join(',')].join('|'); },
  /**
   * v1.22 (gas-scale-turbo): ambil rincian sekali — niat (kursor / jari / fokus pada angka ▲ / ▼) dan klik berbagi
   * satu proses server; hasil disimpan selama sesi (klik ulang = instan, 0 panggilan).
   */
  ambilRinci(k, p) {
    const D = PERF.d;
    if (!D) return Promise.resolve(null);
    const kunci = this.kunciRinci(k, p), seg = PERF.seg;
    if (PERF.rinci && PERF.rinci[kunci]) return Promise.resolve(PERF.rinci[kunci]);
    PERF.rinciJalan = PERF.rinciJalan || {};
    if (PERF.rinciJalan[kunci]) return PERF.rinciJalan[kunci];
    const pr = Api.call('performa.rincian', { seg, k, p }, { timeout: 90000 }).then((res) => {
      delete PERF.rinciJalan[kunci];
      if (res && res.success) { PERF.rinci = PERF.rinci || {}; PERF.rinci[kunci] = res; }
      return res;
    }, (e) => { delete PERF.rinciJalan[kunci]; return { success: false, message: (e && e.message) || 'Rincian belum dapat dimuat.' }; });
    PERF.rinciJalan[kunci] = pr;
    return pr;
  },
  async rinci(k, p) {
    const { esc, ic } = U;
    const D = PERF.d, seg = PERF.seg, S = D.seg[seg];
    if (!D || !S) return;
    const row = S.rows.find((r) => r.k === k);
    const nama = k === '*' ? 'Total ' + seg : (row ? row.nama : k);
    const siap = PERF.rinci && PERF.rinci[this.kunciRinci(k, p)];
    const m = U.modal({ title: 'Rincian naik / turun — ' + nama, size: 'xl', cls: 'pv-rc-m',
      body: `<div class="pv-rc" id="pvRc">${siap ? '' : '<p class="muted"><span class="spin"></span> Mencocokkan debitur per rekening…</p>'}</div>` });
    const res = siap || await this.ambilRinci(k, p);                   // v1.22: sudah diambil saat kursor / jari mendekat → tanpa menunggu
    const box = m.el.querySelector('#pvRc');
    if (!box) return;
    if (!res || !res.success) { box.innerHTML = `<div class="alert alert-warn">${ic('alertc', 16)}<div>${esc((res && res.message) || 'Rincian belum dapat dimuat.')}</div></div>`; return; }
    this.gambarRinci(m, res.data);
  },
  JENIS_RC: [['baru', 'Baru', 'Pencairan baru'], ['naik', 'Naik', 'Baki debet naik'], ['masuk', 'Pindah dari RM lain', ''], ['turun', 'Turun', 'Angsuran / pelunasan sebagian'],
    ['lunas', 'Lunas / keluar', 'Lunas / tidak ada lagi di posisi ini'], ['keluar', 'Pindah ke RM lain', '']],
  ketRc(r) {
    if (r.j === 'masuk') return 'Pindah dari ' + (r.ln || r.lk) + (/^\d{5}$/.test(r.lk) ? ' (' + r.lk + ')' : '');
    if (r.j === 'keluar') return 'Pindah ke ' + (r.ln || r.lk) + (/^\d{5}$/.test(r.lk) ? ' (' + r.lk + ')' : '');
    const j = this.JENIS_RC.find((x) => x[0] === r.j);
    return j ? j[2] : r.j;
  },
  gambarRinci(m, X) {
    const { esc, ic } = U;
    const tot = X.k === '*';
    const lA = perfTgl(X.tA) !== '—' ? perfTgl(X.tA) : perfLbl(X.pA), lB = perfTgl(X.tB) !== '—' ? perfTgl(X.tB) : perfLbl(X.pB);
    const st = { j: '', q: '' };
    const tanda = (v) => `<b class="tnum ${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${U.rpS(Math.abs(v))}</b>`;
    const box = m.el.querySelector('#pvRc');
    const data = () => {
      const q = st.q.trim().toLowerCase();
      return X.rows.filter((r) => (!st.j || r.j === st.j) && (!q || (r.nm + ' ' + r.rek + ' ' + r.pr + ' ' + r.rm + ' ' + r.ln).toLowerCase().includes(q)));
    };
    const tabel = () => {
      const L = data(), T = L.slice(0, 300);
      const sum = L.reduce((t, r) => t + r.sel, 0);
      return `<div class="pv-rc-n muted">${U.num(L.length)} rekening • selisih ${tanda(sum)}${L.length > T.length ? ` • menampilkan ${U.num(T.length)} terbesar — pakai pencarian atau unduh Excel untuk semuanya` : ''}</div>
        ${L.length ? `<div class="tbl-wrap pv-rc-w"><table class="tbl sm pv-rc-t"><thead><tr><th>Nama Debitur</th><th>Rek Pinjaman</th><th class="c">Produk</th>${tot ? '<th>RM</th>' : ''}<th class="num">BD ${esc(lA)}</th><th class="num">BD ${esc(lB)}</th><th class="num">Selisih</th><th>Keterangan</th></tr></thead><tbody>
        ${T.map((r) => `<tr><td><b>${esc(r.nm || '—')}</b></td><td class="rek tnum">${esc(r.rek || '—')}</td><td class="c">${UI.prod(r.pr)}</td>${tot ? `<td class="nw">${esc(r.rm)}</td>` : ''}
          <td class="num tnum">${r.a === null ? '<span class="muted">–</span>' : U.rpS(r.a)}</td><td class="num tnum">${r.b === null ? '<span class="muted">–</span>' : U.rpS(r.b)}</td><td class="num">${tanda(r.sel)}</td>
          <td><span class="pv-rc-j j-${r.j}">${esc(this.ketRc(r))}</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="pf-kosong sm">${ic('search', 20)}<span class="muted">Tidak ada rekening pada pilihan ini.</span></div>`}`;
    };
    const chip = (j, label, n, sel) => `<button type="button" class="pv-rc-c${st.j === j ? ' on' : ''}${j ? ' j-' + j : ''}" data-j="${j}"><span>${esc(label)}</span><b class="tnum">${U.num(n)}</b>${j ? tanda(sel) : ''}</button>`;
    const chips = () => chip('', 'Semua', X.rows.length, X.sel) + this.JENIS_RC.map(([j, l]) => chip(j, l, X.ring[j].n, X.ring[j].sel)).join('');
    box.innerHTML = `<div class="pv-rc-h">
        <div><span>BD ${esc(lA)}</span><b class="tnum">${U.rpS(X.bdA)}</b></div><i>${ic('arrowright', 16)}</i>
        <div><span>BD ${esc(lB)}</span><b class="tnum">${U.rpS(X.bdB)}</b></div>
        <div class="pv-rc-s"><span>Perubahan</span>${tanda(X.sel)}</div></div>
      <p class="muted pv-rc-k">${tot ? `${U.num(X.n)} ${X.seg === 'SBP' ? 'PRM / ARM' : 'RM'} • perpindahan antar RM di dalam segmen ini dihitung sebagai naik / turun. ` : ''}Dicocokkan per <b>Rek Pinjaman</b>. ${X.ring.tetap.n ? U.num(X.ring.tetap.n) + ' rekening tanpa perubahan tidak ditampilkan.' : ''}</p>
      <div class="pv-rc-cs" role="group" aria-label="Kelompok perubahan">${chips()}</div>
      <div class="pv-rc-f"><div class="inp-ic sm">${ic('search', 15)}<input type="search" placeholder="Cari nama, rek, produk…" aria-label="Cari debitur"></div>
        <button type="button" class="btn btn-secondary btn-sm" data-x="xlsx">${ic('xls', 15, 'pos')} Excel</button></div>
      <div id="pvRcT">${tabel()}</div>`;
    const segarT = () => { box.querySelector('#pvRcT').innerHTML = tabel(); box.querySelector('.pv-rc-cs').innerHTML = chips(); };
    box.querySelector('.pv-rc-cs').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (!b) return; st.j = st.j === b.dataset.j ? '' : b.dataset.j; segarT(); });
    box.querySelector('input[type=search]').addEventListener('input', U.debounce((e) => { st.q = e.target.value; box.querySelector('#pvRcT').innerHTML = tabel(); }, 120));
    box.querySelector('[data-x=xlsx]').addEventListener('click', () => {
      const L = data();
      const kol = [{ h: 'No', t: 'no' }, { h: 'Nama Debitur', t: 'risk', w: 32, x: (r) => r.nm }, { h: 'Rek Pinjaman', t: 'rek', x: (r) => r.rek }, { h: 'Produk', t: 'prod', x: (r) => r.pr }]
        .concat(tot ? [{ h: 'RM', t: 'risk', w: 24, x: (r) => r.rm }] : [])
        .concat([{ h: 'BD ' + lA, t: 'rp', sum: true, x: (r) => r.a || 0 }, { h: 'BD ' + lB, t: 'rp', sum: true, x: (r) => r.b || 0 },
          { h: 'Selisih', t: 'rp', sum: true, x: (r) => ({ v: r.sel, c: r.sel < 0 ? 'neg' : 'pos' }) }, { h: 'Keterangan', t: 'risk', w: 34, x: (r) => this.ketRc(r) }]);
      Laporan.xlsx({ judul: 'Rincian Movement ' + X.nama + ' ' + (X.p === 'kini' ? lB : perfLbl(X.pB)), sub: 'BD ' + lA + ' → BD ' + lB, satuan: 'rekening', data: L, kolom: kol,
        filter: (st.j ? (this.JENIS_RC.find((x) => x[0] === st.j) || [0, st.j])[1] : 'Semua kelompok') + (st.q ? '; cari "' + st.q + '"' : ''),
        ringkasan: [['BD ' + lA, U.rpS(X.bdA)], ['BD ' + lB, U.rpS(X.bdB)], ['Perubahan', (X.sel >= 0 ? '+' : '−') + U.rpS(Math.abs(X.sel))]].concat(this.JENIS_RC.map(([j, l]) => [l, U.num(X.ring[j].n) + ' rek • ' + (X.ring[j].sel >= 0 ? '+' : '−') + U.rpS(Math.abs(X.ring[j].sel))])) });
    });
  },
  // ---------------------------------------------------------------- isian (jendela)
  baca(s) { const n = Number(String(s || '').replace(/[^\d]/g, '')); return isFinite(n) ? Math.min(n, 1e15) : 0; },
  isi(k) {
    const { esc, ic } = U;
    const D = PERF.d, sbp = PERF.seg === 'SBP', r = D && D.seg[PERF.seg].rows.find((x) => x.k === k);
    if (!r || !r.ubah) return;
    const F = sbp ? [['pipe', 'Pipeline', 'kanban']] : [['pipe', 'Pipeline', 'kanban'], ['an', 'Angsuran', 'calclock'], ['turun', 'Penurunan', 'downtrend'], ['cair', 'Pencairan Eksisting', 'arrowup'], ['opt', 'Optimalisasi', 'sliders']];
    const dasarL = D.dasar.kini ? 'Baki Debet terkini' : 'Baki Debet ' + perfTgl(D.dasar.t || '') ;
    const fld = ([f, l, i]) => (this.oto(r, f)                               // v1.24 / v1.25: dari menu Pipeline (baca saja)
      ? `<div class="fld pf-in"><span>${ic(i, 14)} ${l}</span><div class="pv-ro tnum">${U.rp(r[f] || 0)}</div><small class="muted">${esc(this.otoKet(r, f, sbp))}</small></div>`
      : `<label class="fld pf-in"><span>${ic(i, 14)} ${l}</span><div class="pf-rp"><i>Rp</i><input type="text" inputmode="numeric" autocomplete="off" data-f="${f}" value="${U.num(r[f] || 0)}" aria-label="${l}"></div><small class="muted pv-hint" data-h="${f}">${U.rpS(r[f] || 0)}</small></label>`);
    const m = U.modal({
      title: 'Isian Performance ' + perfLbl(D.per), size: 'md', cls: 'pv-modal',
      body: `<div class="pv-m-o"><span class="avatar" style="--c:${sbp ? '#7C3AED' : '#DB2777'}">${esc(U.inisial(r.nama))}</span><div><b>${esc(r.nama)}</b><small class="muted">${r.np ? 'NPP ' + esc(r.np) + ' • ' : ''}${sbp ? 'PRM / ARM · SBP' : 'RM · SME'}</small></div></div>
        <div class="pv-m-d"><span>${esc(dasarL)}</span><b class="tnum">${U.rp(r.dasar)}</b></div>
        <div class="pv-m-g">${F.map(fld).join('')}${sbp ? `<div class="fld pf-in"><span>${ic('calclock', 14)} Angsuran</span><div class="pv-ro tnum">${U.rp(r.an)}</div><small class="muted">Otomatis dari kolom Angsuran database</small></div>` : ''}</div>
        <div class="pv-m-h" id="pvHasil"></div>`,                                                    // v1.23: tanpa kalimat petunjuk "Ketik dalam Rupiah penuh …"
      footer: `<button class="btn btn-secondary" data-x="batal">Batal</button><button class="btn btn-primary" data-x="simpan">${ic('check', 16)} Simpan</button>`
    });
    const q = (s) => m.el.querySelector(s), inp = [...m.el.querySelectorAll('input[data-f]')];
    const nilai = () => { const o = {}; inp.forEach((el) => { o[el.dataset.f] = this.baca(el.value); }); return o; };
    const hasil = () => {
      const v = Object.assign({}, nilai());
      ['pipe', 'opt', 'cair', 'turun'].forEach((f) => { if (this.oto(r, f)) v[f] = Number(r[f]) || 0; });   // v1.24 / v1.25: angka dari menu Pipeline
      const pipe = v.pipe || 0, an = sbp ? r.an : v.an || 0;
      const proy = r.dasar + pipe - an + (sbp ? 0 : -(v.turun || 0) + (v.cair || 0) + (v.opt || 0));   // v1.18: + Optimalisasi
      const s = proy - r.dasar;
      q('#pvHasil').innerHTML = `<div><span>Proyeksi BD</span><b class="tnum pf-proy">${U.rpS(proy)}</b><small class="muted tnum">${U.rp(proy)}</small></div>
        <div><span>Proyeksi Vs Baki Debet</span><b class="tnum ${s > 0 ? 'pos' : s < 0 ? 'neg' : ''}">${s > 0 ? '+' : ''}${U.rpS(s)}</b><small class="muted tnum">${s > 0 ? '+' : ''}${U.rp(s)}</small></div>`;
      inp.forEach((el) => { const h = q(`[data-h="${el.dataset.f}"]`); if (h) h.textContent = U.rpS(this.baca(el.value)); });
    };
    inp.forEach((el) => {
      // v1.20: pemisah ribuan langsung saat mengetik (5.000.000) — posisi kursor dijaga
      // v1.21: pilih semua isi saat fokus secara langsung (bukan lewat timer — timer yang terlambat dapat memilih ulang
      // isi di tengah mengetik sehingga angka tertimpa); mouseup pertama setelah fokus dicegah agar pilihan tidak hilang.
      let baruFokus = false;
      el.addEventListener('focus', () => { try { el.select(); } catch (e) { /* abaikan */ } baruFokus = true; });
      el.addEventListener('mouseup', (e) => { if (baruFokus) { e.preventDefault(); baruFokus = false; } });
      el.addEventListener('keydown', () => { baruFokus = false; }, true);
      el.addEventListener('input', () => { this.rapikan(el); hasil(); });
      el.addEventListener('paste', (e) => {
        const t = (e.clipboardData && e.clipboardData.getData('text')) || '';
        if (!t) return;
        e.preventDefault();
        el.value = U.num(this.bacaTempel(t)); this.rapikan(el, el.value.length); hasil();
      });
      el.addEventListener('blur', () => { el.value = U.num(this.baca(el.value)); });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); q('[data-x=simpan]').click(); return; }
        const a0 = el.selectionStart, a1 = el.selectionEnd, v = el.value;
        if (a0 !== a1 || a0 === null) return;
        // hapus melewati titik pemisah → hapus angkanya, bukan titiknya
        if (e.key === 'Backspace' && a0 > 0 && v[a0 - 1] === '.') { e.preventDefault(); el.setSelectionRange(a0 - 1, a0 - 1); this.hapusAngka(el, -1); hasil(); }
        else if (e.key === 'Delete' && v[a0] === '.') { e.preventDefault(); el.setSelectionRange(a0 + 1, a0 + 1); this.hapusAngka(el, 1); hasil(); }
      });
    });
    hasil();
    q('[data-x=batal]').onclick = () => m.close();
    q('[data-x=simpan]').onclick = () => {
      const v = nilai();
      const sama = F.filter(([f]) => !this.oto(r, f)).every(([f]) => (Number(r[f]) || 0) === (v[f] || 0));   // v1.24: kolom otomatis tidak dibandingkan
      m.close();
      if (sama) return;
      this.simpanCepat(r.k, PERF.seg, D.per, v, r.nama);                 // v1.20: tanpa menunggu server
    };
  },
  /** Format ulang isi kotak menjadi 5.000.000 dan kembalikan kursor ke posisi angka yang sama. */
  rapikan(el, pos) {
    const v = el.value, p = pos === undefined ? (el.selectionStart === null ? v.length : el.selectionStart) : pos;
    const dKiri = v.slice(0, p).replace(/\D/g, '').length;
    let d = v.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    if (d.length > 15) d = d.slice(0, 15);                                // ≤ 999 triliun (batas server 1e15)
    const out = d ? U.num(Number(d)) : '';
    if (out !== v) el.value = out;
    let i = 0, n = 0;
    while (i < out.length && n < dKiri) { if (out[i] >= '0' && out[i] <= '9') n++; i++; }
    if (document.activeElement === el) { try { el.setSelectionRange(i, i); } catch (e) { /* abaikan */ } }
  },
  /** Hapus 1 angka di kiri (-1) / kanan (1) kursor lalu format ulang. */
  hapusAngka(el, arah) {
    const p = el.selectionStart, v = el.value;
    const a = arah < 0 ? p - 1 : p;
    if (a < 0 || a >= v.length) return;
    el.value = v.slice(0, a) + v.slice(a + 1);
    this.rapikan(el, a);
  },
  /** Teks tempelan: "Rp 5.000.000,00" / "5,000,000" / "5000000" → 5000000 (desimal ,00 / .00 diabaikan). */
  bacaTempel(t) {
    let s = String(t || '').replace(/[^\d.,]/g, '');
    s = s.replace(/[.,]\d{1,2}$/, (x) => (/^[.,]\d{2}$/.test(x) || /^,\d$/.test(x) ? '' : x));
    return this.baca(s);
  },
  /** Terapkan isian ke baris & total (lokal). Kembalikan nilai lama untuk dibatalkan. */
  terapkan(k, seg, v, sync) {
    const D = PERF.d, S = D && D.seg[seg];
    const r = S && S.rows.find((x) => x.k === k);
    if (!r) return null;
    const sbp = seg === 'SBP', lama = { pipe: r.pipe, an: r.an, turun: r.turun, cair: r.cair, opt: r.opt, proy: r.proy, sel: r.sel, _sync: r._sync };
    ['pipe', 'an', 'turun', 'cair', 'opt'].forEach((f) => { if (v[f] !== undefined && !(sbp && f === 'an')) r[f] = Number(v[f]) || 0; });
    r.proy = sbp ? r.dasar + r.pipe - r.an : r.dasar + r.pipe - r.an - r.turun + r.cair + r.opt;
    r.sel = r.proy - r.dasar;
    if (sync !== undefined) r._sync = sync;
    ['kini', 'n', 'dasar', 'pipe', 'an', 'turun', 'cair', 'opt', 'proy', 'sel'].forEach((f) => { S.total[f] = S.rows.reduce((t, x) => t + (Number(x[f]) || 0), 0); });
    return lama;
  },
  /** Isian yang belum dikonfirmasi server ditempel lagi di atas data server (mis. setelah muat latar). */
  tambalAntre() {
    if (!PERF.d) return;
    Object.keys(PERF.antre).forEach((k) => { const a = PERF.antre[k]; this.terapkan(k, a.seg, a.v, true); });
  },
  /**
   * v1.20 (gas-scale-turbo — UI optimistis): tabel berubah seketika, server menyimpan di latar (1 panggilan,
   * balasannya sekaligus data Movement terbaru). Server sibuk → diulang otomatis (aman: belum ada yang ditulis).
   * Gagal → angka dikembalikan ke semula + pesan. Simpan beruntun untuk baris yang sama: hanya balasan terakhir dipakai.
   */
  async simpanCepat(k, seg, per, v, nama) {
    const lama = this.terapkan(k, seg, v, true);
    if (!lama) return;
    const no = ++PERF.nSimpan;
    const sebelum = PERF.antre[k];
    PERF.antre[k] = { seg, v, no, asal: sebelum ? sebelum.asal : lama };
    PerfData.simpan();
    if (App.halaman === 'performance') App.render({ tetap: true });
    let res = null;
    for (let coba = 0; coba <= 4; coba++) {
      res = await Api.call('performa.simpan', Object.assign({ k, periode: per, v17: true }, v));
      if (!(typeof srvSibuk === 'function' ? srvSibuk(res) : res && res.code === 'BUSY') || coba === 4) break;
      await new Promise((ok) => setTimeout(ok, 1500 * (coba + 1)));
    }
    const a = PERF.antre[k];
    const terakhir = a && a.no === no;
    if (res && res.success && res.data && res.data.seg) {
      if (terakhir) delete PERF.antre[k];
      PERF.d = res.data; PERF.t = Date.now();
      if (typeof PIPE !== 'undefined') PIPE.rkT = 0;                     // v1.26: Total Angsuran di mini dashboard Pipeline SME
      this.tambalAntre();
      PerfData.simpan();
      if (terakhir) U.toast(`Isian ${perfLbl(per)} untuk ${nama} tersimpan.`, 'ok', 2400);
    } else {
      if (terakhir) {
        delete PERF.antre[k];
        const asal = a.asal || lama;
        this.terapkan(k, seg, asal, false);
        U.toast(`Isian ${nama} belum tersimpan: ${(res && res.message) || 'koneksi terputus'}. Angka dikembalikan — silakan isi lagi.`, 'err', 6000);
        PERF.t = 0; PerfData.muat(true).catch(() => { /* dicoba lagi saat menu dibuka */ });   // samakan dengan isi server
      }
      PerfData.simpan();
    }
    if (App.halaman === 'performance' && !document.querySelector('.modal-wrap')) App.render({ tetap: true });
  },
  // ---------------------------------------------------------------- siklus halaman
  mount(root) {
    pasangAksi(root, this);
    if (!root._pvNiat) {                                                  // v1.22: niat membuka rincian ▲ / ▼ → ambil lebih dulu
      root._pvNiat = true;
      const niat = (e) => {
        const b = e.target && e.target.closest && e.target.closest('.pv-dk[data-act="rinci"]');
        if (!b || !root.contains(b) || App.halaman !== 'performance') return;
        Pages.performance.ambilRinci(b.dataset.k, b.dataset.p);
      };
      root.addEventListener('pointerover', niat, { passive: true });
      root.addEventListener('touchstart', niat, { passive: true });
      root.addEventListener('focusin', niat);
    }
    if (PERF.d) this.pasangGrafik(root);
    const ch = root.querySelector('.pv-chips .chip.on:last-of-type') || root.querySelector('.pv-chips .chip:last-child');   // HP: bulan terbaru terlihat
    if (ch && ch.parentElement.scrollWidth > ch.parentElement.clientWidth) ch.parentElement.scrollLeft = ch.parentElement.scrollWidth;
    if (PerfData.perlu() || (!PERF.d && !PERF.jalan && !PERF.lama)) PerfData.muat(!!PERF.d);
  },
  /** Super Admin: lengkapi riwayat dari base data akhir bulan lama (spreadsheet Google, format sama dengan import). */
  riwayat() {
    const { esc, ic } = U;
    const m = U.modal({
      title: 'Riwayat Baki Debet bulan lalu', size: 'lg',
      body: `<p class="muted">Lengkapi kolom bulan Januari–Desember dengan <b>base data akhir bulan lama</b> (spreadsheet Google, format kolom sama dengan import Base Data). Data hanya <b>dibaca & dihitung per RM</b> — sheet Debitur <b>tidak diubah</b>. Bulan yang sudah punya posisi lebih baru tidak ditimpa.</p>
        <div class="pf-rw"><label class="fld grow"><span>Link / ID spreadsheet base data lama</span><input id="pfRwUrl" placeholder="https://docs.google.com/spreadsheets/d/…/edit" autocomplete="off"></label>
        <label class="fld"><span>Nama sheet <small class="muted">(opsional)</small></span><input id="pfRwSheet" placeholder="sesuai pemetaan import" autocomplete="off"></label>
        <label class="fld"><span>Periode <small class="muted">(bila tanpa Tgl_Data)</small></span><input id="pfRwPer" type="month"></label></div>
        <div id="pfRwHasil"></div>`,
      footer: `<button class="btn btn-secondary" data-x="pindai">${ic('search', 16)} Pindai</button><button class="btn btn-primary" data-x="simpan" disabled>${ic('check', 16)} Simpan riwayat</button>`
    });
    const q = (s) => m.el.querySelector(s);
    const jalan = async (simpan) => {
      const sumber = q('#pfRwUrl').value.trim();
      if (!sumber) return U.toast('Tempel link spreadsheet base data lama.', 'warn');
      const tb = m.el.querySelectorAll('.modal-ft .btn'); tb.forEach((b) => { b.disabled = true; });
      q('#pfRwHasil').innerHTML = `<p class="muted"><span class="spin"></span> ${simpan ? 'Menyimpan' : 'Membaca'} base data… (base data besar dapat memakan ±1 menit)</p>`;
      const r = await Api.call('performa.riwayat', { sumber, sheet: q('#pfRwSheet').value.trim(), periode: q('#pfRwPer').value, simpan }, { timeout: 300000 });
      tb.forEach((b) => { b.disabled = false; });
      if (!r.success) { q('#pfRwHasil').innerHTML = `<div class="alert alert-neg">${ic('alertc', 16)}<div>${esc(r.message)}</div></div>`; q('[data-x=simpan]').disabled = true; return; }
      const d = r.data;
      q('#pfRwHasil').innerHTML = `<p><b>${esc(d.nama)}</b> — ${U.num(d.baris)} baris terbaca.</p>
        <div class="tbl-wrap"><table class="tbl sm"><thead><tr><th>Periode</th><th>Posisi data</th><th class="num">RM / PRM</th><th class="num">Total Baki Debet</th><th>Status</th></tr></thead><tbody>${d.ringkas.map((x) => `<tr><td>${esc(perfLbl(x.periode))}</td><td>${esc(perfTgl(x.tgl))}</td><td class="num tnum">${U.num(x.rm)}</td><td class="num tnum">${U.rpS(x.bd)}</td><td>${x.lewati ? `<span class="pill pill-grey" title="Riwayat tersimpan sudah posisi ${esc(perfTgl(x.ada))}">Dilewati (sudah lebih baru)</span>` : simpan ? '<span class="pill pill-pos">Disimpan</span>' : x.ada ? `<span class="pill pill-warn">Mengganti posisi ${esc(perfTgl(x.ada))}</span>` : '<span class="pill pill-info">Baru</span>'}</td></tr>`).join('')}</tbody></table></div>
        ${(d.peringatan || []).length ? `<div class="alert alert-warn mt">${ic('alertc', 16)}<div>${d.peringatan.map(esc).join('<br>')}</div></div>` : ''}`;
      q('[data-x=simpan]').disabled = simpan || !d.ringkas.some((x) => !x.lewati);
      if (simpan) { U.toast(r.message, 'ok'); PERF.t = 0; PerfData.muat(); }
    };
    q('[data-x=pindai]').onclick = () => jalan(false);
    q('[data-x=simpan]').onclick = () => jalan(true);
  },
  act: {
    seg: (el) => { if (PERF.seg === el.dataset.seg) return; PERF.seg = el.dataset.seg; App.render({ tetap: true }); },
    bln: (el) => {
      const D = PERF.d, s = Pages.performance.bulan(D), p = el.dataset.p;
      if (s.has(p)) s.delete(p); else s.add(p);
      App.render({ tetap: true });
    },
    blnN: (el) => {
      const D = PERF.d, n = Number(el.dataset.n), ada = D.kolom.filter((k) => k.t).map((k) => k.p), semua = D.kolom.map((k) => k.p);
      PERF.bulan = new Set(n >= 99 ? semua : n ? (ada.length ? ada : semua).slice(-n) : []);
      App.render({ tetap: true });
    },
    isi: (el) => Pages.performance.isi(el.dataset.k),
    rinci: (el) => Pages.performance.rinci(el.dataset.k, el.dataset.p),                      // v1.21
    bd0: () => { PERF.bd0 = !PERF.bd0; App.render({ tetap: true }); },
    riwayat: () => Pages.performance.riwayat(),
    muatUlang: () => { PERF.galat = ''; App.render({ tetap: true }); PerfData.muat(); }
  }
};
