/* ==========================================================================
   FinSight — pipeline.js : v1.7 Pipeline kredit
   Sub halaman: Pipeline SME (RM) & Pipeline SBP (PRM/ARM).
   - Mini dashboard: jumlah pipeline, total nominal pipeline & total baki debet portofolio
     RM / PRM / ARM di pipeline (base data tanggal terbaru — dihitung server).
   - Hak lihat & ubah dicek di server (RM/PRM: atas nama sendiri, BBM/BM: bawahannya, Super Admin: semua).
   - v1.22: Per RM / PRM-ARM menampilkan semua nama (aktif, sesuai cakupan) — yang belum punya pipeline ikut
     tampil bertanda "Belum ada pipeline" + saringan Semua / Ada pipeline / Belum ada.
   - v1.24: kolom Progress berwarna (Collect Data / OTS / Akad Kredit / Booking) + centang banyak untuk update
     progress / hapus sekaligus (Pipeline SME & SBP, Prospek). Khusus SME: Daftar Prospek, Rencana Optimalisasi,
     Pencairan Eksisting, Rencana Penurunan/Pelunasan (otomatis mengisi Performance SME) & Daftar Debitur Jatuh
     Tempo (base data terbaru). Tombol Tambah memilih jenis inputan.
   - v1.25 (gas-scale-turbo): tombol Tambah di tiap daftar (tombol "Tambah pipeline" di kepala halaman dihapus),
     formulir langsung terbuka (data disegarkan di latar), simpan / hapus / progress optimistis — daftar berubah
     seketika, server menyimpan di latar (1 panggilan, tanpa memuat ulang daftar). Progress hanya di formulir Ubah.
   - v1.26: mini dashboard Pipeline SME (pipeline.ringkas) — Jumlah & Total nominal pipeline, Optimalisasi, Pencairan
     Eksisting, Angsuran, Penurunan/Pelunasan/HB, Total baki debet, Proyeksi BD (= menu Performance), Year To Date,
     Target Proporsional bulan berjalan & Target Full Year (isian Business Banking Manager) + gap & persen tercapai.
     Dimuat sejajar dengan daftar, disegarkan di latar setelah simpan / hapus. Pipeline SBP tidak berubah.
   ========================================================================== */
'use strict';

const PIPE = {
  data: null, muat: false, t: 0, ep: 0,                     // v1.25: ep = penanda tulis (daftar yang dimuat selama tulis dianggap basi)
  KOL_SME: [['nm', 'Nama Debitur'], ['bu', 'Bidang Usaha'], ['rm', 'Nama RM'], ['sf', 'Sifat Kredit'], ['pg', 'Progress'], ['jk', 'Jenis Kredit'], ['mk', 'Maks Kredit Saat Ini'], ['mm', 'Maks. Menjadi'], ['rc', 'Rencana Pencairan'], ['sp', 'Spoke'],
    ['w1', 'Progress W1'], ['w2', 'Progress W2'], ['w3', 'Progress W3'], ['w4', 'Progress W4'], ['w5', 'Progress W5'], ['pt', 'PHR Tabungan'], ['pk', 'PHR Kartu Kredit'], ['pp', 'PHR Payroll']],
  KOL_SBP: [['nm', 'Nama Debitur'], ['bu', 'Bidang Usaha'], ['rm', 'Nama PRM/ARM'], ['sf', 'Sifat Kredit'], ['pg', 'Progress'], ['os', 'Outstanding Saat Ini'], ['jk', 'Jenis Kredit'], ['fk', 'Fasilitas Kredit'], ['nom', 'Nominal Pengajuan'], ['net', 'Net Baki Debet'],
    ['kw', 'Kewenangan'], ['rb', 'Rencana Booking']],
  // v1.24: warna & ikon tahap progress, pilihan (centang) per daftar, debitur SME base data terbaru
  PG: { 'Collect Data': ['#0284C7', 'layers'], OTS: ['#D97706', 'target'], 'Akad Kredit': ['#7C3AED', 'scroll'], Booking: ['#16A34A', 'check'] },
  JENIS: [['pipeline', 'Pipeline', 'list'], ['prospek', 'Prospek', 'target'], ['opt', 'Optimalisasi', 'sliders'], ['cair', 'Pencairan Eksisting', 'arrowup'], ['turun', 'Rencana Penurunan/Pelunasan', 'downtrend']],
  pilih: { pipeline: new Set(), prospek: new Set() },
  deb: null, debMuat: null, debGalat: '',
  rk: null, rkT: 0, rkMuat: null, rkGalat: '', rkLama: false, rkTm: 0, rkU: ''   // v1.26: ringkasan SME (mini dashboard) + pemiliknya
};

