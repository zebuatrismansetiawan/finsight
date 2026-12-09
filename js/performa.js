/* ==========================================================================
   FinSight — performa.js : v1.16 menu Performance per RM (SME) & PRM / ARM (SBP)
   - Kartu: Baki Debet (Tgl_Data terbaru), Pipeline, Angsuran, Penurunan, Pencairan Eksisting,
     Optimalisasi, Proyeksi BD (BD + Pipeline − Angsuran − Penurunan + Pencairan Eksisting − Optimalisasi)
     dan Proyeksi BD vs BD.
   - Grafik garis Jan–Des: Baki Debet akhir bulan + garis acuan posisi terbaru (versi vanilla SVG dari
     komponen "line-charts-1"; tanpa React / recharts).
   - Contribution Skyline: pencairan per hari (Tgl_Booking × Maks Kredit) sebagai kota isometrik
     (versi vanilla SVG + CSS dari komponen "contribution-skyline"; tanpa framer-motion).
   - Hak lihat & ubah ditentukan server (RM / PRM / ARM: miliknya sendiri; atasan: bawahannya; Super Admin: semua).
   - Data ikut dimuat di belakang layar saat aplikasi dibuka, disimpan di memori (SWR 60 dtk).
   ========================================================================== */
'use strict';

const PERF = { c: new Map(), jalan: new Map(), k: '', tahun: '', per: '', galat: '', lama: false, sibuk: false, isi: null, skPilih: '' };
const PERF_SEGAR = 60000;