Pages.pipeline = {
  judul: 'Pipeline',
  /** Segmen aktif: dari rute (#/pipeline?seg=SBP) atau bawaan peran (PRM/ARM → SBP). */
  seg() {
    const p = App.param(), izin = App.segPipeline();          // v1.9: RM → SME saja, PRM/ARM → SBP saja
    if (izin.length === 1) return izin[0];
    if (p.seg === 'SME' || p.seg === 'SBP') return p.seg;
    const d = PIPE.data;
    if (d && d.opsi && d.opsi.rm) { if (!d.opsi.rm.SME.length && d.opsi.rm.SBP.length) return 'SBP'; }
    const c = (S.ds && S.ds.cakupan) || S.cakupan;
    return c && c.s === 'SBP' ? 'SBP' : 'SME';
  },
  f() { return S.f.pipe = Object.assign({ q: '', per: '', np: '' }, S.f.pipe || {}); },
  rows(seg) {
    const f = this.f(), q = f.q.trim().toLowerCase();
    return ((PIPE.data && PIPE.data.rows) || []).filter((r) => r.seg === seg && (!f.per || r.per === f.per) && (!f.np || r.np === f.np) &&
      (!q || [r.nm, r.bu, r.rm, r.np, r.jk, r.sp].join(' ').toLowerCase().includes(q)));
  },
  // ---------- v1.24: daftar tambahan (filter periode / RM / pencarian sama dengan Daftar Pipeline) ----------
  prospekRows() {
    const f = this.f(), q = f.q.trim().toLowerCase();
    return ((PIPE.data && PIPE.data.prospek) || []).filter((r) => (!f.per || r.per === f.per) && (!f.np || r.np === f.np) &&
      (!q || [r.nm, r.bu, r.rm, r.np, r.jk, r.sp].join(' ').toLowerCase().includes(q)));
  },
  rcRows(j) {
    const f = this.f(), q = f.q.trim().toLowerCase();
    return ((PIPE.data && PIPE.data.rencana) || []).filter((x) => x.jenis === j && (!f.per || x.per === f.per) && (!f.np || x.np === f.np || x.k === f.np) &&
      (!q || [x.nm, x.rek, x.rm, x.np, x.jp, x.ket, x.pr].join(' ').toLowerCase().includes(q)));
  },
  /** Bulan jatuh tempo = periode terpilih di filter, atau bulan berjalan. */
  jtBulan() { return this.f().per || (PIPE.data && PIPE.data.periode) || U.isoLokal(new Date()).slice(0, 7); },
  jtRows() {
    const f = this.f(), q = f.q.trim().toLowerCase(), b = this.jtBulan();
    return ((PIPE.deb && PIPE.deb.deb) || []).filter((x) => x[7].slice(0, 7) === b && (!f.np || x[3] === f.np) &&
      (!q || [x[1], x[2], x[4], x[5]].join(' ').toLowerCase().includes(q))).sort((a, c) => a[7].localeCompare(c[7]) || a[2].localeCompare(c[2]));
  },
  /** Warna hex + transparansi → rgba (untuk latar pill progress). */
  tint(h, a) { const x = String(h).replace('#', ''); return `rgba(${parseInt(x.slice(0, 2), 16)},${parseInt(x.slice(2, 4), 16)},${parseInt(x.slice(4, 6), 16)},${a})`; },
  pgPill(v) {
    const w = PIPE.PG[v];
    if (!w) return '<span class="muted">—</span>';
    return `<span class="pipe-pg" style="--c:${w[0]};background:${this.tint(w[0], 0.12)};border-color:${this.tint(w[0], 0.35)}">${U.ic(w[1], 13)}${U.esc(v)}</span>`;
  },
  ringkas(seg, L) {
    const bd = (PIPE.data && PIPE.data.bd) || {};
    const rm = {};
    L.forEach((r) => {
      const x = rm[r.np] || (rm[r.np] = { np: r.np, nm: r.rm, n: 0, nom: 0, net: 0, bd: (bd[r.np] || {}).bd || 0, deb: (bd[r.np] || {}).n || 0 });
      x.n++; x.nom += seg === 'SME' ? r.rc : r.nom; x.net += seg === 'SME' ? r.mm : r.net;
    });
    const per = Object.keys(rm).map((k) => rm[k]).sort((a, b) => b.nom - a.nom);
    return { n: L.length, nom: per.reduce((s, x) => s + x.nom, 0), net: per.reduce((s, x) => s + x.net, 0), bd: per.reduce((s, x) => s + x.bd, 0),
      mk: L.reduce((s, r) => s + (r.mk || 0), 0), os: L.reduce((s, r) => s + (r.os || 0), 0), baru: L.filter((r) => r.sf === 'Baru').length, per };
  },
  /**
   * v1.22: kartu Per RM / PRM-ARM = yang ber-pipeline (R.per, sesuai filter) + SEMUA nama yang boleh dipilih
   * (daftar RM / PRM-ARM aktif dari server, sudah sesuai cakupan) yang belum punya pipeline di periode terpilih.
   */
  perNama(seg, R) {
    const D = PIPE.data, f = this.f(), bd = D.bd || {}, q = f.q.trim().toLowerCase();
    const punya = new Set(D.rows.filter((r) => r.seg === seg && (!f.per || r.per === f.per)).map((r) => r.np));
    const kosong = [];
    (D.opsi.rm[seg] || []).forEach((u) => {
      if (!u || !u.npp || punya.has(u.npp) || (f.np && f.np !== u.npp)) return;
      if (q && !(String(u.nama || '') + ' ' + u.npp).toLowerCase().includes(q)) return;
      kosong.push({ np: u.npp, nm: u.nama || u.npp, n: 0, nom: 0, net: 0, bd: (bd[u.npp] || {}).bd || 0, deb: (bd[u.npp] || {}).n || 0, kosong: true });
    });
    kosong.sort((a, b) => String(a.nm).localeCompare(String(b.nm)));
    return { isi: R.per, kosong };
  },
  render() {
    const { esc, ic } = U;
    const seg = this.seg(), f = this.f(), D = PIPE.data;
    // v1.25: tombol "Tambah pipeline" di kepala halaman dihapus — setiap daftar punya tombol Tambah sendiri
    const actions = `${D ? `<button class="btn btn-secondary" data-act="xlsx">${ic('xls', 17, 'pos')} Unduh Excel</button>` : ''}`;
    let h = UI.head({ crumb: ['Portofolio Kredit', 'Pipeline', seg], title: 'Pipeline ' + seg,
      sub: seg === 'SME' ? 'Rencana kredit segmen SME yang dikelola <b>RM</b> — progress mingguan W1–W5 & potensi PHR (Tabungan, Kartu Kredit, Payroll).' : 'Rencana kredit segmen SBP yang dikelola <b>PRM / ARM</b> — nominal pengajuan, net baki debet & rencana booking W1–W5.', actions });
    const izin = App.segPipeline();
    if (izin.length > 1) h += `<nav class="subnav pipe-nav" aria-label="Sub halaman pipeline">${izin.map((g) => {
      const n = D ? D.rows.filter((r) => r.seg === g).length : 0;
      return `<a href="#/pipeline?seg=${g}" class="${seg === g ? 'on' : ''}">${ic(g === 'SME' ? 'building' : 'store', 16)}<span>Pipeline ${g}</span>${D ? `<em>${U.num(n)}</em>` : ''}</a>`;
    }).join('')}</nav>`;
    if (!D) return h + `<div class="card pad">${PIPE.galat ? `<div class="alert alert-neg">${ic('alertc', 16)}<div>${esc(PIPE.galat)}</div></div>` : '<span class="spin"></span> Memuat pipeline…'}</div>`;
    const L = this.rows(seg), R = this.ringkas(seg, L);
    const opsiRm = (D.opsi.rm[seg] || []);
    const periodes = Array.from(new Set(D.rows.filter((r) => r.seg === seg).map((r) => r.per).concat([D.periode]))).filter(Boolean).sort().reverse();
    // --- mini dashboard
    const kartu = (icon, c, label, v, sub) => `<div class="card pipe-k" style="--c:${c}"><span class="pipe-ki">${ic(icon, 20)}</span><div><span class="pipe-kl">${label}</span><b class="pipe-kv tnum">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
    if (seg === 'SME') this.rkPemilik();
    if (seg === 'SME' && !PIPE.rkLama) h += this.rkHtml();              // v1.26: mini dashboard SME baru
    else h += `<section class="pipe-dash">
      ${kartu('kanban', '#7C3AED', 'Jumlah pipeline', U.num(R.n), `${U.num(R.baru)} baru • ${U.num(R.n - R.baru)} tambahan`)}
      ${kartu('wallet', '#DB2777', 'Total nominal pipeline', U.rpJ(R.nom), seg === 'SME' ? 'Σ Rencana Pencairan' : 'Σ Nominal Pengajuan')}
      ${kartu(seg === 'SME' ? 'up' : 'zap', '#0EA5E9', seg === 'SME' ? 'Total maks. menjadi' : 'Total net baki debet', U.rpJ(R.net), seg === 'SME' ? 'dari maks. saat ini ' + U.rpJ(R.mk) : 'Nominal − outstanding ' + U.rpJ(R.os))}
      ${kartu('bank', '#16A34A', 'Total baki debet ' + (seg === 'SME' ? 'RM' : 'PRM/ARM'), U.rpJ(R.bd), `${U.num(R.per.length)} ${seg === 'SME' ? 'RM' : 'PRM/ARM'} • data ${D.tgl ? esc(U.tgl(D.tgl)) : 'terbaru'}`)}
    </section>`;
    // v1.22: Per RM / PRM-ARM menampilkan SEMUA nama (yang belum punya pipeline juga) — langsung terlihat siapa yang belum
    const NM = this.perNama(seg, R), lbl = seg === 'SME' ? 'RM' : 'PRM / ARM', rmF = f.rmF || '';
    if (NM.isi.length || NM.kosong.length) {
      const mx = Math.max(1, ...NM.isi.map((x) => x.nom));
      const tampil = rmF === 'ada' ? NM.isi : rmF === 'belum' ? NM.kosong : NM.isi.concat(NM.kosong);
      const tab = (v, t, n) => `<button type="button" class="chip sm${rmF === v ? ' on' : ''}" data-act="rmF" data-v="${v}" aria-pressed="${rmF === v}">${t} <b class="tnum">${U.num(n)}</b></button>`;
      const kartuRm = (x) => x.kosong
        ? `<div class="pipe-rm-i kosong"><div class="pipe-rm-h"><span class="avatar xs">${esc(U.inisial(x.nm))}</span><div><b>${esc(x.nm)}</b><small class="tnum">NPP ${esc(x.np)} • <span class="pipe-blm">Belum ada pipeline</span></small></div></div>
          <div class="pipe-bar"><i style="width:0"></i></div>
          <div class="pipe-rm-v"><span>Pipeline <b class="tnum muted">${U.rpJ(0)}</b></span><span>Baki debet <b class="tnum">${U.rpJ(x.bd)}</b> <small class="muted">${U.num(x.deb)} deb.</small></span></div></div>`
        : `<div class="pipe-rm-i"><div class="pipe-rm-h"><span class="avatar xs">${esc(U.inisial(x.nm))}</span><div><b>${esc(x.nm)}</b><small class="tnum">NPP ${esc(x.np)} • ${U.num(x.n)} pipeline</small></div></div>
          <div class="pipe-bar"><i style="width:${Math.max(3, x.nom / mx * 100)}%"></i></div>
          <div class="pipe-rm-v"><span>Pipeline <b class="tnum">${U.rpJ(x.nom)}</b></span><span>Baki debet <b class="tnum">${U.rpJ(x.bd)}</b> <small class="muted">${U.num(x.deb)} deb.</small></span></div></div>`;
      h += `<section class="card pipe-rm"><div class="card-h pad"><div><h3>${ic('users', 18, 'pink')} Per ${lbl}</h3><p>Nominal pipeline dibanding baki debet portofolio (base data tanggal terbaru) • <b class="tx">${U.num(NM.isi.length)}</b> dari <b class="tx">${U.num(NM.isi.length + NM.kosong.length)}</b> ${lbl} memiliki pipeline${f.per ? ' di ' + esc(U.periodeLabel(f.per, true)) : ''}</p></div>
        <div class="pipe-rm-f" role="group" aria-label="Saring ${lbl}">${tab('', 'Semua', NM.isi.length + NM.kosong.length)}${tab('ada', 'Ada pipeline', NM.isi.length)}${tab('belum', 'Belum ada', NM.kosong.length)}</div></div>
        ${tampil.length ? `<div class="pipe-rm-l">${tampil.map(kartuRm).join('')}</div>` : `<p class="muted pipe-rm-0">${rmF === 'belum' ? 'Semua ' + lbl + ' sudah memiliki pipeline.' : 'Belum ada ' + lbl + ' yang memiliki pipeline.'}</p>`}</section>`;
    }
    // --- filter
    h += `<div class="card fbar"><div class="row-g wrap">
      <div class="inp-ic sm">${ic('search', 16)}<input type="search" data-act="q" placeholder="Cari debitur, bidang usaha, RM…" value="${esc(f.q)}"></div>
      <label class="sel-wrap">${ic('calendar', 15)}<select class="sel plain" data-act="per"><option value="">Semua periode</option>${periodes.map((p) => `<option value="${esc(p)}" ${f.per === p ? 'selected' : ''}>${esc(U.periodeLabel(p, true))}</option>`).join('')}</select></label>
      ${opsiRm.length > 1 ? `<label class="sel-wrap">${ic('user', 15)}<select class="sel plain" data-act="np"><option value="">Semua ${seg === 'SME' ? 'RM' : 'PRM/ARM'}</option>${opsiRm.map((u) => `<option value="${esc(u.npp)}" ${f.np === u.npp ? 'selected' : ''}>${esc(u.nama)}</option>`).join('')}</select></label>` : ''}
      <span class="sp"></span><span class="muted">${ic('shield', 14)} Cakupan: <b class="tx">${esc({ semua: 'semua pipeline', SME: 'pipeline SME', SBP: 'pipeline SBP', bawahan: 'Anda & bawahan', sendiri: 'atas nama Anda' }[D.cakupan] || D.cakupan)}</b></span></div></div>`;
    h += `<section class="card tbl-card" id="pipeTbl">${this.tabel(seg, L)}</section>`;
    if (seg === 'SME' && D.v124) h += `<div id="pipeLain">${this.lain()}</div>`;     // v1.24: Prospek, rencana & jatuh tempo
    return h;
  },
  /** v1.24 (SME): Daftar Prospek, Rencana Optimalisasi, Pencairan Eksisting, Rencana Penurunan/Pelunasan, Jatuh Tempo. */
  lain() {
    const { esc, ic } = U;
    const D = PIPE.data, per = this.f().per || D.periode;
    let h = `<section class="card tbl-card" id="pipePros">${this.tabel('SME', this.prospekRows(), 'prospek')}</section>`;
    const rp = (v) => `<td class="num tnum b">${U.rpJ(v)}</td>`;
    const tx = (v, cls) => `<td class="${cls || ''}">${v ? esc(v) : '<span class="muted">—</span>'}</td>`;
    const rmC = (x) => `<td><div class="pipe-nm"><b>${esc(x.rm || x.np || '—')}</b><small class="muted tnum">${x.np ? 'NPP ' + esc(x.np) + ' • ' : ''}${esc(U.periodeLabel(x.per))}</small></div></td>`;
    const aksi = (x) => x._sync ? '<td class="c"><span class="pipe-syn" title="Menyimpan…"><span class="spin"></span></span></td>'
      : `<td class="c"><div class="acts"><button class="btn-icon sm" data-act="rcEdit" data-id="${esc(x.id)}" title="Ubah">${ic('edit', 15)}</button><button class="btn-icon sm" data-act="rcHapus" data-id="${esc(x.id)}" title="Hapus">${ic('trash', 15)}</button></div></td>`;
    const kartu = (j, judul, icon, warna, head, baris, nKol) => {
      const L = this.rcRows(j), tot = L.reduce((t, x) => t + (Number(x.nom) || 0), 0);
      return `<section class="card tbl-card pipe-rc" id="pipeRc-${j}" style="--c:${warna}"><div class="card-h pad"><div><h3><span class="pipe-rc-ic">${ic(icon, 16)}</span> ${esc(judul)}</h3><p>${U.num(L.length)} debitur • total <b class="tx tnum">${U.rpJ(tot)}</b></p></div>
        <button class="btn btn-sm btn-secondary" data-act="tambahJ" data-j="${j}">${ic('plus', 14)} Tambah</button></div>
        ${L.length ? `<div class="tbl-wrap"><table class="tbl tbl-pipe pipe-rc-t"><thead><tr><th class="c">No</th>${head}<th class="c">Aksi</th></tr></thead><tbody>
          ${L.map((x, i) => `<tr class="${x._sync ? 'pipe-sync' : ''}"><td class="c muted">${i + 1}</td>${baris(x)}${aksi(x)}</tr>`).join('')}
          <tr class="tot"><td></td><td><b>Total</b></td>${'<td></td>'.repeat(nKol - 2)}<td class="num tnum"><b>${U.rpJ(tot)}</b></td>${'<td></td>'.repeat(head.split('</th>').length - nKol)}</tr></tbody></table></div>`
        : `<p class="muted pipe-rc-0">Belum ada data${this.f().per || this.f().np || this.f().q ? ' sesuai filter' : ''}. Klik <b>Tambah</b> untuk mengisi.</p>`}</section>`;
    };
    const nmDeb = (x) => `<td class="stick"><div class="pipe-nm"><b>${esc(x.nm)}</b>${x.pr ? `<small class="muted">${esc(x.pr)}</small>` : ''}</div></td>`;
    h += kartu('opt', 'Rencana Optimalisasi', 'sliders', '#0EA5E9', '<th class="stick-h">Nama Debitur</th><th>Rekening Pinjaman</th><th>Nama RM</th><th class="num">Nominal</th>',
      (x) => `${nmDeb(x)}${tx(x.rek, 'tnum nw')}${rmC(x)}${rp(x.nom)}`, 4);
    h += kartu('cair', 'Pencairan Eksisting', 'arrowup', '#16A34A', '<th class="stick-h">Nama Debitur</th><th>Jenis Pencairan</th><th>Nama RM</th><th class="num">Nominal</th>',
      (x) => `${nmDeb(x)}${tx(x.jp)}${rmC(x)}${rp(x.nom)}`, 4);
    h += kartu('turun', 'Rencana Penurunan/Pelunasan', 'downtrend', '#E11D48', '<th class="stick-h">Nama Debitur</th><th>Rekening Pinjaman</th><th>Nama RM</th><th class="num">Nominal</th><th>Keterangan</th>',
      (x) => `${nmDeb(x)}${tx(x.rek, 'tnum nw')}${rmC(x)}${rp(x.nom)}${tx(x.ket)}`, 4);
    h += `<section class="card tbl-card pipe-rc pipe-jt" id="pipeJt" style="--c:#B45309">${this.jtHtml(per)}</section>`;
    return h;
  },
  /** Daftar Debitur Jatuh Tempo bulan terpilih (base data terbaru) + progress yang bisa diketik langsung. */
  jtHtml() {
    const { esc, ic } = U;
    const b = this.jtBulan(), D = PIPE.data;
    const judul = `<div class="card-h pad"><div><h3><span class="pipe-rc-ic">${ic('hourglass', 16)}</span> Daftar Debitur Jatuh Tempo — ${esc(U.periodeLabel(b, true))}</h3>`;
    if (!PIPE.deb) return judul + `<p>${PIPE.debGalat ? esc(PIPE.debGalat) : 'Memuat base data terbaru…'}</p></div></div>${PIPE.debGalat ? '' : '<p class="muted pipe-rc-0"><span class="spin"></span> Memuat debitur jatuh tempo…</p>'}`;
    const L = this.jtRows(), tot = L.reduce((t, x) => t + x[6], 0), jtp = (D && D.jtp) || {};
    return judul + `<p>${U.num(L.length)} debitur • baki debet <b class="tx tnum">${U.rpJ(tot)}</b> • base data ${PIPE.deb.tgl ? esc(U.tgl(PIPE.deb.tgl)) : 'terbaru'}</p></div></div>
      ${L.length ? `<div class="tbl-wrap"><table class="tbl tbl-pipe pipe-rc-t"><thead><tr><th class="c">No</th><th class="stick-h">Nama Debitur</th><th class="c">Jenis Kredit</th><th class="num">Nominal</th><th class="c">Tanggal Jatuh Tempo</th><th>Nama RM</th><th class="pipe-jtc">Progress</th></tr></thead><tbody>
        ${L.map((x, i) => { const p = jtp[b + '|' + (x[1] || x[0])]; return `<tr><td class="c muted">${i + 1}</td><td class="stick"><div class="pipe-nm"><b>${esc(x[2])}</b><small class="muted tnum">${esc(x[1] || '—')}</small></div></td>
          <td class="c">${UI.prod(x[5])}</td><td class="num tnum b">${U.rpJ(x[6])}</td><td class="c tnum nw"><span class="pipe-jtd">${esc(U.tgl2(x[7]))}</span></td>
          <td><div class="pipe-nm"><b>${esc(x[4])}</b>${/^\d{5}$/.test(x[3]) ? `<small class="muted tnum">NPP ${esc(x[3])}</small>` : ''}</div></td>
          <td class="pipe-jtc"><div class="pipe-jtp-w"><input class="inp sm pipe-jtp" data-rek="${esc(x[1] || x[0])}" data-per="${esc(b)}" maxlength="200" value="${esc(p ? p.pg : '')}" placeholder="mis. Perpanjang" aria-label="Progress ${esc(x[2])}"><i class="pipe-jtp-s" aria-hidden="true"></i></div>${p && p.oleh ? `<small class="muted">${esc(p.oleh)}${p.t ? ' • ' + esc(U.tglJam(p.t)) : ''}</small>` : ''}</td></tr>`; }).join('')}
        <tr class="tot"><td></td><td><b>Total</b></td><td></td><td class="num tnum"><b>${U.rpJ(tot)}</b></td><td colspan="3"></td></tr></tbody></table></div>`
      : `<p class="muted pipe-rc-0">Tidak ada debitur SME yang jatuh tempo di ${esc(U.periodeLabel(b, true))}${this.f().np || this.f().q ? ' (sesuai filter)' : ''}.</p>`}`;
  },
  /** Muat debitur SME base data terbaru (sekali per sesi data; dipakai pilihan debitur & jatuh tempo). */
  async muatDeb(paksa) {
    if (PIPE.debMuat) return PIPE.debMuat;
    if (PIPE.deb && !paksa) return PIPE.deb;
    PIPE.debMuat = Api.call('pipeline.sme', {}).then((r) => {
      PIPE.debMuat = null;
      if (r.success) { PIPE.deb = r.data; PIPE.debGalat = ''; } else PIPE.debGalat = r.message || 'Base data terbaru belum dapat dimuat.';
      const el = document.getElementById('pipeJt');
      if (el && App.halaman === 'pipeline') el.innerHTML = this.jtHtml();
      return PIPE.deb;
    }, () => { PIPE.debMuat = null; PIPE.debGalat = 'Base data terbaru belum dapat dimuat.'; return null; });
    return PIPE.debMuat;
  },
  /** Gambar ulang semua daftar (tanpa render ulang halaman) — dipakai pencarian & aksi massal. */
  isiDaftar() {
    const seg = this.seg(), t = document.getElementById('pipeTbl'), l = document.getElementById('pipeLain');
    if (t) t.innerHTML = this.tabel(seg, this.rows(seg));
    if (l && seg === 'SME') l.innerHTML = this.lain();
  },
  tabel(seg, L, jenis) {
    const { esc, ic } = U;
    jenis = jenis || 'pipeline';
    const pros = jenis === 'prospek', lbl = pros ? 'prospek' : 'pipeline', v124 = !!(PIPE.data && PIPE.data.v124);
    const judul = `<h3>${ic(pros ? 'target' : 'list', 18, 'pink')} ${pros ? 'Daftar Prospek' : 'Daftar Pipeline'} ${esc(seg)}</h3>`;
    const tbTambah = `<button class="btn btn-sm btn-secondary" data-act="tambahJ" data-j="${jenis}">${ic('plus', 14)} Tambah</button>`;   // v1.25: + Daftar Pipeline
    if (!L.length) {
      return `<div class="card-h pad"><div>${judul}<p>0 ${lbl}</p></div>${tbTambah}</div><p class="muted pipe-rc-0">Belum ada ${lbl}${this.f().per || this.f().np || this.f().q ? ' sesuai filter' : ''}. Klik <b>Tambah</b> untuk ${pros ? 'mencatat calon debitur' : 'mencatat rencana kredit ' + esc(seg)}.</p>`;
    }
    // v1.24: centang banyak → update progress / hapus sekaligus
    const P = PIPE.pilih[jenis], ada = new Set(L.map((r) => r.id));
    [...P].forEach((id) => { if (!ada.has(id)) P.delete(id); });
    const semua = L.length > 0 && L.every((r) => P.has(r.id));
    const cb = (r) => v124 ? `<td class="c pipe-cb"><input type="checkbox" data-act="pilih" data-j="${jenis}" data-id="${esc(r.id)}" ${P.has(r.id) ? 'checked' : ''} ${r._sync ? 'disabled' : ''} aria-label="Pilih ${esc(r.nm)}"></td>` : '';
    const cbH = v124 ? `<th class="c pipe-cb"><input type="checkbox" data-act="pilihSemua" data-j="${jenis}" ${semua ? 'checked' : ''} aria-label="Pilih semua ${lbl}"></th>` : '';
    const pgC = (r) => v124 ? `<td class="c">${this.pgPill(r.pg)}</td>` : '';
    const pgH = v124 ? '<th class="c">Progress</th>' : '';
    const rp = (v) => `<td class="num tnum">${v ? U.rpJ(v) : '<span class="muted">—</span>'}</td>`;
    const tx = (v, cls) => `<td class="${cls || ''}">${v ? esc(v) : '<span class="muted">—</span>'}</td>`;
    const sifat = (v) => `<td class="c"><span class="pill ${v === 'Baru' ? 'pill-pos' : 'pill-info'}">${esc(v)}</span></td>`;
    const aksi = (r) => r._sync ? '<td class="c"><span class="pipe-syn" title="Menyimpan…"><span class="spin"></span></span></td>'   // v1.25: sedang disimpan di latar
      : `<td class="c"><div class="acts"><button class="btn-icon sm" data-act="edit" data-j="${jenis}" data-id="${esc(r.id)}" title="Ubah">${ic('edit', 15)}</button><button class="btn-icon sm" data-act="hapus" data-j="${jenis}" data-id="${esc(r.id)}" title="Hapus">${ic('trash', 15)}</button></div></td>`;
    const namaDeb = (r) => `<td class="stick"><div class="pipe-nm"><b>${esc(r.nm)}</b><small class="muted">${esc(r.bu || '—')}</small></div></td>`;
    const rmC = (r) => `<td><div class="pipe-nm"><b>${esc(r.rm || r.np)}</b><small class="muted tnum">NPP ${esc(r.np)} • ${esc(U.periodeLabel(r.per))}</small></div></td>`;
    const tr = (r, isi) => `<tr class="${P.has(r.id) ? 'row-sel' : ''}${r._sync ? ' pipe-sync' : ''}">${isi}</tr>`;
    let head, body;
    if (seg === 'SME') {
      head = `${cbH}<th class="c">No</th><th class="stick-h">Nama Debitur / Bidang Usaha</th><th>Nama RM</th><th class="c">Sifat</th>${pgH}<th>Jenis Kredit</th><th class="num">Maks Kredit Saat Ini</th><th class="num">Maks. Menjadi</th><th class="num">Rencana Pencairan</th><th>Spoke</th>${[1, 2, 3, 4, 5].map((w) => `<th class="pipe-w">W${w}</th>`).join('')}<th>PHR Tabungan</th><th>PHR Kartu Kredit</th><th>PHR Payroll</th><th class="c">Aksi</th>`;
      body = L.map((r, i) => tr(r, `${cb(r)}<td class="c muted">${i + 1}</td>${namaDeb(r)}${rmC(r)}${sifat(r.sf)}${pgC(r)}${tx(r.jk)}${rp(r.mk)}${rp(r.mm)}<td class="num tnum b pink">${U.rpJ(r.rc)}</td>${tx(r.sp, 'nw')}
        ${[1, 2, 3, 4, 5].map((w) => `<td class="pipe-w">${r['w' + w] ? `<span class="pipe-wt">${esc(r['w' + w])}</span>` : '<span class="muted">—</span>'}</td>`).join('')}${tx(r.pt)}${tx(r.pk)}${tx(r.pp)}${aksi(r)}`)).join('');
    } else {
      head = `${cbH}<th class="c">No</th><th class="stick-h">Nama Debitur / Bidang Usaha</th><th>Nama PRM/ARM</th><th class="c">Sifat</th>${pgH}<th>Jenis Kredit</th><th class="c">Fasilitas</th><th class="num">Outstanding Saat Ini</th><th class="num">Nominal Pengajuan</th><th class="num">Net Baki Debet</th><th>Kewenangan</th><th class="c">Rencana Booking</th><th class="c">Aksi</th>`;
      body = L.map((r, i) => tr(r, `${cb(r)}<td class="c muted">${i + 1}</td>${namaDeb(r)}${rmC(r)}${sifat(r.sf)}${pgC(r)}<td>${UI.prod(r.jk)}</td><td class="c"><span class="tag">${esc(r.fk)}</span></td>${rp(r.sf === 'Tambahan' ? r.os : 0)}<td class="num tnum b">${U.rpJ(r.nom)}</td><td class="num tnum b pink">${U.rpJ(r.net)}</td>${tx(r.kw)}<td class="c"><span class="pipe-wk">${esc(r.rb)}</span></td>${aksi(r)}`)).join('');
    }
    const R = this.ringkas(seg, L), x0 = v124 ? '<td></td>' : '', x1 = v124 ? '<td></td>' : '';
    const foot = seg === 'SME'
      ? `<tr class="tot">${x0}<td></td><td><b>Total</b></td><td></td><td></td>${x1}<td></td><td class="num tnum"><b>${U.rpJ(R.mk)}</b></td><td class="num tnum"><b>${U.rpJ(R.net)}</b></td><td class="num tnum"><b>${U.rpJ(R.nom)}</b></td><td colspan="10"></td></tr>`
      : `<tr class="tot">${x0}<td></td><td><b>Total</b></td><td></td><td></td>${x1}<td></td><td></td><td class="num tnum"><b>${U.rpJ(R.os)}</b></td><td class="num tnum"><b>${U.rpJ(R.nom)}</b></td><td class="num tnum"><b>${U.rpJ(R.net)}</b></td><td colspan="3"></td></tr>`;
    // bilah aksi massal: 4 tahap progress berwarna + hapus
    const n = P.size;
    const bulk = v124 ? `<div class="bbar pipe-bulk${n ? ' on' : ''}">
        <span class="pipe-bulk-n">${n ? `<b class="tnum">${U.num(n)}</b> ${lbl} dipilih` : `${ic('check', 14)} Centang ${lbl} untuk update progress / hapus sekaligus`}</span>
        <span class="pipe-bulk-pg">${Object.keys(PIPE.PG).map((k) => `<button type="button" class="pipe-pgb" data-act="massPg" data-j="${jenis}" data-pg="${esc(k)}" style="--c:${PIPE.PG[k][0]}" ${n ? '' : 'disabled'}>${ic(PIPE.PG[k][1], 14)}${esc(k)}</button>`).join('')}</span>
        <span class="sp"></span>
        ${n ? `<button type="button" class="btn-link sm" data-act="pilihBatal" data-j="${jenis}">Batal pilih</button>` : ''}
        <button type="button" class="btn btn-sm btn-danger-soft" data-act="massHapus" data-j="${jenis}" ${n ? '' : 'disabled'}>${ic('trash', 14)} Hapus${n ? ' (' + U.num(n) + ')' : ''}</button></div>` : '';
    return `<div class="card-h pad"><div>${judul}<p>${U.num(L.length)} ${lbl} • nominal dalam Juta (Jt) / Miliar (M)</p></div>${tbTambah}</div>
      ${bulk}<div class="tbl-wrap"><table class="tbl tbl-pipe"><thead><tr>${head}</tr></thead><tbody>${body}${foot}</tbody></table></div>`;
  },
  // ---------------------------------------------------------------- v1.26: mini dashboard Pipeline SME
  /** Muat ringkasan SME (angka = Movement menu Performance) — di latar, tidak menahan halaman. */
  /** Ringkasan milik pengguna lain (ganti akun tanpa muat ulang halaman) → dibuang. */
  rkPemilik() {
    const u = (S.me && S.me.npp) || '';
    if (PIPE.rkU !== u) { PIPE.rk = null; PIPE.rkT = 0; PIPE.rkGalat = ''; PIPE.rkLama = false; PIPE.rkU = u; }
    return u;
  },
  muatRk() {
    if (PIPE.rkMuat) return PIPE.rkMuat;
    const ep = PIPE.ep, u = this.rkPemilik();
    PIPE.rkMuat = Api.call('pipeline.ringkas', {}).then((r) => {
      PIPE.rkMuat = null;
      if (u !== ((S.me && S.me.npp) || '')) return r;                     // pengguna sudah berganti
      if (r.success) {
        const lama = PIPE.rk;                                                // target yang masih disimpan di latar tetap tampil
        if (lama && lama.target && r.data.target) ['prop', 'fy'].forEach((j) => { const x = lama.target[j]; if (x && x._sync) r.data.target[j] = x; });
        PIPE.rk = r.data; PIPE.rkT = Date.now(); PIPE.rkGalat = '';
      } else if (r.code === 'UNKNOWN') PIPE.rkLama = true;                 // backend lama → kartu lama tetap dipakai
      else PIPE.rkGalat = r.message || 'Ringkasan gagal dimuat.';
      if (r.success && ep !== PIPE.ep) { PIPE.rkT = 0; this.rkBasi(); }    // ada tulis selama memuat → segarkan lagi
      if (PIPE.rkLama) { if (App.halaman === 'pipeline') App.render({ tetap: true }); } else this.gambarRk();
      return r;
    }, () => { PIPE.rkMuat = null; PIPE.rkGalat = 'Koneksi terputus.'; this.gambarRk(); });
    return PIPE.rkMuat;
  },
  /** Data pipeline / rencana / angsuran berubah → ringkasan disegarkan di latar (digabung bila beruntun). */
  rkBasi() {
    PIPE.rkT = 0;
    clearTimeout(PIPE.rkTm);
    PIPE.rkTm = setTimeout(() => { if (App.halaman === 'pipeline' && this.seg() === 'SME' && !PIPE.rkLama) this.muatRk(); }, 450);
  },
  /** Gambar ulang hanya kartu ringkasan (tanpa menggambar ulang seluruh halaman). */
  gambarRk() {
    const el = document.getElementById('pipeRk');
    if (!el || App.halaman !== 'pipeline' || this.seg() !== 'SME') return;
    const t = document.createElement('div'); t.innerHTML = this.rkHtml();
    el.replaceWith(t.firstElementChild);
  },
  rkHtml() {
    const { esc, ic } = U, R = PIPE.rk;
    const lb = (p) => (typeof perfLbl === 'function' ? perfLbl(p) : String(p || ''));
    const tg = (t) => (typeof perfTgl === 'function' ? perfTgl(t) : String(t || ''));
    const muat = !!PIPE.rkMuat;
    const segar = `<button type="button" class="btn-icon sm prk-rf" data-act="rkSegar" title="Segarkan ringkasan" aria-label="Segarkan ringkasan">${muat ? '<span class="spin sm"></span>' : ic('refresh', 15)}</button>`;
    if (!R) {
      return `<section class="card prk" id="pipeRk" aria-busy="${PIPE.rkGalat ? 'false' : 'true'}"><div class="prk-h"><div class="prk-t"><span class="prk-ti">${ic('dashboard', 18)}</span><div><h3>Ringkasan Pipeline SME</h3><p>${PIPE.rkGalat ? `<span class="neg">${esc(PIPE.rkGalat)}</span>` : 'Menghitung dari menu Pipeline & Performance…'}</p></div></div>${segar}</div>
        <div class="prk-g">${'<div class="prk-s prk-sk"><i></i><i></i><i></i></div>'.repeat(7)}${'<div class="prk-b prk-sk"><i></i><i></i><i></i></div>'.repeat(4)}</div></section>`;
    }
    const rp = (v) => `<span title="${esc(U.rp(v))}">${U.rpJ(v)}</span>`;
    const st = (icon, c, label, v, sub, cls) => `<div class="prk-s${cls ? ' ' + cls : ''}" style="--c:${c}"><div class="prk-sh"><span class="prk-si">${ic(icon, 15)}</span><span class="prk-sl">${label}</span></div><b class="prk-sv tnum">${v}</b><small>${sub}</small></div>`;
    const arah = (v) => `<span class="prk-ar">${v > 0 ? '▲' : v < 0 ? '▼' : '•'}</span>`;
    const kls = (v) => (v > 0 ? 'pos' : v < 0 ? 'neg' : '');
    let h = `<section class="card prk${R.target ? '' : ' prk-rm'}" id="pipeRk">
      <div class="prk-h"><div class="prk-t"><span class="prk-ti">${ic('dashboard', 18)}</span><div><h3>Ringkasan Pipeline SME <em>${esc(lb(R.per))}</em></h3>
        <p>${R.semua ? `Semua RM SME • <b class="tnum">${U.num(R.nRm)}</b> RM` : esc(R.nama || 'Data Anda')} • posisi data <b>${esc(tg(R.tgl))}</b></p></div></div>${segar}</div>
      <div class="prk-g">`;
    h += st('kanban', '#7C3AED', 'Jumlah Pipeline', U.num(R.n), `${U.num(R.nRmPipe)} RM berpipeline`);
    h += st('wallet', '#DB2777', 'Total Nominal Pipeline', rp(R.nom), 'Σ Rencana Pencairan');
    h += st('sliders', '#0EA5E9', 'Total Optimalisasi', rp(R.opt), `${U.num(R.optN)} debitur`);
    h += st('arrowup', '#16A34A', 'Total Pencairan Eksisting', rp(R.cair), `${U.num(R.cairN)} debitur`);
    h += st('coins', '#D97706', 'Total Angsuran', rp(R.an), 'Isian menu Performance');
    h += st('downtrend', '#E11D48', 'Total Penurunan/<wbr>Pelunasan/<wbr>HB', rp(R.turun), `${U.num(R.turunN)} debitur`);
    h += st('bank', '#0F766E', 'Total Baki Debet', rp(R.kini), `${R.semua ? 'Semua RM SME' : 'Portofolio Anda'} • ${esc(tg(R.tgl))}`, 'prk-bd');
    // --- sorotan: Proyeksi BD, YTD, Target
    const sel = R.proy - R.dasarBd;
    h += `<div class="prk-b prk-hero"><div class="prk-bh"><span class="prk-bl">${ic('spark', 15)} Proyeksi Baki Debet</span><em>Akhir ${esc(lb(R.per))}</em></div>
      <b class="prk-bv tnum" title="${esc(U.rp(R.proy))}">${U.rpJ(R.proy)}</b>
      <div class="prk-gap"><span class="prk-chip">${arah(sel)} ${U.rpJ(Math.abs(sel))} <small>vs ${esc(R.dasar && R.dasar.kini ? 'BD terkini' : lb(R.dasar ? R.dasar.p : ''))}</small></span></div></div>`;
    if (R.ytd === null || R.ytd === undefined) {
      h += `<div class="prk-b prk-ytd"><div class="prk-bh"><span class="prk-bl">${ic('up', 15)} Year To Date ${esc(R.tahun)}</span></div><b class="prk-bv muted">—</b><small class="muted">Posisi ${esc(lb(R.dec.p))} belum tersedia.</small></div>`;
    } else {
      const pct = R.dec.v ? R.ytd / R.dec.v * 100 : null;
      h += `<div class="prk-b prk-ytd ${kls(R.ytd)}"><div class="prk-bh"><span class="prk-bl">${ic(R.ytd < 0 ? 'downtrend' : 'up', 15)} Year To Date ${esc(R.tahun)}</span>${pct === null ? '' : `<span class="prk-pill ${kls(R.ytd)}">${R.ytd >= 0 ? '+' : '−'}${U.dec(Math.abs(pct), 1)}%</span>`}</div>
        <b class="prk-bv tnum ${kls(R.ytd)}" title="${esc(U.rp(R.ytd))}">${arah(R.ytd)} ${U.rpJ(Math.abs(R.ytd))}</b>
        <small>vs ${esc(lb(R.dec.p))} <b class="tnum">${U.rpJ(R.dec.v)}</b></small></div>`;
    }
    if (R.target) {
      const tgt = (j, judul, icon) => {
        const x = R.target[j];
        const ed = R.boleh ? `<button type="button" class="btn-icon sm prk-ed" data-act="rkTarget" data-j="${j}" title="${x ? 'Ubah' : 'Isi'} ${esc(judul)}" aria-label="${x ? 'Ubah' : 'Isi'} ${esc(judul)}">${ic('edit', 14)}</button>` : '';
        if (!x) return `<div class="prk-b prk-tg prk-tg0"><div class="prk-bh"><span class="prk-bl">${ic(icon, 15)} ${esc(judul)}</span>${ed}</div><b class="prk-bv muted">Belum diisi</b>
          <small>${R.boleh ? `<button type="button" class="btn-link" data-act="rkTarget" data-j="${j}">+ Isi target</button>` : 'Diisi oleh Business Banking Manager'}</small></div>`;
        const pct = R.proy / x.v * 100, gap = R.proy - x.v, w = Math.max(0, Math.min(100, pct));
        return `<div class="prk-b prk-tg${x._sync ? ' prk-sync' : ''}${pct >= 100 ? ' capai' : ''}"><div class="prk-bh"><span class="prk-bl">${ic(icon, 15)} ${esc(judul)}</span>${x._sync ? '<span class="spin sm"></span>' : ed}</div>
          <b class="prk-bv tnum" title="${esc(U.rp(x.v))}">${U.rpJ(x.v)}</b>
          <div class="prk-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${w.toFixed(0)}" aria-label="Persen tercapai ${esc(judul)}"><i style="width:${w.toFixed(1)}%"></i></div>
          <div class="prk-gap"><span class="prk-pct ${pct >= 100 ? 'pos' : ''}"><b class="tnum">${U.dec(pct, 1)}%</b> tercapai</span><span class="prk-d ${kls(gap)}" title="${esc(U.rp(gap))}">${arah(gap)} ${U.rpJ(Math.abs(gap))} <small>gap</small></span></div></div>`;
      };
      h += tgt('prop', 'Target Proporsional ' + lb(R.per), 'target');
      h += tgt('fy', 'Target Full Year ' + R.tahun, 'flag');
    }
    return h + '</div></section>';
  },
  /** v1.26: isi / ubah Target Proporsional (bulan berjalan) atau Target Full Year — hanya Business Banking Manager. */
  formTarget(j, draf) {
    const R = PIPE.rk, { esc, ic } = U;
    if (!R || !R.boleh || !R.target || (j !== 'prop' && j !== 'fy')) return;
    const lb = (p) => (typeof perfLbl === 'function' ? perfLbl(p) : String(p || ''));
    const judul = j === 'prop' ? 'Target Proporsional ' + lb(R.per) : 'Target Full Year ' + R.tahun, per = j === 'prop' ? R.per : R.tahun;
    const x = R.target[j], v0 = draf !== undefined ? draf : x ? x.v : 0;
    const m = U.modal({
      title: judul, size: 'sm', cls: 'prk-modal',
      body: `<label class="fld"><span>${esc(judul)}</span><div class="inp-ic rp-in"><span class="rp-pre">Rp.</span><input id="tgV" inputmode="numeric" autocomplete="off" value="${v0 ? U.num(v0) : ''}" placeholder="0"></div><small class="muted tnum" id="tgH">${v0 ? esc(U.rpJ(v0)) : 'Ketik nominal target dalam Rupiah.'}</small></label>
        ${x && x.oleh ? `<p class="muted prk-m-o">${ic('clock', 13)} Terakhir diisi ${esc(x.oleh)}${x.t ? ' • ' + esc(U.tglJam(x.t)) : ''}</p>` : ''}`,
      footer: `${x ? `<button class="btn btn-ghost prk-hapus" data-x="h">${ic('trash', 15)} Hapus</button>` : ''}<span class="sp"></span><button class="btn btn-ghost" data-x="0">Batal</button><button class="btn btn-primary" data-x="1">${ic('check', 16)} Simpan</button>`
    });
    const inp = m.el.querySelector('#tgV');
    inp.oninput = () => { const n = this.angka(inp.value); inp.value = n ? U.num(n) : ''; m.el.querySelector('#tgH').textContent = n ? U.rpJ(n) : 'Ketik nominal target dalam Rupiah.'; };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); m.el.querySelector('[data-x="1"]').click(); } };
    m.el.querySelector('[data-x="0"]').onclick = m.close;
    const kirim = (nilai) => {
      // optimistis: kartu langsung berubah, server menyimpan di latar; gagal → kembali + formulir dibuka lagi
      m.close();
      const T = PIPE.rk.target, lama = T[j];
      T[j] = nilai ? { v: nilai, t: Date.now(), oleh: (S.me && S.me.nama) || '', _sync: true } : null;
      this.gambarRk();
      Api.call('pipeline.target', { jenis: j, per, v: nilai || null }).then((r) => {
        const T2 = PIPE.rk && PIPE.rk.target;
        if (r.success) { if (T2) T2[j] = r.data.x; U.toast(r.message, 'ok', 2400); }
        else { if (T2) T2[j] = lama; U.toast(r.message, 'err', 6000); }
        this.gambarRk();
        if (!r.success && r.code !== 'FORBIDDEN') this.formTarget(j, nilai);
      });
    };
    m.el.querySelector('[data-x="1"]').onclick = () => {
      const n = this.angka(inp.value);
      if (!(n > 0)) { U.toast('Isi nominal target (lebih dari 0).', 'warn'); inp.focus(); return; }
      kirim(n);
    };
    const bh = m.el.querySelector('[data-x="h"]');
    if (bh) bh.onclick = async () => {
      m.close();
      if (await U.konfirmasi({ title: 'Hapus ' + judul + '?', body: 'Kartu target kembali "Belum diisi" sampai diisi lagi.', ok: 'Hapus', bahaya: true })) kirim(0);
    };
  },
  async mount(root) {
    pasangAksi(root, this);
    if (!root._pipeJt) {                                                  // v1.24: progress jatuh tempo — simpan saat keluar kotak / Enter
      root._pipeJt = true;
      root.addEventListener('change', (e) => { const el = e.target; if (el && el.classList && el.classList.contains('pipe-jtp') && App.halaman === 'pipeline') Pages.pipeline.simpanJt(el); });
      root.addEventListener('keydown', (e) => { const el = e.target; if (e.key === 'Enter' && el && el.classList && el.classList.contains('pipe-jtp')) { e.preventDefault(); el.blur(); } });
    }
    if (PIPE.data && PIPE.data.v124 && this.seg() === 'SME' && !PIPE.deb && !PIPE.debMuat) this.muatDeb();
    if (this.seg() === 'SME' && !PIPE.rkLama && (!PIPE.rk || Date.now() - PIPE.rkT > 60000)) this.muatRk();   // v1.26: sejajar dengan daftar
    if ((!PIPE.data || Date.now() - PIPE.t > 60000) && !PIPE.muat) await this.muatData();     // segarkan bila > 1 menit
  },
  /** v1.24: simpan progress 1 debitur jatuh tempo (tanpa memuat ulang halaman). */
  async simpanJt(el) {
    const D = PIPE.data, k = el.dataset.per + '|' + el.dataset.rek, lama = (D.jtp && D.jtp[k]) || null, v = el.value.trim();
    if ((lama ? lama.pg : '') === v) return;
    const s = el.parentNode.querySelector('.pipe-jtp-s');
    if (s) { s.className = 'pipe-jtp-s jalan'; }
    PIPE.ep++;
    const r = await Api.call('pipeline.jt', { per: el.dataset.per, rek: el.dataset.rek, pg: v });
    PIPE.ep++;
    if (!r.success) { if (s) s.className = 'pipe-jtp-s gagal'; el.value = lama ? lama.pg : ''; return U.toast(r.message, 'err', 6000); }
    D.jtp = D.jtp || {};
    if (v) D.jtp[k] = { pg: v, t: r.data.t, oleh: r.data.oleh }; else delete D.jtp[k];
    if (s) { s.className = 'pipe-jtp-s ok'; setTimeout(() => { if (s.isConnected) s.className = 'pipe-jtp-s'; }, 1800); }
  },
  async muatData(ulang) {
    PIPE.muat = true;
    const ep = PIPE.ep;
    const r = await Api.call('pipeline.list', {});
    PIPE.muat = false; PIPE.t = Date.now();
    // v1.25: ada simpan / hapus selama daftar dimuat → hasilnya bisa basi; ulang sekali di latar (cache server sudah berganti versi)
    if (r.success && ep !== PIPE.ep && PIPE.data && !ulang) return this.muatData(true);
    if (r.success) {
      const lama = PIPE.data;                                               // v1.25: baris yang masih disimpan di latar tetap tampil
      if (lama) ['rows', 'prospek', 'rencana'].forEach((k) => {
        const L = r.data[k]; if (!Array.isArray(L)) return;
        (lama[k] || []).filter((x) => x._sync).forEach((x) => { const i = L.findIndex((y) => y.id === x.id); if (i > -1) L[i] = x; else L.push(x); });
      });
      PIPE.data = r.data; PIPE.galat = '';
    } else PIPE.galat = r.message;
    if (r.success && r.data.v124 && !PIPE.debMuat && this.seg() === 'SME' && (!PIPE.deb || PIPE.deb.tgl !== r.data.tgl)) this.muatDeb(true);   // v1.24: base data berganti → muat ulang
    if (App.halaman === 'pipeline') App.render({ tetap: true });
  },
  /** Angka rupiah dari input bertitik (1.500.000.000) → 1500000000. */
  angka(v) { const n = Number(String(v || '').replace(/[^\d]/g, '')); return isFinite(n) ? n : 0; },
  /** v1.11: pilihan Nama RM / PRM-ARM hanya pengguna berstatus Aktif (server sudah menyaring; daftar Pengguna di browser
   *  dipakai juga agar perubahan status oleh Super Admin langsung berlaku tanpa menunggu muat ulang). */
  rmAktif(seg) {
    const L = (PIPE.data && PIPE.data.opsi && PIPE.data.opsi.rm[seg]) || [];
    if (!Array.isArray(S.users) || !S.users.length) return L;
    const st = new Map(S.users.map((u) => [u.npp, u.status]));
    return L.filter((u) => !st.has(u.npp) || st.get(u.npp) === 'Aktif');
  },
  /**
   * Formulir tambah / ubah. v1.24: Tambah (SME) memilih jenis inputan — Pipeline, Prospek, Optimalisasi,
   * Pencairan Eksisting, Rencana Penurunan/Pelunasan — dan isian menyesuaikan jenisnya.
   */
  form(r, jenis) {
    const { esc, ic } = U;
    const D = PIPE.data, RC = ['opt', 'cair', 'turun'];
    if (r && RC.includes(r.jenis)) jenis = r.jenis;
    jenis = jenis || 'pipeline';
    const seg = RC.includes(jenis) || jenis === 'prospek' ? 'SME' : (r && r.seg) || this.seg();
    if (seg === 'SBP') jenis = 'pipeline';
    const opsiRm = this.rmAktif(seg);
    if (!opsiRm.length) return U.toast(seg === 'SME' ? 'Belum ada pengguna peran RM yang dapat dipilih.' : 'Belum ada pengguna peran PRM / ARM yang dapat dipilih.', 'warn', 6000);
    const baru = !r || !r.id, pilihJenis = baru && seg === 'SME' && !!D.v124;          // v1.25: draf (gagal simpan) = Tambah
    const r0 = r, j0 = jenis;
    const m = U.modal({
      title: (baru ? 'Tambah' : 'Ubah') + ' Pipeline ' + seg, size: 'lg', cls: 'pipe-modal',
      body: `${pilihJenis ? '<div class="pipe-jenis" id="pjSel" role="tablist" aria-label="Jenis inputan"></div>' : ''}<div id="pjIsi"></div>`,
      footer: `<button class="btn btn-ghost" data-x="0">Batal</button><button class="btn btn-primary" data-x="1">${ic('check', 16)} Simpan pipeline</button>`
    });
    const $m = (s) => m.el.querySelector(s);
    $m('[data-x="0"]').onclick = m.close;
    const JUDUL = { pipeline: 'Pipeline ' + seg, prospek: 'Prospek SME', opt: 'Rencana Optimalisasi', cair: 'Pencairan Eksisting', turun: 'Rencana Penurunan/Pelunasan' };
    const gambar = (j) => {
      jenis = j; m.tok = (m.tok || 0) + 1;
      $m('.modal-hd h3').textContent = (baru ? 'Tambah ' : 'Ubah ') + JUDUL[j];
      if (pilihJenis) $m('#pjSel').innerHTML = PIPE.JENIS.map(([k, l, i]) => `<button type="button" role="tab" class="pipe-jn${k === j ? ' on' : ''}" data-pj="${k}" aria-selected="${k === j}">${ic(i, 15)}<span>${esc(l)}</span></button>`).join('');
      const b = $m('[data-x="1"]'); b.disabled = false;
      const rr = j === j0 ? r0 : null;                                      // isian awal hanya untuk jenis asalnya
      if (j === 'pipeline' || j === 'prospek') this.isiPipeline(m, rr, seg, j);
      else this.isiRencana(m, rr, j);
    };
    if (pilihJenis) $m('#pjSel').onclick = (e) => { const b = e.target.closest('[data-pj]'); if (b && b.dataset.pj !== jenis) gambar(b.dataset.pj); };
    gambar(jenis);
  },
  /** Isi formulir Pipeline / Prospek di dalam modal m (v1.24: dipisah dari form agar jenis inputan bisa diganti). */
  isiPipeline(m, r, seg, jenis) {
    const { esc, ic } = U;
    const D = PIPE.data, baru = !r || !r.id, pros = jenis === 'prospek';
    const opsiRm = this.rmAktif(seg);
    r = r || { seg, nm: '', bu: '', np: opsiRm.length === 1 ? opsiRm[0].npp : (opsiRm.find((u) => u.npp === S.me.npp) || {}).npp || '', sf: 'Baru', jk: '', fk: '', mk: 0, mm: 0, rc: 0, os: 0, nom: 0, net: 0, sp: '', kw: '', rb: '', per: D.periode,
      w1: '', w2: '', w3: '', w4: '', w5: '', pt: '', pk: '', pp: '', pg: '' };
    const uang = (id, v, ph) => `<div class="inp-ic rp-in"><span class="rp-pre">Rp.</span><input id="${id}" inputmode="numeric" value="${v ? U.num(v) : ''}" placeholder="${ph || '0'}" autocomplete="off"></div>`;
    const pilih = (id, L, v, kosong) => `<select id="${id}" class="sel">${kosong ? `<option value="">${kosong}</option>` : ''}${L.map((x) => { const val = Array.isArray(x) ? x[0] : x, lbl = Array.isArray(x) ? x[1] : x; return `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(lbl)}</option>`; }).join('')}</select>`;
    const spoke = (D.opsi.spoke || []).map((u) => { const l = (u.k ? u.k + ' - ' : '') + (u.n || ''); return [l, l]; });
    if (r.sp && !spoke.some((x) => x[0] === r.sp)) spoke.unshift([r.sp, r.sp]);
    const rmL = opsiRm.map((u) => [u.npp, u.nama + ' (' + u.npp + ')']);
    const umum = `<div class="form-g g2">
        <label class="fld span2"><span>Nama Debitur <b class="neg">*</b></span><input id="pNm" maxlength="100" value="${esc(r.nm)}" placeholder="mis. PT Maju Bersama" autofocus></label>
        <label class="fld"><span>Bidang Usaha</span><input id="pBu" maxlength="120" value="${esc(r.bu)}" placeholder="mis. Distributor bahan bangunan"></label>
        <label class="fld"><span>${seg === 'SME' ? 'Nama RM' : 'Nama PRM / ARM'} <b class="neg">*</b></span>${pilih('pNp', rmL, r.np, opsiRm.length > 1 ? '— Pilih —' : '')}${opsiRm.length === 1 ? '<small class="muted">Sesuai akun Anda.</small>' : ''}</label>
        <label class="fld"><span>Sifat Kredit <b class="neg">*</b></span>${pilih('pSf', ['Baru', 'Tambahan'], r.sf)}</label>
        <label class="fld"><span>Periode ${pros ? 'prospek' : 'pipeline'}</span><input id="pPer" type="month" value="${esc(r.per || D.periode)}"></label>
        ${D.v124 && !baru ? `<label class="fld"><span>Progress</span>${pilih('pPg', Object.keys(PIPE.PG), r.pg || '', '— Belum ada —')}</label>` : ''}</div>`;   // v1.25: Progress hanya saat Ubah
    const sme = `<div class="form-g g3">
        <label class="fld"><span>Jenis Kredit</span><input id="pJk" maxlength="60" value="${esc(r.jk)}" placeholder="mis. KMK RC"></label>
        <label class="fld"><span>Maks Kredit Saat Ini</span>${uang('pMk', r.mk)}</label>
        <label class="fld"><span>Maks. Menjadi</span>${uang('pMm', r.mm)}</label>
        <label class="fld"><span>Rencana Pencairan</span>${uang('pRc', r.rc)}</label>
        <label class="fld span2"><span>Spoke (unit / kantor)</span>${pilih('pSp', spoke, r.sp, '— Pilih unit —')}</label></div>
      <h5 class="dt-sub">${ic('calendar', 14)} Progress mingguan</h5>
      <div class="form-g g5 pipe-wf">${[1, 2, 3, 4, 5].map((w) => `<label class="fld"><span>W${w}</span><textarea id="pW${w}" rows="2" maxlength="300" placeholder="Progress minggu ${w}">${esc(r['w' + w])}</textarea></label>`).join('')}</div>
      <h5 class="dt-sub">${ic('spark', 14)} PHR</h5>
      <div class="form-g g3"><label class="fld"><span>PHR Tabungan</span><input id="pPt" maxlength="120" value="${esc(r.pt)}"></label><label class="fld"><span>PHR Kartu Kredit</span><input id="pPk" maxlength="120" value="${esc(r.pk)}"></label><label class="fld"><span>PHR Payroll</span><input id="pPp" maxlength="120" value="${esc(r.pp)}"></label></div>`;
    const sbp = `<div class="form-g g3">
        <label class="fld"><span>Jenis Kredit <b class="neg">*</b></span>${pilih('pJk', D.opsi.jenis, r.jk, '— Pilih —')}</label>
        <label class="fld"><span>Fasilitas Kredit <b class="neg">*</b></span>${pilih('pFk', D.opsi.fasilitas, r.fk, '— Pilih —')}</label>
        <label class="fld"><span>Kewenangan <b class="neg">*</b></span>${pilih('pKw', D.opsi.kewenangan, r.kw, '— Pilih —')}</label>
        <label class="fld" id="fOs"><span>Outstanding Saat Ini</span>${uang('pOs', r.os)}<small class="muted">Diisi bila sifat kredit Tambahan.</small></label>
        <label class="fld"><span>Nominal Pengajuan <b class="neg">*</b></span>${uang('pNom', r.nom)}</label>
        <label class="fld"><span>Net Baki Debet <small class="muted">(otomatis)</small></span><div class="pipe-net tnum" id="pNet">Rp. 0</div><small class="muted" id="pNetK"></small></label>
        <label class="fld"><span>Rencana Booking <b class="neg">*</b></span>${pilih('pRb', D.opsi.booking, r.rb, '— Pilih minggu —')}</label></div>`;
    m.el.querySelector('#pjIsi').innerHTML = umum + (seg === 'SME' ? sme : sbp);
    const $m = (s) => m.el.querySelector(s);
    const tSimpan = `${ic('check', 16)} Simpan ${pros ? 'prospek' : 'pipeline'}`;
    $m('[data-x="1"]').innerHTML = tSimpan;
    if (opsiRm.length === 1) $m('#pNp').disabled = true;
    m.el.querySelectorAll('.rp-in input').forEach((i) => { i.oninput = () => { const n = this.angka(i.value); i.value = n ? U.num(n) : ''; hitung(); }; });
    const hitung = () => {
      if (seg !== 'SBP') return;
      const tam = $m('#pSf').value === 'Tambahan';
      $m('#fOs').classList.toggle('off', !tam); $m('#pOs').disabled = !tam;
      const nom = this.angka($m('#pNom').value), os = tam ? this.angka($m('#pOs').value) : 0;
      $m('#pNet').textContent = U.rp(nom - os);
      $m('#pNet').classList.toggle('neg', nom - os < 0);
      $m('#pNetK').textContent = tam ? 'Nominal Pengajuan − Outstanding Saat Ini' : 'Kredit baru: Net = Nominal Pengajuan';
    };
    $m('#pSf').onchange = hitung; hitung();
    setTimeout(() => { const n = $m('#pNm'); if (n && m.el.isConnected) n.focus(); }, 40);
    $m('[data-x="1"]').onclick = async (ev) => {
      const b = ev.currentTarget, v = (id) => { const e = $m(id); return e ? e.value : ''; };
      const d = { id: baru ? '' : r.id, seg, nm: v('#pNm'), bu: v('#pBu'), np: v('#pNp'), sf: v('#pSf'), per: v('#pPer') };
      if ($m('#pPg')) d.pg = v('#pPg');                                    // v1.24
      if (pros) d.jenis = 'prospek';
      if (seg === 'SME') Object.assign(d, { jk: v('#pJk'), mk: this.angka(v('#pMk')), mm: this.angka(v('#pMm')), rc: this.angka(v('#pRc')), sp: v('#pSp'),
        w1: v('#pW1'), w2: v('#pW2'), w3: v('#pW3'), w4: v('#pW4'), w5: v('#pW5'), pt: v('#pPt'), pk: v('#pPk'), pp: v('#pPp') });
      else Object.assign(d, { jk: v('#pJk'), fk: v('#pFk'), kw: v('#pKw'), os: this.angka(v('#pOs')), nom: this.angka(v('#pNom')), rb: v('#pRb') });
      if (!d.nm.trim()) return U.toast('Nama Debitur wajib diisi.', 'warn');
      if (!d.np) return U.toast('Pilih ' + (seg === 'SME' ? 'RM' : 'PRM / ARM') + '.', 'warn');
      // v1.25: isian wajib dicek di browser dulu (sama dengan server) agar jendela tidak tertutup lalu terbuka lagi
      if (!d.sf) return U.toast('Sifat Kredit wajib dipilih (Baru / Tambahan).', 'warn');
      if (seg === 'SBP') {
        const w = [[!d.jk, 'Jenis Kredit wajib dipilih.'], [!d.fk, 'Fasilitas Kredit wajib dipilih (KI / KMK).'], [!(d.nom > 0), 'Nominal Pengajuan wajib diisi.'], [!d.kw, 'Kewenangan wajib dipilih.'], [!d.rb, 'Rencana Booking wajib dipilih (W1–W5).']].find((x) => x[0]);
        if (w) return U.toast(w[1], 'warn');
      }
      // v1.25 (gas-scale-turbo): formulir tertutup seketika, baris tampil / berubah langsung; server menyimpan di latar
      const rmNm = (opsiRm.find((u) => u.npp === d.np) || {}).nama || (r && r.np === d.np ? r.rm : '') || d.np;
      const lokal = Object.assign({ w1: '', w2: '', w3: '', w4: '', w5: '', pt: '', pk: '', pp: '', fk: '', kw: '', rb: '', sp: '', jk: '', pg: '' }, baru ? {} : r, d,
        { id: baru ? 'tmp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) : r.id, seg, rm: rmNm, per: d.per || D.periode, pg: d.pg !== undefined ? d.pg : (baru ? '' : r.pg || '') });
      delete lokal.jenis;
      if (seg === 'SBP') { const tam = d.sf === 'Tambahan'; lokal.os = tam ? d.os : 0; lokal.net = tam ? d.nom - lokal.os : d.nom; lokal.mk = 0; lokal.mm = 0; lokal.rc = 0; }
      else { lokal.nom = 0; lokal.os = 0; lokal.net = 0; }
      m.close();
      this.tulisOptimis(pros ? 'prospek' : 'rows', lokal, () => Api.call('pipeline.simpan', d), (res) => res.data && res.data.row,
        (res) => { U.toast(res.message, 'err', 7000); this.form(Object.assign({}, lokal, { id: baru ? '' : r.id }), jenis); }, !pros);
    };
  },
  /**
   * v1.25 (gas-scale-turbo — UI optimistis): baris langsung tampil / berubah, server menyimpan di latar (1 panggilan,
   * balasannya baris hasil tulis — daftar tidak dimuat ulang). Gagal → dikembalikan seperti semula + gagal(res).
   * key = 'rows' | 'prospek' | 'rencana'. perf = Performance ikut berubah (Pipeline & rencana SME).
   */
  async tulisOptimis(key, lokal, kirim, ambilBaris, gagal, perf) {
    PIPE.ep++;
    const D = PIPE.data, L = D[key] || (D[key] = []), i = L.findIndex((x) => x.id === lokal.id), lama = i > -1 ? L[i] : null;
    const tmp = Object.assign({}, lokal, { _sync: true });
    if (i > -1) L[i] = tmp; else L.push(tmp);
    this.segarTampil();
    let res;
    try { res = await kirim(); } catch (e) { res = { success: false, message: (e && e.message) || 'Koneksi terputus.' }; }
    PIPE.ep++;
    const L2 = PIPE.data[key] || (PIPE.data[key] = []);
    let j = L2.indexOf(tmp); if (j < 0) j = L2.findIndex((x) => x.id === lokal.id);
    if (res && res.success) {
      const row = Object.assign({}, ambilBaris(res) || lokal, { id: (res.data && res.data.id) || lokal.id });
      delete row._sync;
      for (let k = L2.length - 1; k >= 0; k--) if (k !== j && L2[k].id === row.id) { L2.splice(k, 1); if (k < j) j--; }   // segar latar sudah memuat baris ini
      if (j > -1) L2[j] = row; else L2.push(row);
      if (perf && typeof PERF !== 'undefined') PERF.t = 0;                 // Performance dimuat ulang saat dibuka
      if (perf) this.rkBasi();                                              // v1.26: mini dashboard SME disegarkan di latar
      U.toast(res.message || 'Tersimpan.', 'ok', 2400);
    } else {
      if (j > -1) { if (lama) L2[j] = lama; else L2.splice(j, 1); }
      if (gagal) gagal(res || {});
    }
    this.segarTampil();
    return res;
  },
  /** v1.25: gambar ulang halaman Pipeline (KPI, per RM & daftar) bila sedang dibuka. */
  segarTampil() { if (App.halaman === 'pipeline') App.render({ tetap: true }); },
  /** v1.24: baris daftar Pipeline / Prospek yang tampil (sesuai filter). */
  daftarJ(j) { return j === 'prospek' ? this.prospekRows() : this.rows(this.seg()); },
  /** v1.24: gambar ulang 1 tabel (Pipeline / Prospek) — dipakai centang & aksi massal. */
  gambarTabel(j) {
    const el = document.getElementById(j === 'prospek' ? 'pipePros' : 'pipeTbl');
    if (el) el.innerHTML = this.tabel(j === 'prospek' ? 'SME' : this.seg(), this.daftarJ(j), j);
  },
  /** v1.24: indeks nama debitur SME → rekening (dibangun sekali per base data). */
  debNama() {
    const d = PIPE.deb;
    if (!d) return new Map();
    if (d._nama) return d._nama;
    const M = new Map();
    d.deb.forEach((x) => { const k = x[2].trim().toLowerCase(); if (!M.has(k)) M.set(k, []); M.get(k).push(x); });
    Object.defineProperty(d, '_nama', { value: M, enumerable: false });
    return M;
  },
  /**
   * v1.24: formulir Optimalisasi / Pencairan Eksisting / Rencana Penurunan/Pelunasan.
   * Optimalisasi & Penurunan: nama debitur dari base data SME terbaru → rekening otomatis (lebih dari 1 → pilih),
   * Nama RM otomatis pengelolanya. Pencairan Eksisting: nama & jenis pencairan bebas, RM dipilih.
   */
  async isiRencana(m, x, j) {
    const { esc, ic } = U;
    const D = PIPE.data, $m = (s) => m.el.querySelector(s), box = $m('#pjIsi'), btn = $m('[data-x="1"]'), tok = m.tok;
    const WARNA = { opt: '#0EA5E9', cair: '#16A34A', turun: '#E11D48' }, KOLOM = { opt: 'Optimalisasi', cair: 'Pencairan Eksisting', turun: 'Penurunan' };
    btn.innerHTML = `${ic('check', 16)} Simpan`;
    x = x || { jenis: j, per: this.f().per || D.periode, nm: '', rek: '', np: '', jp: '', nom: 0, ket: '' };
    if (!PIPE.deb) {
      box.innerHTML = '<p class="muted pipe-rc-0"><span class="spin"></span> Memuat debitur SME base data terbaru…</p>'; btn.disabled = true;
      await this.muatDeb();
      if (m.tok !== tok || !m.el.isConnected) return;
      btn.disabled = false;
    }
    const nama = this.debNama(), deb = (PIPE.deb && PIPE.deb.deb) || [];
    const opsiRm = this.rmAktif('SME');
    const uang = (id, v) => `<div class="inp-ic rp-in"><span class="rp-pre">Rp.</span><input id="${id}" inputmode="numeric" value="${v ? U.num(v) : ''}" placeholder="0" autocomplete="off"></div>`;
    const dl = `<datalist id="pipeDebDl">${[...nama.values()].map((L) => `<option value="${esc(L[0][2])}"></option>`).join('')}</datalist>`;
    const info = `<small class="muted" id="rNmK">${U.num(nama.size)} debitur SME aktif • base data ${PIPE.deb && PIPE.deb.tgl ? esc(U.tgl(PIPE.deb.tgl)) : 'terbaru'}</small>`;
    let isi;
    if (j === 'cair') {
      isi = `<div class="form-g g2">
        <label class="fld span2"><span>Nama Debitur <b class="neg">*</b></span><input id="rNm" list="pipeDebDl" maxlength="100" autocomplete="off" value="${esc(x.nm)}" placeholder="Ketik nama debitur"></label>
        <label class="fld"><span>Jenis Pencairan</span><input id="rJp" maxlength="60" value="${esc(x.jp || '')}" placeholder="mis. Pencairan Plafond"></label>
        <label class="fld"><span>Nama RM <b class="neg">*</b></span><select id="rNp" class="sel">${opsiRm.length > 1 ? '<option value="">— Pilih —</option>' : ''}${opsiRm.map((u) => `<option value="${esc(u.npp)}" ${u.npp === (x.np || (opsiRm.length === 1 ? u.npp : '')) ? 'selected' : ''}>${esc(u.nama + ' (' + u.npp + ')')}</option>`).join('')}</select></label>
        <label class="fld"><span>Nominal <b class="neg">*</b></span>${uang('rNom', x.nom)}</label>
        <label class="fld"><span>Periode</span><input id="rPer" type="month" value="${esc(x.per || D.periode)}"></label></div>`;
    } else {
      isi = `<div class="form-g g2">
        <label class="fld span2"><span>Nama Debitur <b class="neg">*</b></span><input id="rNm" list="pipeDebDl" maxlength="100" autocomplete="off" value="${esc(x.nm)}" placeholder="Ketik / pilih nama debitur SME">${info}</label>
        <label class="fld"><span>Rekening Pinjaman <b class="neg">*</b></span><select id="rRek" class="sel"></select></label>
        <label class="fld"><span>Nama RM <small class="muted">(otomatis)</small></span><div class="pipe-ro" id="rRm">—</div></label>
        <label class="fld"><span>Nominal <b class="neg">*</b></span>${uang('rNom', x.nom)}</label>
        <label class="fld"><span>Periode</span><input id="rPer" type="month" value="${esc(x.per || D.periode)}"></label>
        ${j === 'turun' ? `<label class="fld span2"><span>Keterangan</span><input id="rKet" maxlength="120" value="${esc(x.ket || '')}" placeholder="mis. Lunas Desember"></label>` : ''}</div>`;
    }
    box.innerHTML = `<div class="pipe-rc-f" style="--c:${WARNA[j]}">${isi}${dl}<p class="pipe-rc-note">${ic('info', 13)} Total nominal per periode otomatis mengisi kolom <b>${KOLOM[j]}</b> di menu Performance SME.</p></div>`;
    if (opsiRm.length === 1 && $m('#rNp')) $m('#rNp').disabled = true;
    const inNom = $m('#rNom');
    inNom.oninput = () => { const n = this.angka(inNom.value); inNom.value = n ? U.num(n) : ''; };
    const cari = (v) => nama.get(String(v || '').trim().toLowerCase()) || [];
    if (j === 'cair') {
      $m('#rNm').oninput = () => { const L = cari($m('#rNm').value), k = L[0] && L[0][3]; if (k && opsiRm.some((u) => u.npp === k) && !$m('#rNp').disabled) $m('#rNp').value = k; };
    } else {
      const sel = $m('#rRek'), rmEl = $m('#rRm');
      const rmTampil = () => {
        const L = cari($m('#rNm').value), d = L.find((y) => (y[1] || y[0]) === sel.value);
        rmEl.innerHTML = d ? `<b>${esc(d[4])}</b>${/^\d{5}$/.test(d[3]) ? ` <small class="muted tnum">NPP ${esc(d[3])}</small>` : ''}` : '<span class="muted">—</span>';
      };
      const isiRek = (pilih) => {
        const L = cari($m('#rNm').value);
        const opt = (d) => { const v = d[1] || d[0]; return `<option value="${esc(v)}" ${v === pilih ? 'selected' : ''}>${esc((d[1] || 'ID ' + d[0]) + ' • ' + d[5] + ' • ' + U.rpJ(d[6]))}</option>`; };
        let h = !L.length ? '<option value="">— Pilih nama debitur dari daftar —</option>' : L.length > 1 ? `<option value="">— Pilih rekening (${L.length}) —</option>` : '';
        h += L.map(opt).join('');
        if (pilih && !L.some((d) => (d[1] || d[0]) === pilih)) h += `<option value="${esc(pilih)}" selected>${esc(pilih)} • tidak ada di base data terbaru</option>`;
        sel.innerHTML = h;
        if (L.length === 1 && !pilih) sel.value = L[0][1] || L[0][0];
        sel.disabled = !L.length && !pilih;
        rmTampil();
      };
      $m('#rNm').oninput = () => isiRek('');
      sel.onchange = rmTampil;
      isiRek(x.rek || '');
      if (!deb.length) $m('#rNmK').textContent = PIPE.debGalat || 'Belum ada debitur SME aktif di base data terbaru (sesuai cakupan Anda).';
    }
    setTimeout(() => { const n = $m('#rNm'); if (n && m.el.isConnected && !x.id) n.focus(); }, 40);
    btn.onclick = async () => {
      const v = (s2) => { const e = $m(s2); return e ? e.value : ''; };
      const d = { aksi: 'simpan', id: x.id || '', jenis: j, per: v('#rPer'), nom: this.angka(v('#rNom')) };
      if (j === 'cair') {
        Object.assign(d, { nm: v('#rNm').trim(), jp: v('#rJp'), np: v('#rNp') });
        if (!d.nm) return U.toast('Nama Debitur wajib diisi.', 'warn');
        if (!d.np) return U.toast('Pilih RM.', 'warn');
      } else {
        Object.assign(d, { rek: v('#rRek'), ket: v('#rKet') });
        if (!d.rek) return U.toast('Pilih nama debitur dari daftar, lalu rekening pinjamannya.', 'warn');
      }
      if (!(d.nom > 0)) return U.toast('Nominal wajib diisi.', 'warn');
      // v1.25 (gas-scale-turbo): baris langsung tampil (nama, RM & rekening dari base data di browser), server di latar
      const lokal = { id: x.id || 'tmp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), jenis: j, per: d.per || D.periode, nom: d.nom, ket: d.ket || '', jp: d.jp || '', oleh: x.oleh || S.me.npp + ' ' + S.me.nama };
      if (j === 'cair') Object.assign(lokal, { nm: d.nm, np: d.np, k: d.np, rm: (opsiRm.find((u) => u.npp === d.np) || {}).nama || d.np, rek: '', pr: '' });
      else {
        const dr = deb.find((y) => (y[1] || y[0]) === d.rek);
        Object.assign(lokal, dr ? { nm: dr[2], rek: d.rek, k: dr[3], np: /^\d{5}$/.test(dr[3]) ? dr[3] : '', rm: dr[4], pr: dr[5] } : { nm: x.nm, rek: d.rek, k: x.k, np: x.np, rm: x.rm, pr: x.pr });
      }
      m.close();
      this.tulisOptimis('rencana', lokal, () => Api.call('pipeline.rencana', d), (res) => res.data && res.data.x,
        (res) => { U.toast(res.message, 'err', 7000); this.form(Object.assign({}, lokal, { id: x.id || '' }), j); }, true);
    };
  },
  act: {
    rkTarget: (el) => Pages.pipeline.formTarget(el.dataset.j),             // v1.26: isi / ubah target (Business Banking Manager)
    rkSegar: () => { PIPE.rkT = 0; Pages.pipeline.muatRk(); Pages.pipeline.gambarRk(); },
    tambah: (el) => {
      // v1.25 (gas-scale-turbo): formulir langsung terbuka; daftar RM (status Aktif terbaru) disegarkan di latar bila > 1 menit
      if (PIPE.data && Date.now() - PIPE.t > 60000 && !PIPE.muat) Pages.pipeline.muatData();
      if (PIPE.data) Pages.pipeline.form(null, (el && el.dataset && el.dataset.j) || 'pipeline');   // v1.24: + jenis inputan
    },
    tambahJ: (el) => Pages.pipeline.act.tambah(el),                       // v1.24: tombol Tambah di tiap daftar
    edit: (el) => { const pros = el.dataset.j === 'prospek', r = ((pros ? PIPE.data.prospek : PIPE.data.rows) || []).find((x) => x.id === el.dataset.id); if (r) Pages.pipeline.form(r, pros ? 'prospek' : 'pipeline'); },
    hapus: async (el) => {
      const pros = el.dataset.j === 'prospek', lbl = pros ? 'Prospek' : 'Pipeline';
      const r = ((pros ? PIPE.data.prospek : PIPE.data.rows) || []).find((x) => x.id === el.dataset.id);
      if (!r || !await U.konfirmasi({ title: 'Hapus ' + lbl.toLowerCase() + '?', body: `${lbl} <b>${U.esc(r.nm)}</b> (${U.esc(r.rm)}) akan dihapus.`, ok: 'Hapus', bahaya: true })) return;
      // v1.25: hilang seketika; gagal → dikembalikan
      const key = pros ? 'prospek' : 'rows', i = PIPE.data[key].indexOf(r);
      if (i > -1) PIPE.data[key].splice(i, 1);
      PIPE.pilih[pros ? 'prospek' : 'pipeline'].delete(r.id);
      Pages.pipeline.segarTampil();
      PIPE.ep++;
      const res = await Api.call('pipeline.hapus', pros ? { id: r.id, jenis: 'prospek' } : { id: r.id });
      PIPE.ep++;
      U.toast(res.message, res.success ? 'ok' : 'err');
      if (res.success) { if (!pros && typeof PERF !== 'undefined') PERF.t = 0; if (!pros) Pages.pipeline.rkBasi(); }
      else if (!PIPE.data[key].some((x) => x.id === r.id)) { PIPE.data[key].splice(Math.max(0, Math.min(i, PIPE.data[key].length)), 0, r); Pages.pipeline.segarTampil(); }
    },
    q: (el) => { Pages.pipeline.f().q = el.value; Pages.pipeline.isiDaftar(); },
    // ----- v1.24: centang banyak → update progress / hapus sekaligus
    pilih: (el) => { const P = PIPE.pilih[el.dataset.j]; if (!P) return; if (el.checked) P.add(el.dataset.id); else P.delete(el.dataset.id); Pages.pipeline.gambarTabel(el.dataset.j); },
    pilihSemua: (el) => {
      const j = el.dataset.j, P = PIPE.pilih[j], L = Pages.pipeline.daftarJ(j);
      if (el.checked) L.forEach((r) => P.add(r.id)); else L.forEach((r) => P.delete(r.id));
      Pages.pipeline.gambarTabel(j);
    },
    pilihBatal: (el) => { PIPE.pilih[el.dataset.j].clear(); Pages.pipeline.gambarTabel(el.dataset.j); },
    massPg: async (el) => {
      const j = el.dataset.j, P = PIPE.pilih[j], pg = el.dataset.pg, ids = [...P];
      if (!ids.length) return;
      // v1.25: warna berubah seketika; server di latar; yang ditolak / gagal dikembalikan
      const L = (j === 'prospek' ? PIPE.data.prospek : PIPE.data.rows) || [], lama = new Map();
      L.forEach((r) => { if (P.has(r.id)) { lama.set(r.id, r.pg); r.pg = pg; } });
      P.clear();
      Pages.pipeline.gambarTabel(j);
      PIPE.ep++;
      const res = await Api.call('pipeline.massal', { jenis: j, aksi: 'progress', ids, pg });
      PIPE.ep++;
      const kena = new Set((res.success && res.data && res.data.ids) || []);
      ((j === 'prospek' ? PIPE.data.prospek : PIPE.data.rows) || []).forEach((r) => { if (lama.has(r.id) && !kena.has(r.id) && r.pg === pg) r.pg = lama.get(r.id); });
      Pages.pipeline.gambarTabel(j);
      U.toast(res.message, res.success ? 'ok' : 'err', res.success ? 2400 : 6000);
    },
    massHapus: async (el) => {
      const j = el.dataset.j, P = PIPE.pilih[j], ids = [...P], lbl = j === 'prospek' ? 'prospek' : 'pipeline';
      if (!ids.length) return;
      const L = Pages.pipeline.daftarJ(j).filter((r) => P.has(r.id));
      if (!await U.konfirmasi({ title: `Hapus ${U.num(ids.length)} ${lbl}?`, body: `${L.slice(0, 5).map((r) => `<b>${U.esc(r.nm)}</b>`).join(', ')}${L.length > 5 ? ` dan ${U.num(L.length - 5)} lainnya` : ''} akan dihapus. Tindakan ini tidak bisa dibatalkan.`, ok: 'Hapus', bahaya: true })) return;
      // v1.25: hilang seketika; server di latar; yang ditolak / gagal dikembalikan
      const key = j === 'prospek' ? 'prospek' : 'rows', simpan = (PIPE.data[key] || []).slice();
      PIPE.data[key] = simpan.filter((r) => !P.has(r.id));
      P.clear();
      Pages.pipeline.segarTampil();
      PIPE.ep++;
      const res = await Api.call('pipeline.massal', { jenis: j, aksi: 'hapus', ids });
      PIPE.ep++;
      const kena = new Set((res.success && res.data && res.data.ids) || []);
      const balik = simpan.filter((r) => ids.includes(r.id) && !kena.has(r.id) && !(PIPE.data[key] || []).some((x) => x.id === r.id));
      if (balik.length) { PIPE.data[key] = (PIPE.data[key] || []).concat(balik); Pages.pipeline.segarTampil(); }
      if (res.success && j !== 'prospek' && typeof PERF !== 'undefined') PERF.t = 0;
      if (res.success && j !== 'prospek') Pages.pipeline.rkBasi();
      U.toast(res.message, res.success ? 'ok' : 'err', res.success ? 2400 : 6000);
    },
    // ----- v1.24: Rencana Optimalisasi / Pencairan Eksisting / Penurunan
    rcEdit: (el) => { const x = (PIPE.data.rencana || []).find((y) => y.id === el.dataset.id); if (x) Pages.pipeline.form(x, x.jenis); },
    rcHapus: async (el) => {
      const x = (PIPE.data.rencana || []).find((y) => y.id === el.dataset.id);
      const J = { opt: 'Rencana Optimalisasi', cair: 'Pencairan Eksisting', turun: 'Rencana Penurunan/Pelunasan' };
      if (!x || !await U.konfirmasi({ title: 'Hapus data?', body: `${J[x.jenis] || 'Data'} <b>${U.esc(x.nm)}</b> (${U.rpJ(x.nom)}) akan dihapus. Kolom terkait di Performance SME ikut menyesuaikan.`, ok: 'Hapus', bahaya: true })) return;
      const L = PIPE.data.rencana, i = L.indexOf(x);                       // v1.25: hilang seketika; gagal → dikembalikan
      if (i > -1) L.splice(i, 1);
      Pages.pipeline.segarTampil();
      PIPE.ep++;
      const res = await Api.call('pipeline.rencana', { aksi: 'hapus', id: x.id });
      PIPE.ep++;
      U.toast(res.message, res.success ? 'ok' : 'err');
      if (res.success) { if (typeof PERF !== 'undefined') PERF.t = 0; Pages.pipeline.rkBasi(); }
      else if (!PIPE.data.rencana.some((y) => y.id === x.id)) { PIPE.data.rencana.splice(Math.max(0, Math.min(i, PIPE.data.rencana.length)), 0, x); Pages.pipeline.segarTampil(); }
    },
    per: (el) => { Pages.pipeline.f().per = el.value; App.render({ tetap: true }); },   // v1.24: juga bulan Daftar Jatuh Tempo
    np: (el) => { Pages.pipeline.f().np = el.value; App.render({ tetap: true }); },
    rmF: (el) => { Pages.pipeline.f().rmF = el.dataset.v || ''; App.render({ tetap: true }); },          // v1.22: Semua / Ada / Belum ada pipeline
    xlsx: () => {
      const P = Pages.pipeline, seg = P.seg(), L = P.rows(seg), D = PIPE.data;
      const v124 = seg === 'SME' && D && D.v124;
      const Pr = v124 ? P.prospekRows() : [], O = v124 ? P.rcRows('opt') : [], C = v124 ? P.rcRows('cair') : [], T = v124 ? P.rcRows('turun') : [], J = v124 ? P.jtRows() : [];
      if (!L.length && !Pr.length && !O.length && !C.length && !T.length && !J.length) return U.toast('Tidak ada pipeline untuk diunduh.', 'warn');
      const K = (seg === 'SME' ? PIPE.KOL_SME : PIPE.KOL_SBP).filter((k) => k[0] !== 'pg' || (D && D.v124)), uangK = ['mk', 'mm', 'rc', 'os', 'nom', 'net'];
      const cols = [{ h: 'No', t: 'num', w: 6 }, { h: 'Periode', w: 12 }, { h: 'NPP', w: 9 }].concat(K.map((k) => ({ h: k[1], t: uangK.includes(k[0]) ? 'rp' : '', w: uangK.includes(k[0]) ? 18 : k[0] === 'nm' ? 30 : k[0] === 'pg' ? 14 : 18, sum: uangK.includes(k[0]) })));
      const baris = (A) => A.map((r, i) => [i + 1, U.periodeLabel(r.per, true), r.np].concat(K.map((k) => (uangK.includes(k[0]) ? (k[0] === 'os' && r.sf !== 'Tambahan' ? 0 : r[k[0]] || 0) : r[k[0]] || ''))));
      const rows = baris(L);
      // v1.24 (SME): lembar Prospek, Rencana Optimalisasi, Pencairan Eksisting, Rencana Penurunan/Pelunasan & Jatuh Tempo
      const lain = [];
      if (v124) {
        const no = { h: 'No', t: 'num', w: 6 }, perK = { h: 'Periode', w: 12 }, nmK = { h: 'Nama Debitur', w: 32 }, rekK = { h: 'Rekening Pinjaman', w: 18 }, nppK = { h: 'NPP', w: 9 }, rmK = { h: 'Nama RM', w: 24 }, nomK = { h: 'Nominal', t: 'rp', w: 18, sum: true };
        const rc = (A, f) => A.map((x, i) => [i + 1, U.periodeLabel(x.per, true)].concat(f(x)));
        if (Pr.length) lain.push({ name: 'Prospek SME', judul: 'Daftar Prospek SME', cols, rows: baris(Pr), satuan: 'prospek' });
        if (O.length) lain.push({ name: 'Optimalisasi', judul: 'Rencana Optimalisasi', cols: [no, perK, nmK, rekK, nppK, rmK, nomK], rows: rc(O, (x) => [x.nm, x.rek, x.np, x.rm, x.nom]), satuan: 'debitur' });
        if (C.length) lain.push({ name: 'Pencairan Eksisting', judul: 'Pencairan Eksisting', cols: [no, perK, nmK, { h: 'Jenis Pencairan', w: 22 }, nppK, rmK, nomK], rows: rc(C, (x) => [x.nm, x.jp, x.np, x.rm, x.nom]), satuan: 'debitur' });
        if (T.length) lain.push({ name: 'Penurunan Pelunasan', judul: 'Rencana Penurunan/Pelunasan', cols: [no, perK, nmK, rekK, nppK, rmK, nomK, { h: 'Keterangan', w: 26 }], rows: rc(T, (x) => [x.nm, x.rek, x.np, x.rm, x.nom, x.ket]), satuan: 'debitur' });
        if (J.length) {
          const jtp = D.jtp || {}, b = P.jtBulan();
          lain.push({ name: 'Jatuh Tempo', judul: 'Daftar Debitur Jatuh Tempo — ' + U.periodeLabel(b, true), cols: [no, nmK, rekK, { h: 'Jenis Kredit', w: 12 }, { h: 'Nominal', t: 'rp', w: 18, sum: true }, { h: 'Tanggal Jatuh Tempo', w: 16 }, rmK, { h: 'Progress', w: 26 }],
            rows: J.map((x, i) => [i + 1, x[2], x[1], x[5], x[6], U.tgl2(x[7]), x[4], (jtp[b + '|' + (x[1] || x[0])] || {}).pg || '']), satuan: 'debitur' });
        }
      }
      App.eksporXlsx('Pipeline ' + seg, cols, rows, 'Pipeline ' + seg + (P.f().per ? ' — ' + U.periodeLabel(P.f().per, true) : ''), lain, { satuan: 'pipeline', lembar: 'Pipeline ' + seg });
    }
  }
};