const PerfData = {
  kunci(p) { return JSON.stringify([p.k || '', p.tahun || '', p.periode || '']); },
  param() { return { k: PERF.k, tahun: PERF.tahun, periode: PERF.per }; },
  ambil(p) { return PERF.c.get(this.kunci(p || this.param())) || null; },
  simpan(p, d) {
    const v = { d, t: Date.now() };
    PERF.c.set(this.kunci(p), v);
    PERF.c.set(this.kunci({ k: d.k, tahun: d.tahun, periode: d.periode }), v);
    while (PERF.c.size > 40) PERF.c.delete(PERF.c.keys().next().value);
  },
  /** Muat dari server (permintaan kembar berbagi 1 proses). diam = latar: galat tidak ditampilkan. */
  muat(p, diam) {
    p = Object.assign({ k: '', tahun: '', periode: '' }, p || this.param());
    const kk = this.kunci(p);
    if (PERF.jalan.has(kk)) return PERF.jalan.get(kk);
    const j = Api.call('performa.data', p).then((r) => { Pages.performance.terima(p, r, diam); return r; }).finally(() => PERF.jalan.delete(kk));
    PERF.jalan.set(kk, j);
    return j;
  },
  sedang(p) { return PERF.jalan.has(this.kunci(p || this.param())); }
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
const perfBulan = (p) => { const m = Number(String(p).slice(5, 7)); return m ? U.BULAN[m - 1] + ' ' + String(p).slice(0, 4) : p; };

Pages.performance = {
  judul: 'Performance',
  /** Data tampilan aktif. Setelah termuat, pilihan (orang / tahun / periode) dikunci ke hasil server agar kunci cache stabil. */
  data() {
    const e = PerfData.ambil();
    if (e && (PERF.k !== e.d.k || PERF.tahun !== e.d.tahun || PERF.per !== e.d.periode)) { PERF.k = e.d.k; PERF.tahun = e.d.tahun; PERF.per = e.d.periode; }
    return e ? e.d : null;
  },
  /** Hasil performa.data (dari menu ini, isian, atau batch latar saat aplikasi dibuka). */
  terima(p, r, diam) {
    if (r && r.success) {
      PerfData.simpan(p, r.data);
      PERF.galat = ''; PERF.lama = false;
      const cocok = PerfData.kunci(p) === PerfData.kunci(PerfData.param()) || PerfData.kunci({ k: r.data.k, tahun: r.data.tahun, periode: r.data.periode }) === PerfData.kunci(PerfData.param());
      if (App.halaman === 'performance' && cocok) { PERF.isi = null; App.render({ tetap: true }); }
      return;
    }
    if (diam) return;
    PERF.galat = (r && r.message) || 'Gagal memuat Performance.'; PERF.lama = !!r && r.code === 'UNKNOWN';
    if (App.halaman === 'performance') App.render({ tetap: true });
  },
  render() {
    const { esc, ic } = U;
    const D = this.data();
    let actions = '';
    if (D) {
      const th = D.tahunAda && D.tahunAda.length ? D.tahunAda : [D.tahun];
      actions = `<label class="sel-wrap" title="Tahun grafik">${ic('calendar', 15)}<select class="sel plain" data-act="tahun" aria-label="Tahun grafik">${th.map((y) => `<option value="${esc(y)}" ${y === D.tahun ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select></label>` +
        (D.admin ? `<button class="btn btn-secondary" data-act="riwayat">${ic('history', 16)}<span class="hide-m">Riwayat bulan lalu</span></button>` : '');
    }
    let h = UI.head({ crumb: ['Portofolio Kredit', 'Performance'], title: 'Performance', sub: 'Pergerakan Baki Debet, pipeline & proyeksi per <b>RM</b> (SME) dan <b>PRM / ARM</b> (SBP).', actions });
    if (!D) {
      const msg = PERF.lama ? `<div class="alert alert-warn">${ic('alertc', 16)}<div>Server FinSight belum diperbarui ke <b>v1.16.0</b>, sehingga menu Performance belum dapat dipakai. Minta Super Admin menjalankan langkah backend di panduan instalasi.</div></div>`
        : PERF.galat ? `<div class="alert alert-neg">${ic('alertc', 16)}<div>${esc(PERF.galat)} <button class="btn-link" data-act="muatUlang">Coba lagi</button></div></div>` : '<span class="spin"></span> Memuat Performance…';
      return h + `<div class="card pad">${msg}</div>`;
    }
    if (!D.orang) {
      return h + `<div class="card pad pf-kosong">${ic('users', 26)}<b>Belum ada data Performance</b><span class="muted">NPP Anda belum tercatat sebagai RM / PRM / ARM di kolom <b>NPP_RM</b> base data. Hubungi Super Admin bila seharusnya ada.</span></div>`;
    }
    const sibuk = PerfData.sedang() || PERF.sibuk;
    h += `<div class="pf${sibuk ? ' memuat' : ''}">`;
    h += this.orang(D);
    if (D.menghitung) h += `<div class="alert alert-info pf-note">${ic('info', 16)}<div>Riwayat Baki Debet bulan-bulan sebelumnya sedang dihitung otomatis dari base data (±5 menit). Grafik akan lengkap setelah halaman dimuat ulang nanti.</div></div>`;
    h += this.kartu(D);
    h += `<section class="grid pf-g">${this.isian(D)}${this.grafikKartu(D)}</section>`;
    h += this.skylineKartu(D);
    h += '</div>';
    return h;
  },
  orang(D) {
    const { esc, ic } = U;
    const o = D.orang;
    const grup = (s) => D.daftar.filter((x) => (s ? x.seg === s : x.seg !== 'SME' && x.seg !== 'SBP'));
    const opsi = [['SME', 'RM (SME)'], ['SBP', 'PRM / ARM (SBP)'], ['', 'Lainnya']].map(([s, l]) => { const L = grup(s); return L.length ? `<optgroup label="${l}">${L.map((x) => `<option value="${esc(x.k)}" ${x.k === D.k ? 'selected' : ''}>${esc(x.nama)}${x.np ? ' • ' + esc(x.np) : ''}</option>`).join('')}</optgroup>` : ''; }).join('');
    const pilih = D.daftar.length > 1 ? `<label class="fld pf-pilih"><span>Lihat performance</span><select class="sel" data-act="orang" aria-label="Pilih RM / PRM / ARM">${opsi}</select></label>` : '';
    return `<section class="card pf-org"><div class="pf-org-l"><span class="avatar lg" style="--c:${o.seg === 'SBP' ? '#7C3AED' : '#DB2777'}">${esc(U.inisial(o.nama))}</span>
      <div><b>${esc(o.nama)}</b><small class="muted">${o.np ? 'NPP ' + esc(o.np) + ' • ' : ''}${esc(o.peran || (o.seg === 'SBP' ? 'PRM / ARM' : o.seg === 'SME' ? 'RM' : 'RM'))}${o.seg ? ' • Segmen ' + esc(o.seg) : ''}</small>
      <span class="pf-tgl">${ic('calendar', 13)} Posisi data <b>${esc(U.tgl(D.tgl))}</b></span></div></div>${pilih}</section>`;
  },
  /** Angka yang dipakai kartu (isian yang sedang diketik = pratinjau). */
  angka(D) {
    const A = Object.assign({}, D.angka), x = PERF.isi;
    if (x) {
      Object.keys(x).forEach((f) => { if (!(f === 'pipe' && D.pipeOto)) A[f] = x[f]; });
      A.proyeksi = A.bd + A.pipe - A.an - A.turun + A.cair - A.opt; A.selisih = A.proyeksi - A.bd;
    }
    return A;
  },
  kartu(D) {
    const A = this.angka(D), per = perfBulan(D.periode), pr = !!PERF.isi;
    const naik = A.selisih >= 0;
    const k = (o) => UI.kpi(Object.assign({ unit: '' }, o));
    return `<section class="grid g4 pf-kpi" id="pfKpi">` +
      k({ icon: 'wallet', c: '#DB2777', label: 'Baki Debet', v: U.rpS(A.bd), foot: [`${U.num(A.n)} debitur aktif`, U.rp(A.bd)], tip: 'Posisi Tgl_Data terbaru: ' + U.tgl(D.tgl, true) }) +
      k({ icon: 'kanban', c: '#8B5CF6', label: 'Pipeline', v: U.rpS(A.pipe), badge: `<span class="pill ${D.pipeOto ? 'pill-info' : 'pill-grey'}">${D.pipeOto ? 'Otomatis' : 'Manual'}</span>`, foot: [D.pipeOto ? `${U.num((D.pipeInfo || {}).n || 0)} pipeline • ${U.esc(per)}` : U.esc(per), U.rp(A.pipe)] }) +
      k({ icon: 'calclock', c: '#F97316', label: 'Angsuran', v: U.rpS(A.an), foot: ['Total debitur aktif', U.rp(A.an)], tip: 'Jumlah kolom Angsuran semua debitur aktif NPP ini (base data terbaru)' }) +
      k({ icon: 'downtrend', c: '#E11D48', label: 'Penurunan', v: U.rpS(A.turun), foot: [U.esc(per), U.rp(A.turun)] }) +
      k({ icon: 'arrowup', c: '#14B8A6', label: 'Pencairan Eksisting', v: U.rpS(A.cair), foot: [U.esc(per), U.rp(A.cair)] }) +
      k({ icon: 'sliders', c: '#3B82F6', label: 'Optimalisasi', v: U.rpS(A.opt), foot: [U.esc(per), U.rp(A.opt)] }) +
      `<div class="pf-hasil">` +
      k({ icon: 'target', c: '#7C3AED', label: 'Proyeksi BD' + (pr ? ' (pratinjau)' : ''), v: U.rpS(A.proyeksi), foot: ['BD + Pipeline − Angsuran − Penurunan + Pencairan Eksisting − Optimalisasi', U.rp(A.proyeksi)], vcls: 'pf-proy' }) +
      k({ icon: naik ? 'up' : 'downtrend', c: naik ? '#16A34A' : '#E11D48', label: 'Proyeksi BD vs Baki Debet' + (pr ? ' (pratinjau)' : ''), v: (naik ? '+' : '') + U.rpS(A.selisih), vcls: naik ? 'pos' : 'neg',
        badge: A.bd ? `<span class="pill ${naik ? 'pill-pos' : 'pill-neg'}">${naik ? '▲' : '▼'} ${U.dec(Math.abs(A.selisih) / A.bd * 100, 1)}%</span>` : '', foot: ['Proyeksi BD − Baki Debet', (naik ? '+' : '') + U.rp(A.selisih)] }) +
      `</div></section>`;
  },
  isian(D) {
    const { esc, ic } = U;
    const s = D.isian || {}, x = PERF.isi || {};
    const nilai = (f) => (x[f] !== undefined ? x[f] : s[f] || 0);
    const fld = (f, label, ikon, kunci) => `<label class="fld pf-in"><span>${ic(ikon, 14)} ${label}</span><div class="pf-rp"><i>Rp</i><input type="text" inputmode="numeric" autocomplete="off" data-act="isi" data-f="${f}" value="${U.num(nilai(f))}" ${kunci || !D.bolehUbah ? 'disabled' : ''} aria-label="${label}"></div>${f === 'pipe' && D.pipeOto ? '<small class="muted">Otomatis dari menu Pipeline (Rencana Pencairan)</small>' : ''}</label>`;
    const saklar = D.admin ? `<div class="pf-sw"><label class="sw-tgl" title="Pipeline otomatis dari menu Pipeline"><input type="checkbox" data-act="pipeOto" ${D.pipeOto ? 'checked' : ''} aria-label="Pipeline otomatis dari menu Pipeline"><i></i></label>
      <div><b>Pipeline otomatis</b><small class="muted">${D.pipeOto ? 'ON — jumlah <b>Rencana Pencairan</b> di menu Pipeline (NPP & periode yang sama).' : 'OFF — Pipeline diisi manual di sini.'} Berlaku untuk semua RM / PRM / ARM.</small></div></div>` : '';
    const info = D.isian && D.isian.t ? `<small class="muted pf-oleh">${ic('clock', 12)} Diperbarui ${esc(U.tglJam(D.isian.t))}${D.isian.oleh ? ' oleh ' + esc(D.isian.oleh) : ''}</small>` : '';
    return `<section class="card pf-isi"><div class="card-h pad"><div><h3>${ic('edit', 18, 'pink')} Isian bulan ${esc(perfBulan(D.periode))}</h3><p>${D.bolehUbah ? 'Angka ini dipakai menghitung Proyeksi BD. Kartu di atas berubah langsung saat Anda mengetik.' : 'Hanya pemilik NPP, atasannya, atau Super Admin yang dapat mengubah isian.'}</p></div>
      <label class="sel-wrap" title="Periode isian">${ic('calendar', 15)}<input type="month" class="pf-bln" data-act="periode" value="${esc(D.periode)}" aria-label="Periode isian"></label></div>
      <div class="pf-isi-b">${fld('pipe', 'Pipeline', 'kanban', D.pipeOto)}${fld('turun', 'Penurunan', 'downtrend')}${fld('cair', 'Pencairan Eksisting', 'arrowup')}${fld('opt', 'Optimalisasi', 'sliders')}</div>
      ${saklar}
      <div class="card-f pf-isi-f">${info || '<span></span>'}${D.bolehUbah ? `<div class="row-g">${PERF.isi ? '<button class="btn btn-secondary" data-act="batal">Batal</button>' : ''}<button class="btn btn-primary" data-act="simpan" ${PERF.sibuk ? 'disabled' : ''}>${PERF.sibuk ? '<span class="spin"></span> Menyimpan…' : ic('check', 16) + ' Simpan isian'}</button></div>` : ''}</div></section>`;
  },
  grafikKartu(D) {
    const { esc, ic } = U;
    const B = D.bulan || [], ada = B.filter((b) => b.bd !== null);
    const terbaru = D.tgl && D.tgl.slice(0, 4) === D.tahun ? D.angka.bd : (ada.length ? ada[ada.length - 1].bd : 0);
    const awal = ada.length ? ada[0] : null;
    const ubah = awal && awal.bd ? (terbaru - awal.bd) / awal.bd * 100 : null;
    const tabel = `<details class="pf-tbl"><summary>${ic('list', 14)} Lihat angka per bulan</summary><div class="tbl-wrap"><table class="tbl sm"><thead><tr><th>Bulan</th><th>Posisi data</th><th class="r">Baki Debet</th><th class="r">vs terbaru</th></tr></thead><tbody>${B.map((b) => `<tr><td>${esc(perfBulan(b.p))}</td><td>${b.t ? esc(U.tgl(b.t)) : '—'}</td><td class="r tnum">${b.bd === null ? '—' : U.rp(b.bd)}</td><td class="r tnum ${b.bd === null ? '' : terbaru - b.bd >= 0 ? 'pos' : 'neg'}">${b.bd === null ? '—' : (terbaru - b.bd >= 0 ? '+' : '') + U.rpS(terbaru - b.bd)}</td></tr>`).join('')}</tbody></table></div></details>`;
    return `<section class="card pf-grf"><div class="card-h pad"><div><h3>${ic('up', 18, 'pink')} Pergerakan Baki Debet ${esc(D.tahun)}</h3><p>Posisi akhir bulan Januari–Desember dibanding Baki Debet terbaru (${esc(U.tgl(D.tgl))}).</p></div>
      <div class="pf-angka"><b class="tnum">${U.rpS(terbaru)}</b>${ubah === null ? '' : `<span class="pill ${ubah >= 0 ? 'pill-pos' : 'pill-neg'}">${ubah >= 0 ? '▲' : '▼'} ${U.dec(Math.abs(ubah), 1)}% sejak ${esc(U.BLN[Number(awal.p.slice(5, 7)) - 1])}</span>`}</div></div>
      <div class="pf-lg"><span><i class="pf-lg-a"></i>Baki Debet akhir bulan</span><span><i class="pf-lg-b"></i>Baki Debet terbaru</span></div>
      <div class="pf-chart" id="pfChart" role="img" aria-label="${esc('Grafik Baki Debet ' + D.tahun + ': ' + ada.map((b) => U.BLN[Number(b.p.slice(5, 7)) - 1] + ' ' + U.rpS(b.bd)).join(', '))}">${ada.length ? this.svgGaris(B, terbaru) : `<div class="pf-kosong sm">${ic('up', 22)}<span class="muted">Belum ada riwayat Baki Debet tahun ${esc(D.tahun)}.</span></div>`}<div class="pf-tt" hidden></div></div>
      ${ada.length ? tabel : ''}</section>`;
  },
  /** W = lebar wadah sebenarnya (digambar ulang saat ukuran berubah) agar teks tidak melar. */
  svgGaris(B, terbaru, W) {
    W = Math.max(280, Math.round(W || 720));
    const sempit = W < 520, H = sempit ? 230 : 280, L = sempit ? 52 : 70, R = sempit ? 10 : 18, T = 18, Bw = 30;
    const vals = B.filter((b) => b.bd !== null).map((b) => b.bd).concat([terbaru]);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi === lo) { hi = hi ? hi * 1.05 : 1; lo = lo * 0.95; }
    const pad = (hi - lo) * 0.12;
    lo = Math.max(0, lo - pad); hi = hi + pad;
    const st = perfLangkah(hi - lo), y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
    const x = (i) => L + (W - L - R) * (i / 11), y = (v) => T + (H - T - Bw) * (1 - (v - y0) / (y1 - y0 || 1));
    let g = '';
    for (let v = y0; v <= y1 + st / 2; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="pf-grid"/><text x="${L - 10}" y="${(y(v) + 4).toFixed(1)}" class="pf-tick" text-anchor="end">${U.esc(U.rpS(v).replace('Rp. ', ''))}</text>`;
    B.forEach((b, i) => { if (!sempit || i % 2 === 0 || i === 11) g += `<text x="${x(i).toFixed(1)}" y="${H - 8}" class="pf-tick" text-anchor="middle">${U.BLN[i]}</text>`; });
    // segmen bulan berurutan yang berisi data
    const seg = []; let cur = [];
    B.forEach((b, i) => { if (b.bd === null) { if (cur.length) seg.push(cur); cur = []; } else cur.push([x(i), y(b.bd)]); });
    if (cur.length) seg.push(cur);
    let path = '', area = '';
    seg.forEach((P) => {
      const d = perfJalur(P);
      path += `<path d="${d}" class="pf-ln"/>`;
      if (P.length > 1) area += `<path d="${d} L${P[P.length - 1][0].toFixed(1)},${H - Bw} L${P[0][0].toFixed(1)},${H - Bw} Z" class="pf-ar"/>`;
    });
    const yr = y(terbaru);
    const dot = B.map((b, i) => (b.bd === null ? '' : `<circle cx="${x(i).toFixed(1)}" cy="${y(b.bd).toFixed(1)}" r="3.5" class="pf-dot" data-i="${i}"/>`)).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="pf-svg" aria-hidden="true" data-l="${L}" data-r="${R}" data-w="${W}" data-h="${H}">
      <defs><linearGradient id="pfGs" x1="0" x2="1"><stop offset="0" stop-color="#F43F7A"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
      <linearGradient id="pfGa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F43F7A" stop-opacity=".18"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient></defs>
      ${g}${area}<line x1="${L}" x2="${W - R}" y1="${yr.toFixed(1)}" y2="${yr.toFixed(1)}" class="pf-ref"/><text x="${L + 6}" y="${(yr - 6).toFixed(1)}" class="pf-ref-t">Terbaru ${U.esc(U.rpS(terbaru))}</text>
      ${path}<line class="pf-kursor" x1="0" x2="0" y1="${T}" y2="${H - Bw}" visibility="hidden"/>${dot}<circle class="pf-aktif" r="6" cx="0" cy="0" visibility="hidden"/></svg>`;
  },
  /** Tooltip grafik: kursor / sentuhan → bulan terdekat yang berisi data. */
  pasangGrafik(root) {
    const host = root.querySelector('#pfChart');
    let svg = host && host.querySelector('svg');
    if (!svg) return;
    const D = this.data(), B = D.bulan, tt = host.querySelector('.pf-tt');
    const terbaru = D.tgl && D.tgl.slice(0, 4) === D.tahun ? D.angka.bd : (B.filter((b) => b.bd !== null).slice(-1)[0] || {}).bd || 0;
    const gambar = () => {                                       // ukuran wadah sebenarnya
      const w = Math.round(host.clientWidth - 20);
      if (w > 0 && Math.abs(w - Number(svg.dataset.w)) > 2) { const t = document.createElement('div'); t.innerHTML = this.svgGaris(B, terbaru, w); svg.replaceWith(t.firstElementChild); svg = host.querySelector('svg'); pasang(); }
    };
    if (this._roG) this._roG.disconnect();
    if (typeof ResizeObserver !== 'undefined') { this._roG = new ResizeObserver(U.debounce(() => { if (host.isConnected) gambar(); }, 80)); this._roG.observe(host); }
    const pasang = () => {
    const W = Number(svg.dataset.w), L = Number(svg.dataset.l), R = Number(svg.dataset.r), Hh = Number(svg.dataset.h);
    const kur = svg.querySelector('.pf-kursor'), akt = svg.querySelector('.pf-aktif');
    const sembunyi = () => { tt.hidden = true; kur.setAttribute('visibility', 'hidden'); akt.setAttribute('visibility', 'hidden'); };
    const gerak = (e) => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
      let i = Math.round((px - L) / ((W - L - R) / 11));
      i = Math.max(0, Math.min(11, i));
      if (B[i].bd === null) {                                    // cari bulan berisi terdekat
        let best = -1;
        B.forEach((b, j) => { if (b.bd !== null && (best < 0 || Math.abs(j - i) < Math.abs(best - i))) best = j; });
        if (best < 0) return sembunyi();
        i = best;
      }
      const dot = svg.querySelector(`.pf-dot[data-i="${i}"]`);
      const cx = Number(dot.getAttribute('cx')), cy = Number(dot.getAttribute('cy'));
      kur.setAttribute('x1', cx); kur.setAttribute('x2', cx); kur.setAttribute('visibility', 'visible');
      akt.setAttribute('cx', cx); akt.setAttribute('cy', cy); akt.setAttribute('visibility', 'visible');
      const b = B[i], sel = terbaru - b.bd, pct = b.bd ? sel / b.bd * 100 : 0;
      tt.innerHTML = `<b>${U.esc(perfBulan(b.p))}</b><small>Posisi ${U.esc(U.tgl(b.t))} • ${U.num(b.n)} debitur</small>
        <div><i class="pf-lg-a"></i>Baki Debet <b class="tnum">${U.esc(U.rp(b.bd))}</b></div>
        <div class="${sel >= 0 ? 'pos' : 'neg'}"><i class="pf-lg-b"></i>Terbaru vs bulan ini <b class="tnum">${sel >= 0 ? '+' : ''}${U.esc(U.rpS(sel))} (${sel >= 0 ? '+' : ''}${U.dec(pct, 1)}%)</b></div>`;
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
  // ---------------------------------------------------------------- Contribution Skyline
  skylineKartu(D) {
    const { esc, ic } = U;
    const S = D.skyline || [];
    const tot = S.reduce((s, x) => s + x[2], 0), n = S.reduce((s, x) => s + x[1], 0);
    const top = S.slice().sort((a, b) => b[2] - a[2])[0];
    const pilih = PERF.skPilih && S.find((x) => x[0] === PERF.skPilih);
    const ket = pilih ? `<b>${esc(U.tgl(pilih[0], true))}</b> — ${U.num(pilih[1])} debitur cair, ${esc(U.rp(pilih[2]))}` : `<span class="muted">${matchMedia('(hover: hover)').matches ? 'Arahkan kursor' : 'Ketuk'} ke bangunan untuk melihat rincian hari itu.</span>`;
    return `<section class="card pf-sky"><div class="card-h pad"><div><h3>${ic('building', 18, 'pink')} Contribution Skyline ${esc(D.tahun)}</h3><p>Pencairan harian dari <b>Tgl Booking</b> & Maks Kredit (base data terbaru). Bangunan makin tinggi = pencairan makin besar.</p></div></div>
      <div class="pf-sky-st">
        <div><small>Total pencairan</small><b class="tnum">${U.rpS(tot)}</b></div>
        <div><small>Debitur cair</small><b class="tnum">${U.num(n)}</b></div>
        <div><small>Hari pencairan</small><b class="tnum">${U.num(S.length)}</b></div>
        <div><small>Hari tertinggi</small><b class="tnum">${top ? esc(U.tgl(top[0])) : '—'}</b>${top ? `<em class="tnum">${U.rpS(top[2])}</em>` : ''}</div></div>
      <div class="pf-sky-v" id="pfSky">${this.svgSkyline(S, D.tahun, D.orang.nama)}</div>
      <div class="pf-sky-f"><p class="pf-sky-k" id="pfSkyK">${ket}</p><span class="pf-sky-lg">Lebih sedikit ${[0, 1, 2, 3, 4].map((i) => `<i class="lv${i}"></i>`).join('')} Lebih banyak</span></div></section>`;
  },
  svgSkyline(S, tahun, nama) {
    const y = Number(tahun), j1 = new Date(y, 0, 1), awal = (j1.getDay() + 6) % 7;       // Senin = 0
    const nHari = (new Date(y + 1, 0, 1) - j1) / 864e5;
    const map = {}; S.forEach((x) => { map[x[0]] = x; });
    const max = Math.max(1, ...S.map((x) => x[2]));
    const cx = 6.5, cy = 2.7, HM = 58;                                           // sudut landai: kota memanjang ke samping
    const lv = (v) => (!v ? 0 : v / max <= 0.25 ? 1 : v / max <= 0.5 ? 2 : v / max <= 0.75 ? 3 : 4);
    const W = [];
    for (let i = 0; i < nHari; i++) {
      const t = new Date(y, 0, 1 + i), w = Math.floor((i + awal) / 7), d = (t.getDay() + 6) % 7;
      const k = U.isoLokal(t), x = map[k], v = x ? x[2] : 0;
      W.push({ w, d, k, v, n: x ? x[1] : 0, h: v ? 3 + Math.sqrt(v / max) * HM : 0.9 });
    }
    W.sort((a, b) => (a.w + a.d) - (b.w + b.d) || a.w - b.w);
    const nW = Math.ceil((nHari + awal) / 7);
    const X = (w, d) => (w - d) * cx, Y = (w, d) => (w + d) * cy;
    const minX = -7 * cx - 6, maxX = nW * cx + 6, minY = -HM - 8, maxY = (nW + 7) * cy + 22;
    const f = (n) => n.toFixed(1);
    const blok = W.map((b) => {
      const x = X(b.w, b.d), y0 = Y(b.w, b.d), h = b.h;
      const top = `${f(x)},${f(y0 - h)} ${f(x + cx)},${f(y0 + cy - h)} ${f(x)},${f(y0 + 2 * cy - h)} ${f(x - cx)},${f(y0 + cy - h)}`;
      const kiri = `${f(x - cx)},${f(y0 + cy - h)} ${f(x)},${f(y0 + 2 * cy - h)} ${f(x)},${f(y0 + 2 * cy)} ${f(x - cx)},${f(y0 + cy)}`;
      const kanan = `${f(x)},${f(y0 + 2 * cy - h)} ${f(x + cx)},${f(y0 + cy - h)} ${f(x + cx)},${f(y0 + cy)} ${f(x)},${f(y0 + 2 * cy)}`;
      const L = lv(b.v);
      const tip = b.v ? ` data-tip="<b>${U.esc(U.tgl(b.k, true))}</b><br>${U.num(b.n)} debitur cair<br>${U.esc(U.rp(b.v))}" data-act="skHari" data-t="${b.k}"` : '';
      return `<g class="sk lv${L}${b.v ? ' isi' : ''}" style="--i:${b.w}"${tip}><polygon class="sk-l" points="${kiri}"/><polygon class="sk-r" points="${kanan}"/><polygon class="sk-t" points="${top}"/></g>`;
    }).join('');
    // pelat dasar & label tahun di sisi depan
    const p0 = [X(0, 0), Y(0, 0)], p1 = [X(nW - 1, 0) + cx, Y(nW - 1, 0) + cy], p2 = [X(nW - 1, 6), Y(nW - 1, 6) + 2 * cy], p3 = [X(0, 6) - cx, Y(0, 6) + cy];
    const tebal = 10;
    const plat = `<polygon class="sk-pl-t" points="${f(p0[0])},${f(p0[1] - 2)} ${f(p1[0] + 4)},${f(p1[1])} ${f(p2[0])},${f(p2[1] + 2)} ${f(p3[0] - 4)},${f(p3[1])}"/>
      <polygon class="sk-pl-d" points="${f(p3[0] - 4)},${f(p3[1])} ${f(p2[0])},${f(p2[1] + 2)} ${f(p2[0])},${f(p2[1] + 2 + tebal)} ${f(p3[0] - 4)},${f(p3[1] + tebal)}"/>
      <polygon class="sk-pl-k" points="${f(p2[0])},${f(p2[1] + 2)} ${f(p1[0] + 4)},${f(p1[1])} ${f(p1[0] + 4)},${f(p1[1] + tebal)} ${f(p2[0])},${f(p2[1] + 2 + tebal)}"/>`;
    const ang = Math.atan2(p2[1] - p3[1], p2[0] - p3[0]) * 180 / Math.PI;      // label di sisi depan yang panjang
    const mx = (p3[0] + p2[0]) / 2, my = (p3[1] + p2[1]) / 2 + tebal * 0.8 + 1.5;
    const label = `<text class="sk-lb" x="${f(mx)}" y="${f(my)}" transform="rotate(${ang.toFixed(1)} ${f(mx)} ${f(my)})" text-anchor="middle">${U.esc(String(nama).slice(0, 28).toUpperCase())} · ${tahun}</text>`;
    return `<svg viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" class="sk-svg" role="img" aria-label="${U.esc('Skyline pencairan ' + tahun + ': ' + S.length + ' hari pencairan')}">${plat}${blok}${label}</svg>`;
  },
  // ---------------------------------------------------------------- siklus halaman
  mount(root) {
    pasangAksi(root, this);
    this.pasangGrafik(root);
    root.querySelectorAll('.pf-in input').forEach((el) => {
      el.addEventListener('focus', () => { const v = this.baca(el.value); el.value = v ? String(v) : ''; el.select(); });
      el.addEventListener('blur', () => { el.value = U.num(this.baca(el.value)); });
    });
    const D = this.data(), e = PerfData.ambil();
    if ((!D || Date.now() - e.t > PERF_SEGAR) && !PerfData.sedang()) PerfData.muat(null, !!D);
  },
  baca(s) { const n = Number(String(s || '').replace(/[^\d]/g, '')); return isFinite(n) ? Math.min(n, 1e15) : 0; },
  /** Pindah orang / tahun / periode: tampilkan cache seketika bila ada, lalu segarkan. */
  pindah(ubah) {
    Object.assign(PERF, ubah);
    PERF.isi = null; PERF.skPilih = '';
    const e = PerfData.ambil();
    App.render({ tetap: true });
    if (!e || Date.now() - e.t > PERF_SEGAR) PerfData.muat().then(() => { if (App.halaman === 'performance') App.render({ tetap: true }); });
  },
  /** Perbarui kartu tanpa menggambar ulang form (kursor tetap di input). */
  pratinjau() {
    const D = this.data(), el = document.getElementById('pfKpi');
    if (!D || !el) return;
    const t = document.createElement('div'); t.innerHTML = this.kartu(D);
    el.replaceWith(t.firstElementChild);
    const f = document.querySelector('.pf-isi-f .row-g');
    if (f && PERF.isi && !f.querySelector('[data-act=batal]')) f.insertAdjacentHTML('afterbegin', '<button class="btn btn-secondary" data-act="batal">Batal</button>');
  },
  async simpan() {
    const D = this.data();
    if (!D || !D.bolehUbah || PERF.sibuk) return;
    const isi = {};
    document.querySelectorAll('.pf-in input[data-f]').forEach((el) => { if (!el.disabled) isi[el.dataset.f] = this.baca(el.value); });
    PERF.sibuk = true; this.tombol();
    const r = await Api.call('performa.simpan', Object.assign({ k: D.k, periode: D.periode, tahun: D.tahun }, isi));
    PERF.sibuk = false;
    if (r.success) { PERF.isi = null; PerfData.simpan({ k: D.k, tahun: D.tahun, periode: D.periode }, r.data); U.toast(`Isian ${perfBulan(D.periode)} untuk ${D.orang.nama} disimpan.`, 'ok'); App.render({ tetap: true }); }
    else { U.toast(r.message || 'Gagal menyimpan.', 'err'); this.tombol(); }
  },
  tombol() {
    const b = document.querySelector('[data-act=simpan]');
    if (b) { b.disabled = PERF.sibuk; b.innerHTML = PERF.sibuk ? '<span class="spin"></span> Menyimpan…' : U.ic('check', 16) + ' Simpan isian'; }
  },
  /** Super Admin: lengkapi riwayat dari base data akhir bulan lama (spreadsheet Google, format sama dengan import). */
  riwayat() {
    const { esc, ic } = U;
    const m = U.modal({
      title: 'Riwayat Baki Debet bulan lalu', size: 'lg',
      body: `<p class="muted">Lengkapi grafik Januari–Desember dengan <b>base data akhir bulan lama</b> (spreadsheet Google, format kolom sama dengan import Base Data). Data hanya <b>dibaca & dihitung per RM</b> — sheet Debitur <b>tidak diubah</b>. Bulan yang sudah punya posisi lebih baru tidak ditimpa.</p>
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
        <div class="tbl-wrap"><table class="tbl sm"><thead><tr><th>Periode</th><th>Posisi data</th><th class="r">RM / PRM</th><th class="r">Total Baki Debet</th><th>Status</th></tr></thead><tbody>${d.ringkas.map((x) => `<tr><td>${esc(perfBulan(x.periode))}</td><td>${esc(U.tgl(x.tgl))}</td><td class="r tnum">${U.num(x.rm)}</td><td class="r tnum">${U.rp(x.bd)}</td><td>${x.lewati ? `<span class="pill pill-grey" title="Riwayat tersimpan sudah posisi ${esc(U.tgl(x.ada))}">Dilewati (sudah lebih baru)</span>` : simpan ? '<span class="pill pill-pos">Disimpan</span>' : x.ada ? `<span class="pill pill-warn">Mengganti posisi ${esc(U.tgl(x.ada))}</span>` : '<span class="pill pill-info">Baru</span>'}</td></tr>`).join('')}</tbody></table></div>
        ${(d.peringatan || []).length ? `<div class="alert alert-warn mt">${ic('alertc', 16)}<div>${d.peringatan.map(esc).join('<br>')}</div></div>` : ''}`;
      q('[data-x=simpan]').disabled = simpan || !d.ringkas.some((x) => !x.lewati);
      if (simpan) { U.toast(r.message, 'ok'); PERF.c.clear(); PerfData.muat(); }
    };
    q('[data-x=pindai]').onclick = () => jalan(false);
    q('[data-x=simpan]').onclick = () => jalan(true);
  },
  act: {
    orang: (el) => Pages.performance.pindah({ k: el.value }),
    tahun: (el) => Pages.performance.pindah({ tahun: el.value }),
    periode: (el) => { if (/^\d{4}-\d{2}$/.test(el.value)) Pages.performance.pindah({ per: el.value }); },
    isi: (el) => {
      const P = Pages.performance, D = P.data();
      if (!D) return;
      const s = D.isian || {};
      PERF.isi = PERF.isi || { pipe: s.pipe || 0, turun: s.turun || 0, cair: s.cair || 0, opt: s.opt || 0 };
      PERF.isi[el.dataset.f] = P.baca(el.value);
      P.pratinjau();
    },
    batal: () => { PERF.isi = null; App.render({ tetap: true }); },
    simpan: () => Pages.performance.simpan(),
    pipeOto: async (el) => {
      const D = Pages.performance.data();
      el.disabled = true;
      const r = await Api.call('performa.setel', { pipeOto: el.checked, k: D.k, periode: D.periode, tahun: D.tahun });
      if (r.success) { PERF.c.clear(); PerfData.simpan({ k: D.k, tahun: D.tahun, periode: D.periode }, r.data); U.toast(r.message, 'ok'); App.render({ tetap: true }); }
      else { el.checked = !el.checked; el.disabled = false; U.toast(r.message, 'err'); }
    },
    riwayat: () => Pages.performance.riwayat(),
    skHari: (el) => {
      PERF.skPilih = el.dataset.t;
      const D = Pages.performance.data(), x = (D.skyline || []).find((y) => y[0] === PERF.skPilih), k = document.getElementById('pfSkyK');
      document.querySelectorAll('#pfSky .sk.on').forEach((g) => g.classList.remove('on'));
      el.classList.add('on');
      if (k && x) k.innerHTML = `<b>${U.esc(U.tgl(x[0], true))}</b> — ${U.num(x[1])} debitur cair, ${U.esc(U.rp(x[2]))}`;
    },
    muatUlang: () => { PERF.galat = ''; App.render({ tetap: true }); PerfData.muat(); }
  }
};
