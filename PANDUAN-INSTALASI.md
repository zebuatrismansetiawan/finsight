# Panduan Instalasi FinSight v1.26.0

Monitoring Portofolio Kredit & Penagihan — Google Apps Script (backend REST API) + frontend PWA (GitHub Pages / Vercel) + Cloudflare Worker (wajib sejak v1.12) & Turnstile (opsional, disarankan)

---

## ⬆️ Upgrade ke v1.26.0 (dari v1.25.0)

Data debitur, pipeline, prospek, rencana SME, isian Performance, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Pipeline SBP tidak berubah.

**Mini dashboard Pipeline SME (Ringkasan Pipeline SME)** — menggantikan 4 kartu lama di atas halaman Pipeline SME. Urutan kartu:

| # | Kartu | Isi |
|---|---|---|
| 1 | **Jumlah Pipeline** | Jumlah pipeline SME bulan berjalan (+ jumlah RM yang berpipeline) |
| 2 | **Total Nominal Pipeline** | Σ Rencana Pencairan Daftar Pipeline SME bulan berjalan |
| 3 | **Total Optimalisasi** | Σ Rencana Optimalisasi |
| 4 | **Total Pencairan Eksisting** | Σ Pencairan Eksisting |
| 5 | **Total Angsuran** | Σ isian Angsuran semua RM di menu Performance |
| 6 | **Total Penurunan/Pelunasan/HB** | Σ Rencana Penurunan/Pelunasan |
| 7 | **Total Baki Debet** | Baki debet semua RM SME pada tanggal database terbaru |
| 8 | **Proyeksi Baki Debet** | Sama persis dengan **Total Proyeksi BD menu Performance** (rumus tidak ditampilkan) |
| 9 | **Year To Date** | Baki debet terbaru − baki debet Desember tahun lalu (kolom Dec 25 menu Performance), ▲ naik / ▼ turun + persen pertumbuhan |
| 10 | **Target Proporsional** *(bulan berjalan, mis. Dec 26 — berganti otomatis tiap bulan)* | Target + bilah kemajuan, **% tercapai** = Proyeksi BD ÷ Target, **gap** = Proyeksi BD − Target (▲ di atas / ▼ di bawah target) |
| 11 | **Target Full Year 2026** *(tahun berjalan)* | Sama seperti Target Proporsional |

- **Hak lihat mengikuti menu Performance:** Business Banking Manager, SME Credit Risk, Branch Manager & Super Admin melihat total **semua RM SME** beserta kartu Target. **RM** melihat angka **miliknya sendiri** (9 kartu, tanpa kartu Target cabang).
- **Target hanya diisi oleh Business Banking Manager** (ikon pensil / *+ Isi target* pada kartu). Peran lain, termasuk Super Admin, hanya melihat. Nilai baru langsung tampil; bila gagal tersimpan, nilai lama kembali dan formulir terbuka lagi berisi isian Anda. Target bisa dihapus dari formulir yang sama.
- Kartu **Total maks. menjadi** tidak lagi tampil di Pipeline SME (sesuai daftar tampilan baru); kolomnya di tabel & Excel tetap ada.
- Ringkasan dimuat bersamaan dengan daftar pipeline dan **disegarkan otomatis di latar** setelah Anda menambah / mengubah / menghapus pipeline, rencana SME, atau mengisi Angsuran di Performance. Tombol ⟳ di pojok kartu menyegarkan manual.

**Struktur database baru** (dibuat otomatis saat target pertama kali disimpan — tidak perlu membuat manual):

| Sheet | Kolom | Isi |
|---|---|---|
| **`Target_SME`** | `Periode, Jenis, Target, Diperbarui, Diubah_Oleh` | `Periode` = `2026-12` untuk Jenis **Proporsional** (per bulan) atau `2026` untuk Jenis **Full Year** (per tahun); `Target` dalam Rupiah penuh. Satu baris per periode & jenis (isi ulang = diperbarui). Boleh diedit langsung di Google Sheets (teks `52.000.000.000` juga terbaca). |

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Pipeline`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Pipeline` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. Tidak ada fungsi yang wajib dijalankan. (Opsional: `setupAppEnvironment` langsung membuat sheet `Target_SME`.)

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pipeline.js`, `js/performa.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-frontend"
   git add index.html sw.js css/style.css js/app.js js/pipeline.js js/performa.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.26.0 - mini dashboard Pipeline SME: Proyeksi BD, Year To Date, Target Proporsional & Full Year"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.26.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.26.0**.

> **Urutan: backend dulu, baru frontend.** Frontend v1.26 dengan backend lama otomatis kembali menampilkan 4 kartu lama (tidak error). Frontend lama dengan backend baru tidak terpengaruh.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Masuk sebagai **Business Banking Manager** → Pipeline SME | Kartu *Ringkasan Pipeline SME Dec 26* dengan 11 kartu; kartu Target bertuliskan *+ Isi target* |
| 2 | Klik **+ Isi target** pada Target Proporsional → ketik nominal → Simpan | Kartu langsung menampilkan target, bilah, % tercapai & gap |
| 3 | Bandingkan **Proyeksi Baki Debet** dengan baris Total kolom *Proyeksi BD* di Performance → SME | Angkanya sama |
| 4 | Masuk sebagai **RM** → Pipeline | 9 kartu angka miliknya, tanpa kartu Target |
| 5 | Pipeline SBP | Tetap 4 kartu lama |

> **Catatan v1.26**
> - Semua angka ringkasan = **bulan data terbaru** (periode Isian Performance), tidak mengikuti filter periode / RM / pencarian daftar di bawahnya.
> - **Year To Date** tampil *belum tersedia* bila posisi akhir Desember tahun lalu belum ada di riwayat (lengkapi lewat tombol *Riwayat bulan lalu* di Performance).
> - Peran dikenali dari nama peran: mengandung **Business Banking Manager** atau **BBM**.
> - **Uji otomatis backend**: `node test/v126.test.js` → **37 lulus**; `v125` → **30**; `v124` → **50**; `v122` → **43**; `v121` → **43**; `v120` → **43**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

<details>
<summary><b>Riwayat: upgrade v1.25.0 (dari v1.24.0) — Progress hanya saat Ubah, Tambah/Simpan pipeline instan, Tambah di tiap daftar, Performance otomatis dari Pipeline</b></summary>

Data debitur, pipeline, prospek, rencana SME, jatuh tempo, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar butir di bawah tidak diubah.

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Kolom Progress hanya saat Ubah** | Formulir **Tambah** Pipeline / Prospek SME dan Pipeline SBP **tidak lagi** menampilkan Progress (pipeline baru = belum ada progress). Progress dipilih lewat **Ubah** (ikon pensil) pada Daftar Pipeline SME, Daftar Prospek SME, dan Daftar Pipeline SBP — atau tetap lewat centang + tombol tahap (aksi massal). |
| 2 | **Tambah & Simpan tanpa jeda** (gas-scale-turbo) | Klik **Tambah**: formulir langsung terbuka (dulu menunggu daftar dimuat ulang bila data > 1 menit). Klik **Simpan**: jendela langsung tertutup dan baris langsung tampil di tabel dengan tanda *menyimpan* (putaran kecil); server menyimpan di latar **dalam 1 panggilan** dan mengembalikan baris hasil simpan — daftar **tidak** dimuat ulang. Bila gagal (mis. koneksi putus), baris dikembalikan seperti semula dan formulir terbuka lagi **berisi isian Anda** (tidak perlu mengetik ulang). Berlaku juga untuk Ubah, Hapus, Hapus massal, Update progress massal, dan Optimalisasi / Pencairan Eksisting / Penurunan. Di server, daftar Pipeline kini di-cache per pengguna — membuka menu Pipeline lagi tidak membaca sheet bila tidak ada perubahan. |
| 3 | **Tombol Tambah di Daftar Pipeline SME & SBP** | Seperti di Daftar Prospek SME: tombol **+ Tambah** di kepala kartu *Daftar Pipeline SME* dan *Daftar Pipeline SBP* (juga saat daftar masih kosong). Tambah dari Daftar Pipeline SME tetap bisa memilih jenis inputan (Pipeline sudah terpilih). |
| 4 | **Isian Performance otomatis dari menu Pipeline** | **SME**: *Pipeline* = total **Rencana Pencairan** Daftar Pipeline SME; *Optimalisasi* = total Rencana Optimalisasi; *Pencairan Eksisting* = total Pencairan Eksisting; *Penurunan* = total Rencana Penurunan/Pelunasan — untuk RM & periode yang sama, **selalu otomatis** (daftar kosong = 0). Yang diketik manual **hanya Angsuran**. **SBP**: *Pipeline* = total **Net Baki Debet** Daftar Pipeline SBP; Angsuran tetap otomatis dari database → SBP **tidak ada isian manual** (tombol pensil tidak tampil). Daftar Prospek **tidak** dihitung. Sel otomatis bertanda ikon daftar; di jendela Isian tertulis sumbernya. Ubah / hapus pipeline langsung mengubah angka Performance. |
| 5 | **Tombol "Tambah pipeline" di kepala halaman dihapus** | Kepala halaman Pipeline kini hanya **Unduh Excel**; tambah data lewat tombol **Tambah** di setiap daftar. |

**Struktur database baru: tidak ada.** Tidak ada sheet / kolom baru. Angka Pipeline / Penurunan / Pencairan Eksisting / Optimalisasi yang dulu diketik manual di sheet `Performance` **tetap tersimpan (tidak dihapus)**, tetapi tidak dipakai lagi — Performance memakai daftar di menu Pipeline. Angsuran SME tetap dari sheet `Performance`. Kunci versi cache `pipe` (Script Properties) dibuat otomatis.

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Performa`, `Pipeline`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Performa`, `Pipeline` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. Tidak ada fungsi yang wajib dijalankan.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pipeline.js`, `js/performa.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-frontend"
   git add index.html sw.js css/style.css js/app.js js/pipeline.js js/performa.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.25.0 - Progress hanya saat Ubah, Tambah/Simpan pipeline instan, Tambah di tiap daftar, Performance otomatis dari Pipeline"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.25.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.25.0**.

> **Urutan: backend dulu, baru frontend.** Frontend v1.25 dengan backend lama tetap berjalan (simpan tetap instan; baris server dipakai bila tersedia, Performance mengikuti aturan v1.24). Frontend lama dengan backend baru juga aman: isian Pipeline / Penurunan / Pencairan / Optimalisasi dari frontend lama diabaikan server, Angsuran tetap tersimpan.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Menu Pipeline (SME / SBP) | Kepala halaman tanpa *Tambah pipeline*; ada **+ Tambah** di kartu Daftar Pipeline |
| 2 | **+ Tambah** → isi → **Simpan** | Formulir langsung terbuka; tanpa kolom Progress; setelah Simpan baris langsung tampil (tanda putaran sebentar) |
| 3 | Ikon pensil (Ubah) pada pipeline tadi | Ada kolom **Progress** |
| 4 | Performance → SME → pensil RM | Hanya **Angsuran** yang bisa diketik; Pipeline = total Rencana Pencairan pipeline RM itu |
| 5 | Performance → SBP | Tanpa pensil; Pipeline = total Net Baki Debet Daftar Pipeline SBP |

**Hasil ukur (data uji fiktif: 2.900 debitur SME, 60 pipeline; server tiruan GAS)**

| Momen | v1.24 | v1.25 |
|---|---|---|
| Klik **Tambah** saat data > 1 menit | menunggu 1 panggilan server (±2.000 sel sheet dibaca) | **0 panggilan** — formulir terbuka ±90 ms |
| Klik **Simpan** pipeline | 2 panggilan berurutan (simpan + muat ulang daftar, ±4.000 sel) | **1 panggilan** di latar (±1.950 sel); baris tampil ±120 ms walau server butuh 1,5 dtk |
| Buka ulang menu Pipeline tanpa perubahan | ±2.000 sel sheet dibaca | **0 sel** (cache per pengguna) |
| Hapus / Update progress massal | menunggu server, lalu muat ulang daftar | langsung berubah (±40–140 ms), 1 panggilan di latar |

> **Catatan v1.25**
> - **SBP memakai Net Baki Debet** (Nominal Pengajuan − Outstanding Saat Ini untuk kredit Tambahan; kredit Baru = Nominal Pengajuan) supaya baki debet yang sudah berjalan tidak terhitung dua kali. SME memakai **Rencana Pencairan**.
> - Pipeline dihitung per **periode** pipeline (bulan pada kolom Periode) sama dengan periode Isian Performance.
> - Bila sheet `Pipeline`, `Prospek`, `Rencana_SME` atau `Jatuh_Tempo_SME` diedit langsung di Google Sheets, cache daftar ikut diperbarui otomatis (pemicu onChange yang sudah terpasang).
> - **Uji otomatis backend**: `node test/v125.test.js` → **30 lulus**; `v124` → **50**; `v122` → **43**; `v121` → **43**; `v120` → **43**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.24.0 (dari v1.23.0) — progress & aksi massal pipeline, prospek, rencana SME, jatuh tempo, header Excel/PDF rata tengah</b></summary>

Data debitur, pipeline lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar butir di bawah tidak diubah.

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Unduh Excel & PDF / Cetak** (semua laporan) | Judul kolom **rata tengah** (horizontal & vertikal). Excel: huruf 10,5 tebal, latar merah muda, baris judul lebih tinggi. PDF / Cetak: huruf 7,2 pt. Isi tabel tidak berubah. |
| 2 | **Pipeline SME & SBP — Progress & aksi massal** | Kolom baru **Progress** berwarna: **Collect Data** (biru), **OTS** (oranye), **Akad Kredit** (ungu), **Booking** (hijau). Centang beberapa baris (atau *pilih semua*), lalu klik salah satu tombol tahap untuk **update progress sekaligus**, atau **Hapus** sekaligus (dengan konfirmasi). Formulir pipeline juga punya pilihan Progress. Kolom **W1–W5 tetap catatan bebas** seperti biasa. RM / PRM-ARM hanya bisa mengubah pipeline dalam cakupannya; baris di luar cakupan dilewati. |
| 3 | **Pipeline SME — daftar baru** (di bawah Daftar Pipeline, berurutan) | **Daftar Prospek** (kolom sama persis dengan Daftar Pipeline SME, juga bisa centang & update progress) → **Rencana Optimalisasi** (No, Nama Debitur, Rekening Pinjaman, Nama RM, Nominal) → **Pencairan Eksisting** (No, Nama Debitur, Jenis Pencairan, Nama RM, Nominal) → **Rencana Penurunan/Pelunasan** (No, Nama Debitur, Rekening Pinjaman, Nama RM, Nominal, Keterangan) → **Daftar Debitur Jatuh Tempo** (No, Nama Debitur, Jenis Kredit, Nominal = Baki Debet, Tanggal Jatuh Tempo, Nama RM, Progress). Filter periode / RM / pencarian berlaku untuk semua daftar; **bulan jatuh tempo = periode terpilih** (tanpa pilihan = bulan berjalan). Progress jatuh tempo diketik langsung di tabel (Enter / pindah kotak = tersimpan; titik hijau = tersimpan). |
| 4 | **Tambah pipeline — pilihan inputan** (SME) | Di atas formulir ada pilihan **Pipeline · Prospek · Optimalisasi · Pencairan Eksisting · Rencana Penurunan/Pelunasan**; isiannya menyesuaikan. Optimalisasi & Penurunan: **Nama Debitur** dipilih dari semua debitur SME aktif base data terbaru → **Rekening Pinjaman** otomatis (lebih dari 1 rekening → dropdown), **Nama RM** otomatis pengelolanya. Pencairan Eksisting: nama & jenis pencairan bebas, Nama RM dipilih. Tiap daftar juga punya tombol **Tambah** sendiri. Pipeline SBP tetap formulir lama. |
| 5 | **Performance SME — otomatis dari Pipeline** | Kolom **Optimalisasi**, **Pencairan Eksisting** dan **Penurunan** di Performance SME kini **otomatis = total daftar di menu Pipeline** untuk RM & periode yang sama (selnya bertanda ikon daftar dan tidak diketik; di jendela Isian tampil *Dari menu Pipeline SME • n debitur*). **Selama daftarnya kosong, isian manual lama tetap dipakai**, jadi angka yang sudah Anda isi tidak hilang. Pipeline & Angsuran tetap diisi manual. SBP tidak berubah. |

**Struktur database baru** (dibuat otomatis saat pertama dipakai — tidak perlu membuat manual):

| Sheet / kolom | Isi |
|---|---|
| **`Pipeline` + kolom `Progress`** (ujung kanan) | Ditambahkan otomatis saat pipeline pertama kali disimpan / di-update progresnya. Baris lama: Progress kosong. |
| **`Prospek`** | Kolom sama dengan `Pipeline` (ID awalan `PS-`). |
| **`Rencana_SME`** | `ID, Jenis (Optimalisasi / Pencairan Eksisting / Penurunan), Periode, Nama_Debitur, Rek_Pinjaman, Produk, NPP_RM, Nama_RM, Kunci_RM, Jenis_Pencairan, Nominal, Keterangan, Dibuat, Oleh, Diperbarui, Diubah_Oleh` (ID awalan `RS-`). |
| **`Jatuh_Tempo_SME`** | `Periode, Rek_Pinjaman, Nama_Debitur, Kunci_RM, Progress, Diperbarui, Diubah_Oleh` — hanya progress yang diketik; daftar debiturnya selalu dari base data terbaru. |

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Performa`, `Pipeline`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Performa`, `Pipeline` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. Tidak ada fungsi yang wajib dijalankan. (Opsional: `setupAppEnvironment` langsung membuat ketiga sheet baru + kolom Progress; tanpa itu sheet dibuat otomatis saat pertama dipakai.)

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pipeline.js`, `js/performa.js`, `js/laporan.js`, `js/xlsx.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-frontend"
   git add index.html sw.js css/style.css js/app.js js/pipeline.js js/performa.js js/laporan.js js/xlsx.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.24.0 - progress & aksi massal pipeline, prospek, rencana SME, jatuh tempo, header Excel/PDF rata tengah"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.24.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.24.0**.

> **Urutan: backend dulu, baru frontend.** Frontend v1.24 dengan backend lama tetap berjalan seperti v1.23 (tanpa kolom Progress & daftar baru); frontend lama dengan backend baru juga aman (Progress pipeline yang sudah diisi tidak terhapus saat pipeline diubah dari frontend lama).

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Pipeline SME → centang 2 baris → klik **OTS** | Kedua baris berpill oranye *OTS* |
| 2 | **Tambah pipeline** (SME) | Ada 5 pilihan inputan di atas formulir |
| 3 | Tambah **Optimalisasi** → ketik nama debitur SME | Rekening & Nama RM terisi otomatis |
| 4 | Performance → SME → baris RM tersebut | Kolom Optimalisasi = total daftar (ikon daftar) |
| 5 | Pipeline SME → paling bawah | *Daftar Debitur Jatuh Tempo — bulan ini* terisi dari base data terbaru |
| 6 | Unduh Excel / PDF laporan mana pun | Judul kolom di tengah sel |

> **Catatan v1.24**
> - Unduh Excel Pipeline SME kini berisi lembar tambahan **Prospek SME, Optimalisasi, Pencairan Eksisting, Penurunan Pelunasan, Jatuh Tempo** (bila ada datanya).
> - Daftar debitur pilihan & jatuh tempo mengikuti **cakupan**: RM = debiturnya sendiri, BBM / SCR / BM = bawahannya, Super Admin = semua SME. Pencocokan RM memakai aturan Performance (baris tanpa NPP dihitung ke RM yang namanya sama).
> - Bila debitur pada Optimalisasi / Penurunan sudah tidak ada di base data terbaru, datanya tetap tersimpan & tetap dihitung; saat diubah, rekeningnya harus dipilih ulang dari base data terbaru.
> - **Uji otomatis backend**: `node test/v124.test.js` → **50 lulus**; `v122` → **43**; `v121` → **43**; `v120` → **43**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.23.0 (dari v1.22.0) — grafik Dec 25 s.d. Dec 26, teks petunjuk isian & catatan rumus Performance dihilangkan</b></summary>

**Hanya frontend.** Backend Apps Script, database, Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` **tidak berubah** — tidak perlu `clasp push` maupun deploy versi baru. Pengguna **tidak** perlu login ulang. Fitur lain di luar butir di bawah tidak diubah.

> **Belum memasang v1.22.0?** Pasang backend v1.22.0 lebih dulu (lihat *Riwayat v1.22* di bawah) — titik Dec 25 di grafik memakai kolom Dec 25 dari backend v1.22. Dengan backend lebih lama, grafik tetap 12 bulan seperti dulu.

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Performance — jendela Isian** (SME & SBP) | Kalimat *"Ketik dalam Rupiah penuh — titik pemisah ribuan muncul otomatis (contoh 7.500.000.000 = Rp. 7,5 M)"* dihilangkan. Titik pemisah ribuan saat mengetik **tetap berjalan**. |
| 2 | **Performance — catatan di bawah tabel Movement** (SME & SBP) | Catatan *"Proyeksi BD = … Proyeksi Vs Baki Debet = … Klik angka ▲ / ▼ … Isian berlaku untuk periode … ketuk angka atau ikon pensil untuk mengisi"* dihilangkan. Rumus, angka ▲ / ▼ yang bisa diklik, dan tombol isian **tetap bekerja seperti biasa**. |
| 3 | **Grafik Pergerakan Total Baki Debet** (SME & SBP, juga grafik pribadi RM / PRM) | Sumbu kini **Dec 25, Jan 26, Feb 26 … Nov 26, Dec 26** (13 bulan). Titik **Dec 25** = total kolom Dec 25 di tabel Movement (posisi akhir bulan dari database yang Anda unggah); selama data Desember 2025 belum ada, titiknya kosong & garis mulai dari Jan 26. Tooltip Jan 26 menampilkan ▲ / ▼ dibanding Dec 25. Di HP label sumbu selang-seling (Dec 25, Feb 26 … Dec 26) agar tidak bertumpuk. |

**Struktur database baru** — **tidak ada**. Titik Dec 25 memakai riwayat akhir bulan yang sudah ada (sheet `Riwayat_RM`, periode `2025-12`), terisi otomatis setelah base data **31/12/2025** di-import atau lewat **Riwayat bulan lalu** (lihat Riwayat v1.22).

**A. Backend (Apps Script)** — **tidak berubah**, lewati.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/performa.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-frontend"
   git add index.html sw.js js/app.js js/performa.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.23.0 - grafik Dec 25 s.d. Dec 26, hapus teks petunjuk isian & catatan rumus Performance"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.23.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.23.0**.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Performance → klik angka isian / ikon pensil | Jendela Isian tanpa kalimat *Ketik dalam Rupiah penuh …* |
| 2 | Performance → bawah tabel Movement (SME & SBP) | Tidak ada lagi catatan *Proyeksi BD = …* |
| 3 | Grafik Pergerakan Total Baki Debet (SME & SBP) | Sumbu **Dec 25 … Dec 26**; titik Dec 25 terisi setelah data Desember 2025 ada |

> **Catatan v1.23** — Saat tahun berganti (data Januari 2027 masuk), grafik otomatis menjadi **Dec 26 … Dec 27** dengan judul tahun 2027.

</details>

<details>
<summary><b>Riwayat: upgrade v1.22.0 (dari v1.21.0) — kolom Dec 25, rincian ▲ / ▼ cepat, pipeline semua RM / PRM, header Performance rata tengah</b></summary>

Data debitur, sheet & kolom lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. **Tidak ada sheet atau kolom baru.** Fitur lain di luar butir di bawah tidak diubah.

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Performance — kolom Dec 25** (SME & SBP) | Pilihan bulan & tabel Movement kini **Dec 25, Jan 26, Feb 26 … Nov 26** + kolom terkini (mis. *08 Dec 26*). Angka Dec 25 diambil dari database seperti bulan lain (posisi akhir bulan 31/12/2025). Karena itu **Jan 26 kini punya ▲ / ▼** dibanding Dec 25, dan bisa diklik bila rincian Dec 25 tersedia. Selama data Desember 2025 belum ada, kolom tetap tampil dengan tanda **–**. Grafik tetap Jan–Des tahun berjalan. Saat bulan berjalan Januari, kolomnya tetap *Desember tahun lalu* saja (seperti sebelumnya). |
| 2 | **Performance — rincian ▲ / ▼ cepat** *(gas-scale-turbo)* | Lihat tabel *Hasil ukur* di bawah. Server: baris tiap bulan disimpan di cache **beralamat isi** (tidak lagi hangus setiap ada unggahan data harian), posisi blok sheet di-cache, baris terkini di-cache, dan pemicu warmup 5 menit menyiapkan semuanya → klik **tidak membaca sheet sama sekali**. Browser: rincian **mulai diambil saat kursor / jari mendekati angka** (sebelum diklik); niat + klik berbagi 1 proses; membuka ulang rincian yang sama = instan tanpa server. |
| 3 | **Performance SBP — Angsuran** | Tulisan **"otomatis"** di header & sel kolom Angsuran dihilangkan (angkanya tetap dari kolom Angsuran database). |
| 4 | **Header tabel Performance** | Semua judul kolom **rata tengah** (horizontal & vertikal), huruf 11,5 px tebal dengan latar gradasi lembut; kolom terkini bernuansa merah muda. Di HP menyesuaikan (10,5 px). |
| 5 | **Pipeline SME & SBP — semua nama RM / PRM-ARM** | Bagian **Per RM / Per PRM / ARM** kini menampilkan **semua** RM (SME) / PRM-ARM (SBP) yang aktif sesuai hak lihat Anda — yang **belum punya pipeline** ikut tampil dengan tanda **Belum ada pipeline** (beserta baki debetnya). Ringkasan *x dari y RM memiliki pipeline* + saringan **Semua · Ada pipeline · Belum ada**. Filter periode & nama tetap berlaku. Kartu KPI di atas (Jumlah pipeline, Total nominal, Total baki debet RM ber-pipeline) **tidak berubah**. |

**Hasil ukur — klik ▲ / ▼** (simulator Apps Script; data fiktif seukuran produksi: ±2.900 rekening per tanggal, 13 bulan, `Riwayat_Debitur` ±37.700 baris)

| Momen | v1.21 (sel sheet dibaca) | v1.22 (sel sheet dibaca) |
|---|---|---|
| Klik pertama sebuah bulan (setelah pemicu) | **84.100** (kolom Periode 37.700 + 2 blok bulan) | **0** |
| Klik bulan apa pun setelah unggah data harian | **84.100** lagi (cache semua bulan hangus) | **0** (hanya bulan berjalan yang dihitung ulang) |
| Klik kolom terkini | 0 sel, tapi seluruh base data terbaru dibuka & dihitung ulang | **0** — baris terkini sudah siap di cache |
| Niat (kursor / jari) + klik pada angka yang sama | 1 panggilan, mulai saat diklik | 1 panggilan, **mulai sebelum diklik** |
| Membuka ulang rincian yang sama | 0 panggilan | 0 panggilan |

Waktu yang tersisa per klik adalah perjalanan jaringan + start Apps Script (±1–2 detik), dan bila kursor / jari sudah mendekat sebelum klik, waktu itu sebagian besar sudah berjalan.

**Struktur database baru** — **tidak ada.** Sheet `Riwayat_Debitur` (v1.21) dipakai apa adanya; ia menyimpan 13 bulan terakhir, sehingga saat data terbaru Desember 2026, rentangnya **Dec 25 – Dec 26**. Properti skrip baru (otomatis, bukan rahasia): `VER_rwdm` — hanya muncul bila sheet `Riwayat_Debitur` diedit manual.

**Cara mengisi kolom Dec 25** (pilih salah satu):

| Cara | Hasil |
|---|---|
| **Import base data tanggal 31/12/2025** lewat menu import yang biasa (spreadsheet lain, format sama) | Kolom **Dec 25** terisi **dan** ▲ / ▼ Jan 26 bisa diklik (rincian per debitur). Dihitung otomatis oleh pemicu ±5–15 menit, atau langsung dengan menjalankan `hitungRiwayatPerforma` lalu `siapkanRincianPerforma`. |
| **Performance → Riwayat bulan lalu** (Super Admin) dari spreadsheet base data Desember 2025 | Kolom **Dec 25** terisi (angka per RM); ▲ / ▼ Jan 26 tampil tetapi **tidak bisa diklik** (unggah manual tidak menyimpan rincian per rekening). |

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Performa`, `Pipeline`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Performa`, `Pipeline` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. **Siapkan cache rincian sekarang (disarankan, sekali):** di editor Apps Script pilih fungsi **`siapkanRincianPerforma`** → **Jalankan** (±10–60 detik). Tanpa langkah ini, pemicu warmup menyiapkannya sendiri dalam ±5 menit; selama itu klik pertama tiap bulan masih membaca sheet sekali.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/api.js`, `js/performa.js`, `js/pipeline.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell:
   ```powershell
   cd "C:\Users\User Account\Desktop\0 APP SCRIPT\1. REPOSITORI\4. FINSIGHT\ME\finsight-frontend"
   git add index.html sw.js css/style.css js/app.js js/api.js js/performa.js js/pipeline.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.22.0 - kolom Dec 25, rincian naik turun cepat, pipeline semua RM, header Performance rata tengah"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.22.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.22.0**.

> **Urutan: backend dulu, baru frontend.** Kolom Dec 25, rincian cepat & nama tanpa pipeline membutuhkan backend v1.22. Frontend baru dengan backend lama tetap berjalan (kolom & daftar nama seperti v1.21); frontend lama dengan backend baru juga aman.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Performance → SME → **Semua** (pilihan bulan) | Kolom pertama **Dec 25** (bertanda – bila data Desember 2025 belum ada) |
| 2 | Performance → **SBP** | Header **Angsuran** & selnya tanpa tulisan *otomatis* |
| 3 | Header tabel Performance | Semua judul kolom di tengah sel |
| 4 | Arahkan kursor ke angka ▲ / ▼ lalu klik | Rincian tampil tanpa lama menunggu "Mencocokkan debitur per rekening…" |
| 5 | Pipeline SME / SBP | Bagian *Per RM / Per PRM / ARM* memuat semua nama; yang belum ada pipeline bertanda *Belum ada pipeline* |

> **Catatan v1.22**
> - Dec 25 hanya bisa dirinci bila datanya masuk lewat **import base data** (31/12/2025). Ketika data Januari 2027 nanti masuk, rentang 13 bulan bergeser sendiri (Jan 26 – Jan 27) dan kolom bulan menjadi *Dec 26* saja (tahun berjalan berganti).
> - Daftar nama Pipeline mengikuti **Pengguna & Peran**: RM / PRM-ARM berstatus **Aktif**. Pengguna Nonaktif tidak tampil kecuali masih punya pipeline.
> - Edit langsung sheet `Riwayat_Debitur` tetap tidak disarankan; bila terjadi, cache rincian otomatis dibaca ulang.
> - **Uji otomatis backend**: `node test/v122.test.js` → **43 lulus**; `v121` → **43**; `v120` → **43**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.21.0 (dari v1.20.0) — filter produk pilih banyak, cakupan BBM/PRM, rincian naik / turun Movement</b></summary>

Data debitur, sheet & kolom lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar butir di bawah tidak diubah.

> **Belum memasang v1.20.0?** Langkah di bawah sudah mencakup semua perubahan sebelumnya (lihat juga *Riwayat v1.20* — fungsi `hitungUlangRiwayatPerforma`).

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Filter produk pilih banyak** — Daftar Debitur & Penagihan | Tombol **Semua Produk** kini membuka daftar centang: pilih beberapa produk sekaligus (mis. **BCM, SCF, KPP SUPPLY & CCC**), lengkap dengan jumlah debitur per produk. Panel tetap terbuka selama mencentang, tertutup saat klik di luar / Esc; centang **Semua Produk** untuk kembali. Kotak Total Debitur, Total Baki Debet, Kol., tabel, Excel/PDF/Cetak mengikuti pilihan. Tautan lama dari Dashboard (1 produk) tetap berlaku. |
| 2 | **Filter Unit hanya Super Admin** | Pilihan **Semua Unit** di Daftar Debitur hanya tampil untuk Super Admin; peran lain tidak lagi melihatnya (kolom filter lain melebar). |
| 3 | **Daftar Debitur SME — BBM, SME Credit Risk, Branch Manager** | Sub-menu **SME** menampilkan **semua debitur SME** (bukan hanya bawahan). Debitur di luar bawahan bertanda **di luar bawahan** dan bersifat **lihat saja** (tanpa centang blast, tombol WA, maupun ubah No HP). Menu lain (Dashboard, Kualitas, Penagihan, Daftar Debitur SBP, Performance SBP) **tetap per bawahan** seperti sebelumnya. |
| 4 | **PRM / ARM — Dashboard & Daftar Debitur SBP sesuai NPP** | Dashboard (kartu, grafik per produk, komposisi, pembanding bulan lalu) dan Daftar Debitur **Semua / SBP** (Total Debitur, Total Baki Debet, Lancar, Perhatian, NPL serta daftarnya) kini hanya debitur ber-**NPP_RM** milik PRM / ARM tersebut. Debitur **KUR PMI** PRM lain tetap dapat dilihat di sub-menu **KUR PMI** (saklar *KUR PMI tampil untuk semua peran* tidak berubah). |
| 5 | **Performance — klik ▲ / ▼** | Angka naik / turun di Movement (setiap RM, kolom bulan & terkini, juga baris **Total**) bisa **diklik** → jendela rincian: BD bulan lalu → bulan itu, kelompok **Baru · Naik · Pindah dari RM lain · Turun · Lunas / keluar · Pindah ke RM lain** (jumlah & nominal; klik untuk menyaring), daftar debitur (Nama, Rek Pinjaman, Produk, BD kedua posisi, Selisih, Keterangan mis. *Pindah ke RUDI (20002)*), pencarian & **Excel**. Total selisih selalu sama dengan angka ▲ / ▼ yang diklik. Pada baris Total, perpindahan antar RM di dalam segmen dihitung naik / turun. Hak lihat sama dengan Movement (RM hanya miliknya). |
| 6 | **Perbaikan kecil isian Performance** | Kotak isian langsung memilih seluruh angka saat diklik, tanpa timer — angka yang diketik cepat tidak lagi tertimpa. |

**Struktur database baru**

| Sheet | Kolom | Keterangan |
|---|---|---|
| **`Riwayat_Debitur`** *(baru, dibuat otomatis)* | `Periode`, `Tgl_Data`, `Kunci_RM`, `Kunci_Rek`, `Rek_Pinjaman`, `Nama_Debitur`, `Produk`, `Baki_Debet` | Posisi **akhir bulan per rekening aktif** untuk rincian ▲ / ▼ (±3.500 baris per bulan). Diisi otomatis oleh pemicu warmup dari base data, aturan pengelompokan sama persis dengan Riwayat_RM. Disimpan **13 bulan terakhir** (12 bulan bisa diklik); yang lebih tua dibuang otomatis. **Tetap ada walaupun base data bulan itu nanti dihapus.** Jangan diubah manual. |

Properti skrip baru (otomatis, bukan rahasia): `RWD_SIDIK`. Tidak ada kolom baru di sheet lama.

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Akses`, `Performa`.

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Akses`, `Performa` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. **Isi Riwayat_Debitur sekarang (disarankan, sekali):** di editor Apps Script pilih fungsi **`hitungRiwayatPerforma`** → **Jalankan** (±2–5 menit). Sheet `Riwayat_Debitur` dibuat & diisi untuk bulan-bulan yang base datanya masih ada. Bila log menyebut *bulan tersisa*, jalankan sekali lagi. Tanpa langkah ini, pemicu warmup mengisinya sendiri dalam ±15–30 menit; selama itu angka ▲ / ▼ belum bisa diklik.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/performa.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/pages.js js/performa.js js/demo.js js/juklak.js js/vendor PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.21.0 - filter produk pilih banyak, cakupan BBM/PRM, rincian naik turun Movement"
   git push
   ```
   (Perintah ini juga mencakup berkas v1.20 — aman walau sudah pernah di-commit.)
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.21.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.21.0**.

> **Urutan: backend dulu, baru frontend.** Butir 3 (SME semua) & 5 (rincian) membutuhkan backend v1.21; frontend baru dengan backend lama tetap berjalan (tanpa kedua fitur itu).

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Daftar Debitur → **Semua Produk** → centang BCM, SCF, KPP SUPPLY, CCC | Tombol tertulis *BCM, SCF +2*, angka kotak & tabel hanya 4 produk itu |
| 2 | Login sebagai RM / PRM | Filter **Unit** tidak ada |
| 3 | Login BBM / Branch Manager → Daftar Debitur → **SME** | Ada baris bertanda *di luar bawahan* (lihat saja) |
| 4 | Login PRM → Dashboard | Jumlah debitur = debitur dengan NPP_RM PRM itu |
| 5 | Performance → klik angka ▼ / ▲ | Jendela rincian; *Perubahan* = angka yang diklik |

> **Catatan v1.21**
> - Untuk BBM / SME Credit Risk / Branch Manager, angka tab **Semua** tetap per bawahan, sedangkan tab **SME** memuat semua SME — sehingga Semua ≠ SME + SBP. Ini disengaja (permintaan butir 2).
> - Rincian ▲ / ▼ mencocokkan **Rek Pinjaman**. Rekening yang nomornya berganti (mis. restrukturisasi dengan rekening baru) tercatat *Lunas* di posisi lama & *Baru* di posisi baru.
> - Bulan yang riwayatnya berasal dari **unggah manual** (*Riwayat bulan lalu*) tidak punya rincian per rekening, sehingga angkanya tidak bisa diklik.
> - **Uji otomatis backend**: `node test/v121.test.js` → **43 lulus**; `v120` → **43**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.20.0 (dari v1.19.0) — penampil PDF Juklak, isian Performance instan, angka bulan sesuai database</b></summary>

Data debitur, sheet & kolom, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. **Tidak ada sheet atau kolom baru.** Fitur lain di luar butir di bawah tidak diubah.

> **Belum memasang v1.19.0 / v1.18.0 / v1.17.0?** Langkah di bawah sudah mencakup semua perubahan sebelumnya. Bila v1.17 belum pernah dipasang, setelah deploy backend jalankan juga fungsi `siapkanJuklak` sekali (lihat *Riwayat v1.17*).

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Juklak — PDF dibuka di dalam aplikasi** | Klik berkas → **penampil PDF di dalam FinSight** (tanpa tab baru), sama di laptop & HP (Chrome Android yang dulu langsung mengunduh pun kini bisa membaca di aplikasi). PDF & pustaka penampil diunduh **paralel**; pustaka sudah mulai disiapkan saat kursor/jari menyentuh berkas. Halaman digambar hanya saat mendekati layar dan dilepas saat jauh (hemat memori HP). Ada **nomor halaman**, **zoom − / +** (ketuk persen = pas lebar), **Unduh**, dan **Buka di tab baru** (untuk cetak / cari teks). Tutup dengan **✕**, **Esc**, atau tombol **Kembali** HP — tetap di menu Juklak. PDF yang pernah dibuka terbuka **instan** dari cache. |
| 2 | **Performance — isian berpemisah ribuan** | Saat mengetik di Pipeline / Angsuran / Penurunan / Pencairan Eksisting / Optimalisasi, titik pemisah muncul **langsung** (5000000 → **5.000.000**) dengan kursor tetap di tempatnya; Backspace di belakang titik menghapus angka; tempel teks seperti `Rp 7.500.000,00` terbaca 7.500.000. Keyboard angka di HP. |
| 3 | **Performance — Simpan tanpa jeda** | Klik **Simpan** → jendela **langsung tertutup** dan angka, Proyeksi BD, Proyeksi Vs Baki Debet serta total di tabel **berubah seketika**; server menyimpan di latar (baris bertanda *menyimpan*, lalu notifikasi *tersimpan*). Server sibuk → diulang otomatis. Gagal (mis. sinyal putus) → angka **dikembalikan** ke semula + pesan, tidak ada angka palsu yang tertinggal. |
| 4 | **Performance — baris BD 0 disembunyikan** | Baris RM / PRM / ARM yang **Baki Debet terkini & akhir bulan lalu = 0** dan belum ada isian disembunyikan. Di bawah tabel tertulis jumlah yang disembunyikan + tombol **Tampilkan**. Total & grafik tetap mencakup semua. Baris milik pengguna sendiri selalu tampil (agar tetap bisa mengisi Pipeline). |
| 5 | **Performance — angka bulan sesuai database** | Penyebab selisih (contoh AKHMAD ALDIYA YUSUF Jun–Sep): riwayat bulan lama **hanya dihitung ulang bila muncul tanggal yang lebih baru**. Bila isi tanggal yang sama diganti (import *Timpa*, edit, hapus lalu unggah ulang), angka lama tetap tampil. Kini tiap tanggal akhir bulan punya **sidik isi**: isi berubah → bulan itu dihitung ulang otomatis; base data sebuah bulan dihapus seluruhnya → angka otomatisnya ikut dibuang. Riwayat hasil **unggah manual** (tombol *Riwayat bulan lalu*) dan bulan **sebelum** base data tertua (arsip) tidak disentuh. Selama menyesuaikan tampil catatan *sedang dihitung (±5 menit)*. |
| 6 | **Performance — baris tanpa NPP_RM** | Sesuai keputusan Anda: baris base data yang **NPP_RM-nya kosong dihitung ke RM yang namanya sama** (huruf besar/kecil & spasi diabaikan; nama terpotong ≥ 12 huruf seperti `…YARLANTR` juga cocok). Bila sebuah nama dipakai 2 NPP berbeda, tidak ditebak (tetap baris tersendiri). KUR PMI tetap tidak dihitung untuk peran RM (aturan v1.15). Hanya untuk perhitungan Performance — hak lihat Daftar Debitur tetap berdasarkan NPP. |
| 7 | **Hapus Tanggal Base Data — tanpa galat 524** | Gerbang Cloudflare memutus permintaan yang lebih dari 100 detik. v1.19 memberi jatah 200 detik per permintaan, sehingga browser menerima **524** padahal server masih menghapus (kartu tampak tertahan di *Menghapus 4 tanggal…*). Kini jatahnya **70 detik**, lalu dilanjutkan otomatis. Data dibangun ulang di permintaan itu hanya bila waktunya masih cukup. |

**Struktur database baru:** tidak ada sheet / kolom baru. Dua **Properti skrip** dibuat otomatis oleh sistem (bukan rahasia, jangan diubah manual): `DATA_SIDIK` (sidik isi base data per bulan) dan `RWY_SIDIK` (sidik yang dipakai riwayat). Ukurannya < 2 KB.

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Performa` (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Performa` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.
3. **Samakan riwayat Performance sekarang (disarankan, sekali):** di editor Apps Script pilih fungsi **`hitungUlangRiwayatPerforma`** → **Jalankan**. Log: *Riwayat Performance disamakan dengan base data: n bulan dihitung ulang* (±1–4 menit). Bila tertulis *bulan tersisa*, jalankan sekali lagi. Tanpa langkah ini pun pemicu warmup menyamakannya sendiri dalam ±10–20 menit.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/juklak.js`, `js/performa.js`, `PANDUAN-INSTALASI.md`. **Berkas baru:** folder `js/vendor/pdfjs/` (penampil PDF pdf.js dari Mozilla, lisensi Apache-2.0 — `LICENSE` ikut disertakan): `pdf.min.js`, `pdf.worker.min.js`, `LICENSE`, `standard_fonts/…`. Ukurannya ±2,6 MB, tetapi **hanya diunduh saat PDF pertama dibuka**, lalu tersimpan di cache.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/juklak.js js/performa.js js/vendor PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.20.0 - penampil PDF Juklak, isian Performance instan"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.20.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.20.0**.

> **Urutan: backend dulu, baru frontend.** Frontend baru tetap berjalan dengan backend v1.19 (penampil PDF & simpan instan murni di browser), tetapi perbaikan angka bulan (butir 5–6) dan jatah hapus 70 detik (butir 7) ada di backend.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade — cek cepat**

| # | Cek | Hasil yang benar |
|---|---|---|
| 1 | Juklak → klik sebuah PDF | Terbuka di dalam aplikasi, tertulis *Hal. 1 / n*; tombol ✕ / Kembali menutupnya |
| 2 | Performance → ikon pensil → ketik `5000000` di Pipeline | Tampil `5.000.000` saat mengetik |
| 3 | Klik **Simpan** | Jendela langsung tertutup, angka di tabel langsung berubah, lalu notifikasi *tersimpan* |
| 4 | Performance → baris AKHMAD ALDIYA YUSUF (setelah langkah A3) | Kolom Jun 26–Sept 26 mengikuti isi base data sekarang (kosong bila memang tidak ada) |

> **Catatan v1.20**
> - Penampil di dalam aplikasi menampilkan halaman sebagai gambar (tajam di layar HP). Untuk **mencari teks / mencetak**, pakai tombol **Buka di tab baru** (laptop) atau **Unduh**.
> - PDF berpassword tidak bisa dibuka di dalam aplikasi — tampil pesan + tombol Unduh.
> - Angka bulan Performance mengikuti **sheet Debitur di database FinSight**. Saat ini sheet itu masih berisi posisi **28/02/2026** dan **31/03/2026**. Bila tanggal itu memang tidak seharusnya ada, hapus lewat **Pengaturan → Import Data → Tanggal Base Data** — riwayat Feb/Mar otomatis ikut menyesuaikan.
> - Perbedaan kecil dengan pivot Excel biasa: FinSight hanya menghitung status **Aktif**, produk yang terdaftar, 1 baris per rekening (duplikat dibuang), dan KUR PMI tidak dihitung untuk peran RM.
> - **Uji otomatis backend**: `node test/v120.test.js` → **43 lulus**; `v119` → **29**; `v118` → **44**; `v117` → **69**; `v116` → **67**; `v115` → **37**; `v114` → **47**; `v113` → **48**; `tahap-a` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.19.0 (dari v1.18.0) — hapus tanggal & import tanpa "Server sibuk"</b></summary>

Data debitur, sheet & kolom, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. **Tidak ada sheet, kolom, atau Properti skrip baru.** Fitur lain di luar butir di bawah tidak diubah.

> **Belum memasang v1.17.0 / v1.18.0?** Langkah di bawah sudah mencakup semua perubahan sebelumnya. Bila v1.17 belum pernah dipasang, setelah deploy backend jalankan juga fungsi `siapkanJuklak` sekali (lihat *Riwayat v1.17*).

**Masalah yang diperbaiki: "Server sibuk, coba lagi" saat import data & hapus Tanggal Base Data beruntun**

Penyebabnya: Apps Script hanya mengizinkan **satu proses tulis dalam satu waktu** (kunci / *lock*). Hapus 1 tanggal dulu membaca **seluruh** sheet Debitur beserta rumusnya lalu **menulis ulang seluruh sisa sheet** sambil memegang kunci (±1,8 juta sel untuk 20 ribu baris — puluhan detik). Import memegang kunci sambil membaca spreadsheet sumber dan membangun ulang data. Klik berikutnya menunggu kunci > 30 detik → *Server sibuk*.

| # | Bagian | Perubahan |
|---|---|---|
| 1 | **Hapus Tanggal Base Data — server** | Hanya **1 kolom** (`Tgl_Data`) yang dibaca; baris tanggal itu dihapus **per blok** (`deleteRows`, biasanya 1 blok per tanggal), tanpa menulis ulang sheet. Rumus di baris lain tetap ada dan referensinya ikut bergeser dengan benar. Kunci dipegang per "iris" ±6 detik lalu dilepas sebentar, sehingga simpan / import pengguna lain tidak tertahan. Data dibangun ulang **sekali** setelah semua selesai, **di luar** kunci. Baris yang sangat tersebar (> 300 blok) memakai cara lama sekali tulis. |
| 2 | **Hapus banyak tanggal sekaligus** | Menu **Pengaturan → Import Data → Tanggal Base Data** kini punya **kotak centang** per tanggal, **Pilih semua riwayat**, dan tombol **Hapus n tanggal** → 1 konfirmasi, **1 permintaan**, data dibangun ulang 1 kali. Sistem menolak menghapus **semua** tanggal sekaligus (minimal 1 tersisa). |
| 3 | **Klik Hapus beruntun** | Tidak pernah ada 2 penghapusan berjalan bersamaan: klik berikutnya tampil **Menunggu…** dan otomatis **digabung** ke permintaan berikutnya. Data dimuat ulang **sekali** setelah semua selesai. |
| 4 | **Import** | Spreadsheet **sumber dibaca sebelum** kunci diambil; kunci hanya dipegang selama membaca-menulis database FinSight; data dibangun ulang **setelah** kunci dilepas. Kunci ditunggu hingga 60 detik (dulu 30). |
| 5 | **Server sibuk → diulang otomatis** | Server mengirim kode `BUSY` (belum ada data yang ditulis, aman diulang). Hapus tanggal & Jalankan import **mengulang otomatis** hingga 5× (tampil *Server sedang memproses — mencoba lagi* / *Menunggu proses lain…*), sehingga pesan *Server sibuk* tidak lagi muncul dalam pemakaian normal. |
| 6 | **Snapshot kolektibilitas (pemicu harian / awal bulan)** | Data dibaca & dibangun **di luar** kunci (dulu di dalam), sehingga tidak bertabrakan dengan import / hapus. |

**Hasil ukur (simulasi Apps Script, 6 tanggal × 3.400 baris = 20.400 baris; sel sheet Debitur yang disentuh SELAMA kunci dipegang)**

| Momen | v1.18.0 | v1.19.0 |
|---|---|---|
| Hapus 1 tanggal | 1.774.858 sel | **20.429 sel** (1 kolom) + 1× hapus blok |
| Hapus 3 tanggal | 3.549.774 sel, 3 permintaan, data dibangun 3× | **17.029 sel, 1 permintaan, data dibangun 1×** |
| Import 3.400 baris baru | 812.723 sel + bangun data **di dalam** kunci | **493.087 sel**, bangun data **di luar** kunci, sumber dibaca di luar kunci |
| Pindah 27 menu & sub-halaman (mode demo, latensi 1 dtk) | 39–96 ms | 39–98 ms, 0 panggilan menunggu (tidak berubah) |

> Waktu nyata di Google bergantung pada server Google. Sebagai gambaran, membaca/menulis ±1,8 juta sel memakan puluhan detik, sedangkan ±20 ribu sel + 1 hapus blok umumnya hanya beberapa detik.

**Struktur database baru:** **tidak ada.**

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Migrasi` (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Migrasi` → Simpan; bila v1.18 belum dipasang, ganti juga `Juklak` & `Performa`.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan fungsi apa pun.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/auth.js js/pages.js js/juklak.js js/performa.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.19.0 - hapus tanggal & import tanpa server sibuk"
   git push
   ```
   (Perintah ini juga mencakup berkas v1.17 & v1.18 — aman walau sudah pernah di-commit.)
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.19.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.19.0**.

> **Urutan: backend dulu, baru frontend.** Bila frontend tayang lebih dulu, hapus tetap berjalan satu per satu (antrean & ulang otomatis sudah aktif), hanya belum memakai cara hapus cepat dari server baru.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Hapus beberapa tanggal lama sekaligus | Pengaturan → Import Data → Tanggal Base Data → centang tanggal → **Hapus n tanggal** |
| 2 | Coba klik **Hapus** beruntun pada 2–3 tanggal | Tanggal berikutnya tampil *Menunggu…* lalu ikut terhapus — tanpa *Server sibuk* |
| 3 | Jalankan import seperti biasa | Pengaturan → Import Data → Pindai → Jalankan import |

> **Catatan v1.19**
> - Penghapusan baris memakai fitur hapus baris Google Sheets: **jumlah baris sheet Debitur ikut berkurang** (dulu baris kosong ditinggalkan di bawah). Rumus di baris lain tetap ada dan referensinya ikut bergeser dengan benar.
> - Menghapus **sangat banyak** tanggal sekaligus (mis. ratusan ribu baris) dikerjakan bertahap otomatis: bila belum selesai dalam ±3 menit, aplikasi melanjutkan sendiri (tampil *Masih menghapus…*).
> - **Uji otomatis backend** (repository backend): `node test/v119.test.js` → **29 lulus**; `node test/v118.test.js` → **44 lulus**; `node test/v117.test.js` → **69 lulus**; `node test/v116.test.js` → **67 lulus**; `node test/v115.test.js` → **37 lulus**; `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.18.0 (dari v1.17.0) — Proyeksi SME + Optimalisasi, SBP per bawahan, unggah Juklak RM/PRM/BBM</b></summary>

Data debitur, sheet & kolom, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. **Tidak ada sheet, kolom, atau Properti skrip baru.** Fitur lain di luar 2 butir di bawah tidak diubah.

> **Belum memasang v1.17.0?** Langkah di bawah sudah mencakup semua perubahan v1.17.0 — cukup jalankan langkah v1.18.0 ini, **lalu** jalankan juga fungsi `siapkanJuklak` sekali (langkah v1.17 A.3, lihat *Riwayat* di bawah).

**Yang berubah di v1.18.0**

| # | Bagian | Perubahan |
|---|---|---|
| 1a | **Performance SME — rumus Proyeksi BD** | Proyeksi BD = BD akhir bulan lalu + Pipeline − Angsuran − Penurunan + Pencairan Eksisting **+ Optimalisasi** (sebelumnya Optimalisasi dikurangi). Dihitung otomatis di tabel, baris Total, dan pratinjau jendela isian. Proyeksi Vs Baki Debet tetap = Proyeksi BD − BD akhir bulan lalu. Rumus SBP **tidak berubah** (BD akhir bulan lalu + Pipeline − Angsuran). |
| 1b | **Performance SBP untuk BBM, SME Credit Risk & Branch Manager** | Tab **SBP** kini hanya menampilkan **PRM / ARM bawahannya** — sesuai kolom **Upliner (atasan langsung)** di menu **Pengguna & Peran**, termasuk bawahan bertingkat (mis. Branch Manager → BBM → PRM). Baris Total & grafik SBP = total bawahan saja. Bila bawahan belum diatur, tab SBP kosong dengan petunjuk. Tab **SME** untuk ketiga peran ini **tetap semua RM** (seperti v1.17). RM, PRM / ARM & Super Admin **tidak berubah**. |
| 2 | **Juklak — hak unggah** | **RM, PRM / ARM & Business Banking Manager** kini dapat **mengunggah PDF** lewat tombol **+** pada folder (folder SME maupun SBP). Mereka hanya dapat **mengganti** berkas bernama sama yang **mereka unggah sendiri**; berkas unggahan orang lain tidak bisa ditimpa (pesan: ganti nama berkas / minta Super Admin). **SME Credit Risk & Branch Manager** (dan peran lain): **hanya lihat & unduh**. **Hapus** berkas tetap **khusus Super Admin**. Setiap unggah tercatat di Audit_Log (`UNGGAH_JUKLAK` / `GANTI_JUKLAK`, beserta NPP pengunggah); percobaan unggah oleh peran yang tidak berhak tercatat `AKSES_DITOLAK`. |

**Struktur database baru:** **tidak ada.** Data bawahan memakai kolom **Upliner** sheet Pengguna yang sudah ada; pengunggah Juklak dibaca dari kolom **Oleh** sheet Juklak yang sudah ada.

**Siapa boleh mengunggah Juklak** (ditentukan dari **nama peran**, sama seperti pengenalan peran RM / PRM / BBM di menu lain)

| Nama peran mengandung | Unggah | Ganti berkas bernama sama | Hapus |
|---|---|---|---|
| Super Admin | ✅ | ✅ semua berkas | ✅ |
| `RM` / `Relationship Manager`, `PRM` / `ARM` | ✅ | hanya unggahan sendiri | — |
| `Business Banking Manager` / `BBM` | ✅ | hanya unggahan sendiri | — |
| `SME Credit Risk` / `SCR`, `Branch Manager` / `BM`, peran lain | — (lihat & unduh) | — | — |

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Juklak`, `Performa` (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Juklak`, `Performa` → Simpan; bila v1.17 belum dipasang, ganti juga `Data`.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment` maupun fungsi lain.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/juklak.js`, `js/performa.js`, `js/demo.js`, `PANDUAN-INSTALASI.md` (perintah `git add` di bawah juga mencakup `css/style.css` & `js/auth.js` dari v1.17 — aman walau sudah pernah di-commit).

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/auth.js js/juklak.js js/performa.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.18.0 - Proyeksi SME + Optimalisasi, SBP per bawahan, unggah Juklak RM/PRM/BBM"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.18.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.18.0**.

> **Urutan wajib: backend dulu, baru frontend.** Bila frontend tayang lebih dulu, tombol **+** Juklak belum muncul untuk RM / PRM / BBM, dan angka Proyeksi tetap dari server lama sampai backend diperbarui.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Pastikan **Upliner** setiap PRM / ARM sudah diisi (atasan langsungnya BBM, dan BBM → Branch Manager / SME Credit Risk bila bertingkat) | Pengguna & Peran → ✏️ pengguna → *Upliner (atasan langsung)* |
| 2 | Cek tab SBP dari akun BBM / SME Credit Risk / Branch Manager | Performance → SBP: hanya bawahannya |
| 3 | Cek Proyeksi SME | Performance → SME → ✏️ isi Optimalisasi → Proyeksi **bertambah** |
| 4 | Cek Juklak | Akun RM: tombol **+** ada, tanpa ikon hapus · Akun Branch Manager / SME Credit Risk: tanpa tombol **+** |

> **Catatan v1.18**
> - Isian yang sudah tersimpan tidak berubah; hanya **hasil** Proyeksi SME yang dihitung ulang dengan rumus baru (Optimalisasi ditambahkan).
> - PRM / ARM tanpa NPP terdaftar di menu Pengguna (mis. NPP di base data yang belum punya akun) tidak bisa menjadi bawahan siapa pun, sehingga hanya terlihat oleh Super Admin di tab SBP.
> - **Uji otomatis backend** (repository backend): `node test/v118.test.js` → **44 lulus**; `node test/v117.test.js` → **69 lulus**; `node test/v116.test.js` → **67 lulus**; `node test/v115.test.js` → **37 lulus**; `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.17.0 (dari v1.16.0) — Juklak siap saji, responsif, Performance Movement SME / SBP</b></summary>

Data debitur, sheet & kolom lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar 3 butir di bawah tidak diubah.

> **Belum memasang v1.16.0?** Langkah di bawah sudah mencakup semua perubahan v1.15.0 & v1.16.0 — cukup jalankan langkah v1.17.0 ini.

**Yang baru di v1.17.0**

| # | Bagian | Isi |
|---|---|---|
| 1 | **Juklak: PDF tidak lagi tertahan di "Memuat… 0%"** | Penyebab lama: setiap bagian unduhan membuat server **membaca & mengolah PDF utuh** (diubah ke daftar angka lalu ke base64) — untuk PDF 4 MB yang diambil 5 bagian, pekerjaan itu terjadi 5 kali sekaligus, dan persen baru bergerak setelah satu bagian utuh selesai. Sekarang tiap PDF disalin **sekali** menjadi beberapa **"bagian siap saji"** (berkas teks ±1 MB, privat di Drive). Membuka PDF cukup membaca bagian-bagian itu paralel — server tidak lagi mengolah PDF utuh. Bagian disiapkan saat unggah, dan untuk PDF lama oleh fungsi `siapkanJuklak()` / pemicu otomatis. Tab pemuat kini menampilkan **bilah bergerak + hitungan detik** (*Menyiapkan …*), lalu persen per bagian. PDF yang belum disiapkan tetap terbuka dengan cara lama. |
| 2 | **Responsif di semua menu** | **Login → Dashboard 1 panggilan** (data awal ikut di jawaban kode authenticator; sebelumnya 2 panggilan berurutan). **Performance dimuat terpisah & paralel**, sehingga daftar Juklak, Log, Pipeline, dll. tidak ikut menunggu perhitungan Performance. **Analisa disiapkan saat perangkat senggang** → buka pertama tanpa menunggu server. Di server: riwayat Performance **tidak lagi dihitung saat menu dibuka** dan **tidak lagi memegang kunci (lock) selama menghitung** (dulu bisa ±60 detik, membuat simpan Pipeline / unggah / isian pengguna lain ikut antre). |
| 3 | **Menu Performance baru — Movement SME & SBP** | Lihat tabel di bawah. Kartu angka, Contribution Skyline, dan saklar *Pipeline otomatis* v1.16 **dihapus**; tombol **Riwayat bulan lalu** (Super Admin) **tetap**. |

**Menu Performance (v1.17) — mengikuti Excel *Movement SME* & *Movement SBP***

| Bagian | Isi |
|---|---|
| **Sub-page** | **SME · RM** dan **SBP · PRM / ARM** (tab di atas). Pindah tab tanpa memuat ulang. |
| **Grafik garis** | Pergerakan Baki Debet **Januari–Desember tahun berjalan**: posisi **akhir tiap bulan**, bulan berjalan = posisi **terkini** (titik pink). Pimpinan melihat **total segmen**; RM / PRM / ARM melihat **miliknya sendiri**. Kursor / ketuk titik → nilai & naik/turun dibanding bulan sebelumnya. |
| **Kolom Baki Debet** | `Jan 26`, `Feb 26`, … `Sept 26`, `Oct 26`, `Nov 26` = posisi **akhir bulan** (Tgl_Data terakhir bulan itu, dari sheet `Riwayat_RM`), lalu kolom terkini, mis. **`02 Dec 26`**, langsung dari database. Di bawah tiap angka: **▲ / ▼ selisih dengan bulan sebelumnya** (contoh: Jan 21 M → Feb 23 M = ▲ 2,0 M). Kolom terkini dibanding akhir bulan lalu. |
| **Pilih bulan** | Chip bulan di atas tabel (klik untuk tampil/sembunyi) + **3 terakhir** / **Semua** / **Ciutkan**. Bawaan: **3 bulan terakhir + terkini**. |
| **SME (RM)** | Pipeline, **Angsuran**, Penurunan, Pencairan Eksisting, Optimalisasi = **isian manual**. **Proyeksi BD** = BD akhir bulan lalu + Pipeline − Angsuran − Penurunan + Pencairan Eksisting − Optimalisasi. |
| **SBP (PRM / ARM)** | Pipeline = **isian manual**; **Angsuran = otomatis** (jumlah kolom `Angsuran` debitur aktif di database, apa adanya). **Proyeksi BD** = BD akhir bulan lalu + Pipeline − Angsuran. |
| **Proyeksi Vs Baki Debet** | Proyeksi BD − BD akhir bulan lalu (hijau naik / merah turun). |
| **Dasar proyeksi** | **Posisi akhir bulan lalu** (mis. data terkini 2 Des → dasar **30 Nov**). Bila posisi akhir bulan lalu belum ada di riwayat, sementara dipakai BD terkini dan tampil peringatan. |
| **Siapa melihat** | **RM** & **PRM / ARM** → hanya barisnya sendiri (tanpa baris Total). **Business Banking Manager, SME Credit Risk, Branch Manager** & **Super Admin** → semua RM & PRM / ARM, dengan baris **Total**. |
| **Siapa mengisi** | Ikon ✏️ atau ketuk angka pada baris → jendela isian (ketik **Rupiah penuh**, pratinjau Proyeksi langsung). Boleh: pemilik NPP, atasannya (bawahan yang diatur di Pengguna), Super Admin. Isian berlaku untuk **periode bulan data terkini** (mis. Dec 26). Tercatat di Audit_Log (`UBAH_PERFORMANCE`). |
| **Daftar nama** | Semua RM / PRM / ARM di database & riwayat tampil — termasuk yang Baki Debetnya **0** dan NPP **tanpa nama** (ditampilkan NPP-nya). |
| **Format** | `Rp. 48,3 M` / `Rp. 750,0 Jt` — sama dengan Daftar Debitur. |

**Struktur database baru (semua dibuat otomatis — tidak perlu mengubah apa pun manual)**

| Lokasi | Tambahan | Keterangan |
|---|---|---|
| Sheet **`Juklak`** | Kolom baru **`Bagian`** (ujung kanan, kolom H) | Isi otomatis: `File_ID\|id1,id2,…` (ID berkas bagian siap saji). Kolom lama tidak bergeser. **Jangan diubah manual.** |
| Sheet **`Performance`** | Kolom baru **`Angsuran`** (ujung kanan, kolom J) | Angsuran SME (isian manual). Sheet & kolom dibuat otomatis saat isian pertama disimpan. |
| Google Drive | 📂 FinSight → 📂 Juklak → 📂 **`_bagian (salinan cepat — dikelola otomatis)`** | Berkas teks bagian siap saji, **privat** (tidak dibagikan). Ikut ke Sampah saat PDF diganti / dihapus. |
| Properti skrip | **`FOLDER_JUKLAK_BAG`** | ID folder `_bagian` (dibuat otomatis, bukan rahasia). |

Izin Google tidak bertambah.

**Hasil ukur (mode demo, latensi buatan 1 detik per panggilan server seperti GAS)**

| Momen | v1.16.0 | v1.17.0 |
|---|---|---|
| Kode authenticator → Dashboard tampil | 2.333 ms, 2 panggilan berurutan | **1.310 ms, 1 panggilan** |
| Buka Analisa pertama kali | 1.232 ms, 1 panggilan | **165 ms, 0 panggilan** (disiapkan saat senggang) |
| Buka Performance setelah aplikasi terbuka | 0 panggilan, tetapi ikut batch yang sama dengan daftar ringan | **50 ms, 0 panggilan** (dimuat paralel, terpisah) |
| Pindah ke 27 menu & sub-halaman (setelah termuat) | 39–84 ms | 47–96 ms, 0 panggilan menunggu |
| F5 di Daftar Debitur | 351 ms | 274 ms, 0 panggilan menunggu |
| Simpan isian Performance → tabel terbarui | 1 panggilan | 1 panggilan |
| Server: tiap bagian PDF Juklak | membaca + mengolah **PDF utuh** | membaca **1 berkas teks ±1 MB** saja |

> Waktu buka PDF Juklak di server produksi bergantung pada Google Drive & jaringan, sehingga tidak bisa diukur di mode demo. Bila suatu PDF butuh > 4 detik, browser mencatat `[Juklak] <nama>: n bagian siap saji, x MB, y dtk` di Console (F12) — kirimkan baris itu bila masih terasa lambat.

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Juklak`, `Performa` (berkas lain **tidak berubah**, tidak ada berkas baru).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Juklak`, `Performa` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment`.
3. **(Wajib, sekali)** Di editor Apps Script pilih fungsi **`siapkanJuklak`** → **Jalankan** → lihat log *Juklak siap saji: … PDF disiapkan*. Bila tertulis *… tersisa (jalankan lagi)*, jalankan sekali lagi. Tanpa langkah ini PDF lama tetap disiapkan otomatis oleh pemicu warmup (±5 menit sekali, sedikit demi sedikit) dan sementara dibuka dengan cara lama.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/auth.js`, `js/juklak.js`, `js/performa.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/auth.js js/juklak.js js/performa.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.17.0 - Juklak siap saji, responsif, Performance Movement SME/SBP"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.17.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.17.0**.

> **Urutan wajib: backend dulu, baru frontend.** Bila frontend tayang lebih dulu, menu Performance menampilkan pesan *server belum v1.17.0*; Juklak & login tetap berjalan dengan cara lama.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Jalankan `siapkanJuklak` sekali | Editor Apps Script (langkah A.3) |
| 2 | Lengkapi kolom **Jan 26 … Sep 26** (riwayat saat ini baru berisi Okt, Nov, Des) | Performance → **Riwayat bulan lalu** → link base data akhir bulan lama → **Pindai** → **Simpan riwayat** (ulangi per file / bulan) |
| 3 | Cek dari akun RM, PRM / ARM, dan BBM | Menu **Performance**: RM hanya barisnya di tab SME; PRM / ARM hanya barisnya di tab SBP; BBM melihat semua + Total |
| 4 | Cek Juklak | Keluar → masuk lagi → Juklak → buka PDF terbesar → tab menampilkan *Menyiapkan…* bergerak → PDF terbuka |

> **Catatan v1.17**
> - **Saklar *Pipeline otomatis*** (v1.16) tidak dipakai lagi: Pipeline selalu diisi manual. Nilai `PERFORMA_PIPELINE_OTO` di sheet Pengaturan dibiarkan (tidak berpengaruh).
> - Isian v1.16 yang sudah tersimpan (Pipeline, Penurunan, Pencairan Eksisting, Optimalisasi) tetap terbaca untuk bulan yang sama.
> - **Folder `_bagian` jangan dihapus.** Bila terlanjur terhapus, PDF tetap bisa dibuka (cara lama). Untuk menyiapkan ulang: kosongkan kolom **`Bagian`** di sheet Juklak → jalankan `siapkanJuklak`.
> - Angka **Angsuran SBP** memakai kolom `Angsuran` database **apa adanya** (pokok + bunga), sama dengan v1.16.
> - Uji coba "menandai menu dulu baru menggambar halaman" tidak dipasang: diukur di CPU 4× lebih lambat, tidak ada perbaikan nyata (halaman justru tampil ±15 ms lebih lambat).
> - **Uji otomatis backend** (repository backend): `node test/v117.test.js` → **69 lulus**; `node test/v116.test.js` → **67 lulus**; `node test/v115.test.js` → **37 lulus**; `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.16.0 (dari v1.15.0 / v1.14.0) — menu Performance per RM / PRM-ARM</b></summary>

Data debitur, sheet & kolom lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar daftar di bawah tidak diubah.

> **Belum memasang v1.15.0?** Langkah di bawah sudah mencakup semua perubahan v1.15.0 (Juklak tanpa jeda, PDF paralel, RM tanpa KUR PMI) — cukup jalankan langkah v1.16.0 ini.

**Yang baru di v1.16.0 — menu Performance** (di bawah *Pipeline*, terbuka untuk semua peran)

| # | Bagian | Isi |
|---|---|---|
| 1 | **Siapa melihat siapa** | **RM** & **PRM / ARM** → hanya performa **miliknya sendiri**. **BBM, Branch Manager, SME Credit Risk** (atasan) → dirinya & **bawahannya** (pilih nama). **Super Admin** & peran tanpa batasan data → semua RM / PRM / ARM. |
| 2 | **Nama & pengelompokan** | Per **NPP** (kolom `NPP_RM`); nama diambil dari kolom header **`RM`** sheet Debitur (nama terbanyak per NPP). Baris tanpa NPP dikelompokkan per nama RM. |
| 3 | **Kartu angka** | **Baki Debet** (posisi Tgl_Data terbaru) • **Pipeline** • **Angsuran** (jumlah kolom `Angsuran` semua debitur aktif NPP itu, **apa adanya** — angka di base data = pokok + bunga) • **Penurunan** • **Pencairan Eksisting** • **Optimalisasi** • **Proyeksi BD** = Baki Debet + Pipeline − Angsuran − Penurunan + Pencairan Eksisting − Optimalisasi • **Proyeksi BD vs Baki Debet** = Proyeksi BD − Baki Debet (hijau naik / merah turun). |
| 4 | **Isian manual per bulan** | Pipeline (bila tidak otomatis), Penurunan, Pencairan Eksisting, Optimalisasi. Diisi **pemilik NPP**, **atasannya**, atau **Super Admin**; kartu berubah langsung saat mengetik (pratinjau), lalu **Simpan isian**. Tercatat di Audit_Log (`UBAH_PERFORMANCE`). |
| 5 | **Pipeline otomatis** | Saklar khusus **Super Admin** di kartu isian: ON → Pipeline = jumlah **Rencana Pencairan** di menu Pipeline (NPP & periode yang sama, SME & SBP). OFF → diisi manual. |
| 6 | **Grafik Jan–Des** | Baki Debet **akhir tiap bulan** (posisi Tgl_Data terakhir di bulan itu) + garis putus-putus **Baki Debet terbaru**; kursor / ketuk titik → nilai bulan itu & selisihnya dengan posisi terbaru. Pilih tahun di kanan atas. Ada tabel *Lihat angka per bulan*. |
| 7 | **Contribution Skyline** | Kota 3D: 1 bangunan = 1 hari; tinggi = **Maks Kredit yang cair** hari itu (dari **Tgl Booking** debitur NPP itu di base data terbaru). Ringkasan: total pencairan, jumlah debitur cair, hari pencairan, hari tertinggi. |
| 8 | **KUR PMI** | Dihitung untuk **PRM / ARM** (dan atasan / Super Admin); **tidak** dihitung untuk **RM** (segmen SME) — sama dengan aturan v1.15. |

**Riwayat Baki Debet (grafik Jan–Des)**
- **Otomatis:** pemicu *warmupCache* (tiap 5 menit) mencatat posisi Baki Debet per RM untuk **setiap bulan yang ada di kolom Tgl_Data** sheet Debitur (tanggal terakhir tiap bulan) ke sheet **`Riwayat_RM`**. Bulan yang sudah tercatat tidak dihitung ulang, kecuali ada Tgl_Data yang lebih baru di bulan itu. Riwayat tetap tersimpan walau baris tanggal lama dihapus dari sheet Debitur.
- **Bulan sebelum v1.16 dipasang (mis. Jan–Nov 2026):** Super Admin → menu **Performance** → **Riwayat bulan lalu** → tempel link spreadsheet **base data akhir bulan lama** (format kolom sama dengan import Base Data; nama sheet opsional) → **Pindai** (cek bulan yang terbaca) → **Simpan riwayat**. File itu **hanya dibaca & dihitung** — sheet Debitur **tidak diubah**. Bila base data lama tidak punya kolom Tgl_Data, isi kolom **Periode**. Ulangi untuk tiap file / bulan.

**Struktur database baru**

| Lokasi | Tambahan | Keterangan |
|---|---|---|
| Spreadsheet database | Sheet baru **`Riwayat_RM`** | `Periode` (yyyy-MM), `Tgl_Data`, `NPP_RM`, `Nama_RM`, `Segmen`, `Jumlah_Debitur`, `Baki_Debet`, `Angsuran`, `Sumber` (Otomatis / Unggah), `Diperbarui`. **Dibuat otomatis.** Jangan diubah manual (bila terpaksa, hapus baris satu bulan → dihitung ulang otomatis bila bulan itu masih ada di sheet Debitur). |
| Spreadsheet database | Sheet baru **`Performance`** | `Periode`, `NPP_RM`, `Nama_RM`, `Pipeline`, `Penurunan`, `Pencairan_Eksisting`, `Optimalisasi`, `Diperbarui`, `Oleh`. **Dibuat otomatis** saat isian pertama disimpan. |
| Sheet `Pengaturan` | Kunci **`PERFORMA_PIPELINE_OTO`** | `Ya` / `Tidak` — diatur lewat saklar di menu Performance. |

Tidak ada kolom baru di sheet lama. Izin Google tidak bertambah.

**Hasil ukur (mode demo, latensi buatan 1 detik per panggilan server)**

| Momen | Hasil |
|---|---|
| Buka Performance pertama kali (setelah aplikasi terbuka) | **74 ms, 0 panggilan** (data ikut muat latar saat aplikasi dibuka) |
| Ganti ke RM lain yang belum pernah dibuka | 1.174 ms, 1 panggilan |
| Kembali ke RM sebelumnya / pindah menu lalu kembali | 64–101 ms, 0 panggilan |
| Simpan isian → kartu & grafik terbarui | 1 panggilan (data terbaru ikut dalam jawaban simpan) |

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Akses`, `Juklak`, **berkas baru `Performa`** (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   Pastikan daftar *Pushed* memuat **Performa.js**. (Atau manual: ganti **seluruh isi** `Kode`, `Data`, `Akses`, `Juklak`, lalu **+ → Skrip → beri nama `Performa`** dan tempel isi `Performa.js` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment`.
3. **(Disarankan, sekali)** Di editor Apps Script pilih fungsi **`hitungRiwayatPerforma`** → **Jalankan** → lihat log *Riwayat Performance: … bulan dihitung*. Tanpa langkah ini, riwayat tetap dihitung otomatis oleh pemicu warmup dalam ±5–10 menit.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/demo.js`, **berkas baru `js/performa.js`**, `PANDUAN-INSTALASI.md` (+ dari v1.15: `js/api.js`, `js/juklak.js`, `js/pakui.js`).

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/api.js js/app.js js/juklak.js js/pakui.js js/demo.js js/performa.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.16.0 - menu Performance RM / PRM-ARM"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.16.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.16.0**.

> **Urutan wajib: backend dulu, baru frontend.** Bila frontend tayang lebih dulu, menu Performance menampilkan pesan *server belum v1.16.0* (fitur lain tetap normal).

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Jalankan `hitungRiwayatPerforma` sekali | Editor Apps Script (langkah A.3) |
| 2 | Lengkapi riwayat bulan-bulan sebelum v1.16 | Performance → **Riwayat bulan lalu** → link base data akhir bulan lama → Pindai → Simpan |
| 3 | Tentukan sumber Pipeline | Performance → kartu isian → saklar **Pipeline otomatis** (ON = Rencana Pencairan menu Pipeline) |
| 4 | Cek dari akun RM & PRM | Login akun uji → menu **Performance** → hanya nama sendiri; isi Penurunan → Proyeksi berubah → Simpan |

> **Catatan v1.16**
> - **Angsuran** dipakai **apa adanya** dari kolom `Angsuran` (berisi pokok + bunga sesuai base data), sesuai keputusan. Karena baki debet hanya turun sebesar pokok, Proyeksi BD sedikit lebih rendah dari posisi riil (±porsi bunga sebulan).
> - **Skyline** dihitung dari debitur yang **masih ada di base data terbaru**; kredit yang sudah lunas & tidak ada lagi di base data tidak ikut.
> - Menu **Performance** selalu terbuka untuk semua peran (seperti Juklak) — isinya otomatis sesuai hak lihat, sehingga tidak muncul di daftar centang *Peran & Hak Akses Menu*.
> - **Uji otomatis backend** (repository backend): `node test/v116.test.js` → **65 lulus**; `node test/v115.test.js` → **37 lulus**; `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.15.0 (dari v1.14.0) — Juklak tanpa jeda, PDF paralel, RM tanpa KUR PMI</b></summary>

Data debitur, sheet & kolom, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. **Tidak ada sheet, kolom, atau Properti skrip baru.** Fitur lain di luar daftar di bawah tidak diubah.

**Yang berubah di v1.15.0**

| # | Perubahan |
|---|---|
| 1 | **Juklak:** tombol **Unggah PDF** di kepala halaman (dan di folder kosong) **dihapus** — unggah cukup lewat tombol **+** pada folder (Super Admin). |
| 2 | **Juklak tanpa jeda:** daftar Juklak ikut dimuat di belakang layar saat aplikasi dibuka (dalam 1 permintaan gabungan yang sudah ada) dan disimpan selama sesi → menu Juklak terbuka **seketika**, juga setelah F5. |
| 3 | **Buka PDF lebih cepat:** PDF diambil **paralel per bagian** (±900 KB per bagian, maks. 8), mulai diambil saat kursor/jari menyentuh berkas atau saat folder dibuka, dan disimpan selama sesi (buka ulang & setelah F5 = seketika). Tab pemuat menampilkan **persen**; tombol **Unduh** juga. **HP tanpa penampil PDF bawaan (mis. Chrome Android)** → PDF langsung **diunduh**, tidak lagi tertahan di tab *Memuat…*. |
| 4 | **Analisa** dibuka pertama kali: format & data analisa diambil dalam **1 permintaan** (sebelumnya 2 berurutan). |
| 5 | **KUR PMI tidak ditampilkan untuk peran RM** (peran ber-segmen **SME**): tidak muncul di Dashboard, Kualitas, Daftar Debitur, Penagihan, daftar produk, menu *Daftar Debitur → SBP → KUR PMI*, maupun pencarian — **meskipun** saklar *KUR PMI tampil untuk semua peran* = ON dan meskipun debiturnya tercatat atas NPP RM tersebut. PRM / ARM, BBM, Branch Manager, SME Credit Risk & Super Admin **tidak berubah**. |

**Hasil ukur (mode demo, latensi buatan 1 detik per panggilan server seperti GAS; PDF uji = PDF sintetis 3 MB)**

| Momen | v1.14.0 | v1.15.0 |
|---|---|---|
| Buka menu Juklak pertama kali (setelah aplikasi terbuka) | 1.118 ms, 1 panggilan | **50 ms, 0 panggilan** |
| Klik Juklak sesaat setelah login | 1.221 ms, 2 panggilan | 431 ms, 1 panggilan (menumpang muat latar) |
| Buka Analisa pertama kali | 2.305 ms, 2 panggilan berurutan | 1.232 ms, **1 panggilan** |
| Buka PDF 3 MB pertama kali | 4.005 ms | **1.911 ms** (4 bagian paralel) |
| Buka PDF 3 MB, kursor di atas berkas 300 ms sebelum klik | 4.019 ms | **1.571 ms** |
| Buka PDF yang sama setelah F5 | 3.987 ms | **36 ms, 0 panggilan** |
| Kembali ke menu yang pernah dibuka | 43–48 ms | 36–37 ms |

> Angka PDF memakai model kecepatan 1,5 MB/detik per eksekusi GAS. Di produksi angka mutlaknya bergantung pada jaringan & ukuran PDF, tetapi perbandingannya sama: PDF besar ±2× lebih cepat saat dibuka pertama, dan seketika saat dibuka ulang dalam sesi yang sama.

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, `Akses`, `Juklak` (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** skrip `Kode`, `Data`, `Akses`, `Juklak` dengan isi berkas `.js` yang baru → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment`.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `js/api.js`, `js/app.js`, `js/juklak.js`, `js/pakui.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js js/api.js js/app.js js/juklak.js js/pakui.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.15.0 - Juklak tanpa jeda, PDF paralel, RM tanpa KUR PMI"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.15.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.15.0**.

> **Urutan wajib: backend dulu, baru frontend.** Frontend v1.15 tetap berjalan dengan backend v1.14 (PDF diambil utuh seperti sebelumnya), tetapi KUR PMI untuk RM baru tersaring setelah backend v1.15 aktif.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Cek setelah upgrade**

| # | Cek | Hasil yang diharapkan |
|---|---|---|
| 1 | Login akun **RM** → Dashboard, Daftar Debitur, Kualitas | Tidak ada produk / debitur **KUR PMI**; menu *Daftar Debitur* tidak memuat tautan *KUR PMI* |
| 2 | Login akun **PRM / ARM** | KUR PMI tetap tampil seperti biasa |
| 3 | Menu **Juklak** (Super Admin) | Tidak ada tombol *Unggah PDF*; tombol **+** pada folder tetap ada |
| 4 | Buka PDF Juklak di laptop, lalu tutup tab & buka lagi | Tab pemuat menampilkan persen; pembukaan kedua seketika |
| 5 | Buka PDF Juklak di HP Android | PDF langsung terunduh (buka dari notifikasi / folder *Download*) |

> **Catatan v1.15**
> - Yang dimaksud **peran RM** = peran yang di **Pengaturan → Akses Data** bersegmen **SME** (bawaan: *RM / Relationship Manager*). Peran downliner (BBM, Branch Manager, SME Credit Risk) tetap melihat KUR PMI bawahannya.
> - Saat pertama login setelah upgrade, akun RM memuat ulang data sekali (versi data RM berganti agar data lama yang masih memuat KUR PMI tidak dipakai lagi).
> - Menu **Analisa** (Perangkat Analisa KUR PMI) tetap mengikuti centang di **Pengguna & Peran → Peran & Hak Akses Menu**; matikan centang *Analisa* untuk peran RM bila tidak diperlukan.
> - PDF Juklak yang sudah dibuka disimpan **hanya selama sesi** di perangkat itu (maks. 6 PDF) dan **dihapus otomatis saat keluar** / keluar otomatis karena tidak aktif.
> - **Uji otomatis backend** (repository backend): `node test/v115.test.js` → **37 lulus**; `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade v1.14.0 (dari v1.13.2) — Juklak SME/SBP, navigasi bawah pil, perbaikan tampilan HP</b></summary>

Data debitur, sheet & kolom lama, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar daftar di bawah tidak diubah.

**Yang berubah di v1.14.0**

| # | Perubahan |
|---|---|
| 1 | **Navigasi bawah HP** diganti bentuk **pil melayang** di tengah bawah layar: menu yang sedang dibuka tampil **ikon + nama** (memanjang halus), menu lain **ikon saja**. Isinya tetap: Dashboard, Debitur, Kualitas, Penagihan, Menu (titik merah Penagihan tetap ada). Tampilan desktop tidak berubah. |
| 2 | **Menu baru Juklak** (di bawah Analisa) berisi **2 folder: Juklak SME & Juklak SBP**, digambar sebagai folder kaca. Klik folder → terbuka & berkas mengipas; klik berkas → PDF dibuka di tab baru. Daftar berkas di bawah folder punya tombol **Buka** & **Unduh**. **Hanya PDF** (maks. **6 MB** per berkas). Semua peran boleh membaca; **unggah, ganti & hapus = Super Admin** (tombol **+** di folder atau **Unggah PDF**). |
| 3 | **Perbaikan tampilan HP:** Dashboard → kolom *Nama Debitur / Rek* di tabel *Prioritas Tindakan* beku (judul ikut beku & sejajar saat tabel digeser); Dashboard → **Posisi data** & **Semua Produk** sejajar 1 baris; Daftar Debitur → **Posisi data** & **Unduh** sejajar 1 baris (tombol *Sinkronkan* Super Admin di baris bawahnya); submenu Pipeline cukup **SME** & **SBP**; kotak mini dashboard Pipeline SME/SBP **2 kotak per baris**; Pengaturan → **Ubah kata sandi**: daftar aturan rata & tidak bertumpuk. |

**Struktur database baru**

| Lokasi | Tambahan | Keterangan |
|---|---|---|
| Spreadsheet database | Sheet baru **`Juklak`** | Kolom: `ID` (JKL-0001…), `Folder` (SME / SBP), `Nama_File`, `Ukuran` (byte), `File_ID` (ID berkas Drive), `Diunggah`, `Oleh` (NPP + nama). **Dibuat otomatis** saat PDF pertama diunggah (atau saat `setupAppEnvironment` dijalankan). Jangan diubah manual |
| Google Drive (folder FinSight) | Folder **📂 Juklak** → subfolder **SME** & **SBP** | Tempat PDF disimpan, **privat** (tidak dibagikan ke siapa pun). Dibuat otomatis. PDF yang dihapus/diganti dipindah ke **Sampah Drive** (bisa dipulihkan pemilik Drive 30 hari) |
| Properti skrip | `FOLDER_JUKLAK`, `FOLDER_JUKLAK_SME`, `FOLDER_JUKLAK_SBP` | ID folder di atas. **Diisi otomatis** — tidak perlu diisi manual, bukan rahasia |

Tidak ada kolom baru di sheet lama. Izin Google tidak bertambah (aplikasi sudah memakai Google Drive sejak v1.3 untuk format surat).

**A. Backend (Apps Script)** — berkas berubah: `Kode`, `Data`, dan **berkas baru `Juklak`** (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   Pastikan daftar *Pushed* memuat **Juklak.js**. (Atau manual: ganti **seluruh isi** `Kode` & `Data`, lalu **+ → Skrip → beri nama `Juklak`** dan tempel isi `Juklak.js` → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment`.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/demo.js`, `js/icons.js`, **berkas baru `js/juklak.js`**, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js css/style.css js/app.js js/pages.js js/demo.js js/icons.js js/juklak.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.14.0 - Juklak SME/SBP, navigasi bawah baru, perbaikan tampilan HP"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.14.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.14.0**.

> **Urutan wajib: backend dulu, baru frontend.** Bila frontend tayang lebih dulu, menu Juklak menampilkan pesan *server belum v1.14.0* (fitur lain tetap normal).

**C. Cloudflare Worker** — **tidak berubah** (batas permintaan 9 MB di Worker sudah cukup untuk PDF 6 MB).

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Unggah Juklak pertama | Menu **Juklak** → tombol **+** pada folder **Juklak SME** (atau SBP) → pilih berkas **.pdf** → tunggu notifikasi *Berkas diunggah* |
| 2 | Cek dari akun RM / PRM | Login akun uji → menu **Juklak** → klik folder → klik berkas (PDF terbuka) → **Unduh** |

> **Catatan v1.14**
> - **Hanya PDF asli** yang diterima (diperiksa di browser **dan** server): berkas Word/gambar yang namanya diganti `.pdf` ditolak. Simpan dokumen sebagai PDF terlebih dahulu. Batas 6 MB per berkas; bila lebih besar, kompres PDF-nya.
> - **Nama sama** di folder yang sama → aplikasi menanyakan *Ganti berkas lama?* (berkas lama dipindah ke Sampah Drive). Nama sama di folder berbeda boleh.
> - **Membuka PDF di HP:** Android biasanya menyimpan PDF ke folder *Download* lalu membukanya dengan aplikasi PDF; iPhone menampilkan PDF langsung. Bila browser memblokir tab baru, PDF otomatis diunduh.
> - Menu **Juklak** selalu terbuka untuk semua peran (seperti Pengaturan) dan tidak muncul di daftar centang *Peran & Hak Akses Menu*.
> - Setiap unggah, ganti & hapus tercatat di **Audit_Log** (`UNGGAH_JUKLAK`, `GANTI_JUKLAK`, `HAPUS_JUKLAK`).
> - **Uji otomatis backend** (repository backend): `node test/v114.test.js` → **47 lulus**; `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: perbaikan v1.13.2 (frontend saja) — ikon aplikasi terpasang ikut logo halaman login</b></summary>

**Yang berubah:** ikon aplikasi yang **dipasang** di HP atau desktop (Instal / *Tambahkan ke Layar Utama*) kini **mengikuti logo halaman login**.

| # | Perubahan |
|---|---|
| 1 | Ikon aplikasi terpasang = **logo halaman login** → bila kosong, **logo aplikasi** → bila keduanya kosong, ikon bawaan FinSight. |
| 2 | Ikon dibuat otomatis di perangkat (PNG 192 & 512 px, plus versi *maskable* berlatar putih untuk Android dan 180 px untuk iPhone/iPad). Tepi kosong logo dipangkas agar logo memenuhi ikon. |
| 3 | `sw.js` mengganti **hanya daftar ikon** di `manifest.json`. Isian lain (nama, warna, alamat mulai) tetap dari `manifest.json`. Ikon disimpan di cache peramban `finsight-ikon` yang tidak ikut terhapus saat versi naik. |
| 4 | Ikon tab browser tetap seperti v1.13.1 (logo aplikasi, atau logo login bila logo aplikasi kosong). |
| 5 | Teks bantuan di **Pengaturan → Logo Aplikasi → Logo halaman login** menyebutkan bahwa logo ini juga menjadi ikon aplikasi. Versi frontend & cache service worker naik ke **1.13.2**. |

Backend, Cloudflare Worker, sheet/kolom, Properti skrip, `manifest.json`, berkas di folder `icons/`, dan `js/config.js` **tidak berubah**. Tidak perlu `clasp push` atau deploy Apps Script.

**Langkah pasang** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/auth.js`, `js/pages.js`, `PANDUAN-INSTALASI.md` (daftar ini sudah mencakup v1.13.1; aman dipakai walau v1.13.1 belum di-push).

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js js/app.js js/auth.js js/pages.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.13.2 - ikon aplikasi terpasang ikut logo halaman login"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.13.2` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.13.2**.
3. Buka halaman masuk **sekali lagi** (muat ulang) agar ikon dibuat, lalu pasang aplikasinya: Chrome/Edge desktop → ikon **Instal** di bilah alamat; Android Chrome → menu ⋮ → **Instal aplikasi**; iPhone Safari → **Bagikan → Tambahkan ke Layar Utama**.

> **Perangkat yang sudah memasang FinSight sebelumnya**
> - **Chrome/Edge desktop & Android:** browser memperbarui ikon sendiri dalam beberapa hari setelah aplikasi dibuka (kadang meminta konfirmasi *perbarui aplikasi*). Untuk hasil langsung: hapus aplikasi lalu pasang ulang.
> - **iPhone/iPad:** iOS tidak pernah memperbarui ikon yang sudah ada. Hapus ikon dari layar utama, buka FinSight di Safari, lalu **Tambahkan ke Layar Utama** lagi.
> - Setelah Super Admin mengganti logo login, ikon baru berlaku untuk pemasangan berikutnya di tiap perangkat (perangkat perlu membuka halaman masuk sekali agar logo terbaru terunduh).

</details>

<details>
<summary><b>Riwayat: perbaikan v1.13.1 (frontend saja) — ikon tab browser di halaman masuk</b></summary>

**Masalah:** ikon di tab browser (favicon) di **halaman masuk** masih logo bawaan FinSight walaupun logo sudah diganti. Sebelumnya ikon tab baru ikut logo **setelah** pengguna masuk.

| # | Perubahan |
|---|---|
| 1 | Ikon tab browser kini ikut logo **juga di halaman masuk** (langsung dari logo tersimpan di perangkat, lalu diperbarui dari server). |
| 2 | Urutan ikon tab: **logo aplikasi** → bila kosong, **logo halaman login** → bila keduanya kosong, ikon bawaan FinSight. |
| 3 | Versi frontend & cache service worker naik ke **1.13.1** (`?v=` di `index.html` dan `sw.js`). |

Backend, Cloudflare Worker, sheet/kolom, Properti skrip, dan `js/config.js` **tidak berubah**. Tidak perlu `clasp push` atau deploy Apps Script.

**Langkah pasang** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/auth.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js js/app.js js/auth.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.13.1 - ikon tab ikut logo di halaman masuk"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.13.1` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.13.1**.

> **Catatan:** sejak **v1.13.2**, ikon aplikasi yang **terpasang di layar utama HP/desktop** (PWA) mengikuti logo halaman login (lihat bagian v1.13.2 di atas). Berkas di folder `icons/` hanya dipakai bila belum ada logo kustom.

</details>

<details>
<summary><b>Riwayat: upgrade ke v1.13.0 — Reset sandi saja & logo halaman login (dari v1.12.0)</b></summary>

Data, sheet & kolom, akun, kata sandi, authenticator, token Fonnte, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Pengguna **tidak** perlu login ulang. Fitur lain di luar 2 poin di bawah tidak diubah.

**Yang berubah di v1.13.0**

| # | Perubahan |
|---|---|
| 1 | **Pengguna & Peran → Reset akses → "Reset sandi saja"** (pilihan baru, di bawah *Reset sandi & 2FA*). Pilihan ini untuk pengguna yang **lupa sandi tetapi HP authenticator-nya masih ada**. Super Admin menerima **kode aktivasi** baru (sekali pakai, 24 jam, tampil sekali). **Authenticator tidak direset**, jadi pengguna tidak perlu scan QR ulang. Alur pengguna: **NPP + kode aktivasi → kode dari authenticator yang sudah ada → buat sandi baru → langsung masuk**. Sandi lama tidak berlaku dan tidak boleh dipakai lagi; semua sesi lama diakhiri. Selama menunggu, status keamanan pengguna tampil **Menunggu sandi baru**. Akun yang belum punya authenticator aktif tetap bisa direset dengan pilihan ini, lalu diminta mendaftarkan authenticator setelah membuat sandi |
| 2 | **Pengaturan → Logo Aplikasi**: Super Admin dapat mengatur **logo aplikasi** dan **logo halaman login** secara terpisah. **Logo aplikasi** (seperti sebelumnya) dipakai di sidebar, bilah atas HP, ikon tab browser, dan kop laporan. **Logo halaman login** (baru) bersifat opsional: unggah gambar lain untuk halaman masuk (mis. logo lengkap dengan nama instansi). Tombol **Pakai logo aplikasi** mengembalikan halaman masuk ke logo aplikasi. Ukuran logo & tampil/sembunyi nama tetap bisa diatur untuk keduanya |

**Struktur database baru**

| Lokasi | Tambahan | Keterangan |
|---|---|---|
| Sheet `Pengaturan` | 1 baris baru **`LOGIN_LOGO_DATA`** | Logo khusus halaman login (data gambar PNG/WEBP, maks. ±48.000 karakter = 1 sel). Kosong = memakai logo aplikasi. Baris dibuat otomatis saat logo login pertama kali disimpan (atau saat `setupAppEnvironment` dijalankan). Tidak ada sheet, kolom, atau Properti skrip baru |

Reset sandi saja memakai penyimpanan yang sudah ada (`CRED_<NPP>` & `AKT_<NPP>` di Properti skrip): rahasia authenticator dibiarkan, sandi dipindah ke riwayat.

**A. Backend (Apps Script)** — **3 berkas berubah**: `Kode`, `Auth`, `Data` (berkas lain **tidak berubah**).

1. Di PowerShell:
   ```powershell
   cd "…\finsight-backend\gas"
   clasp.cmd push
   ```
   (Atau manual: ganti **seluruh isi** 3 berkas di atas di editor Apps Script → Simpan.)
2. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama. Tidak perlu menjalankan `setupAppEnvironment`.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/auth.js`, `js/pages.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Di PowerShell (folder repository frontend):
   ```powershell
   git add index.html sw.js js/app.js js/auth.js js/pages.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.13.0 - reset sandi saja & logo login"
   git push
   ```
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.13.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.13.0**.

> **Urutan wajib: backend dulu, baru frontend.** Tombol *Reset sandi saja* otomatis **nonaktif** bila server masih versi lama. Server lama tidak mengenal pilihan ini; tanpa pengaman itu, permintaannya akan dianggap reset total.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Uji reset sandi saja | Pakai akun uji yang sudah ber-2FA: **Pengguna & Peran → Reset akses → Reset sandi saja** → catat kode. Di jendela penyamaran: NPP + kode → masukkan kode authenticator → **Buat kata sandi baru** → masuk |
| 2 | Atur logo halaman login (opsional) | **Pengaturan → Logo Aplikasi → Logo halaman login → pilih berkas** → periksa pratinjau → **Simpan logo**. Keluar untuk melihat halaman masuk |

> **Catatan v1.13**
> - **Kapan memakai pilihan reset yang mana?** Lupa sandi & HP masih ada → **Reset sandi saja**. Ganti/hilang HP → **Reset 2FA saja**. Lupa sandi & HP hilang, atau akun belum aktivasi → **Reset sandi & 2FA**.
> - Kode aktivasi dari *Reset sandi saja* juga sekali pakai & berlaku 24 jam. Bila pengguna tidak bisa memasukkan kode authenticator (HP ternyata hilang), lakukan **Reset sandi & 2FA**.
> - **Logo halaman login** tidak ikut data awal setiap pengguna (hemat kuota data). Halaman masuk mengambilnya sendiri, dan perangkat menyimpannya untuk tampilan berikutnya.
> - **Ikon aplikasi yang terpasang di layar utama HP (PWA)** berasal dari berkas `icons/icon-192.png` & `icons/icon-512.png` di repository dan tidak bisa diganti dari menu. Untuk menggantinya, timpa kedua berkas itu (ukuran sama) lalu naikkan versi di `sw.js`.
> - **Uji otomatis backend** (repository backend): `node test/v113.test.js` → **48 lulus**; `node test/tahap-a.test.js` → **146 lulus**.

</details>

<details>
<summary><b>Riwayat: upgrade ke v1.12.0 — Keamanan Tahap A (dari v1.11.x)</b></summary>


Data, sheet & kolom, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` tidak berubah.** Kata sandi & authenticator pengguna yang sudah aktif tetap berlaku. Yang diubah hanya 6 temuan audit keamanan (NV-1 s.d. NV-6) di bawah; fitur lain tidak diubah.

**Yang berubah di v1.12.0**

| # | Perubahan |
|---|---|
| 1 | **Kode aktivasi menggantikan "sandi awal = NPP"** (NV-1). Saat Super Admin **Tambah Pengguna** atau **Reset akses → Reset sandi & 2FA**, aplikasi membuat kode acak format **`XXXXX-XXXXX`** (tanpa huruf O/I dan angka 0/1). Kode **tampil sekali** di jendela khusus, ada tombol *Salin*, **berlaku 24 jam**, dan **hangus begitu dipakai**. Pengguna mengetik kode di kolom kata sandi; huruf besar/kecil, spasi, dan tanda hubung boleh diabaikan. Server hanya menyimpan hash kode, dan kode tidak tercatat di Sheets maupun Audit_Log. **NPP Super Admin awal** diambil dari Script Property **`ADMIN_AWAL_NPP`** — tidak ada lagi NPP bawaan `00001` di `Setup.gs` |
| 2 | **Gerbang Cloudflare wajib / gagal-tertutup** (NV-3). Selama `GATEWAY_SECRET` kosong, **semua** permintaan ke `/exec` ditolak. Tombol *Matikan gerbang* di aplikasi dihapus. Saat darurat, jalankan `matikanGerbang` dari editor: akses langsung terbuka **sementara 2 jam**, lalu tertutup sendiri. Untuk menutupnya lebih awal, jalankan `tutupGerbangDarurat` |
| 3 | **Sandi kedaluwarsa (30 hari) pada akun ber-2FA** (NV-4): pengguna memasukkan **kode authenticator dulu** (layar *Verifikasi sebelum ganti sandi*), baru boleh membuat sandi baru, lalu langsung masuk |
| 4 | **Salah sandi/kode hanya mengunci sementara** (NV-5): 5× → 15 menit, 7× → 30 menit, **10× atau lebih → 60 menit**, dan terbuka otomatis. Tidak ada lagi blokir permanen. Sesi yang sedang aktif **tidak** dicabut oleh percobaan gagal orang lain, dan pesannya sama untuk NPP terdaftar maupun tidak |
| 5 | **Keluar = token dicabut di server** (NV-2). Tombol **Keluar** biasa kini sama kuatnya dengan *Keluar dari semua perangkat*. Server juga mengakhiri sesi bila **7 menit** tanpa permintaan (batas di browser tetap 5 menit) |
| 6 | **Jejak akun lama dibersihkan & Hapus pengguna** (NV-6). Saat NPP ditambah ulang, menjadi NPP tujuan *Ganti NPP*, atau masuk lewat *Import Pengguna*, sisa sandi/authenticator/kode/kunci pemilik lama dihapus dan token lamanya ditolak. Tombol baru 🗑️ **Hapus** di Pengguna & Peran |

> ⚠️ **Wajib sebelum deploy backend:** buka editor Apps Script → **⚙️ Setelan Proyek → Properti skrip** → pastikan **`GATEWAY_SECRET`** ada dan isinya sama dengan secret di Cloudflare Worker. Bila kosong, setelah deploy **semua permintaan ditolak**. Untuk keluar dari keadaan itu: jalankan `matikanGerbang` → aktifkan gerbang lewat aplikasi (Bagian 6b-B) → jalankan `tutupGerbangDarurat`.

**A. Backend (Apps Script)** — **6 berkas berubah**: `Kode`, `Auth`, `Data`, `Keamanan`, `Migrasi`, `Setup` (`Akses`, `Analisa`, `Blast`, `Ekspor`, `Pipeline`, `appsscript.json` **tidak berubah**).

1. Kirim kode ke Apps Script — pilih salah satu:
   - **clasp (repository Git)** — di PowerShell:
     ```powershell
     cd "…\finsight-backend\gas"
     clasp.cmd push
     ```
     Pakai `clasp.cmd`, bukan `clasp`, bila PowerShell menampilkan *"running scripts is disabled"*. Bila berhasil muncul `Pushed 12 files`. Folder `test/` tidak ikut terkirim.
   - **Manual**: ganti **seluruh isi** 6 berkas di atas di editor Apps Script → Simpan (Ctrl+S).
2. *(Opsional)* Pilih **`setupAppEnvironment`** → **▶ Jalankan**. Langkah ini mengubah blokir lama menjadi kunci 60 menit dan mencatat NPP akun yang belum aktivasi di Log eksekusi. Bila dilewati, langkah yang sama berjalan sendiri lewat pemicu `warmupCache` (±5 menit). Aman diulang.
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** URL `/exec` tetap sama.

**B. Frontend (Vercel / GitHub Pages)** — berkas berubah: `index.html`, `sw.js`, `js/app.js`, `js/auth.js`, `js/pages.js`, `js/demo.js`, `PANDUAN-INSTALASI.md`.

1. Dari PowerShell di folder repository frontend:
   ```powershell
   git add index.html sw.js js/app.js js/auth.js js/pages.js js/demo.js PANDUAN-INSTALASI.md
   git commit -m "FinSight v1.12.0 - keamanan Tahap A"
   git push
   ```
   Sebutkan berkas satu per satu (bukan `git add .`) agar `js/config.js` dan folder lain tidak ikut ter-commit. Peringatan *"LF will be replaced by CRLF"* aman diabaikan.
2. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.12.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.12.0**.

> Urutan: **backend dulu, baru frontend.** Frontend lama tetap berjalan dengan backend v1.12 selama masa transisi: langkah login sama, kode aktivasi juga tampil di notifikasi, dan tombol lama mendapat pesan yang jelas.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Beri tahu pengguna | Semua pengguna **keluar satu kali** (sesi lama tidak punya catatan aktivitas baru) dan cukup masuk ulang |
| 2 | Aktifkan akun yang belum pernah login | Akun yang masih memakai sandi awal = NPP **tidak bisa masuk lagi**. Buka **Pengguna & Peran** (status keamanan *Perlu kode aktivasi* / *Belum aktivasi*) → **Reset akses → Reset sandi & 2FA** → sampaikan kode yang tampil. Daftar NPP-nya juga ada di Log eksekusi `setupAppEnvironment` |
| 3 | Uji tambah & hapus pengguna | **Tambah Pengguna** (NPP uji) → jendela kode aktivasi tampil → di jendela penyamaran login NPP + kode → diminta **Buat kata sandi** → selesai → hapus pengguna uji dengan 🗑️ **Hapus** |
| 4 | Cek gerbang | **Pengaturan → Keamanan Sistem** → *Gerbang Cloudflare Worker (wajib)* hijau, tanpa tombol *Matikan gerbang* |

> **Catatan v1.12**
> - **Kode aktivasi hanya tampil sekali.** Bila hilang atau lewat 24 jam, buat kode baru lewat *Reset akses*. Setelah kode dipakai, kata sandi baru harus dibuat dalam **10 menit**; bila lewat, minta kode baru.
> - **Pengguna hasil Import** tidak otomatis mendapat kode — buat lewat *Reset akses* (hasil import mengingatkan).
> - **Akun yang dulu DIBLOKIR** berubah sekali menjadi kunci 60 menit, lalu terbuka sendiri.
> - **Super Admin lupa sandi / HP hilang**: editor Apps Script → `resetAksesAdminAwal` → kode baru tampil sekali di Log eksekusi.
> - **Uji otomatis backend** (repository backend, butuh Node.js): `node test/tahap-a.test.js` → harus **146 lulus, 0 gagal** (tanpa jaringan, memakai tiruan Apps Script). Ringkasan teknis ada di `CATATAN-TAHAP-A.md`.

</details>

<details>
<summary><b>Riwayat: pembaruan keamanan frontend v1.11.1 (dari v1.11.0)</b></summary>


**Hanya frontend.** Backend Apps Script, Cloudflare Worker, `GATEWAY_SECRET`, `js/config.js`, data, akun, sandi, dan authenticator **tidak berubah**.

**Yang berubah**

| # | Perubahan |
|---|---|
| 1 | Token sesi (`fs_sesi`) dan cache dataset debitur (`fs_cache_<NPP>`) kini disimpan di **sessionStorage**, bukan localStorage. Keduanya **hilang otomatis saat tab atau browser ditutup**, jadi data debitur tidak lagi tertinggal di perangkat (mis. PC cabang yang dipakai bersama). |
| 2 | Saat aplikasi dibuka, sisa `fs_sesi*` dan `fs_cache_*` dari versi lama di localStorage **dihapus otomatis**. |
| 3 | Bila sesi kosong atau kedaluwarsa, token dan cache dataset dihapus **sebelum** halaman masuk tampil. |
| 4 | Saat login berhasil, cache dataset milik NPP lain di tab itu dihapus. |
| 5 | Versi cache service worker naik ke `finsight-v1.11.1` (parameter `?v=` di `index.html` dan `sw.js` ikut naik). |

**Dampak bagi pengguna:** login kini **berlaku per tab**. Membuka FinSight di tab baru, atau membuka lagi setelah browser ditutup, **selalu meminta login ulang** (NPP + sandi + kode authenticator). Karena aturan *1 akun = 1 perangkat*, login di tab kedua dapat menutup sesi di tab pertama. Gunakan **satu tab** untuk FinSight. Fitur lain tidak berubah.

**Langkah pasang (Vercel / GitHub Pages)**

1. Salin berkas yang berubah ke repository: `index.html`, `sw.js`, `js/api.js`, `js/app.js`, `js/auth.js`, `PANDUAN-INSTALASI.md`.
2. Dari terminal di folder repository:
   ```bash
   git add .
   git commit -m "FinSight v1.11.1 - keamanan: sesi & cache di sessionStorage"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js**. Di dalamnya harus tertulis `finsight-v1.11.1`. Buka aplikasi lalu tekan **Ctrl+Shift+R**. (Angka versi di footer tetap **v1.11.0** karena versi aplikasi tidak diubah.)
4. Uji singkat: login, lalu buka DevTools (F12) → **Application**. Di **Local Storage** tidak boleh ada `fs_sesi` / `fs_cache_*`; keduanya ada di **Session Storage**. Tutup tab lalu buka lagi: aplikasi harus meminta login ulang.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.10.0 ke v1.11.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Tidak ada kolom / sheet baru di database. Fitur lain di luar 2 poin di bawah tidak diubah.

**Yang berubah di v1.11.0**

| # | Perubahan |
|---|---|
| 1 | **Pengguna berstatus Nonaktif** (Pengguna & Peran → Edit Pengguna → Status = *Nonaktif*): saat login muncul notifikasi **"Status Anda Nonaktif, silahkan Hubungi Administrator !!"** (di kotak login dan pop-up). Pesan ini hanya muncul bila kata sandi yang diketik **benar** — sandi salah tetap "NPP atau kata sandi salah" agar status akun tidak terbaca orang lain. Pengguna yang **sedang masuk** lalu dinonaktifkan Super Admin langsung dikeluarkan dengan pesan yang sama. Di **Pipeline → Tambah Pipeline**, pengguna Nonaktif **tidak dimunculkan** di pilihan **Nama RM / Nama PRM-ARM** (berlaku langsung setelah status disimpan; server juga menolak pipeline atas nama pengguna Nonaktif) |
| 2 | **Import Data → sumber baru "Full Name Debitur Umum"**: 1 sheet sumber berisi **CIF** dan **Full Name**. Nama lengkap dicocokkan ke Debitur Umum lewat **nomor CIF** — contoh: di sheet JBA tertulis *ANXXXXXX*, di sheet Full Name *ANDI PRATAMA* → **ANDI PRATAMA** dipakai sebagai Nama Debitur di **database (sheet Debitur) dan semua menu** (Dashboard, Daftar Debitur, Detail, Penagihan, unduhan, WA). **CIF tidak ditemukan di Full Name → tetap memakai nama dari sheet JBA.** Rekening yang **sudah ada** di database (semua tanggal base data) ikut diganti tanpa perlu centang *Timpa*. CIF dicocokkan tanpa memperhatikan nol di depan / format angka (`12345678` = `0012345678`) |

**A. Backend (Apps Script)** — ganti **3 berkas**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Auth`, `Migrasi`** dengan berkas baru dari paket.
   (`Data`, `Setup`, `Ekspor`, `Akses`, `Blast`, `Analisa`, `Keamanan`, `Pipeline`, `appsscript.json` **tidak berubah**.)
2. Simpan (Ctrl+S). **Tidak perlu** menjalankan `setupAppEnvironment` (tidak ada kolom baru) — boleh dijalankan, aman diulang.
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.11.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin → buka folder repository `finsight` → tempel → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `js/app.js`, `js/auth.js`, `js/pages.js`, `js/pipeline.js`, `js/demo.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.11.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.11.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.11.0**.
4. (Opsional) ubah baris `window.APP_VERSION` di `js/config.js` menjadi `'1.11.0'`.

**C. Cloudflare Worker** — **tidak berubah**.

**D. Memakai sumber Full Name (Super Admin)**

| # | Langkah |
|---|---|
| 1 | Di spreadsheet sumber (yang sama dengan sheet JBA), siapkan 1 sheet, mis. **`Full Name`**, berisi kolom **CIF** dan **Full Name** (judul *CIF / No CIF / Nomor CIF* dan *Full Name / Nama Lengkap / Nama Sesuai KTP* dikenali otomatis) |
| 2 | **Pengaturan → Import Data** → tempel URL sumber → **Baca spreadsheet** |
| 3 | Kartu **Full Name Debitur Umum** → centang → **Sheet Full Name** = `Full Name` → (bila judul kolom berbeda) **Atur kolom** → pilih kolom *CIF (kunci kecocokan)* & *Full Name (nama lengkap)* |
| 4 | Pastikan kartu **Debitur Umum** memetakan kolom **CIF** (judul CIF dikenali otomatis) |
| 5 | **Pindai** → periksa baris *Full Name Debitur Umum* (berapa nama dibaca & berapa rekening akan diganti) dan contoh *CIF • Nama sebelumnya • Full Name* → **Jalankan import** |
| 6 | Pemetaan tersimpan; import base data berikutnya otomatis memakai Full Name. Untuk memperbarui nama saja (tanpa base data baru), cukup centang **Full Name Debitur Umum** (Debitur Umum boleh tidak dicentang) → **Jalankan import** |

> **Catatan v1.11**
> - Bila 1 CIF tercatat lebih dari sekali di sheet Full Name dengan nama berbeda, **nama pertama** yang dipakai (dilaporkan di hasil Pindai).
> - Pencocokan berlaku untuk semua rekening dengan CIF itu (termasuk debitur dengan beberapa rekening pinjaman). Detail KUR PMI yang diambil dari sheet per PT (Mitra KUR PMI) tetap mengikuti sumber PT.
> - Status Nonaktif tetap diatur di **Pengguna & Peran → Edit Pengguna → Status**. Mengaktifkan kembali → pengguna dapat masuk seperti biasa.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.9.0 ke v1.10.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Hanya 3 kolom baru di sheet `Debitur` (dibuat otomatis). Fitur lain di luar 9 poin di bawah tidak diubah.

**Yang berubah di v1.10.0**

| # | Perubahan |
|---|---|
| 1 | **Daftar Debitur & Penagihan**: nominal di bawah 1 juta tetap bersatuan **Jt** — *Rp. 735.000* → **Rp. 0,7 Jt**, *Rp. 185.742* → **Rp. 0,1 Jt** (1 desimal, dipotong). Nominal 10–99 ribu ditulis 2 desimal (*Rp. 45.000* → **Rp. 0,04 Jt**), di bawah 10 ribu **Rp. <0,01 Jt**, nol tetap **Rp. 0**. Arahkan kursor ke angka untuk melihat nominal lengkap. Berlaku juga di PDF & Cetak kedua menu itu; **Excel tetap angka lengkap** |
| 2 | **Unduh Excel / PDF / Cetak Daftar Debitur SME**: debitur dengan beberapa rekening pinjaman (1 baris di layar) kini diekspor **1 baris per rekening pinjaman** — tidak lagi ditumpuk dalam 1 sel. Ringkasan laporan menampilkan *Jumlah debitur* dan *Jumlah rekening* |
| 3 | **Unduh Excel / PDF / Cetak Penagihan**: kolom **No, Nama Debitur, Rek Pinjaman, Rek Afil, Produk, Kol, Tgl Booking, Jatuh Tempo, Maks Kredit, Baki Debet, Angsuran, Saldo Akhir, Kekurangan Saldo, Umur Tunggakan, Tgk Pokok, Tgk Bunga, RM Pengelola, Indikator Risiko**. Kolom baru di database **`Umur_Tunggakan`** (hari), **`Tgk_Pokok`** & **`Tgk_Bunga`** (Rp) + pemetaan **Import Data → Atur kolom** |
| 4 | **Unduh Excel / PDF / Cetak Daftar Debitur** (semua segmen, termasuk KUR PMI): kolom **No, Nama Debitur, Rek Pinjaman, Rek Afil, Produk, Maks Kredit, Baki Debet, Kol, Tgl Booking, Jatuh Tempo, Angsuran, Saldo Blokir, Saldo Akhir, Umur Tunggakan, Tgk Pokok, Tgk Bunga, Restrukturisasi, RM Pengelola, Status** |
| 5 | **Unduh lebih cepat & aplikasi tetap responsif** (pola *gas-scale-turbo*): jeda buatan 0,7 dtk dihapus (Excel langsung terunduh; uji 3.676 baris ± 0,5 dtk); HTML laporan PDF dikirim **terkompresi gzip (± 9× lebih kecil)**; salinan PDF ke folder Drive *Ekspor Laporan* **diantrekan** dan disimpan pemicu `warmupCache` (± 5 menit) sehingga tidak menahan unduhan; laporan PDF yang sama dalam 10 menit langsung dari cache. Perpindahan menu diuji < 0,1 dtk |
| 6 | **Menu Unduh** hanya bertuliskan **Excel** dan **PDF** (tanpa "angka lengkap" / "siap cetak") |
| 7 | **Daftar Debitur**: **Posisi data**, **Unduh**, dan **Sinkronkan Google Sheets** kini **sejajar 1 baris** dengan tab **Semua / SME / SBP** (tinggi sama). Di HP: tab selebar layar, Posisi data selebar layar, lalu **Unduh | Sinkronkan** berdampingan sama lebar |
| 8 | **Dashboard**: **Total Maks Kredit → Perubahan vs bulan lalu** kini terisi. Bila snapshot bulan lalu belum ada, pembanding diambil dari **tanggal base data posisi akhir bulan lalu** (kolom `Tgl_Data`); bila belum ada data bulan lalu sama sekali, dari tanggal base data paling awal bulan ini (keterangannya menjadi *Perubahan vs posisi …*). Kartu **Jatuh Tempo ≤ 30 Hari** dapat **diklik** → membuka Daftar Debitur yang akan jatuh tempo, **per rekening**, jumlahnya sama dengan angka di Dashboard (filter produk Dashboard ikut terbawa) |
| 9 | **Dashboard → Performa per Produk Kredit**: urutan produk **BCM, BWU, CCC, KUR, KPP DEMAND, KUR PMI** |

> Menu lain (Kualitas Kredit, Detail Debitur, WA Blast, Analisa, Pipeline, dll.) tidak diubah, kecuali menikmati unduhan yang lebih cepat. Format nominal di Dashboard & Detail tetap seperti v1.9.

**A. Backend (Apps Script)** — ganti **5 berkas**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Migrasi`, `Setup`, `Ekspor`** dengan berkas baru dari paket.
   (`Auth`, `Akses`, `Blast`, `Analisa`, `Keamanan`, `Pipeline`, `appsscript.json` **tidak berubah**.)
2. Simpan (Ctrl+S). Pilih fungsi **`setupAppEnvironment`** → **▶ Jalankan** (aman diulang, tidak menimpa data/sandi). Setup v1.10 otomatis:
   - menambah kolom **`Umur_Tunggakan`**, **`Tgk_Pokok`**, **`Tgk_Bunga`** di akhir sheet `Debitur` (kolom yang sudah ada / sudah dikenali tidak ditambah lagi);
   - memuat ulang data di semua browser.
   > Bila lupa menjalankan setup, langkah yang sama berjalan sendiri lewat pemicu `warmupCache` (±5 menit).
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.10.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin → buka folder repository `finsight` → tempel → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/laporan.js`, `js/util.js`, `js/api.js`, `js/demo.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.10.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.10.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.10.0**.
4. (Opsional) `js/config.js` Anda boleh dibiarkan. Bila ingin, ubah baris `window.APP_VERSION` menjadi `'1.10.0'`.

> Urutan yang disarankan: **backend dulu, baru frontend**. Frontend v1.10 tetap berjalan dengan backend lama (PDF dikirim tanpa kompresi), tetapi kolom baru & pembanding Dashboard baru terisi setelah backend v1.10 terpasang.

**C. Cloudflare Worker** — **tidak berubah** (tidak perlu deploy ulang).

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Petakan **Umur Tunggakan**, **Tgk Pokok**, **Tgk Bunga** | **Pengaturan → Import Data → Atur kolom** (Debitur Umum & Debitur KUR PMI) → *Umur Tunggakan (hari)* ← kolom DPD / umur tunggakan database, *Tgk Pokok* ← tunggakan pokok, *Tgk Bunga* ← tunggakan bunga → **Pindai** → **Jalankan import**. Agar rekening yang **sudah ada** ikut terisi, centang **Timpa data yang sudah ada** (import tanggal base data berikutnya terisi otomatis). Judul *Umur Tunggakan, DPD, Hari Tunggakan, Tunggakan Pokok, Tgk Pokok, Tunggakan Bunga, Tgk Bunga* dikenali otomatis |
| 2 | Uji unduhan | **Daftar Debitur → SME → Unduh → Excel / PDF** (1 baris per rekening, 19 kolom) dan **Penagihan → Excel / PDF / Cetak** (18 kolom) |
| 3 | Uji Dashboard | Kartu **Total Maks Kredit** menampilkan *Perubahan vs bulan lalu*; klik kartu **Jatuh Tempo ≤ 30 Hari** |

> **Catatan v1.10**
> - **Perubahan vs bulan lalu** butuh data pembanding: snapshot otomatis bulan lalu (Snapshot_Kol) atau base data bertanggal (`Tgl_Data`) yang lebih lama dari posisi yang tampil. Bila belum ada snapshot bulan lalu dan base data baru memiliki 1 tanggal, kartu menulis "—" dan tooltip *Belum ada data bulan lalu*.
> - **Umur Tunggakan** dibaca sebagai jumlah hari (`45`, `45 hari`); **Tgk Pokok/Bunga** sebagai nominal Rupiah. Sel kosong ditulis kosong (berbeda dengan 0).
> - **Salinan PDF di Drive** kini muncul di folder *Ekspor Laporan* paling lambat ± 5 menit setelah unduhan (nama berkas tetap memakai jam unduhan). Berkas PDF yang Anda unduh tidak berubah.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.8.0 ke v1.9.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Hanya 2 kolom baru di sheet `Debitur` (dibuat otomatis). Fitur lain di luar 11 poin di bawah tidak diubah.

**Yang berubah di v1.9.0**

| # | Perubahan |
|---|---|
| 1 | **Fitur WhatsApp hanya Super Admin (bawaan)**: tombol **Kirim WA**, ikon **chat** di Daftar Debitur, pilih-blast, **WA Blast**, **Buat Tindak Lanjut Kol**, serta panduan & status gateway WA di Penagihan disembunyikan untuk semua peran lain (juga ditolak server). Super Admin dapat memunculkannya lagi per peran: **Pengguna & Peran → Peran & Hak Akses Menu → kolom WA Blast** → centang → **Simpan hak akses** |
| 2 | **Penagihan**: tombol **Posisi data** pindah ke pojok kiri, tepat di bawah judul & keterangan |
| 3 | **Kualitas Kredit & Daftar Debitur**: tombol **Unduh** seragam (gaya tombol 3D: ikon panah → berputar saat *Mengunduh…* → hijau ✓ *Terunduh*) dengan pilihan **Excel (.xlsx)** atau **PDF**. PDF Kualitas Kredit berisi ringkasan Kol, Kol per produk, dan pergerakan Kol |
| 4 | **Plafon → Maks Kredit** di semua menu: Dashboard, Daftar Debitur, Penagihan, Detail Debitur, Akses Data, Import Data (Atur kolom), dan file unduhan Excel, PDF & Cetak |
| 5 | **Detail Debitur: Suku Bunga** (di kanan Jangka Waktu; juga di Detail KUR PMI & rincian per rekening). Kolom baru **`Suku_Bunga`** di sheet Debitur + pemetaan **Import Data → Atur kolom → Suku Bunga (%)**. Nilai `0,085`, `8,5`, `8,5%`, `9.25 % p.a.` dibaca sebagai **8,5%** / **9,25%**; nilai > 100 (mis. nominal bunga Rp) diabaikan |
| 6 | **Daftar Debitur SME**: baris debitur multi-rekening (mis. *13 rekening*) tidak lagi bergradasi — warnanya bersih sama dengan baris lain |
| 7 | **Tombol Posisi data**: tulisan *TERBARU* dan *N tgl* dihapus — hanya "Posisi data" + tanggal (warna oranye tetap menandai tanggal lama) |
| 8 | **Pipeline**: label *Baru* dihapus; sub menu menjadi **Pipeline SME** dan **Pipeline SBP**. Peran **RM hanya Pipeline SME**, peran **PRM / ARM hanya Pipeline SBP** (juga ditolak server); Super Admin & atasan tetap keduanya |
| 9 | **Nominal ringkas**: **Rp. 100,1 Jt**, **Rp. 9,1 M**, **Rp. 1,2 T** — selalu 1 angka di belakang koma (dipotong, tidak dibulatkan ke atas). Di bawah 1 juta & nominal di Detail ditulis penuh dengan awalan **Rp.** (mis. *Rp. 230.000*, *Rp. 999.568.274*). Excel tetap angka penuh dengan format *Rp.* |
| 10 | **Daftar Debitur KUR PMI**: kolom Jangka Waktu hanya angka bulan (**12, 24, 36, 48** …; "3 tahun" → 36) |
| 11 | **Unduh Excel / PDF / Cetak Daftar Debitur** (semua segmen, termasuk KUR PMI): kolom **No, Nama Debitur, Rek Pinjaman, Rek Afil, Produk, Maks Kredit, Baki Debet, Kol, Tgl Booking, Jatuh Tempo, Angsuran, Saldo Blokir, Saldo Akhir, Restrukturisasi, Status**. Kolom baru **`Restrukturisasi`** di sheet Debitur + pemetaan **Import Data → Atur kolom → Restrukturisasi** (`Y/YA/1/TRUE` → **Ya**, `N/TIDAK/0` → **Tidak**, teks lain disimpan apa adanya) |

> Bagian *Analisa* (Perangkat Analisa KUR PMI, Format Word & Format Excel) tidak diubah — tetap memakai istilah & format nominal formulir resmi (*Plafond*, *Rp …*). Pesan WhatsApp ke debitur juga tetap memakai format nominal penuh seperti sebelumnya. Nama kolom database `Plafon` di sheet Debitur **tidak diganti** (agar data & import lama aman); di semua tampilan & file unduhan ditulis **Maks Kredit**. Header sumber "Maks Kredit"/"Makskrd" tetap dikenali otomatis saat import.

**A. Backend (Apps Script)** — ganti **5 berkas**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Migrasi`, `Setup`, `Pipeline`** dengan berkas baru dari paket.
   (`Auth`, `Akses`, `Blast`, `Ekspor`, `Analisa`, `Keamanan`, `appsscript.json` **tidak berubah**.)
2. Simpan (Ctrl+S). Pilih fungsi **`setupAppEnvironment`** → **▶ Jalankan** (aman diulang, tidak menimpa data/sandi). Setup v1.9 otomatis:
   - menambah kolom **`Suku_Bunga`** & **`Restrukturisasi`** di sheet `Debitur`;
   - mencabut menu **WA Blast** (seluruh fitur WhatsApp) dari semua peran selain Super Admin — **sekali saja**; pemberian ulang oleh Super Admin tidak akan dicabut lagi;
   - memuat ulang data di semua browser.
   > Bila lupa menjalankan setup, langkah yang sama berjalan sendiri lewat pemicu `warmupCache` (±5 menit).
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.9.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin → buka folder repository `finsight` → tempel → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/laporan.js`, `js/util.js`, `js/pipeline.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.9.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.9.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.9.0**.
4. (Opsional) `js/config.js` Anda boleh dibiarkan. Bila ingin, ubah baris `window.APP_VERSION` menjadi `'1.9.0'`.

**C. Cloudflare Worker** — **tidak berubah** (tidak perlu deploy ulang).

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Petakan **Suku Bunga** & **Restrukturisasi** | **Pengaturan → Import Data → Atur kolom** (Debitur Umum & Debitur KUR PMI) → *Suku Bunga (%)* ← kolom suku bunga database, *Restrukturisasi* ← kolom flag/keterangan restruk → **Pindai** → **Jalankan import**. Agar rekening yang **sudah ada** ikut terisi, centang **Timpa data yang sudah ada** (import tanggal base data berikutnya terisi otomatis) |
| 2 | Tentukan peran yang boleh memakai fitur WA | **Pengguna & Peran → Peran & Hak Akses Menu → kolom WA Blast** → centang peran yang diizinkan → **Simpan hak akses**. Bawaan: tidak ada (hanya Super Admin) |
| 3 | Uji tombol Unduh | **Daftar Debitur** atau **Kualitas Kredit → Unduh → Excel / PDF** |
| 4 | Uji Pipeline per peran | Login RM → hanya **Pipeline SME**; login PRM / ARM → hanya **Pipeline SBP** |

> **Catatan v1.9**
> - **Fitur WA per peran** dicek di server: peran tanpa centang WA Blast tidak dapat mengirim WA walau memanggil API langsung. Riwayat WA (Log Blast) tetap dapat dilihat sesuai menu Log Blast.
> - **Pipeline per peran** mengikuti nama peran (sama seperti cakupan data bawaan): nama berisi *RM / Relationship Manager* → SME; *PRM / ARM / Program / Assistant Relationship* → SBP. Peran lain (BBM, Branch Manager, Manager, Super Admin) melihat keduanya.
> - **Suku bunga** ditampilkan sebagai persen per tahun sesuai database (mis. *8,5%*). Bila sumber berformat persen di Excel/Sheets (0,085), otomatis dikali 100.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.7.0 ke v1.8.0</b></summary>

Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **`GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Tidak ada sheet atau kolom baru, jadi **tidak perlu menjalankan setup**. Fitur lain di luar 5 poin di bawah tidak diubah.

**Yang berubah di v1.8.0**

| # | Perubahan |
|---|---|
| 1 | **Daftar Debitur (SME, SBP, per produk, KUR PMI)**: 5 kotak ringkasan berurutan **Total Debitur** • **Total Baki Debet** • **Lancar (Kol. 1)** • **Perhatian (Kol. 2)** • **NPL / Macet (Kol. 3–5)**. *Total Debitur* selalu sama dengan tulisan **"Total: N debitur"** pada filter aktif (mis. 97). Ukuran huruf & kotak disesuaikan: desktop 5 kotak sejajar; tablet & HP 2 kotak besar di atas + 3 kotak Kol di bawah, dengan bilah persentase |
| 2 | **Performa** (pola *gas-scale-turbo*): buka pertama & filter **Posisi data** jauh lebih cepat — lihat tabel angka di bawah. Ganti tanggal yang pernah dibuka / kembali ke data terbaru **instan** dari cache perangkat; 2 tanggal sebelumnya diunduh lebih dulu saat perangkat luang; menu **Pipeline** sudah dimuat bersama data awal |
| 3 | **KUR PMI tanpa filter peran**: debitur **KUR PMI** terlihat oleh **semua peran** tanpa filter NPP RM / segmen / downliner — mis. PRM / ARM NPP 67221 melihat KUR PMI kelolaan NPP 53221 dan sebaliknya. Produk lain tetap mengikuti cakupan peran. Super Admin dapat **ON/OFF** di **Pengaturan → Akses Data → KUR PMI tampil untuk semua peran** (bawaan **ON**) |
| 4 | **Penagihan**: debitur **KUR PMI** tidak lagi masuk daftar Penagihan (daftar, kartu ringkas, tab, filter produk, Excel/PDF/Cetak, lencana jumlah di menu & notifikasi Penagihan) |
| 5 | **Import Data → Pindai / Jalankan import** tidak lagi gagal dengan *"Respons server tidak valid…"*: server membaca **hanya kolom sumber yang dipetakan** (bukan seluruh 60+ kolom), membaca sheet tujuan **1×** untuk semua profil, menulis hanya blok baris yang berubah, dan memakai pengolah tanggal cepat. Bila server tetap kehabisan waktu, aplikasi **otomatis mengulang per profil** (Debitur Umum, lalu KUR PMI) dan menggabungkan laporannya. Pesan galat kini menjelaskan penyebab sebenarnya (batas waktu / kuota / akses deployment) |

**Hasil pengukuran** (simulator Apps Script, 3.500 debitur × 4 tanggal = 14.000 baris × 24 kolom; sumber import 60 kolom, 2 profil):

| Skenario | v1.7.0 | v1.8.0 |
|---|---|---|
| Bangun dataset terbaru (cache kosong) — panggilan format tanggal | 45.501 | **1** |
| Buka aplikasi / sinkron saat data tidak berubah (versi sama) | memuat dataset ±1 MB | **0 sel dibaca, tanpa memuat dataset** |
| Filter tanggal lain (sudah dihangatkan pemicu) | 336.024 sel dibaca per tanggal | **0 sel (dari cache)** |
| Pemicu `warmupCache` tiap 5 menit | 336.084 sel tiap kali | **0 sel**; cek perubahan penuh hanya tiap 30 menit |
| Ukuran cache dataset (4 tanggal) | 57 kunci / 2.497 KB | **24 kunci / 931 KB** (terkompresi) |
| **Import Pindai** (dry-run) | 1.764.216 sel + 77.012 panggilan tanggal | **717.668 sel + 0** |
| **Jalankan import** (termasuk menyiapkan dataset baru) | 1.932.240 sel | **1.137.716 sel** |

> Angka dihitung di simulator, bukan di server Google. Waktu nyata di Apps Script bergantung pada beban Google, tetapi pekerjaan yang dihilangkan (sel dibaca & panggilan tanggal) adalah penyebab utama jeda dan kegagalan sebelumnya.

**A. Backend (Apps Script)** — ganti **4 berkas**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Akses`, `Migrasi`** dengan berkas baru dari paket.
   (`Auth`, `Blast`, `Ekspor`, `Analisa`, `Setup`, `Keamanan`, `Pipeline`, `appsscript.json` **tidak berubah**.)
2. Simpan (Ctrl+S). **Tidak perlu** menjalankan `setupAppEnvironment` (tidak ada sheet/kolom baru).
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)
4. (Disarankan) Pilih fungsi **`warmupCache`** → **▶ Jalankan** sekali agar cache format baru langsung siap. Bila dilewati, pemicu menjalankannya sendiri dalam ±5 menit.

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.8.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin → buka folder repository `finsight` → tempel → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/akses.js`, `js/api.js`, `js/demo.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.8.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.8.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.8.0**.
4. (Opsional) `js/config.js` Anda boleh dibiarkan. Bila ingin, ubah baris `window.APP_VERSION` menjadi `'1.8.0'`.

**C. Cloudflare Worker (opsional, disarankan)**

`worker.js` v1.8 hanya memperjelas pesan galat (batas waktu / kuota / akses deployment) — keamanan, batas permintaan, dan variabel **tidak berubah**. Cloudflare → **Workers & Pages → `finsight-gateway` → Edit code** → hapus semua isi → tempel isi `worker.js` baru → **Deploy**. Variabel `GAS_URL`, `GATEWAY_SECRET`, `ALLOWED_ORIGINS` tetap. Bila dilewati, aplikasi tetap berjalan normal (pesan galat memakai teks lama).

**D. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Tentukan saklar KUR PMI | **Pengaturan → Akses Data → KUR PMI tampil untuk semua peran** → ON (bawaan) / OFF → **Simpan pengaturan akses** |
| 2 | Uji KUR PMI lintas NPP | **Akses Data → Cek NPP** → isi 67221 → baris *KUR PMI* = seluruh KUR PMI (ON) atau hanya milik 67221 (OFF) |
| 3 | Uji import | **Pengaturan → Import Data → Pindai** → laporan tampil tanpa popup galat → **Jalankan import** |
| 4 | Uji Daftar Debitur | **Daftar Debitur → SME** → *Total Debitur* = "Total: N debitur" |
| 5 | Uji Penagihan | Menu **Penagihan** → tidak ada baris KUR PMI; filter produk tanpa KUR PMI |

> **Catatan v1.8**
> - **KUR PMI tanpa filter (ON)** berlaku di Dashboard, Kualitas Kredit, Daftar Debitur, pencarian, Detail, dan aksi debitur (simpan No HP, WA Blast). Menu **Penagihan** tetap tidak menampilkan KUR PMI.
> - **Cache perangkat**: data tanggal yang pernah dibuka disimpan di memori tab (maks. 4 tanggal) dan diperiksa versinya di belakang layar — bila data di Sheets berubah, tampilan diperbarui otomatis. Unduh-lebih-dulu dilewati bila HP memakai mode **hemat data** atau jaringan 2G. Data lokal tetap dihapus saat keluar.
> - **Cek perubahan oleh pemicu** (`warmupCache`): perubahan langsung di Sheets tetap terbaca seketika lewat `onChangeData`; perubahan oleh skrip/impor dari luar aplikasi terbaca paling lambat **±30 menit** (sebelumnya ±5 menit). Import dari menu aplikasi dan tombol **Sinkronkan Google Sheets** tetap memperbarui data saat itu juga.
> - **Import sangat besar**: bila Pindai/Import masih melewati batas waktu Apps Script walau sudah diulang per profil, jalankan per bagian (centang 1 profil saja), lalu **Pindai** — bila *Ditambah* = 0, data sudah masuk (import aman diulang).

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.6.0 ke v1.7.0</b></summary>

Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Kolom & sheet baru dibuat otomatis (lihat langkah A). Fitur lain di luar 10 poin di bawah tidak diubah.

**Yang berubah di v1.7.0**

| # | Perubahan |
|---|---|
| 1 | **Kebijakan kata sandi (semua akun)**: berlaku **30 hari** lalu wajib membuat sandi baru • sandi yang **pernah dipakai ditolak** (pengguna diberi tahu) • sandi **tidak boleh mengandung NPP** login • salah **5× → dikunci 15 menit**, **7× → 30 menit**, **10× → DIBLOKIR** (hanya Super Admin yang dapat membuka) • **Super Admin hanya 1** — peran Super Admin tidak bisa diberikan ke pengguna lain |
| 2 | **Upliner & downliner**: Super Admin memilih **Upliner (atasan langsung)** tiap pengguna dari daftar pengguna terdaftar (**Pengguna & Peran → Edit**). Data Dashboard, Kualitas Kredit, Daftar Debitur & Penagihan untuk **Business Banking Manager, SME Credit Risk & Branch Manager** mengikuti seluruh bawahannya (rekursif, sesuai NPP RM pengelola). Diatur per peran di **Pengaturan → Akses Data → kolom "Data bawahan (downliner)"** |
| 3 | Tombol **Sinkronkan Google Sheets** hanya tampil (dan hanya diizinkan server) untuk **Super Admin** |
| 4 | **Produk tetap**: SME = **BCM, CCC, SCF, KPP SUPPLY** • SBP = **BWU, CCC, KUR, KPP DEMAND, KUR PMI**. Tulisan produk di database dikenali (`KPP SUP…` → KPP SUPPLY; `KPP DEM…` atau `KPP` saja → KPP DEMAND; `SCF …` → SCF). Produk di luar daftar (mis. OTHERS / LAINNYA) **tidak ditampilkan** di menu, Dashboard, Daftar Debitur, Detail, Penagihan & laporan — jumlahnya dilaporkan di **Sinkronisasi & Data → Cek kecocokan data per produk** |
| 5 | **Dashboard**: grafik *Performa per Produk Kredit* menggabungkan seluruh produk SME (BCM, CCC SME, SCF, KPP SUPPLY) menjadi **BCM**; pita produk berurutan **BCM, SCF, KPP SUPPLY, CCC, BWU, KUR, KPP DEMAND, KUR PMI**; tabel **Prioritas Tindakan** memakai satuan **Jt / M** seperti Penagihan & Daftar Debitur |
| 6 | **Jangka Waktu**: kolom baru `Jangka_Waktu` di sheet Debitur & pemetaan **Import Data** (Debitur Umum & KUR PMI) — KUR PMI tidak lagi kosong; Jangka Waktu juga tampil di **Detail Debitur SME & SBP** |
| 7 | **Tanggal Base Data**: kolom baru `Tgl_Data` (petakan di **Import Data → Atur kolom → Tanggal Base Data**; format `25/11/2026`, `2026-11-25`, `20261125`, `25 Nov 2026`, tanggal Excel dikenali). Satu rekening disimpan **per tanggal**. Dashboard, Kualitas Kredit, Daftar Debitur & Penagihan **otomatis menampilkan tanggal terbaru** ("Ringkasan … per <tanggal terbaru>") |
| 8 | Tombol **Posisi data** (mencolok, berlabel *TERBARU*) di Dashboard, Kualitas Kredit, Daftar Debitur & Penagihan untuk memilih tanggal lain yang ada di database. Saat melihat tanggal lama tampil banner oranye + tautan **Kembali ke data terbaru**. Super Admin dapat menghapus 1 tanggal di **Import Data → Tanggal Base Data** |
| 9 | **Analisa → tab baru "Format Excel"**: sheet **INPUT, CALL MEMO & BNI 105** digabung jadi 1 format yang sama dengan Excel (font, ukuran, lebar kolom, tinggi baris, margin, skala, pemisah halaman), rumus Excel dihitung otomatis dari data sheet **BATCH** & **No Surat** Anda, **link interaktif** (klik sel → kolom data sumbernya disorot; ubah data → format dihitung ulang & tersimpan; mode **Edit teks** untuk mengubah isi sel langsung), **Cetak / PDF A4**, dan **simulasi angsuran metode anuitas** |
| 10 | **Menu baru Pipeline** dengan sub halaman **Pipeline SME (RM)** dan **Pipeline SBP (PRM / ARM)** + mini dashboard **Total nominal pipeline** & **Total baki debet** RM/PRM/ARM yang ada di pipeline (dari base data tanggal terbaru) |

> ⚠️ **Sebelum upgrade — hanya boleh 1 Super Admin.** Buka sheet `Pengguna`. Bila ada lebih dari 1 baris berperan *Super Admin*, ubah dulu yang lain ke peran lain (mis. *Manager*). Bila tidak diubah, yang dipertahankan adalah Super Admin di **baris teratas** sheet `Pengguna`; Super Admin lainnya **tidak dapat masuk** sampai Super Admin memberinya peran lain di **Pengguna & Peran**.

**A. Backend (Apps Script)** — ganti **8 berkas** + buat **1 berkas baru**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Auth`, `Data`, `Akses`, `Migrasi`, `Analisa`, `Setup`, `Keamanan`** dengan berkas baru dari paket.
2. Buat berkas skrip baru (ikon **+** → *Skrip*) bernama persis **`Pipeline`** → hapus isi bawaannya → tempel isi `Pipeline.gs`.
   (`Blast`, `Ekspor`, `appsscript.json` **tidak berubah**.)
3. Simpan (Ctrl+S). Pilih fungsi **`setupAppEnvironment`** → **▶ Jalankan** (aman diulang, tidak menimpa data/sandi). Setup v1.7 otomatis:
   - menambah kolom **`Upliner`** di sheet `Pengguna`, kolom **`Jangka_Waktu`** & **`Tgl_Data`** di sheet `Debitur`, dan sheet baru **`Pipeline`**;
   - menambahkan menu **Pipeline** ke peran yang sudah punya Dashboard/Daftar Debitur (sekali saja; bisa dicabut di **Peran & Hak Akses Menu**);
   - mengunci **1 Super Admin**.
   > Bila lupa menjalankan setup, langkah yang sama berjalan sendiri lewat pemicu `warmupCache` (±5 menit).
4. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.7.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin (Ctrl+C) → buka folder repository `finsight` → tempel (Ctrl+V) → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository, pastikan berkas benar-benar terganti:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, dan berkas **baru** (*untracked*) `js/pipeline.js`, `js/xlkur.js`, `js/xlkur-data.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.7.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.7.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.7.0**.

**C. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Petakan **Jangka Waktu** & **Tanggal Base Data** lalu import ulang | **Pengaturan → Import Data → Atur kolom** (Debitur Umum & Debitur KUR PMI) → *Jangka Waktu* ← kolom jangka waktu/tenor database, *Tanggal Base Data* ← kolom tanggal posisi data → **Pindai** → **Jalankan import**. Import tanggal berikutnya menambah posisi baru tanpa menimpa tanggal lama |
| 2 | Isi **Upliner** tiap pengguna | **Pengguna & Peran → ✏️ Edit → Upliner (atasan langsung)** — mis. RM/PRM/ARM → BBM / Branch Manager; BBM → Branch Manager. Atau isi kolom `Upliner` (NPP atasan) di sheet `Pengguna` |
| 3 | Pastikan peran atasan memakai data bawahan | **Pengaturan → Akses Data → Cakupan data per peran** → centang **Data bawahan (downliner)** untuk Business Banking Manager, SME Credit Risk, Branch Manager (bawaan sudah tercentang bila nama perannya mengandung kata tersebut) → **Simpan** |
| 4 | Penanda tangan **Format Excel** | **Analisa → Perangkat Analisa KUR PMI → Atur format → Penanda tangan → Komite Kredit — anggota (format Excel)** |
| 5 | Uji **Format Excel** | **Analisa → Format Excel → Import data Excel** → pilih file Excel Anda yang berisi sheet **BATCH** (+ **No Surat**) → isi nomor batch bila hanya sebagian → **Import** |
| 6 | Uji kebijakan sandi | Login dengan sandi lama setelah 30 hari, atau coba ganti dengan sandi yang pernah dipakai → ditolak dengan pesan |

> **Catatan v1.7**
> - **Sandi lama sebelum upgrade** mulai dihitung 30 hari sejak login pertama setelah upgrade. Riwayat sandi yang dicek: 24 sandi terakhir (disimpan sebagai *hash*, tidak bisa dibaca siapa pun).
> - **Akun diblokir** (10× salah): Super Admin → **Pengguna & Peran → Reset akses → Buka kunci / blokir akun**. Bila yang diblokir **Super Admin sendiri**: editor Apps Script → jalankan `bukaBlokirAkun('NPP_ANDA')` (ganti dengan NPP Super Admin).
> - **Memindahkan peran Super Admin** ke orang lain (hanya 1): editor Apps Script → jalankan `pindahkanSuperAdmin('NPP_BARU', 'Manager')` — NPP baru menjadi Super Admin, Super Admin lama menjadi peran *Manager* (ganti sesuai kebutuhan).
> - **Upliner** hanya bisa diubah Super Admin, harus pengguna terdaftar, tidak boleh dirinya sendiri, dan tidak boleh melingkar (atasan tidak boleh bawahannya sendiri). Bila peran atasan belum punya bawahan, datanya kembali mengikuti segmen perannya.
> - **Tanggal Base Data**: baris lama tanpa tanggal tetap tampil di semua tanggal sampai digantikan baris bertanggal (rekening yang sama tidak dihitung ganda). Kirim WA & penagihan selalu memakai data terbaru. Baseline *Kol awal bulan* diambil dari posisi tanggal terakhir bulan sebelumnya bila ada.
> - **Format Excel**: sheet **No Surat** dan **BATCH** di file Anda adalah database — aplikasi hanya membacanya saat import (file tidak diunggah ke server, hanya datanya). Nomor surat (kolom AM) diambil dari sheet No Surat (kolom A, dicocokkan dengan nama di kolom C) bila kosong; kurs dari sel **AO1**, tanggal surat dari **AP1**; Gaji Rupiah (AI) = Gaji Yen × kurs. Template import (.xlsx) = susunan sheet BATCH (judul baris 2, data mulai baris 3).
> - Huruf **Calibri** dipakai seperti Excel. Di perangkat tanpa Calibri, browser memakai pengganti dengan ukuran setara (Carlito); cetak dari laptop Windows/Mac agar identik 100%.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.5.0 ke v1.6.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Tidak ada kolom/sheet baru yang wajib dibuat. Fitur lain di luar 5 poin di bawah tidak diubah.

**Yang berubah di v1.6.0**

| # | Perubahan |
|---|---|
| 1 | **Detail Debitur di HP** tampil **2 kolom ringkas** seperti di laptop (sebelumnya 1 kolom memanjang) |
| 2 | **KUR PMI — Perusahaan**: data baru **Perusahaan** (tempat debitur bekerja, mis. *Fuji Co., Ltd.*) diambil dari sheet PT di database KUR PMI dan **dapat diatur kolomnya** di **Pengaturan → Mitra KUR PMI → Atur kolom** tiap PT (PT Minori Pemagang, PT Minori SSW, PT Aji, PT Nagomi, dan PT tambahan). Judul "Perusahaan" / "Nama Perusahaan" dikenali otomatis |
| 3 | **Daftar Debitur KUR PMI** tidak lagi menampilkan kolom PT Penempatan. **Perusahaan** (dan Mitra KUR PMI) tampil saat nama debitur diklik (**Detail Debitur**). Excel/PDF/Cetak mengikuti tabel |
| 4 | **SME**: sub menu **SME → BCM, CCC, SCF, OTHER**. Debitur SME dengan **CIF sama & lebih dari 1 Rek Pinjaman tampil 1 baris** (label *"n rekening"*) dengan **total** Plafon, Baki Debet, Angsuran, Saldo Blokir, Saldo Akhir (Kol = terburuk, Jatuh Tempo = terdekat). Klik nama → Detail berisi total + **rincian tiap rekening** (Rek Pinjaman, Plafon, Baki Debet, Angsuran, Jatuh Tempo, Saldo Blokir, Saldo Akhir, Kol. awal bulan, Tgl booking). Debitur SBP tetap 1 baris per rekening |
| 5 | **Data cocok dengan database**: (a) produk database dinormalkan — **KPP DEMAND → KPP**, **OTHERS → OTHER**, SCF; produk yang ada di data tetapi belum ada di master produk (BCM, SCF, OTHER) ikut tampil di Dashboard & filter. (b) **NPP login = kunci**: bila filter NPP aktif, pengguna menerima **semua** debitur yang NPP RM pengelolanya = NPP login-nya (apa pun segmen/produknya) — mis. ARM/PRM 67221 melihat BWU, KUR & KPP miliknya walau perannya tercatat "RM". NPP di data dibaca toleran (`061531`, `61531.0`, `NPP 61531`). (c) Bawaan **PRM / ARM = SBP + NPP sendiri**. (d) Alat cek baru: **Pengaturan → Akses Data → Cek NPP** dan **Pengaturan → Sinkronisasi & Data → Cek kecocokan data per produk** |

**A. Backend (Apps Script)** — ganti **3 berkas** saja

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Akses`** dengan berkas baru dari paket.
   (`Auth`, `Ekspor`, `Setup`, `Keamanan`, `Migrasi`, `Blast`, `Analisa`, `appsscript.json` **tidak berubah**.)
2. Simpan (Ctrl+S). **Tidak perlu** menjalankan `setupAppEnvironment`.
3. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** (URL `/exec` tetap sama.)

**B. Frontend (Vercel / GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.6.0.zip` ke folder baru → **pilih semua isinya** (Ctrl+A) → salin (Ctrl+C) → buka folder repository `finsight` → tempel (Ctrl+V) → pilih **"Replace the files in the destination / Ganti file di tujuan"** (**jangan Skip**). ZIP tidak berisi `js/config.js`.
2. Dari terminal di folder repository, pastikan berkas benar-benar terganti:
   ```bash
   git status
   ```
   Harus muncul **modified** antara lain `index.html`, `sw.js`, `css/style.css`, `js/app.js`, `js/pages.js`, `js/akses.js`, `js/laporan.js`. Lalu:
   ```bash
   git add .
   git commit -m "FinSight v1.6.0"
   git push
   ```
3. Tunggu Vercel **Ready** → buka **https://finsightbbjba.vercel.app/sw.js** harus tertulis `finsight-v1.6.0` → buka aplikasi → **Ctrl+Shift+R** → footer **v1.6.0**.

**C. Setelah upgrade (Super Admin)**

| # | Tugas | Di mana |
|---|---|---|
| 1 | Petakan **Perusahaan** tiap PT | **Pengaturan → Mitra KUR PMI → Sumber data KUR PMI per PT → Atur kolom** (tiap PT) → baris **Perusahaan (tempat kerja)** ← kolom "Perusahaan" di sheet PT → **Simpan & terapkan** |
| 2 | Pastikan filter NPP peran RM & PRM/ARM | **Pengaturan → Akses Data** → centang **Hanya debitur dengan NPP RM sendiri** untuk RM dan PRM / ARM → **Simpan** |
| 3 | Uji NPP pengguna | **Akses Data → Cek NPP** → ketik mis. `67221` → bandingkan jumlah per produk dengan pivot database; baris "Setelah login menerima … debitur" harus sama |
| 4 | Cocokkan angka dengan pivot database | **Sinkronisasi & Data → Cek kecocokan data per produk** — kolom *Baris*, *Plafon* (makskrd), *Baki debet* per nilai produk/flag di sheet Debitur |

> **Catatan v1.6**
> - Bila jumlah di aplikasi berbeda dengan pivot database, lihat tabel rekonsiliasi: kolom **Ganda** (Rek Pinjaman sama dihitung 1×), **Tanpa kunci**, baris **Pindah ke KUR PMI** (rekening KUR yang cocok dengan sheet PT mitra), dan apakah sheet Debitur sudah di-import ulang dari database terbaru (**Import Data → Jalankan import**).
> - **Jumlah debitur SME** di Daftar Debitur dihitung **per CIF** (rekening ganda digabung); Dashboard, Kualitas Kredit & Penagihan tetap per rekening pinjaman.
> - **Saldo Akhir** total per CIF dijumlah per **rekening afiliasi** (rekening afiliasi yang sama tidak dihitung dua kali).
> - Pengaturan segmen yang disimpan di v1.5 otomatis mendapat **SCF & OTHER** di SME; bisa diubah di Akses Data.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.4.0 ke v1.5.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Fitur lain di luar 16 poin di bawah tidak diubah.

**Yang berubah di v1.5.0**

| # | Perubahan |
|---|---|
| 1 | **Mitra KUR PMI — sumber per PT**: tiap PT (PT Minori Pemagang, PT Minori SSW, PT Aji, PT Nagomi) membaca **sheet-nya sendiri** di spreadsheet database KUR PMI. Baris judul & asal tiap kolom diatur sendiri (mis. *Nama Debitur* ← kolom **B** "Nama Deb", baris judul **5**). Debitur KUR PMI yang tidak ada di sheet PT mana pun **tidak ditampilkan**; PT yang tidak terdaftar / tidak punya sheet tidak ikut tampil |
| 2 | **Nominal ringkas dipotong, bukan dibulatkan**: Rp 999.568.274 → **Rp 999,56 Jt** (bukan Rp 1.000 Jt); ≥ 1 miliar → **Rp x,xx M**. Detail Debitur tetap nominal penuh |
| 3 | **Penagihan**: kolom Nama Debitur, Rek Pinjaman, Rek Afil, Produk, Kol, Tgl Booking, Jatuh Tempo, Plafon, Baki Debet, Angsuran, Saldo Akhir, Kekurangan Saldo, Indikator Risiko, Aksi Cepat. No HP yang belum ada = **kosong** (tanpa "nomor tidak valid"). Di **Detail Debitur**, semua peran hanya bisa **menambah / mengubah No HP** |
| 4 | Sub menu **Daftar Debitur bisa diciutkan** (status buka/tutup diingat) |
| 5 | **Kotak produk Dashboard** lebih ringkas: laptop 6 kotak sebaris, tablet 3, HP 2 — tidak tumpang tindih |
| 6 | **Hasil pencarian di HP** rapi: nama, rekening, CIF, produk & Kol tersusun per baris |
| 7 | **Import**: **CIF sama + Rek Pinjaman berbeda** = pinjaman terpisah → **diimpor & ditampilkan**; hasil pindai memuat daftarnya |
| 8 | **Filter Unit** di Daftar Debitur — 15 kantor bawaan (31100 KCU Jababeka … 31166 KC Delta Mas), **bisa ditambah / diubah Super Admin** |
| 9 | **Perangkat Analisa → Edit di Word** (Super Admin): membuat dokumen Google Docs berisi semua format (penanda tangan, kantor & kredit, semua kalimat). Perubahan di dokumen **otomatis masuk ke aplikasi** |
| 10 | **Filter NPP RM**: peran RM hanya menerima debitur dengan NPP-nya — di Dashboard, Kualitas, Daftar Debitur, Penagihan, WA Blast & pencarian (disaring di server). **Kolom NPP diatur Super Admin** |
| 11 | "Entitas / Kontak" → **Nama Debitur**; Penagihan "Debitur & Kontak" → **Nama Debitur** |
| 12 | Kolom **#** di Penagihan dihapus; "Kolektibilitas" & "Kol. OJK" → **Kol** |
| 13 | **Penagihan: unduh Excel, PDF & Cetak** untuk semua peran (kop, 5 kotak ringkasan, indikator risiko berwarna) |
| 14 | Sub menu **SME** (BCM, CCC) & **SBP** (BWU, CCC, KUR, KPP, KUR PMI). RM → SME; PRM / ARM → SBP; Business Banking Manager, Branch Manager, SME Credit Risk → semua (bisa diubah di **Pengaturan → Akses Data**) |
| 15 | **Salam di Dashboard** sesuai waktu (Selamat Pagi / Siang / Sore / Malam **Bpk/Ibu NAMA**) + **kata motivasi yang berganti tiap hari** |
| 16 | **Halaman masuk**: paragraf rata kanan-kiri (judul besar tetap rata kiri agar tidak berlubang), jarak logo ↔ "Selamat Datang" dirapatkan |

**A. Backend (Apps Script)** — ganti **5 berkas**, **tambah 1 berkas baru**

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Migrasi`, `Blast`, `Analisa`** dengan berkas baru dari paket.
   (`Auth`, `Ekspor`, `Setup`, `Keamanan`, `appsscript.json` **tidak berubah** — baris `ADMIN_AWAL` di `Setup.gs` tidak perlu disentuh.)
2. Ikon **+** → *Skrip* → beri nama persis **`Akses`** → hapus isi bawaan → tempel isi **`Akses.gs`**.
3. Simpan (Ctrl+S).
4. Jalankan **`setupAppEnvironment`** sekali. Fungsi ini hanya **menambah 4 kolom di ujung kanan sheet `Debitur`** — `Tgl_Booking`, `Unit`, `NPP_RM`, `Segmen` — dan sheet baru **`Kontak_Debitur`** (No HP yang ditambahkan lewat aplikasi). Data, sandi & rahasia tidak disentuh. Bila dilewati, kolom dibuat otomatis saat import berikutnya.
5. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** Jangan membuat deployment baru (URL `/exec` yang dipakai Worker harus tetap sama).

> **Pasang backend dulu, baru frontend.** Frontend v1.5 memanggil fitur baru di server (akses data, No HP, sumber per PT, Edit di Word).

**B. Frontend (GitHub Pages / Vercel)**

1. Ekstrak `finsight-frontend-v1.5.0.zip` → salin semua isinya ke folder repository lama → *Replace*. ZIP **tidak berisi `js/config.js`**, jadi `GAS_URL` Anda (URL Worker) tetap aman. Berkas baru: **`js/akses.js`**.
2. Dari terminal di folder repository:
   ```bash
   git add .
   git commit -m "FinSight v1.5.0"
   git push
   ```
3. Tunggu 1–2 menit → buka **https://finsightbbjba.vercel.app** → **Ctrl+Shift+R**. Footer menampilkan **v1.5.0**. Di HP/PWA akan muncul "Versi baru tersedia" → muat ulang.

**C. Setelah upgrade (Super Admin) — urutan yang disarankan**

| # | Tugas | Di mana |
|---|---|---|
| 1 | **Petakan kolom baru** Tgl Booking, Unit, NPP RM, Segmen | **Pengaturan → Import Data → Baca spreadsheet → Atur kolom** → pilih asalnya (mis. *NPP RM* ← kolom "NPP RM") → **Pindai (dry-run)** → periksa tabel *CIF sama dengan Rek Pinjaman berbeda* → **Jalankan import** (lihat **Bagian 2-B**). Bila kartu *Debitur KUR PMI* membaca **sheet yang sama** dengan *Debitur Umum* (mis. JBA), **hapus centangnya** — KUR PMI sudah ikut dari Debitur Umum |
| 2 | **Atur akses data per peran** | **Pengaturan → Akses Data**: kolom Unit / NPP RM / Segmen di sheet, produk tiap segmen (SME / SBP), segmen & filter NPP per peran, daftar unit (lihat **Bagian 4-B**) |
| 3 | **Hubungkan database KUR PMI per PT** | **Pengaturan → Mitra KUR PMI → Sumber data KUR PMI per PT** (lihat **Bagian 2-C**) |
| 4 | **Edit format analisa di Word** (opsional) | **Analisa → Perangkat Analisa KUR PMI → Edit di Word** (lihat **Bagian 6c-C**) |
| 5 | Periksa nama di salam Dashboard | Diambil dari **nama pengguna** (Pengguna & Peran) dan ditulis huruf besar, mis. *Selamat Pagi Bpk/Ibu BUDI SANTOSO* |

> **Catatan penting v1.5**
> - **RM yang belum punya data NPP**: filter NPP baru berlaku setelah kolom `NPP_RM` **berisi data**. Selama kolom masih kosong, RM melihat semua debitur segmen SME (Pengaturan → Akses Data menampilkan peringatan). Setelah terisi, RM hanya melihat debitur dengan NPP-nya — pastikan NPP di sheet sama dengan NPP login RM.
> - **Segmen CCC**: CCC ada di SME dan SBP. Segmennya diambil dari kolom `Segmen` bila terisi; bila kosong, dari peran RM pengelola (NPP RM → RM = SME, PRM/ARM = SBP).
> - **Grafik tren Kol bulanan** tidak ditampilkan untuk peran dengan filter NPP aktif, karena snapshot disimpan per produk, bukan per RM. Peran dengan filter segmen saja tetap melihat tren produk segmennya.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.3.0 ke v1.4.0</b></summary>


Data, akun, kata sandi, authenticator, token Fonnte, logo, URL `/exec`, **Cloudflare Worker, `GATEWAY_SECRET`, dan `js/config.js` Anda tidak berubah.** Fitur lain di luar 4 poin di bawah tidak diubah.

**Yang berubah di v1.4.0**

| # | Perubahan |
|---|---|
| 1 | **Halaman login hanya menampilkan logo** (nama aplikasi & subjudul disembunyikan) dengan logo lebih besar — bawaan 96 px, bisa diatur 48–160 px |
| 2 | **Super Admin bisa menampilkan / menyembunyikan** nama aplikasi & subjudul di halaman login (Pengaturan → Logo Aplikasi → *Halaman login*) |
| 3 | **Analisa → Perangkat Analisa KUR PMI**: dokumen 8 halaman sesuai format berkas *ANALISA KREDIT* (Perangkat Analisa, Struktur Fasilitas, 2 Call Memo, Check List), **import data massal** + **template Excel** (21 kolom), penanda tangan & semua isian diatur Super Admin, perhitungan **Beban Bunga, Angsuran Pokok, Total Kewajiban BNI/bulan** dengan **metode anuitas** (sama dengan rumus sheet *SIM KUR*), simulasi & tabel angsuran, cetak / simpan PDF |
| 4 | **Import data dapat dipetakan per kolom**: Debitur Umum & Debitur KUR PMI masing-masing memilih sheet sumber, baris judul, dan kolom sumber untuk tiap data di Daftar Debitur (mis. *Entitas* ← sheet **JBA** kolom **A** "Nama Deb"). Berlaku juga untuk **Sumber detail KUR PMI** |

**A. Backend (Apps Script)** — ganti **4 berkas**, berkas lain tetap

1. Buka proyek Apps Script FinSight. Ganti **seluruh isi** berkas **`Kode`, `Data`, `Analisa`, `Migrasi`** dengan berkas baru dari paket.
   (`Auth`, `Blast`, `Ekspor`, `Setup`, `Keamanan`, `appsscript.json` **tidak berubah** — baris `ADMIN_AWAL` di `Setup.gs` tidak perlu disentuh.)
2. Simpan (Ctrl+S).
3. *(Opsional)* Jalankan **`setupAppEnvironment`** sekali — hanya menambah 2 baris pengaturan **`LOGIN_TEKS`** & **`LOGIN_LOGO`** di sheet Pengaturan. Bila dilewati, baris itu dibuat otomatis saat Super Admin menyimpan pengaturan logo. Data, sandi & rahasia tidak disentuh.
4. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** Jangan membuat deployment baru (URL `/exec` yang dipakai Worker harus tetap sama).

> **Pasang backend dulu, baru frontend.** Frontend v1.4 memanggil fitur baru di server (format Perangkat Analisa & pemetaan import).

**B. Frontend (GitHub Pages / Vercel)**

1. Ekstrak `finsight-frontend-v1.4.0.zip` → salin semua isinya ke folder repository lama → *Replace*. ZIP **tidak berisi `js/config.js`**, jadi `GAS_URL` Anda (URL Worker) tetap aman. Berkas baru: **`js/pak.js`** dan **`js/pakui.js`**.
2. Dari terminal di folder repository:
   ```bash
   git add .
   git commit -m "FinSight v1.4.0"
   git push
   ```
3. Tunggu 1–2 menit (Vercel memperbarui otomatis) → buka **https://finsightbbjba.vercel.app** → **Ctrl+Shift+R**. Footer menampilkan **v1.4.0**. Di HP/PWA akan muncul "Versi baru tersedia" → muat ulang.

> Selalu buka lewat alamat utama (`finsightbbjba.vercel.app`), bukan tautan deployment lama (`finsightbbjba-xxxx-….vercel.app`) — tautan lama masih memuat versi lama.

**C. Setelah upgrade (Super Admin)**

| Tugas | Di mana |
|---|---|
| Atur logo halaman login | **Pengaturan → Logo Aplikasi → Halaman login**: geser *Ukuran logo login* (disarankan 88–120 px), centang *Tampilkan nama aplikasi & subjudul* bila ingin tampil → **Simpan logo**. Pratinjau tampil langsung |
| Periksa format Perangkat Analisa | **Analisa → Perangkat Analisa KUR PMI → Atur format** → periksa tab *Penanda tangan*, *Kantor & kredit*, *Penyelenggara*, *Kolom data*, *Kalimat* → **Simpan format** (lihat **Bagian 6c-A**) |
| Import data analisa | **Template import (.xlsx)** → isi 1 baris per debitur → **Import data** |
| Petakan kolom import debitur | **Pengaturan → Import Data** → **Baca spreadsheet** → atur *Debitur Umum* & *Debitur KUR PMI* → **Pindai (dry-run)** (lihat **Bagian 2-B**) |
| Petakan kolom sumber KUR PMI | **Pengaturan → Mitra KUR PMI → Sumber detail KUR PMI → Pemetaan kolom** → **Perbarui** (lihat **Bagian 2-C**) |
| Hak akses menu Analisa | Tetap seperti v1.3 (**Pengguna & Peran → Peran & Hak Akses Menu → Analisa**). Hanya Super Admin yang bisa *Atur format* |

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.2.0 ke v1.3.0</b></summary>

Data, akun, kata sandi, authenticator, token Fonnte, logo, dan URL `/exec` **tidak berubah**.

**Yang berubah di v1.3.0**

| # | Perubahan |
|---|---|
| 1 | **HP — bottom bar**: Dashboard, Debitur, **Kualitas** (tengah), Penagihan, **Menu**. Tombol Menu membuka menu lengkap (semua halaman + Keluar) |
| 2 | **Kunci database**: Debitur Umum = **`CIF`**, Debitur KUR PMI = **`Rek_Afiliasi`** (1 CIF / 1 Rek Afil = 1 debitur). `Rek_Pinjaman` tetap ditampilkan sebagai nomor rekening |
| 3 | **HP — footer**: Bantuan rata kiri, Kebijakan Privasi di tengah, versi rata kanan |
| 4 | **Detail KUR PMI dari spreadsheet terpisah**: Nama, Nama Perusahaan, Jangka Waktu, Batch diambil dari spreadsheet KUR PMI (dicocokkan lewat **Rek Afil**). Tabel KUR PMI kini punya kolom & filter **Batch** dan **Jangka Waktu** |
| 5 | **Keamanan**: Cloudflare Turnstile di halaman masuk, gerbang **Cloudflare Worker** (pembatas per IP, URL Apps Script tersembunyi), Content-Security-Policy, header keamanan, pemeriksaan keamanan di Pengaturan, perbaikan celah (lihat **Bagian 6b**) |
| 6 | **Lihat / sembunyikan kata sandi** di semua kolom sandi (masuk, ganti sandi pertama, ubah sandi lama/baru, token & secret) |
| 7 | **Halaman Analisa**: format surat Word (.docx) yang diatur Super Admin, template import otomatis, import data massal (.xlsx/.csv), pratinjau surat, unduh Word per surat / ZIP / gabung 1 file |

**A. Backend (Apps Script)** — ganti 6 berkas, **tambah 2 berkas baru**

1. Di `Setup.gs`, **salin dulu baris `const ADMIN_AWAL = …` milik Anda**.
2. Ganti seluruh isi **`Kode`, `Auth`, `Data`, `Blast`, `Migrasi`, `Setup`**. Tempel kembali baris `ADMIN_AWAL` di `Setup.gs`. (`Ekspor` dan `appsscript.json` tidak berubah.)
3. Buat **2 berkas skrip baru** (ikon **+** → *Skrip*) bernama persis **`Keamanan`** dan **`Analisa`**, lalu tempel isinya.
   > ⚠️ **`worker.js` dan `wrangler.toml` BUKAN untuk Apps Script.** Keduanya dipasang di **Cloudflare** (Bagian 6b). Bila `worker.js` ditempel ke Apps Script, proyek tidak bisa disimpan (*SyntaxError: Unexpected token 'export'*) — hapus berkas itu dari Apps Script.
4. Simpan → jalankan **`setupAppEnvironment`** sekali. Fungsi ini menambah sheet **`Template_Surat`** & **`Data_Analisa`**, pengaturan `AKTIVASI_JAM` & `TURNSTILE_SITEKEY`, format teks kolom rekening di `Log_Blast`, lalu melaporkan di log **CIF / Rek Afil yang kosong atau ganda**. Data, sandi & rahasia tidak disentuh.
5. **Deploy → Kelola deployment → ✏️ Edit → Versi baru → Deploy** (URL `/exec` tetap sama).
6. Jalankan **`cekKeamanan`** sekali → baca ringkasannya di Log eksekusi.

**B. Frontend (GitHub Pages / Vercel)**

1. Ekstrak `finsight-frontend-v1.3.0.zip` → salin semua isinya ke folder repository lama → *Replace*. (Tanpa `js/config.js`.) Berkas baru: `js/surat.js`, `js/analisa.js`, `vercel.json` (header keamanan Vercel), `_headers` (header keamanan Cloudflare Pages/Netlify).
2. `git add .` → `git commit -m "FinSight v1.3.0"` → `git push`. Tunggu 1–2 menit → **Ctrl+Shift+R**. Footer menampilkan **v1.3.0**.

**C. Setelah upgrade — periksa data (penting)**

| Tugas | Keterangan |
|---|---|
| Isi `CIF` semua Debitur Umum & `Rek_Afiliasi` semua debitur KUR PMI | Wajib unik. Baris kedua dengan CIF/Rek Afil yang sama **diabaikan** dan dilaporkan (log setup + kotak peringatan kuning di Daftar Debitur untuk Super Admin, lengkap dengan nomor barisnya). Selama kosong, debitur sementara memakai `Rek_Pinjaman` |
| Hubungkan spreadsheet KUR PMI | **Pengaturan → Mitra KUR PMI → Sumber detail KUR PMI**: tempel link spreadsheet + nama sheet → **Hubungkan**. Kolom wajib `Rek Afil`; kolom lain: `Nama`, `Nama Perusahaan`, `Jangka Waktu`, `Batch`. Akun pemilik Apps Script harus punya akses baca. Spreadsheet itu **hanya dibaca** |
| Beri menu Analisa | **Pengguna & Peran → Peran & Hak Akses Menu** → centang **Analisa** untuk peran yang perlu (awalnya hanya Super Admin) |
| Siapkan format surat | **Analisa → Pakai contoh format** (Memo Analisa Kredit) atau **Unggah format Word (.docx)** |
| Aktifkan Cloudflare | Ikuti **Bagian 6b** (Turnstile ±10 menit, Worker ±20 menit) |

> ⚠️ **Sandi awal kini kedaluwarsa.** Sandi awal (= NPP) hanya berlaku **72 jam** sejak akun dibuat / direset (atur di Pengaturan → Keamanan Sistem). Akun lama yang **belum pernah login** sejak dibuat lebih dari 72 jam lalu akan melihat pesan "Sandi awal kedaluwarsa" → Super Admin cukup klik **Reset akses** di Pengguna & Peran, lalu pengguna segera masuk. Super Admin awal yang terkunci dengan cara ini: jalankan `resetAksesAdminAwal` dari editor.

> **Catatan Log Blast.** Kolom `Rek_Pinjaman` di `Log_Blast` tetap berisi nomor rekening pinjaman. Riwayat WA lama tetap tampil dan antrean lama tetap terkirim (aplikasi mencocokkan rekening lama ke kunci baru).

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.1.0 ke v1.2.0</b></summary>

Data, akun, kata sandi, authenticator yang sudah aktif, token Fonnte, logo, dan URL `/exec` **tidak berubah**. Pengguna tidak perlu mendaftar ulang. Satu-satunya efek yang terasa: setelah upgrade setiap akun hanya bisa aktif di **1 perangkat**.

**Yang berubah di v1.2.0**

| # | Perubahan |
|---|---|
| 1 | **Halaman masuk baru**: kartu 2 panel (panel kiri berwarna + ilustrasi, panel kanan form "Selamat Datang"), tombol lihat sandi, "Lupa kata sandi?", lencana keamanan. Di HP tampil 1 kolom tanpa ilustrasi |
| 2 | **Penagihan (HP)**: kartu Total Debitur Berisiko, Total Kekurangan Saldo, dan Jatuh Tempo Terdekat ditumpuk 1 kolom; angka, "Rp", satuan (Jt/M), serta tanggal–bulan–tahun sejajar dalam 1 baris dan tidak keluar kotak |
| 3 | **Logo** yang diunggah kini dipakai di semua tempat: sidebar, bilah atas HP, halaman masuk, ikon tab browser (favicon), dan kop laporan Excel/PDF/Cetak |
| 4 | **Kualitas Kredit**: kolom ID Debitur dihapus. Di database, **`Rek_Pinjaman` menjadi kunci debitur**; `ID_Debitur` kini opsional |
| 5–6 | **Unduh Excel, PDF, dan Cetak** memakai tampilan yang sama dengan tabel aplikasi: kop berwarna + logo, filter & waktu cetak, kotak ringkasan, kolom sama persis (Entitas/Kontak … Status), chip Produk/Kol/Status berwarna, total, nomor halaman. Excel tetap berisi angka asli (bisa dijumlah/difilter) |
| 7 | **Daftar Debitur** punya 2 sub-halaman: **Debitur Umum** dan **Debitur KUR PMI**. KUR PMI dikelompokkan per PT (bawaan: PT Minori Pemagang, PT Minori SSW, PT Aji, PT Nagomi) dari kolom baru **`PT_PMI`**; daftar PT dapat diubah Super Admin |
| 8 | **Admin → Super Admin**. Super Admin dapat **mengganti NPP** (termasuk NPP sendiri), **membuat peran baru**, dan mencentang **menu apa saja** yang boleh dibuka tiap peran |
| 9 | **HP: Floating Bottom Navigation** — Dashboard, Debitur, **Kualitas** (tombol tengah menonjol), Penagihan, Keluar |
| 10 | Tombol tanggal di samping lonceng (bilah atas) dihapus |
| 11 | **1 akun = 1 perangkat** (semua peran): login di perangkat baru otomatis menutup paksa sesi di perangkat lama |

**A. Backend (Apps Script)** — ganti 7 berkas, `appsscript.json` tetap

1. Buka proyek Apps Script FinSight. Di `Setup.gs`, **salin dulu baris `const ADMIN_AWAL = …` milik Anda** (berisi NPP Anda).
2. Ganti seluruh isi berkas **`Kode`, `Auth`, `Data`, `Blast`, `Ekspor`, `Migrasi`, `Setup`** dengan berkas baru. Di `Setup.gs`, tempel kembali baris `ADMIN_AWAL` Anda.
3. Simpan (Ctrl+S) → jalankan **`setupAppEnvironment`** sekali. Fungsi ini hanya:
   - menambah kolom **`PT_PMI`** di sheet Debitur dan memastikan `Rek_Pinjaman` berformat teks;
   - mengubah tulisan peran `Admin` → **`Super Admin`** di sheet Pengguna;
   - menambah 2 baris pengaturan **`PERAN_AKSES`** (menu per peran) dan **`PMI_PT`** (daftar PT) di sheet Pengaturan;
   - melaporkan di log berapa debitur yang **belum punya `Rek_Pinjaman`**.
   Data, sandi, authenticator, dan rahasia tidak disentuh.
4. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** Jangan membuat deployment baru (URL `/exec` harus tetap sama).
5. Di sheet Debitur: **isi `Rek_Pinjaman` untuk semua debitur** (unik per debitur) dan isi **`PT_PMI`** untuk debitur produk KUR PMI. Selama `Rek_Pinjaman` kosong, aplikasi sementara memakai `ID_Debitur`. Setelah semua `Rek_Pinjaman` terisi, kolom `ID_Debitur` boleh dihapus.

> **Ganti backend dan frontend bersamaan.** Frontend v1.2 membutuhkan backend v1.2 (menu per peran & 1 perangkat dicek di server).

**B. Frontend (GitHub Pages / Vercel)**

1. Ekstrak `finsight-frontend-v1.2.0.zip`, lalu **salin semua isinya ke folder repository lama Anda** dan pilih *Ganti/Replace* bila ditanya. ZIP ini sengaja **tidak berisi `js/config.js`**, jadi URL `/exec` Anda tetap aman. Ada 1 berkas baru: `js/laporan.js`.
2. Dari terminal di folder repository tersebut:
   ```bash
   git add .
   git commit -m "FinSight v1.2.0"
   git push
   ```
   GitHub Pages / Vercel memperbarui situs otomatis setelah *push*.
3. Tunggu 1–2 menit, buka situs, tekan **Ctrl+Shift+R**. Di HP/PWA akan muncul "Versi baru tersedia" → muat ulang. Footer menampilkan **v1.2.0**.

**C. Setelah upgrade (Super Admin)**

| Tugas | Di mana |
|---|---|
| Atur menu tiap peran / buat peran baru | **Pengguna & Peran → tab Peran & Hak Akses Menu** → centang menu → **Simpan hak akses**. **+ Tambah Peran** untuk peran baru (mis. Kepala Cabang). Peran yang masih dipakai pengguna tidak bisa dihapus |
| Ganti NPP pengguna (termasuk NPP sendiri) | **Pengguna & Peran → ✏️ Edit** → ubah NPP → konfirmasi. Kata sandi & authenticator ikut pindah; sesi lama ditutup. Bila NPP sendiri yang diganti, Anda keluar lalu masuk dengan NPP baru |
| Ubah daftar PT KUR PMI | **Pengaturan → Mitra KUR PMI** (atau tombol **Kelola PT** di halaman Debitur KUR PMI): ganti nama, urutkan, tambah, hapus → **Simpan daftar PT**. Mengganti nama PT juga memperbarui isi kolom `PT_PMI` di sheet. Penulisan berbeda (mis. `pt aji`, `PT. Aji`) otomatis dikelompokkan ke PT yang sama |

**Hak akses bawaan setelah upgrade** (sama seperti v1.1, bisa diubah):

| Menu | Super Admin | RM | Manager |
|---|:-:|:-:|:-:|
| Dashboard, Kualitas Kredit, Daftar Debitur, Penagihan, Log Blast | ✅ | ✅ | ✅ |
| WA Blast | ✅ | ✅ | — |
| Template WA (kelola) | ✅ | — | — |
| Pengguna & Peran, Pengaturan aplikasi | ✅ (khusus) | — | — |

> **Catatan "1 perangkat".** Sesi lama ditutup begitu login di perangkat baru **berhasil sampai kode authenticator** (percobaan login yang gagal tidak mengganggu sesi yang sedang aktif). Perangkat lama kembali ke halaman masuk dengan pesan *"Akun Anda baru saja masuk di perangkat lain"* saat aplikasinya memeriksa data berikutnya (±30–60 detik bila tab terbuka) atau saat pengguna mengklik apa pun. Dua tab di browser yang sama tetap dihitung 1 perangkat.

> **Catatan logo.** Ikon aplikasi yang sudah terpasang di layar utama HP (PWA) adalah ikon bawaan dan tidak bisa berganti otomatis oleh browser; selain itu semua tampilan memakai logo yang diunggah.

> **Catatan tombol tanggal.** Tombol tanggal di bilah atas dulu juga dipakai untuk memilih *snapshot* bulan lalu. Karena tombolnya dihapus sesuai permintaan, aplikasi selalu menampilkan periode berjalan; data `Snapshot_Kol` tetap terisi dan grafik tren di Dashboard/Kualitas Kredit tetap memakai data bulan-bulan sebelumnya.

</details>

<details>
<summary><b>Riwayat: upgrade dari v1.0.0 ke v1.1.0</b></summary>

**Yang berubah di v1.1.0**

| # | Perubahan |
|---|---|
| 1 | Pengaturan → Import Data: kotak URL & 3 kotak nama sheet (Debitur, Pengguna, Template WA) tidak lagi keluar kotak |
| 2 | QR Microsoft Authenticator **sekali pakai & satu perangkat**: berlaku 3 menit, kunci manual tidak ditampilkan, QR baru otomatis membatalkan QR lama (jendela/HP lain), QR hangus permanen setelah kode pertama terverifikasi |
| 3 | Dashboard: "Total Limit Plafon" → **Total Maks Kredit**; baris "Plafon Belum Terserap" kini sejajar & rata kanan seperti "Angsuran Tertagih" |
| 4 | Ikon abu-abu bertanda (—) dihapus di semua halaman |
| 5 | **Pengaturan → Logo Aplikasi** (Admin): unggah logo + atur ukuran (24–80 px) + tampil/sembunyikan nama aplikasi |
| 6 | Subjudul & keterangan ditulis format **Proper** (kecuali *dan, untuk, dengan, per*) |
| 7 | Halaman "Risiko Gagal Bayar" → **Penagihan** (alamat `#/risiko` tetap) |
| 8–9 | Kotak berdampingan di Dashboard dan Kualitas Kredit sama tinggi |
| 10 | Daftar Debitur: kolom Debitur/CIF dihapus; urutan kolom **Entitas/Kontak, Rek Pinjaman, Rek Afil, Produk, Maks Kredit, Baki Debet, Angsuran, Saldo Blokir, Saldo Akhir**, lalu Jatuh Tempo, Kol. OJK, Status, Aksi |
| 11 | **Keluar otomatis setelah 5 menit tanpa aktivitas** (peringatan muncul 30 detik sebelumnya) |
| 12 | Kartu "Insight portofolio" di Dashboard dihapus |

**A. Backend (Apps Script)** — ganti 5 berkas, 3 lainnya tetap

1. Buka proyek Apps Script FinSight. Di `Setup.gs`, **salin dulu baris `const ADMIN_AWAL = …` milik Anda** (berisi NPP Anda).
2. Ganti seluruh isi berkas **`Kode`, `Auth`, `Data`, `Migrasi`, `Setup`** dengan berkas baru. Di `Setup.gs`, tempel kembali baris `ADMIN_AWAL` Anda. (`Blast`, `Ekspor`, `appsscript.json` tidak berubah.)
3. Simpan (Ctrl+S) → jalankan **`setupAppEnvironment`** sekali. Fungsi ini hanya menambah kolom `Rek_Pinjaman` & `Rek_Afiliasi` di sheet Debitur (format teks) dan 3 baris `LOGO_*` di sheet Pengaturan — data, sandi, dan rahasia tidak disentuh.
4. **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy.** Jangan membuat deployment baru (URL `/exec` harus tetap sama).
5. Isi kolom `Rek_Pinjaman` dan `Rek_Afiliasi` di sheet Debitur (atau lewat menu Import). Selama `Rek_Pinjaman` kosong, kolom Rek Pinjaman menampilkan `ID_Debitur`.

**B. Frontend (GitHub Pages)**

1. Ekstrak `finsight-frontend-v1.1.0.zip`, lalu **salin semua isinya ke folder repository lama Anda** dan pilih *Ganti/Replace* bila ditanya. ZIP ini sengaja **tidak berisi `js/config.js`**, jadi URL `/exec` Anda tetap aman.
2. Dari terminal di folder repository tersebut:
   ```bash
   git add .
   git commit -m "FinSight v1.1.0"
   git push
   ```
3. Tunggu 1–2 menit, buka situs, tekan **Ctrl+Shift+R**. Di HP/PWA akan muncul pemberitahuan "Versi baru tersedia" → muat ulang. Footer menampilkan **v1.1.0**.

> **Catatan QR "1 perangkat".** Standar TOTP (dipakai Microsoft Authenticator) tidak memberi tahu server berapa HP yang memindai sebuah QR. Karena itu v1.1.0 menutup celahnya dari sisi lain: QR hanya tampil 3 menit, tidak ada kunci teks yang bisa disalin, hanya satu QR yang berlaku pada satu waktu, dan QR tidak bisa ditampilkan lagi setelah aktivasi. Pindah ke HP lain hanya bisa lewat **Super Admin → Pengguna → Reset 2FA**, yang sekaligus mengeluarkan semua sesi lama.

</details>

---

## 0. Isi paket & gambaran arsitektur

```
HP / Laptop  →  Vercel / GitHub Pages (frontend PWA)  ──fetch JSON──►  [Cloudflare Worker, wajib]  ──►  Google Apps Script (REST API)  ──►  Google Sheets + Drive
                 index.html, css/, js/                                    batas per IP, rahasia gerbang       Kode.gs, Auth.gs, …                  database & folder
```

| Berkas | Dipasang di | Keterangan |
|---|---|---|
| `Kode.gs` | Apps Script | Router API, hak akses per menu & peran (dicek tiap panggilan), audit log |
| `Akses.gs` *(v1.5)* | Apps Script | Cakupan data per peran (segmen SME/SBP, filter NPP RM, unit, KUR PMI tanpa filter peran *(v1.8)*), No HP debitur, sumber KUR PMI per PT |
| `Auth.gs` | Apps Script | Login NPP, ganti sandi wajib, 2FA Microsoft Authenticator (TOTP), sesi 1 perangkat, ganti NPP, kebijakan sandi 30 hari & riwayat sandi, penguncian bertingkat (v1.12: sementara 15/30/60 menit), 1 Super Admin, upliner/downliner *(v1.7)*, kode aktivasi, idle server 7 menit, logout mencabut token, hapus pengguna *(v1.12)* |
| `Data.gs` | Apps Script | Baca Sheets, cache berlapis (terkompresi & per tanggal *(v1.8)*), dataset debitur, snapshot kolektibilitas, pengaturan, peran & Mitra KUR PMI |
| `Blast.gs` | Apps Script | Template WA, antrean WA blast (Fonnte), log |
| `Ekspor.gs` | Apps Script | Laporan PDF (tampilan sama dengan aplikasi) ke folder Drive (v1.10: HTML terkompresi, cache PDF 10 menit, salinan Drive diantrekan) |
| `Migrasi.gs` | Apps Script | Import data dari spreadsheet lain (dry-run, aman diulang, pemetaan kolom per data; v1.11: sumber Full Name Debitur Umum, kunci CIF) |
| `Setup.gs` | Apps Script | Instalasi otomatis, data contoh, fungsi darurat (`resetAksesAdminAwal`, `bukaBlokirAkun`, `pindahkanSuperAdmin`) |
| `Keamanan.gs` | Apps Script | Gerbang Cloudflare (wajib, gagal-tertutup *(v1.12)*), Turnstile, blokir per IP, kode aktivasi sekali pakai *(v1.12)*, pemeriksaan keamanan (`cekKeamanan`, `matikanTurnstile`, `matikanGerbang`, `tutupGerbangDarurat`) |
| `Analisa.gs` | Apps Script | Perangkat Analisa KUR PMI (format, penanda tangan, data import massal), Format Excel *(v1.7)* & format surat Word (Drive) |
| `Pipeline.gs` *(v1.7)* | Apps Script | Pipeline SME (RM) & SBP (PRM/ARM): simpan, hak lihat sesuai cakupan & peran (v1.9: RM hanya SME, PRM/ARM hanya SBP), total baki debet RM/PRM/ARM |
| `worker.js` (+ `wrangler.toml` opsional) | **Cloudflare Workers — bukan Apps Script** | Gerbang API, **wajib sejak v1.12** (lihat Bagian 6b). Jangan ditempel ke editor Apps Script |
| `appsscript.json` | Apps Script | Zona waktu Asia/Jakarta & setelan Web App |
| `finsight-frontend-v1.11.0.zip` | GitHub Pages / Vercel | Isi folder ini = isi repository (index.html di root). Tidak berisi `js/config.js` — instalasi baru: buat `js/config.js` sesuai langkah 3.2 |

> **Mode demo.** Sebelum backend terpasang, frontend otomatis berjalan dengan data fiktif. Buka `index.html` lewat server lokal atau GitHub Pages lalu login dengan NPP `10001` (Super Admin), `20001` (RM), atau `30001` (Manager). Login pertama: ketik kode aktivasi demo **`DEMOK-AKTIF`** di kolom kata sandi. Kode authenticator demo ditampilkan di layar.

---

## 1. Pasang backend (Google Apps Script)

Gunakan **akun Google yang akan memiliki data** (sebaiknya akun kerja yang disetujui unit Anda).

1. Buka <https://script.google.com> → **Proyek baru**. Beri nama `FinSight API`.
2. Di **⚙️ Setelan Proyek**: centang **Tampilkan file manifes "appsscript.json"**. Pastikan **Zona waktu = (GMT+07:00) Jakarta**.
3. Buat 11 berkas skrip (ikon **+** → *Skrip*) dengan nama persis: `Kode`, `Auth`, `Data`, `Blast`, `Ekspor`, `Migrasi`, `Setup`, `Keamanan`, `Analisa`, `Akses`, `Pipeline`. Hapus isi bawaan, lalu tempel isi berkas `.gs` yang sesuai.
4. Buka `appsscript.json`, ganti seluruh isinya dengan berkas `appsscript.json` dari paket.
5. **⚙️ Setelan Proyek → Properti skrip → Tambahkan properti skrip**: nama **`ADMIN_AWAL_NPP`**, nilai = NPP Anda (5 digit angka). Opsional: **`ADMIN_AWAL_NAMA`** = nama Anda. Sejak v1.12 NPP admin **tidak lagi ditulis di `Setup.gs`** dan tidak ada NPP bawaan. Bila properti kosong, setup berhenti dengan pesan yang jelas.
6. Simpan semua (Ctrl+S). Pilih fungsi **`setupAppEnvironment`** di toolbar → **▶ Jalankan** → **Tinjau izin** → pilih akun → **Izinkan**.
7. Buka **Log eksekusi**. Harus muncul `✅ Setup selesai` beserta tautan spreadsheet. Setup membuat:
   - Folder Drive `📁 FinSight` berisi spreadsheet `🗃️ FinSight — Database` dan folder `📂 Ekspor Laporan`.
   - Sheet: `Debitur`, `Produk`, `Template_WA`, `Log_Blast`, `Pengguna`, `Snapshot_Kol`, `Snapshot_Debitur`, `Pengaturan`, `Audit_Log`, `AppConfig`, `Template_Surat`, `Data_Analisa`, `Kontak_Debitur`, `Pipeline` *(v1.7)*.
   - 3 template WA awal, 8 produk (BCM, SCF, KPP SUPPLY, CCC, BWU, KUR, KPP DEMAND, KUR PMI), akun Super Admin awal, serta 4 pemicu otomatis (lihat bagian 7).
   - **KODE AKTIVASI SUPER ADMIN** *(v1.12)* tampil **sekali** di Log eksekusi (NPP + kode `XXXXX-XXXXX`, berlaku 24 jam, sekali pakai). **Catat sekarang** — dipakai untuk login pertama (Bagian 4).
   > Setup **aman dijalankan ulang**: tidak menimpa data, sandi, atau rahasia yang sudah ada.
8. *(Opsional, untuk UAT)* Jalankan **`isiDataContoh`** → 150 debitur fiktif (CIF berawalan `DEMO`, sebagian KUR PMI lengkap dengan PT). Hapus nanti dengan **`hapusDataContoh`**.
9. **Deploy** → **Deployment baru** → ikon roda gigi → **Aplikasi web**:
   - *Jalankan sebagai*: **Saya**
   - *Siapa yang memiliki akses*: **Siapa saja (Anyone)**
   - Klik **Deploy** → salin **URL yang berakhiran `/exec`**.
10. **Pasang gerbang Cloudflare (Bagian 6b-B).** Sejak v1.12 gerbang **wajib**: selama `GATEWAY_SECRET` kosong, server menolak semua permintaan (Log setup memberi peringatan ⛔). Pada instalasi baru: jalankan **`matikanGerbang`** dulu (akses langsung dibuka 2 jam agar Anda bisa login & mengaktifkan gerbang), ikuti 6b-B, lalu jalankan **`tutupGerbangDarurat`**. Bila sudah tahu rahasianya, Anda juga bisa langsung menambahkan Properti skrip `GATEWAY_SECRET` (sama dengan secret di Worker).

> **Mengapa "Anyone", bukan "Anyone with Google account"?** Frontend di GitHub Pages memanggil API dengan `fetch()` lintas domain; browser tidak bisa menyertakan sesi Google ke Apps Script sehingga opsi "with Google account" akan selalu gagal. Keamanan dijaga di server: setiap panggilan wajib membawa token sesi hasil login NPP + kata sandi + kode authenticator, dan peran dicek ulang di setiap permintaan.

**Setiap kali mengubah kode `.gs`:** Deploy → **Kelola deployment** → ✏️ Edit → Versi: **Versi baru** → Deploy. URL `/exec` tetap sama.

---

## 2. Isi data debitur

Data debitur **diedit langsung di Google Sheets** (aplikasi bersifat monitoring). Ada dua cara:

**A. Salin-tempel** ke sheet `Debitur` mulai baris 2. Kolom dibaca berdasarkan **nama header**, jadi urutan bebas.

| Kolom | Isi | Nama lain yang juga dikenali |
|---|---|---|
| `Rek_Pinjaman` *(wajib, unik — kunci debitur sejak v1.5: 1 rekening pinjaman = 1 baris)* | No. rekening pinjaman (format **teks**) — dipakai di Log Blast & template WA `{id_debitur}` | Rek Pinjaman, No Rek Pinjaman, Rekening Kredit |
| `CIF` *(wajib)* | Nomor CIF nasabah (format **teks**). **CIF sama dengan Rek Pinjaman berbeda** = pinjaman terpisah, semuanya tampil | No CIF |
| `Rek_Afiliasi` *(wajib untuk KUR PMI)* | No. rekening afiliasi/autodebet (format **teks**) — pencocokan data KUR PMI | Rek Afil, Rekening Afiliasi, Rek Tabungan, Rek Autodebet |
| `Nama` | Nama debitur | Nama Debitur, Nama Deb, Nama Nasabah |
| `No_WA` | 08xx / 62xx (format **teks**) | No HP, WA, Telepon |
| `Produk` | **v1.7 — hanya 8 produk**: SME = BCM, CCC, SCF, KPP SUPPLY • SBP = BWU, CCC, KUR, KPP DEMAND, KUR PMI (tulisan seperti `KPP SUP`, `KPP DEMAND`, `SCF DISTRIBUTOR` dikenali). Produk lain tidak ditampilkan | Jenis Produk |
| `Plafon` (tampil sebagai **Maks Kredit**), `Baki_Debet` | Angka | Plafond, Makskrd, Maks Kredit, OS, Outstanding |
| `Tgl_Jatuh_Tempo` | Tanggal | Jatuh Tempo |
| `Status` | Aktif / Lunas | — |
| `Kolektibilitas` | 1–5 (boleh "Kol 2") | Kol |
| `Saldo_Blokir` | Angka; **kosong = dianggap belum diblokir** | — |
| `Saldo_Akhir`, `Angsuran` | Angka | Saldo, Angsuran Bulanan |
| `Opt_Out_WA` | `Ya` bila tidak ingin dihubungi | Opt Out |
| `PT_PMI` | Khusus produk KUR PMI: nama PT penempatan (mis. PT Minori SSW). Huruf besar/kecil & awalan "PT" bebas | PT, PT Penempatan, Perusahaan, Mitra, P3MI, LPK |
| `Kontak`, `RM` | Opsional, untuk tampilan | — |
| `Tgl_Booking` *(v1.5)* | Tanggal booking / realisasi | Tgl Booking, Tgl Realisasi, Tgl Pencairan, Tgl Akad |
| `Unit` *(v1.5)* | Kode unit 5 digit (mis. `31102`) atau nama kantor (mis. *KC Cikarang*) — otomatis jadi kode | Kode Unit, Kode Cabang, Cabang, Uker |
| `NPP_RM` *(v1.5)* | NPP RM pengelola (5 digit) — dipakai filter NPP peran RM | NPP RM, NPP, NPP Pengelola, NPP AO |
| `Segmen` *(v1.5)* | `SME` atau `SBP` (boleh "SBP - Small Business"). Kosong = ditentukan dari produk / peran RM pengelola | Segment, Segmentasi, LOB |
| `Jangka_Waktu` *(v1.7)* | Jangka waktu / tenor kredit (mis. `36` atau `36 bulan`) — tampil di Detail Debitur SME, SBP & KUR PMI | Jangka Waktu, JW, Tenor, Lama Kredit |
| `Tgl_Data` *(v1.7)* | **Tanggal Base Data** (posisi data). Satu rekening boleh punya beberapa baris dengan tanggal berbeda — aplikasi menampilkan tanggal terbaru dan bisa memilih tanggal lain | Tanggal Data, Tgl Posisi, Posisi Data, Tanggal Base Data |
| `Suku_Bunga` *(v1.9)* | Suku bunga % per tahun (mis. `8,5`, `8,5%`, atau `0,085`) — tampil di Detail Debitur di kanan Jangka Waktu | Suku Bunga, Rate, Interest Rate, Bunga |
| `Restrukturisasi` *(v1.9)* | `Ya` / `Tidak` / keterangan restruk — kolom di unduhan Excel, PDF & Cetak Daftar Debitur | Restrukturisasi, Restruk, Flag Restruk |
| `Umur_Tunggakan` *(v1.10)* | Umur tunggakan dalam **hari** (mis. `45` atau `45 hari`) — kolom di unduhan Daftar Debitur & Penagihan | Umur Tunggakan, DPD, Days Past Due, Hari Tunggakan, Lama Tunggakan |
| `Tgk_Pokok` *(v1.10)* | Tunggakan pokok (Rp) | Tgk Pokok, Tunggakan Pokok, Pokok Tertunggak |
| `Tgk_Bunga` *(v1.10)* | Tunggakan bunga (Rp) | Tgk Bunga, Tunggakan Bunga, Bunga Tertunggak |
| `ID_Debitur` | *Opsional (data lama)*. Dipakai sementara bila CIF / Rek Afil / Rek Pinjaman kosong | ID, No Pinjaman |

**B. Menu Import** (Super Admin → Pengaturan → Import Data): tempel URL spreadsheet lama → **Pindai (dry-run)** → **Jalankan import**. Sumber hanya dibaca, kunci `Rek_Pinjaman` (1 rekening pinjaman = 1 debitur; bila kosong → Rek Afil → CIF) mencegah baris ganda — **CIF yang sama dengan Rek Pinjaman berbeda diimpor sebagai pinjaman terpisah** dan didaftar di hasil pindai, teks berawalan `=`/`+`/`-`/`@` disimpan sebagai teks (bukan rumus), nomor WA diperbaiki (angka 0 di depan yang hilang dipulihkan), dan rumus di sheet tujuan dipertahankan. Import aman diulang sebelum *go-live* untuk menangkap data terbaru (delta).

**Pemetaan kolom (v1.4)** — agar data sumber yang judul kolomnya berbeda tetap tampil benar di Daftar Debitur:

1. Tempel URL / ID spreadsheet sumber → **Baca spreadsheet**. Muncul daftar sheet beserta jumlah barisnya.
2. Ada 2 kartu: **Debitur Umum** (kunci Rek Pinjaman) dan **Debitur KUR PMI** (produk otomatis *KUR PMI*). Bila kedua kartu membaca **sheet yang sama**, cukup centang *Debitur Umum* (aplikasi memberi peringatan). Centang yang ingin diimpor, pilih **Sheet sumber** (mis. `JBA`) dan **Baris judul** (baris tempat judul kolom berada, biasanya 1).
3. Klik **Atur kolom** → untuk setiap data di Daftar Debitur (Nama Debitur, Kontak, No. WA, CIF, Rek Pinjaman, Rek Afil, Produk, Plafon, Baki Debet, Angsuran, Saldo Blokir, Saldo Akhir, Jatuh Tempo, Kol, Status, RM, Opt-out WA, **Tgl Booking, Unit, NPP RM, Segmen**, ***Jangka Waktu*, *Tanggal Base Data*** *(v1.7)*; KUR PMI juga PT Penempatan) pilih asalnya:
   - **Otomatis (judul dikenali)** — bawaan; judul seperti Nama, CIF, OS, Plafond, No HP dikenali sendiri;
   - **kolom sumber** — tampil sebagai huruf + judul, mis. `A · Nama Deb`. Pilihan disimpan berdasarkan **judul**, jadi tetap benar walau kolom di sumber digeser; kolom tanpa judul disimpan berdasarkan **huruf**;
   - **Isi tetap…** — satu nilai untuk semua baris (mis. RM = `Andi`);
   - **— Tidak diimpor —**.
   Kolom *Contoh nilai baris pertama* membantu memastikan pilihan sudah tepat.
4. **Simpan pemetaan** (juga tersimpan otomatis saat Pindai / Import) → **Pindai (dry-run)**. Hasil pindai menampilkan **contoh hasil pemetaan** (3 baris pertama) per jenis debitur dengan asal kolomnya, serta tabel **CIF sama dengan Rek Pinjaman berbeda** (v1.5) → bila sesuai, **Jalankan import**.

Sheet `Debitur` gaya lama (1 sheet campuran) tetap bisa dipakai: centang *Debitur Umum*, pilih sheet-nya, dan biarkan **Produk = Otomatis** — debitur KUR PMI tetap dikenali dari kolom Produk.

**C. Debitur KUR PMI per PT (v1.5, disarankan)** — Pengaturan → **Mitra KUR PMI** → kartu **Sumber data KUR PMI per PT**. Cocok untuk spreadsheet database KUR PMI yang punya **1 sheet per PT** (mis. sheet `PT Minori Pemagang`, `PT Minori SSW`, `PT Aji`, `PT Nagomi`).

1. Pastikan daftar PT di kartu atas sudah benar (nama PT = nama yang tampil di aplikasi).
2. Tempel link spreadsheet database KUR PMI → **Baca spreadsheet**. Sheet tiap PT **dipilih otomatis** bila namanya sama dengan nama PT; ubah bila berbeda. Hapus centang PT yang tidak punya sheet.
3. Isi **Baris judul** — baris tempat judul kolom berada (mis. **5** bila judul "Nama Deb" ada di sel **B5**).
4. **Dicocokkan lewat**: *Otomatis* (Rek Afil → Rek Pinjaman → CIF) atau pilih salah satu. Baris PT yang cocok dengan base data **memperbarui** debitur itu (baki debet, kol, saldo tetap dari sheet Debitur bila tidak dipetakan); baris yang tidak cocok **ditambahkan** sebagai debitur KUR PMI baru.
5. **Atur kolom** → pilih asal tiap data, mis. *Nama Debitur* ← `B · Nama Deb`, **Perusahaan (tempat kerja)** ← `F · Perusahaan` *(v1.6)*, *Rek Afil* ← `C · No Rek Afiliasi`, *Batch* ← `D · Angkatan`, *Jangka Waktu* ← `E · Tenor`. Pilihan: *Otomatis*, kolom sumber, *Isi tetap…*, *Dari base data*. Kolom *Contoh* menampilkan nilai baris pertama.
6. **Hubungkan** (setelah aktif: **Simpan & terapkan**). Daftar Debitur → **SBP → KUR PMI** menampilkan *"Data KUR PMI dari … — sheet per PT"* beserta jumlah per PT.

> **Perusahaan** (tempat kerja, mis. *Fuji Co., Ltd.*) hanya tampil di **Detail Debitur** KUR PMI, bersama **Mitra KUR PMI (PT)**. Daftar Debitur KUR PMI dikelompokkan per mitra lewat chip di atas tabel.
>
> Selama sumber per PT aktif, **debitur KUR PMI di sheet Debitur yang tidak ada di sheet PT mana pun disembunyikan** (jumlahnya tampil untuk Super Admin di bilah sumber), dan PT yang tidak terdaftar tidak ditampilkan. Klik **Putuskan** untuk kembali ke cara lama. Perubahan di spreadsheet terbaca ±5 menit.

**C2. Alternatif (cara lama v1.3): satu spreadsheet untuk semua PT** — Pengaturan → Mitra KUR PMI → buka **Alternatif: satu spreadsheet untuk semua PT** (hanya tampil bila sumber per PT tidak aktif). Isi minimal kolom `Rek Afil`, lalu `Nama`, `Nama Perusahaan`, `Jangka Waktu` (angka = bulan), `Batch`. Nama & Nama Perusahaan dari spreadsheet ini menggantikan Nama & PT_PMI di sheet Debitur untuk debitur KUR PMI; data keuangan tetap dari sheet Debitur. Perubahan terbaca ±5 menit (pemicu `warmupCache`).

**Pemetaan kolom sumber KUR PMI (v1.4)**: bila judul kolom di spreadsheet KUR PMI berbeda (mis. `No Rek Afiliasi`, `Nama PMI`, `Tenor`) atau judulnya tidak di baris 1, isi **Baris judul** → buka **Pemetaan kolom** → **Baca kolom spreadsheet** → pilih asal kolom untuk *Rek Afil*, *Nama*, *Nama Perusahaan / PT Penempatan*, *Jangka Waktu*, *Batch* (Otomatis / kolom sumber / Isi tetap / Tidak diimpor) → **Hubungkan** atau **Perbarui**. Kartu sumber menampilkan kolom mana yang dipakai.

> **Asumsi PRD yang perlu dikonfirmasi:** "Jatuh tempo 30 hari" dihitung **30 hari ke depan** dari hari ini (bisa diubah di Pengaturan → `JT_HARI`). Kolom `Tgl_Jatuh_Tempo` juga dipakai sebagai tanggal angsuran pada halaman Penagihan.

---

## 3. Pasang frontend di GitHub Pages

1. Ekstrak `finsight-frontend.zip`. Folder hasil ekstraksi (**berisi `index.html` langsung di dalamnya**) adalah folder yang akan di-*push*.
2. Buka `js/config.js`, tempel URL `/exec`:
   ```js
   window.APP_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/AKfy..../exec' };
   ```
3. Buat repository baru di GitHub (**Public**, tanpa README). Lalu dari terminal **di dalam folder hasil ekstraksi**:
   ```bash
   dir            # Windows: pastikan index.html, css, js, icons terlihat di sini (Mac/Linux: ls)
   git init
   git add .
   git commit -m "FinSight v1.3.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/finsight.git
   git push -u origin main
   ```
   Saat diminta *password*, tempel **Personal Access Token** (github.com/settings/tokens → *Generate new token (classic)* → centang **repo**). Layar memang tidak menampilkan karakter saat token ditempel.
4. Di repository: **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: **main / (root)** → Save → centang **Enforce HTTPS**.
5. Buka `https://USERNAME.github.io/finsight/` setelah 1–2 menit.

**Update frontend:** ubah berkas → `git add . && git commit -m "update" && git push`. Bila mengubah CSS/JS, naikkan `VERSI` di `sw.js` (mis. `finsight-v1.3.1`) dan angka `?v=` di `index.html` agar pengguna PWA mendapat versi baru.

> Ingin dipandu langkah demi langkah sambil kirim screenshot terminal? Minta saja — panduan GitHub Pages bisa dilakukan satu perintah per langkah.

---

## 4. Login pertama & manajemen pengguna

**Super Admin awal:**
1. Buka situs → NPP = NPP di Properti skrip `ADMIN_AWAL_NPP`, kolom kata sandi = **kode aktivasi** dari Log eksekusi setup (format `XXXXX-XXXXX`; huruf besar/kecil & tanda hubung bebas; sekali pakai; berlaku 24 jam). Bila kode hilang / kedaluwarsa, jalankan **`resetAksesAdminAwal`** → kode baru tampil di Log eksekusi.
2. Wajib **membuat kata sandi baru** (min. 8 karakter, huruf + angka, tidak memuat NPP).

   **Kebijakan sandi (semua akun):** berlaku **30 hari** lalu wajib diganti — akun ber-2FA memasukkan **kode authenticator dulu**, baru membuat sandi baru *(v1.12)* • tidak boleh sama dengan sandi yang **pernah dipakai** • tidak boleh mengandung **NPP login** • salah sandi/kode **5× → dikunci 15 menit**, **7× → 30 menit**, **10× atau lebih → 60 menit** *(v1.12: terbuka otomatis, tanpa blokir permanen; sesi yang sedang aktif tidak dicabut)*. Hitungan salah kembali 0 setelah login berhasil.
3. Muncul **kode QR** (berlaku 3 menit, sekali pakai). Di HP: pasang **Microsoft Authenticator** → **+** → **Akun lainnya (Google, Facebook, dll.)** → **Pindai kode QR**. (Google Authenticator/Authy juga bisa.) Bila waktu habis, klik **Buat QR baru**.
4. Masukkan kode 6 digit → masuk ke dashboard. Setelah ini QR hangus dan tidak dapat ditampilkan lagi.

**Keluar otomatis:** bila 5 menit tidak ada aktivitas (klik, ketik, gulir, gerak mouse), aplikasi menampilkan peringatan 30 detik lalu keluar sendiri. Sejak v1.11.1 sesi berlaku **per tab**: menutup tab atau browser langsung mengakhiri sesi di perangkat itu, dan token serta data debitur ikut terhapus dari browser. Membuka lagi (atau membuka di tab baru) wajib login ulang. Pemeriksaan data otomatis di latar belakang tidak dihitung sebagai aktivitas. Sejak v1.12 **server** juga mengakhiri sesi bila **7 menit** tidak ada permintaan sama sekali, dan tombol **Keluar** mencabut token sesi di server (sama dengan *Keluar dari semua perangkat*).

**Logo aplikasi (Super Admin):** Pengaturan → **Logo Aplikasi** → unggah PNG/JPG/WEBP/SVG → geser **Ukuran logo** → **Simpan logo**. Gambar otomatis diperkecil dan disimpan di sheet Pengaturan (`LOGO_DATA`), lalu tampil di sidebar, bilah atas HP, halaman masuk, ikon tab browser (sejak v1.13.1 juga di halaman masuk; bila logo aplikasi kosong, ikon tab memakai logo halaman login), dan kop laporan Excel/PDF/Cetak semua pengguna. **Logo bawaan** mengembalikan logo FinSight.

**Logo halaman login (v1.13, opsional):** di tab yang sama, bagian **Logo halaman login** → pilih berkas → **Simpan logo**. Halaman masuk lalu memakai logo itu (disimpan di baris `LOGIN_LOGO_DATA`), sedangkan bagian lain tetap memakai logo aplikasi. **Pakai logo aplikasi** → **Simpan logo** mengembalikan halaman masuk ke logo aplikasi. Sejak v1.13.2 logo halaman login (atau logo aplikasi bila kosong) juga menjadi **ikon aplikasi** saat FinSight dipasang di HP/desktop. Ukuran logo login dan tampil/sembunyi nama & subjudul diatur di bagian yang sama.

**Login berikutnya:** NPP + kata sandi → kode 6 digit dari aplikasi authenticator.

**Menambah pengguna:** menu **Pengguna & Peran** → *Tambah Pengguna* (NPP, nama, peran RM/Manager/peran buatan sendiri, **Upliner**) → **Simpan**. Jendela **kode aktivasi** tampil **satu kali** *(v1.12)* — tombol **Salin**, berlaku 24 jam; klik di luar jendela tidak menutupnya, tutup dengan **Sudah saya catat**. Sampaikan kode langsung ke pengguna (jangan di grup). Pengguna masuk dengan NPP + kode di kolom kata sandi → membuat sandi → memindai QR.

**Hapus pengguna (v1.12):** ikon 🗑️ di kolom Aksi → konfirmasi. Kata sandi, authenticator, kode aktivasi & semua sesi pengguna itu dicabut; Upliner bawahannya dikosongkan; data debitur & pipeline **tidak** diubah. Super Admin dan akun sendiri tidak dapat dihapus. NPP yang ditambahkan lagi selalu mulai bersih (kode aktivasi baru).

**Super Admin hanya 1 (v1.7):** peran Super Admin tidak dapat diberikan ke pengguna lain (lewat menu maupun import). Untuk memindahkannya, jalankan `pindahkanSuperAdmin('NPP_BARU', 'Manager')` di editor Apps Script.

**Upliner & downliner (v1.7):** **✏️ Edit** pengguna → **Upliner (atasan langsung)** — dipilih dari pengguna terdaftar (tanpa dirinya sendiri & bawahannya). Tabel pengguna menampilkan kolom **Upliner** dan jumlah **Downliner**. Peran dengan **Data bawahan (downliner)** (bawaan: Business Banking Manager, SME Credit Risk, Branch Manager) melihat data dirinya + seluruh bawahannya di Dashboard, Kualitas Kredit, Daftar Debitur, Penagihan & Pipeline.

**Peran & menu:** tab **Peran & Hak Akses Menu** — centang menu yang boleh dibuka tiap peran, atau **+ Tambah Peran**. Menu yang tidak dicentang hilang dari sidebar & bottom bar dan ditolak server. Menu **Juklak** & **Pengaturan** selalu terbuka untuk semua peran (v1.14).

**B. Akses data per peran (v1.5)** — Pengaturan → **Akses Data** (Super Admin):

| Bagian | Isi |
|---|---|
| Cakupan data per peran | **Segmen** Daftar Debitur (Semua / SME saja / SBP saja), **Hanya debitur dengan NPP RM sendiri**, dan **Data bawahan (downliner)** *(v1.7)* per peran. Bawaan: RM → SME + NPP sendiri; PRM / ARM → SBP + NPP sendiri (v1.6); Business Banking Manager, Branch Manager, SME Credit Risk & peran lain → semua. Super Admin selalu melihat semua. **NPP = kunci (v1.6)**: bila filter NPP aktif & kolom NPP RM berisi data, pengguna menerima semua debitur dengan NPP RM = NPP login-nya, apa pun segmennya |
| Cek NPP (v1.6) | Ketik NPP → jumlah rekening/CIF/plafon/baki per produk dengan NPP RM itu, pemilik NPP (nama & peran), dan jumlah debitur yang ia terima setelah login. Bila 0, tampil nilai NPP terbanyak di data untuk memeriksa format kolom |
| Kolom di sheet Debitur | Kolom yang dibaca sebagai **Unit**, **NPP RM**, **Segmen** (bawaan: dikenali otomatis dari judulnya) |
| Produk per segmen | **v1.7:** SME: BCM, CCC, SCF, KPP SUPPLY • SBP: BWU, CCC, KUR, KPP DEMAND, KUR PMI (daftar produk tetap) |
| Daftar unit | 15 kantor bawaan (31100 KCU Jababeka … 31166 KC Delta Mas) — **Tambah unit**, ubah nama, hapus, atau **Kembalikan bawaan** |

Penyaringan dilakukan di **server** sebelum data dikirim ke perangkat, jadi debitur di luar cakupan tidak pernah sampai ke HP/laptop pengguna tersebut. **Simpan** → pengguna terkait memuat ulang data otomatis.

**Ganti NPP:** **✏️ Edit** pengguna → ubah NPP. Sandi & authenticator ikut pindah; pengguna masuk dengan NPP baru. Sisa kredensial/kunci pemilik lama NPP tujuan dibersihkan *(v1.12)*; pengguna yang belum aktivasi tetap memakai kode aktivasi yang sama.

**1 akun = 1 perangkat:** login yang berhasil di perangkat baru menutup paksa sesi di perangkat lama. Sejak v1.11.1 sesi berlaku per tab, sehingga login di tab kedua juga dapat menutup sesi di tab pertama. Gunakan satu tab.

| Kejadian | Tindakan Super Admin (menu Pengguna → *Reset akses*) |
|---|---|
| Lupa kata sandi, **HP authenticator masih ada** (v1.13) | **Reset sandi saja** → kode aktivasi baru; pengguna masuk dengan NPP + kode → kode authenticator (tetap) → sandi baru |
| Lupa kata sandi & HP hilang / akun belum aktivasi / kode aktivasi hilang atau kedaluwarsa | **Reset sandi & 2FA** → jendela **kode aktivasi baru** (sekali pakai, 24 jam) → pengguna masuk dengan NPP + kode |
| Ganti/hilang HP | **Reset 2FA saja** → QR baru (sekali pakai) muncul saat login berikutnya |
| Salah sandi 5× (dikunci 15 menit), 7× (30 menit), 10× atau lebih (60 menit) | Terbuka otomatis; untuk membuka lebih awal: **Buka kunci akun** |

**Super Admin sendiri terkunci/lupa sandi:** buka editor Apps Script → jalankan **`resetAksesAdminAwal`** → **kode aktivasi baru** tampil sekali di Log eksekusi (NPP = Super Admin saat ini; NPP lain: `resetAksesAdminAwal('NPP')`). Hanya membuka kunci: **`bukaBlokirAkun()`** atau `bukaBlokirAkun('NPP')`.

---

## 5. Gateway WhatsApp (Fonnte)

1. Bawaan aplikasi adalah **mode SIMULASI**: alur, antrean, dan log berjalan tetapi pesan **tidak** dikirim — cocok untuk UAT.
2. Daftar di <https://fonnte.com>, hubungkan nomor WA, salin **token** perangkat.
3. Super Admin → **Pengaturan → Gateway WA** → tempel token → **Simpan token**. Token disimpan di Script Properties dan hanya tampil tersamar (`ABCD••••••xyz`).
4. Pilih mode **Fonnte (kirim sungguhan)** → **Simpan**. Uji dengan **Kirim tes** ke nomor Anda.
5. Atur kuota harian, pesan per menit (`WA_BATCH`), dan jeda (`WA_JEDA`, mis. `3-8` detik) sesuai paket Fonnte.

Aturan kirim yang ditegakkan server: nomor dinormalkan ke 62xxx (tidak valid → dilewati), `Opt_Out_WA = Ya` tidak dikirimi, template sama ke debitur sama di hari yang sama → peringatan, kuota harian, dan seluruh pesan tercatat di `Log_Blast` + `Audit_Log`.

> ⚠️ **Kepatuhan:** nama, angsuran, dan nomor debitur dikirim melalui layanan pihak ketiga (Fonnte). Pastikan penggunaan ini disetujui unit Keamanan Informasi & Kepatuhan serta sesuai UU Pelindungan Data Pribadi sebelum mengaktifkan mode Fonnte dengan data nyata.

---

## 6. Di mana rahasia disimpan

Semua rahasia ada di **Apps Script → ⚙️ Setelan Proyek → Properti skrip** (tidak di kode, Sheets, atau browser).

| Properti | Diisi oleh | Isi |
|---|---|---|
| `SESSION_SECRET` | Otomatis saat setup | Kunci tanda tangan token sesi |
| `CRED_<NPP>` | Otomatis saat pengguna login | Hash + salt kata sandi & rahasia TOTP (bukan sandi asli) |
| `LOCK_<NPP>`, `GAGAL_<NPP>`, `REV_<NPP>`, `REVA_<NPP>` | Otomatis | Penguncian sementara & hitungan gagal, pencabutan sesi & alasan (mis. login di perangkat lain) |
| `FONNTE_TOKEN` | Super Admin lewat menu Gateway WA | Token gateway WA |
| `TURNSTILE_SECRET` | Super Admin lewat Pengaturan → Keamanan Sistem | Secret key Cloudflare Turnstile |
| `GATEWAY_SECRET` | Super Admin lewat Pengaturan → Keamanan Sistem, atau langsung di Properti skrip (sama dengan secret di Worker) | Rahasia gerbang Cloudflare Worker — **wajib sejak v1.12** (kosong = semua permintaan ditolak) |
| `GERBANG_DARURAT_SAMPAI` *(v1.12)* | Otomatis oleh `matikanGerbang` | Batas waktu akses langsung darurat (2 jam); dihapus `tutupGerbangDarurat` |
| `ADMIN_AWAL_NPP`, `ADMIN_AWAL_NAMA` *(v1.12)* | Anda, sebelum setup pertama | NPP & nama Super Admin awal (hanya dipakai bila belum ada Super Admin) |
| `PMI_SRC_ID`, `PMI_SRC_SHEET` | Super Admin lewat Mitra KUR PMI | ID spreadsheet KUR PMI (hanya dibaca) |
| `PMI_PT_SRC` *(v1.5)* | Super Admin lewat Mitra KUR PMI → sumber per PT | ID spreadsheet database KUR PMI + sheet, baris judul & pemetaan kolom tiap PT (hanya dibaca) |
| `PAK_DOC_ID`, `PAK_DOC_HASH`, `PAK_DOC_SYNC` *(v1.5)* | Otomatis saat **Edit di Word** | ID dokumen Google Docs format analisa & penanda sinkron |
| `AKT_<NPP>` | Otomatis | Kode aktivasi sekali pakai *(v1.12)*: hash + salt + batas berlaku 24 jam (bukan kode yang bisa dibaca) |
| `FOLDER_SURAT` | Otomatis | Folder Drive `📂 Template Surat` (file format surat Word) |
| `SPREADSHEET_ID`, `ROOT_FOLDER_ID`, `EXPORTS_FOLDER` | Otomatis saat setup | ID database & folder (dicatat juga di sheet AppConfig) |
| `VER_*`, `DATA_HASH`, `ANTRIAN_*` | Otomatis | Versi cache & penunjuk antrean |

- **Jangan** menambah editor proyek Apps Script sembarangan — editor dapat melihat Properti skrip.
- **Jangan** membagikan spreadsheet database ke pihak yang tidak berhak.
- Keluarkan **semua** pengguna sekaligus (mis. curiga kebocoran): jalankan **`rotasiSecretSesi`**.
- Kapasitas: ±1.500 pengguna (batas 500 KB Script Properties).

---

## 6b. Keamanan & Cloudflare (v1.3; diperketat v1.12)

### Perbaikan keamanan v1.12 (Tahap A, hasil audit)

| Celah / risiko yang ditemukan | Perbaikan |
|---|---|
| **Sandi awal = NPP** dan admin awal bawaan `00001` mudah ditebak | **Kode aktivasi acak** sekali pakai (24 jam, disimpan hash, tampil sekali ke Super Admin); NPP admin awal dari Properti skrip `ADMIN_AWAL_NPP` |
| **Gerbang gagal-terbuka** — bila `GATEWAY_SECRET` kosong, `/exec` bisa dipanggil langsung tanpa pembatas per IP | **Gagal-tertutup**: tanpa rahasia semua permintaan ditolak; gerbang tidak bisa dimatikan dari aplikasi; darurat hanya dari editor, sementara 2 jam |
| **Sandi kedaluwarsa bisa diganti tanpa kode authenticator** | Akun ber-2FA wajib lolos kode authenticator sebelum membuat sandi baru |
| **10× gagal → blokir permanen & sesi dicabut** — siapa pun yang tahu NPP bisa mengunci & mengeluarkan pemilik akun | Hanya kunci sementara 15/30/60 menit; sesi pemilik tidak dicabut; pesan sama untuk NPP terdaftar/tidak |
| **Logout biasa tidak mencabut token**; sesi hanya dibatasi di browser | Logout apa pun mencabut token; batas idle di server 7 menit |
| **Sisa kredensial NPP lama** terbawa saat NPP ditambah ulang / diganti / diimpor | Sisa kredensial, kode, kunci & hitungan gagal dibersihkan, token lama ditolak; rute & tombol **Hapus pengguna** |

### Hasil pemeriksaan keamanan & perbaikan di v1.3

| Celah / risiko yang ditemukan | Perbaikan |
|---|---|
| **Formula injection** — teks dari pengguna/impor yang diawali `=`, `+`, `-`, `@` dijalankan Google Sheets sebagai rumus (mis. `=IMPORTXML(…)` dapat mengirim isi sheet ke situs luar) | Semua teks yang ditulis aplikasi ke Sheets (nama pengguna, template WA, nama PT, impor debitur, data Analisa, keterangan gateway, Audit_Log) disimpan sebagai **teks biasa** |
| **Sandi awal = NPP tanpa batas waktu** — siapa pun yang tahu NPP akun yang belum aktivasi bisa mengaktifkannya lebih dulu | Sandi awal hanya berlaku **72 jam** (dapat diatur) sejak akun dibuat / direset / diimpor — *v1.12: diganti kode aktivasi sekali pakai 24 jam* |
| **Tebak sandi dari banyak NPP** — penguncian hanya per NPP | Dengan gerbang Cloudflare: **20× gagal dari 1 IP → IP diblokir 15 menit**, Worker membatasi **12 langkah login/menit per IP**; Turnstile menahan robot |
| **URL `/exec` bisa dipanggil langsung** oleh skrip siapa pun | Bila gerbang aktif, permintaan tanpa rahasia gerbang **ditolak**; hanya alamat aplikasi Anda yang diterima Worker — *v1.12: gerbang wajib (gagal-tertutup)* |
| **Skrip sisipan (XSS) / clickjacking** | **Content-Security-Policy** (hanya skrip dari aplikasi & Cloudflare, tanpa `eval`), header `X-Frame-Options: DENY`, `nosniff`, HSTS, `Referrer-Policy` (`vercel.json`) |
| **Database dibagikan terlalu luas** (link publik / seluruh domain) | **Pengaturan → Keamanan Sistem** dan fungsi `cekKeamanan` menandai spreadsheet/folder yang dibagikan publik, jumlah editor, akun tanpa 2FA, sandi awal kedaluwarsa, aktivitas gagal login 24 jam |
| Kolom `Log_Blast` rekening bisa kehilangan 0 di depan | Kolom rekening `Log_Blast` diformat teks |

Yang sudah aman sejak versi sebelumnya dan tetap dipertahankan: sandi di-hash + salt (tidak pernah tersimpan asli), 2FA wajib, token sesi bertanda tangan HMAC & bisa dicabut, 1 akun = 1 perangkat, keluar otomatis 5 menit, hak akses dicek server di **setiap** permintaan, nomor WA lengkap tidak pernah dikirim ke browser, rahasia hanya di Script Properties, dan semua aksi penting tercatat di `Audit_Log`.

> **Jujur soal batas:** tidak ada sistem yang bisa dijamin 100% tidak dapat diretas. Lapisan di atas menutup celah yang ditemukan dan mempersulit serangan umum (robot, tebak sandi, pencurian URL, skrip sisipan). Keamanan akhir juga bergantung pada: akun Google pemilik memakai **verifikasi 2 langkah**, editor proyek Apps Script dibatasi, spreadsheet tidak dibagikan sembarangan, dan pengguna tidak membagikan sandi/HP authenticator. Penggunaan Fonnte & Cloudflare (pihak ketiga) tetap perlu persetujuan unit Keamanan Informasi & Kepatuhan.

### A. Cloudflare Turnstile di halaman masuk (±10 menit)

1. Masuk / daftar di <https://dash.cloudflare.com> (paket gratis cukup) → menu **Turnstile** → **Add widget**.
2. *Widget name*: `FinSight`; *Hostname*: alamat aplikasi Anda, mis. `finsightbbjba.vercel.app`; *Widget mode*: **Managed** → **Create**.
3. Salin **Site key** dan **Secret key**.
4. Di FinSight: **Pengaturan → Keamanan Sistem → Cloudflare Turnstile** → tempel keduanya → **Aktifkan Turnstile**.
5. Keluar lalu buka halaman masuk: kotak verifikasi Cloudflare muncul di atas tombol **Masuk**.

Darurat (halaman masuk tidak bisa dipakai, mis. hostname salah): editor Apps Script → jalankan **`matikanTurnstile`**.

### B. Gerbang Cloudflare Worker (±20 menit, sangat disarankan)

1. Cloudflare → **Workers & Pages** → **Create** → **Create Worker** (*Start with Hello World* — **jangan** pilih *Import a repository*, karena repository GitHub Anda berisi frontend, bukan Worker) → nama `finsight-gateway` → **Deploy** → **Edit code** → hapus isi bawaan → tempel isi **`worker.js`** dari paket → **Deploy**.
2. Di FinSight: **Pengaturan → Keamanan Sistem → Gerbang Cloudflare Worker** → **Buat rahasia** (otomatis tersalin).
3. Worker → **Settings → Variables and Secrets** → **Add**:
   | Nama | Tipe | Isi |
   |---|---|---|
   | `GAS_URL` | Text | URL Web App Anda yang berakhiran `/exec` |
   | `ALLOWED_ORIGINS` | Text | Alamat aplikasi, mis. `https://finsightbbjba.vercel.app` (pisahkan koma bila lebih dari satu) |
   | `GATEWAY_SECRET` | **Secret** | Rahasia dari langkah 2 |
   → **Deploy**. Uji: buka `https://finsight-gateway.<akun>.workers.dev/health` → harus tampil `{"ok":true,…}`.
4. Di repository frontend, ubah `js/config.js`:
   ```js
   window.APP_CONFIG = { GAS_URL: 'https://finsight-gateway.<akun>.workers.dev' };
   ```
   `git add . && git commit -m "lewat Cloudflare" && git push` → tunggu 1–2 menit → buka aplikasi → **Ctrl+Shift+R** → login.
5. **Pengaturan → Keamanan Sistem**: status menunjukkan *"Aplikasi sudah lewat Worker"*. Tempel rahasia yang sama → **Aktifkan gerbang**. Sejak saat itu URL `/exec` tidak bisa dipakai langsung.
   (Aplikasi menolak mengaktifkan gerbang bila Anda belum lewat Worker — mencegah terkunci sendiri.)

> **v1.12 — gerbang wajib.** Tanpa `GATEWAY_SECRET`, server menolak semua permintaan. Pada instalasi baru, langkah 1–5 dilakukan dalam masa akses darurat: jalankan **`matikanGerbang`** lebih dulu (akses langsung 2 jam), lalu **`tutupGerbangDarurat`** setelah langkah 5. Tombol *Matikan gerbang* di aplikasi sudah dihapus.

Opsional (lewat terminal): `wrangler.toml` di paket sudah memuat pembatas permintaan bawaan Cloudflare (`RL_LOGIN` 12/menit, `RL_API` 240/menit per IP) → `npx wrangler deploy` lalu `npx wrangler secret put GATEWAY_SECRET`. Tanpa wrangler, Worker memakai pembatas sederhana di memori.

Bila memakai **domain sendiri** untuk Worker (bukan `*.workers.dev`), tambahkan domain itu di baris `connect-src` pada tag `Content-Security-Policy` di `index.html`.

Darurat (Worker bermasalah): editor Apps Script → **`matikanGerbang`**. Sejak v1.12 fungsi ini membuka akses langsung **sementara 2 jam**, lalu tertutup otomatis; `GATEWAY_SECRET` tidak dihapus. Selama itu, kembalikan `GAS_URL` di `js/config.js` ke URL `/exec` dan tambahkan kembali `https://script.google.com https://script.googleusercontent.com` di `connect-src` (CSP) pada `index.html`. Setelah Worker pulih, kembalikan `GAS_URL` ke alamat Worker, lalu jalankan **`tutupGerbangDarurat`**.

### C. Bila punya domain sendiri (opsional)

Pindahkan DNS domain ke Cloudflare (awan oranye / *Proxied*), arahkan subdomain aplikasi ke Vercel, lalu aktifkan **SSL/TLS: Full (strict)**, **Security → WAF → Managed rules**, **Bot Fight Mode**, dan **Always Use HTTPS**. Frontend juga bisa dipindah ke **Cloudflare Pages** (berkas `_headers` di paket sudah berisi header keamanan).

---

## 6c. Halaman Analisa

Halaman Analisa punya 3 tab: **Perangkat Analisa KUR PMI** (v1.4, tab bawaan), **Format Excel** (v1.7, Bagian D) dan **Format Word** (v1.3). Sejak v1.5, format Perangkat Analisa juga bisa diedit langsung di Google Docs (**Bagian C**).

### A. Perangkat Analisa KUR PMI

Dokumen 8 halaman A4 sesuai berkas *ANALISA KREDIT* KUR PMI: **Perangkat Analisa Kredit** (3 halaman), **Struktur Fasilitas Kredit**, **Call Memo I** (penyelenggara), **Call Memo II** (debitur), dan **Check List** (2 halaman).

1. **Template import (.xlsx)** → sheet *Data* berisi 21 kolom: Nama, Perusahaan, NIK, No HP, Tempat Penempatan Kerja, Jenis Pekerjaan, Lama Penempatan, Gaji Perbulan, Status (Menikah / Belum Menikah / Janda / Duda — pilihan daftar), Tempat Lahir, Tgl Lahir, Jenis Kelamin (L/P), Jangka Waktu, Rencana Berangkat, Hasil SLIK, Plafond Pinjaman, Alamat, Nomor PAK, Tanggal PAK, Tanggal Permohonan, Kewajiban Bank Lain. Judul **merah muda = wajib** (Nama, Perusahaan, NIK, Jangka Waktu, Plafond). Sheet *Petunjuk* menjelaskan cara mengisi tiap kolom. Ada 3 kolom opsional: Negara Penempatan, Gaji (Yen), Kurs Yen (untuk kalimat gaji di Call Memo II).
2. Isi 1 baris = 1 debitur. Tanggal `17/11/2026` atau tanggal Excel; angka boleh `9950000` atau `9.950.000`; NIK, No HP & Nomor PAK disimpan sebagai teks (angka 0 di depan tidak hilang). **Perusahaan** dicocokkan ke profil penyelenggara (mis. "PT. Minori") untuk narasumber & kontak Call Memo I.
3. **Import data** → pilih file .xlsx/.csv → periksa ringkasan (baris yang kolom wajibnya kosong dilewati & disebutkan) → **Tambahkan** atau **Ganti semua** (hanya mengganti data Perangkat Analisa; data Format Word tidak tersentuh). Data tersimpan di sheet `Data_Analisa`.
4. Klik ikon 👁 pada baris → **Pratinjau dokumen** (pratinjau = hasil cetak). **Cetak / PDF** → di dialog cetak pilih **Simpan sebagai PDF**, ukuran **A4**, margin **Tidak ada/Default**, skala **100%**. Centang beberapa baris → **Cetak terpilih** (maks. 200 debitur sekali cetak). Tanpa data terpilih, pratinjau memakai data contoh.
5. **Simulasi angsuran** = kalkulator cepat (Plafond, Jangka waktu, Bunga per tahun). **Tabel angsuran** = jadwal bulan ke-1 s.d. ke-n untuk debitur yang sedang dipratinjau (pokok awal, cicilan pokok, bunga, angsuran, saldo) — sama dengan sheet *SIM KUR*.

**Perhitungan (metode anuitas, sama dengan PMT/IPMT/PPMT di *SIM KUR.xlsx*)** — *r* = suku bunga per tahun ÷ 12, *n* = jangka waktu (bulan):

| Isian di dokumen | Rumus |
|---|---|
| Total Kewajiban BNI / bulan (angsuran) | Plafond × *r* ÷ (1 − (1 + *r*)<sup>−n</sup>) |
| Beban Bunga / bulan\* | Plafond × *r* (bulan pertama) |
| Angsuran Pokok / bulan\* | Angsuran − Beban Bunga (bulan pertama) |
| % Total Kewajiban dibanding gaji | (Angsuran + Kewajiban Bank Lain) ÷ Gaji Perbulan × 100% |

Contoh: Plafond Rp9.950.000, 12 bulan, bunga 6% → angsuran **Rp856.361**, beban bunga Rp49.750, angsuran pokok Rp806.611 (sama dengan berkas contoh). Kesimpulan *Layak / Tidak layak* dan centang Ya/Tidak di Check List mengikuti usia (≥ 18 tahun dari Tgl Lahir) dan rasio (≤ batas, bawaan 60%).

**Atur format** (hanya Super Admin) — semua isian berikut berlaku untuk seluruh dokumen dan tersimpan di sheet `Pengaturan` (baris `ANALISA_KUR`):

| Tab | Isi |
|---|---|
| Penanda tangan | Nama & jabatan: **Dipersiapkan oleh** (ARM/PRM), **Mengetahui** (BBM), **Keputusan Komite / Pemutus** (BM), **Check List — kolom ketiga** (COP). Sudah terisi sesuai berkas yang Anda unggah |
| Kantor & kredit | Nama bank, kantor cabang, unit, kantor booking, kota, nomor formulir, suku bunga (% per tahun), perihal, keperluan, jenis kredit, negara penempatan, batas rasio (%), provisi & administrasi |
| Penyelenggara | Profil per PT penyelenggara/LPK (dicocokkan dengan kolom **Perusahaan**): nama, kata kunci pencocokan, sebutan LPK, pejabat yang di-call + jabatan + telepon, narasumber verifikasi (maks. 6). **Tambah penyelenggara** untuk PT lain |
| Kolom data | Ubah judul kolom, jenis (teks/angka/tanggal/pilihan/teks panjang), pilihan, tanda wajib; **Tambah kolom** baru (otomatis masuk template import dan bisa dipakai di kalimat sebagai `{{kunci}}`). Kolom bertanda *inti* tidak bisa dihapus |
| Kalimat | Semua kalimat baku (keperluan, verifikasi, SLIK, OTS, kesimpulan layak/tidak layak, pencairan, Call Memo, check list). Penanda seperti `{{nama}}`, `{{plafond:rp}}`, `{{tglpak:tglpanjang}}` diganti otomatis. Kalimat yang diubah punya tombol **Kembalikan bawaan** |

**Simpan format** menerapkan perubahan ke semua pengguna menu Analisa (dokumen yang dicetak berikutnya memakai format baru).

### B. Format Word (v1.3)

1. **Format surat** (Super Admin): buat surat di Microsoft Word seperti biasa (kop, logo, tabel, tanda tangan). Bagian yang berubah tiap surat ditulis sebagai penanda **`{{nama_field}}`**, mis. `{{nama_debitur}}`, `{{plafon:rp}}`, `{{tanggal_surat:tgl}}`. Simpan sebagai **.docx** → **Analisa → Unggah format Word**. Mulai cepat: **Pakai contoh format** (Memo Analisa Kredit) → **Unduh format** → edit di Word → **Ganti file**.
2. **Format tambahan penanda**: `:rp` (Rp 1.500.000), `:angka` (1.500.000), `:tgl` (22 November 2026), `:tglpendek` (22/11/2026), `:terbilang` (satu juta lima ratus ribu), `:besar` (HURUF BESAR), `:kecil`, `:judul` (Huruf Awal Kapital).
3. **Template import**: tombol **Template import (.xlsx)** — kolomnya otomatis sama dengan penanda. Isi 1 baris = 1 surat (angka boleh `1500000` atau `1.500.000`; tanggal `2026-11-22` atau `22/11/2026`).
4. **Import data**: pilih file .xlsx/.csv → periksa ringkasan & pratinjau 5 baris → **Tambahkan** atau **Ganti semua** → Import. Data tersimpan di sheet `Data_Analisa`.
5. **Pratinjau & unduh**: klik ikon 👁 pada data → pratinjau surat terisi (kolom kosong disorot kuning) → **Unduh Word**. Pilih beberapa data → **Word (ZIP)** (1 file per surat) atau **Gabung 1 file** (siap cetak sekaligus).

File format surat disimpan di folder Drive `📂 Template Surat`; mengganti/menghapus format memindahkan file lama ke Sampah Drive. Unduhan surat tercatat di `Audit_Log`.

> Pratinjau di aplikasi mendekati tampilan Word (teks, tabel, gambar, kop/kaki). Efek Word yang rumit (kotak teks melayang, WordArt, kolom koran) bisa tampil sedikit berbeda di pratinjau, tetapi **file Word hasil unduhan selalu memakai format asli**.

### C. Edit di Word / Google Docs (v1.5, Super Admin)

1. **Analisa → Perangkat Analisa KUR PMI → Edit di Word.** Aplikasi membuat dokumen **"Format Perangkat Analisa KUR PMI — FinSight"** di folder Drive `📂 Template Surat` lalu membukanya di tab baru. Super Admin aktif yang punya **email Google** di menu Pengguna otomatis mendapat akses edit (tanpa email pemberitahuan); pemilik akun Apps Script selalu bisa membukanya.
2. Dokumen berisi tabel **Bagian | Isi | Kode**: penanda tangan, kantor & kredit, serta **semua kalimat** dokumen. **Ubah hanya kolom *Isi*** — jangan mengubah kolom *Kode* atau menghapus baris. Penanda seperti `{{nama}}` atau `{{plafond:rp}}` boleh dipakai di kalimat.
3. Perubahan **masuk ke aplikasi otomatis** saat halaman Perangkat Analisa dibuka (diperiksa paling sering 1× per menit), atau klik **Sinkronkan**. Hanya bagian yang berubah yang diterapkan, lalu tercatat di Audit Log.
4. Bilah status menampilkan waktu sinkron terakhir, **Buka dokumen**, **Unduh Word (.docx)**, **Sinkronkan**, dan **Buat ulang isi** (menimpa isi dokumen dengan format terkini di aplikasi — tautan tetap).

> Tata letak 8 halaman (kop, tabel, posisi tanda tangan) tetap diatur aplikasi agar hasil cetak selalu rapi; yang diedit di dokumen adalah **isi teks** formatnya.

### D. Format Excel (v1.7)

Format bank dalam berkas Excel KUR PMI — sheet **INPUT** (Perangkat Analisa Kredit + Struktur Fasilitas Kredit), **CALL MEMO** (2 halaman) dan **BNI 105** (Check List) — dijadikan **1 format** di aplikasi. Tata letaknya diambil langsung dari berkas Excel: jenis & ukuran huruf, tebal/miring/garis bawah, warna isian, garis tabel, lebar kolom, **tinggi baris**, sel gabungan, baris/kolom tersembunyi, **margin kiri-kanan-atas-bawah**, skala cetak (INPUT 95%), dan pemisah halaman. Rumus Excel di format (VLOOKUP ke BATCH, CONCATENATE, terbilang, angsuran anuitas, rasio kewajiban, tanggal) **dihitung otomatis** di aplikasi.

**Data = database Anda** (tidak perlu format contoh):

| Sheet di file Excel Anda | Dibaca sebagai |
|---|---|
| **BATCH** | 1 baris = 1 debitur, kolom **A–AQ** (judul di baris 2, data mulai baris 3: NO, NAMA, Perusahaan, Kumiai, NIK, … Plafond Pinjaman, Usia, Keluarga, Alamat, Gaji Rupiah, Pasangan, No Surat, Kewajiban Bank Lain, …). **AO1** = kurs Yen, **AP1** = tanggal (jadi tanggal surat) |
| **No Surat** | Nomor surat (kolom A) dicocokkan dengan nama debitur (kolom C) — mengisi kolom AM bila kosong, sama dengan rumus `INDEX/MATCH` di BATCH |

Langkah:

1. **Analisa → tab Format Excel → Import data Excel** → pilih file `.xlsx` Anda (yang berisi sheet BATCH & No Surat). File hanya dibaca di browser; yang dikirim ke server hanya data barisnya.
2. Periksa ringkasan (jumlah debitur, kurs AO1, tanggal AP1, jumlah No Surat terbaca). Isi **Nomor batch** bila hanya sebagian yang diimpor (mis. `221-230, 245`). Centang **Ganti semua** bila ingin mengganti data lama → **Import**.
3. Klik nama debitur → format terisi. Kolom turunan dihitung seperti rumus BATCH: **Gaji Rupiah (AI) = Gaji Yen × kurs**, **teks tanggal berangkat (AQ)**.
4. **Link interaktif** (tombol di atas pratinjau):
   - **Tautan** — klik sel mana pun di format → kolom data sumbernya (mis. *Plafond Pinjaman*, *Jangka Waktu* untuk sel angsuran) **disorot** di formulir *Data debitur* di bawahnya. Ubah isian → format **dihitung ulang langsung** dan **tersimpan otomatis** (±1 detik).
   - **Edit teks** — klik sel lalu ketik untuk mengubah isi sel langsung (mis. kalimat khusus 1 debitur). Sel yang diubah berlatar kuning, tersimpan per debitur, dan bisa **dikembalikan** ke rumus/format semula.
5. **Simulasi anuitas** (centang) menambah halaman jadwal angsuran bulan ke-1 s.d. ke-n: angsuran = Plafond × *r* ÷ (1 − (1 + *r*)<sup>−n</sup>), *r* = bunga sel H31 ÷ 12 — sama dengan rumus sel **H34** di sheet INPUT.
6. **Cetak / PDF** → di dialog cetak pilih **Simpan sebagai PDF**, ukuran **A4**, margin **Default/Tidak ada**, skala **100%**, matikan *Header & footer*. Centang beberapa debitur → **Cetak terpilih**.
7. **Template import (.xlsx)** = susunan sheet BATCH (judul baris 2, rumus AI & AQ) + sheet No Surat — untuk menyiapkan data baru bila belum punya file.

> Nama penanda tangan di format Excel memakai **Analisa → Perangkat Analisa KUR PMI → Atur format → Penanda tangan** (Dipersiapkan oleh, Mengetahui, Keputusan Komite, COP, dan *Komite Kredit — anggota (format Excel)*), serta profil penyelenggara (kontak & narasumber Call Memo).

---

## 6d. Pipeline (v1.7)

Menu **Pipeline** punya 2 sub halaman. Data tersimpan di sheet `Pipeline`.

| Sub halaman | Diisi oleh | Kolom |
|---|---|---|
| **Pipeline SME** | RM | Nama Debitur / Bidang Usaha • Nama RM • Sifat Kredit (Baru / Tambahan) • Jenis Kredit • Maks Kredit Saat Ini • Maks. Menjadi • Rencana Pencairan • Spoke (unit) • Progress **W1–W5** • PHR Tabungan • PHR Kartu Kredit • PHR Payroll |
| **Pipeline SBP** | PRM / ARM | Nama Debitur / Bidang Usaha • Nama PRM/ARM • Sifat Kredit (Baru / Tambahan) • Jenis Kredit (BWU Prima, BWU Reguler, BWU Pandu, CCC, KUR, KPP, KUR PMI) • Fasilitas (KI / KMK) • Outstanding Saat Ini (bila Tambahan) • Nominal Pengajuan • **Net Baki Debet = Nominal Pengajuan − Outstanding** (otomatis) • Kewenangan (AH & SBX / AH / BM) • Rencana Booking (W1–W5) |

**Mini dashboard** tiap sub halaman: jumlah pipeline (baru/tambahan), **Total nominal pipeline** (SME = Σ Rencana Pencairan; SBP = Σ Nominal Pengajuan), total maks. menjadi / net baki debet, dan **Total baki debet** portofolio RM/PRM/ARM yang ada di pipeline (dari base data **tanggal terbaru**, semua produk aktif), lalu rincian per RM/PRM/ARM.

**Hak akses:** RM / PRM / ARM hanya mengisi & melihat pipeline **atas namanya sendiri**; peran dengan data bawahan (BBM, Branch Manager, SME Credit Risk) melihat pipeline dirinya & **seluruh bawahannya**; Super Admin melihat semua. Pilihan *Nama RM / PRM/ARM* diambil dari pengguna aktif berperan RM atau PRM/ARM. **Unduh Excel** mengikuti filter (periode, RM, kata kunci).


## 6e. Juklak (v1.14)

Menu **Juklak** menyimpan petunjuk pelaksanaan kredit dalam bentuk **PDF** di 2 folder: **Juklak SME** dan **Juklak SBP**.

| Siapa | Dapat |
|---|---|
| Semua peran (termasuk SME Credit Risk & Branch Manager) | Membuka folder, membaca PDF (tab baru), mengunduh PDF |
| RM, PRM / ARM, Business Banking Manager (v1.18) | + Unggah PDF (tombol **+** pada folder SME / SBP), ganti berkas bernama sama **yang diunggah sendiri** |
| Super Admin | + Unggah PDF, ganti berkas bernama sama milik siapa pun, hapus berkas (ikon 🗑️) |

- **Cara pakai:** klik folder → folder terbuka & berkas mengipas → klik berkas untuk membaca. Klik di luar folder / tekan **Esc** untuk menutup. Daftar lengkap ada di bawah folder (tab *Juklak SME* / *Juklak SBP*).
- **Penyimpanan:** PDF disimpan **privat** di Google Drive (📂 FinSight → 📂 Juklak → SME / SBP) dan daftarnya di sheet `Juklak`. Berkas hanya dapat diambil lewat aplikasi oleh pengguna yang login — tidak ada tautan publik.
- **Batas:** PDF saja, maks. 6 MB per berkas, maks. 200 berkas per folder.
- Lukisan pada folder dibuat langsung di perangkat (tanpa gambar dari internet) sehingga tetap ringan dan aman terhadap CSP.
- **Kecepatan (v1.15):** daftar Juklak ikut dimuat saat aplikasi dibuka; PDF diambil paralel per bagian, mulai diambil saat kursor/jari menyentuh berkas, dan disimpan selama sesi (dihapus saat keluar). HP tanpa penampil PDF bawaan langsung mengunduh PDF.
- **Bagian siap saji (v1.17):** tiap PDF > ±770 KB disalin sekali menjadi beberapa berkas teks ±1 MB di 📂 Juklak → 📂 `_bagian` (privat), dicatat di kolom `Bagian` sheet Juklak. Membuka PDF cukup membaca bagian-bagian itu paralel (server tidak mengolah PDF utuh). Disiapkan saat unggah; PDF lama oleh `siapkanJuklak()` / pemicu warmup.

---

## 6f. Performance (v1.17 — Movement SME & SBP)

Menu **Performance** menampilkan *Movement* Baki Debet per **RM** (tab **SME**) dan **PRM / ARM** (tab **SBP**), mengikuti format Excel *Movement SME / Movement SBP*.

| Siapa | Melihat | Mengisi kolom manual |
|---|---|---|
| RM, PRM / ARM | Barisnya sendiri | Barisnya sendiri |
| Business Banking Manager, SME Credit Risk, Branch Manager | Tab SME: semua RM + Total · Tab SBP: **PRM / ARM bawahannya** + Total (v1.18) | Bawahannya (sesuai Upliner di menu Pengguna) |
| Super Admin | Semua + baris Total | Semua + **Riwayat bulan lalu** |

- **Kolom Baki Debet:** `Jan 26` … `Nov 26` = posisi akhir bulan; kolom terkini (mis. `02 Dec 26`) langsung dari database; ▲ / ▼ = selisih dengan bulan sebelumnya. Bulan yang tampil dipilih lewat chip (bawaan 3 bulan terakhir + terkini).
- **SME:** Proyeksi BD = BD akhir bulan lalu + Pipeline − Angsuran − Penurunan + Pencairan Eksisting + Optimalisasi (semua isian manual; v1.18: Optimalisasi ditambahkan).
- **SBP:** Proyeksi BD = BD akhir bulan lalu + Pipeline − Angsuran (Pipeline manual, Angsuran otomatis dari database).
- **Proyeksi Vs Baki Debet** = Proyeksi BD − BD akhir bulan lalu.
- **Grafik:** garis Baki Debet Januari–Desember tahun berjalan (pimpinan: total segmen; RM / PRM / ARM: miliknya).
- **Riwayat bulanan** tersimpan di sheet `Riwayat_RM` (otomatis dari base data oleh pemicu warmup, atau dari base data lama lewat *Riwayat bulan lalu*); **isian** di sheet `Performance` (per bulan, per NPP; kolom `Angsuran` untuk Angsuran SME).
- Perubahan manual langsung di kedua sheet itu terbaca otomatis (tidak memuat ulang data debitur).

---

## 7. Sinkronisasi hampir real-time & pemicu otomatis

| Pemicu | Jadwal | Fungsi |
|---|---|---|
| `onChangeData` | Saat sheet diedit | Menaikkan versi data → browser memuat ulang |
| `prosesAntrian` | Tiap 1 menit | Mengirim antrean WA bertahap (berhenti cepat bila antrean kosong) |
| `warmupCache` | Tiap 5 menit | Menghangatkan cache (termasuk tanggal base data sebelumnya); cek perubahan dari impor/skrip luar tiap ±30 menit (v1.8) |
| `snapshotHarian` | ± 23:00 WIB | Mengisi `Snapshot_Kol` (tren) & baseline pergerakan Kol awal bulan |

Browser memeriksa versi data setiap 30 detik (Pengaturan → `POLLING_DETIK`, 15–120), melambat ke 60 detik saat pengguna diam, dan berhenti saat tab tidak aktif. Hasil: perubahan di Sheets tampil ≤ 30–60 detik tanpa muat ulang halaman. Tombol **Sinkronkan Google Sheets** memaksa pembaruan saat itu juga.

**Kecepatan (v1.8):** server menjawab *tidak berubah* tanpa memuat dataset bila versi data di perangkat sudah terbaru; cache server dimampatkan (gzip) dan disiapkan per tanggal oleh pemicu; di perangkat, tanggal yang pernah dibuka tampil seketika dan 2 tanggal sebelumnya diunduh lebih dulu saat luang.

**Kecepatan:** dataset debitur dimuat sekali (±600 KB untuk 3.500 debitur, jauh lebih kecil bila terkompresi) lalu disimpan di browser; berikutnya hanya diunduh ulang bila data berubah. Pindah menu, filter, cari, urut, dan paging dihitung di perangkat (puluhan milidetik). Data lokal dihapus saat pengguna keluar. Sejak v1.11.1, dataset disimpan di sessionStorage sehingga juga terhapus saat tab atau browser ditutup.

---

## 8. Checklist uji penerimaan (UAT)

| Area | Uji | Hasil yang diharapkan |
|---|---|---|
| Hak akses | Login sebagai Manager | Menu WA Blast, Template, Pengguna tidak tampil; buka `#/blast` dialihkan; server menolak aksi kirim |
| Peran & menu | Cabut 1 menu dari RM, login sebagai RM | Menu hilang dari sidebar & bottom bar; alamatnya dialihkan |
| Kunci Rek Pinjaman | Gandakan 1 Rek Pinjaman di sheet Debitur; buat 1 CIF dengan 2 Rek Pinjaman | Baris ganda diabaikan + peringatan (nomor baris) untuk Super Admin; CIF dengan 2 rekening: SBP tampil 2 baris, SME 1 baris "2 rekening" (v1.6) |
| Sumber KUR PMI | Ubah Batch di spreadsheet KUR PMI | Kolom Batch di Debitur KUR PMI ikut berubah ≤ 5 menit |
| Turnstile / Gerbang | Aktifkan sesuai Bagian 6b; panggil URL `/exec` langsung | Login wajib verifikasi Cloudflare; panggilan langsung ditolak |
| Analisa (Word) | Tab Format Word → pakai contoh format → template import → import 3 baris → unduh ZIP & gabung | 3 surat Word terisi, tanpa sisa `{{…}}` |
| Perangkat Analisa KUR PMI | Template import → isi 3 debitur → Import → Cetak terpilih | 24 halaman A4 (8 per debitur); angsuran sama dengan sheet *SIM KUR* untuk plafond, jangka waktu & bunga yang sama |
| Atur format | Ganti nama penanda tangan → Simpan format → buka pratinjau | Nama baru tampil di Perangkat Analisa, Call Memo & Check List |
| Halaman login | Pengaturan → Logo Aplikasi → ukuran 120 px, centang/hapus centang nama & subjudul → Simpan logo → buka halaman login | Logo & teks sesuai pengaturan |
| Pemetaan import | Pengaturan → Import Data → pilih sheet JBA, Nama Debitur ← kolom A → Pindai | Contoh hasil pemetaan menampilkan nama dari kolom A |
| Lihat sandi | Klik ikon mata di setiap kolom sandi | Sandi terlihat / tersembunyi |
| 1 perangkat | Login akun yang sama di HP lalu di laptop | HP kembali ke halaman masuk dengan pesan "perangkat lain" |
| Ganti NPP | Super Admin ganti NPP pengguna | Pengguna masuk dengan NPP baru, sandi & authenticator lama tetap |
| KUR PMI | Daftar Debitur → SBP → KUR PMI | Chip per PT + jumlah; SME tidak memuat KUR PMI |
| KUR PMI per PT (v1.5) | Hubungkan database per PT, baris judul 5, Nama Debitur ← "Nama Deb" | Nama sesuai sheet PT; debitur yang tidak ada di sheet PT tidak tampil |
| Akses data (v1.5–1.6) | Login sebagai RM (NPP terisi di `NPP_RM`) | Hanya debitur dengan NPP-nya (SME maupun SBP) di Dashboard, Daftar Debitur, Penagihan, pencarian; sub menu mengikuti debiturnya |
| Filter Unit (v1.5) | Daftar Debitur → Unit = 31102 - KC Cikarang | Jumlah sama dengan COUNTIF kolom Unit di sheet |
| Penagihan (v1.5) | Unduh Excel, PDF, Cetak sebagai RM & Manager | Kolom Nama Debitur … Aksi Cepat, tanpa #; nominal Excel tetap angka penuh |
| No HP (v1.5) | Detail Debitur → Tambah No HP → simpan | Nomor tersimpan di sheet `Kontak_Debitur` & tampil tersamar; tidak tertimpa import |
| Nominal (v1.5; v1.9) | Debitur dengan baki Rp 999.568.274 | Tabel: Rp. 999,5 Jt; Detail: Rp. 999.568.274 |
| Edit di Word (v1.5) | Edit di Word → ubah 1 kalimat di Google Docs → buka lagi Perangkat Analisa | Kalimat baru tampil di pratinjau |
| Detail di HP (v1.6) | Buka Detail Debitur di HP | Kotak 2 kolom ringkas, tidak memanjang |
| Perusahaan KUR PMI (v1.6) | Atur kolom PT → Perusahaan ← "Perusahaan" → buka Detail debitur KUR PMI | Perusahaan sesuai database (mis. debitur contoh → Fuji Co., Ltd.); daftar tanpa kolom PT |
| SME per CIF (v1.6) | Debitur BCM dengan 2 Rek Pinjaman (CIF sama) | 1 baris "2 rekening" dengan total; Detail menampilkan kedua rekening |
| NPP = kunci (v1.6) | Login ARM/PRM 67221 | BWU, KUR, KPP dengan NPP RM 67221 tampil; jumlah = Cek NPP 67221 |
| Rekonsiliasi (v1.6) | Sinkronisasi & Data → Cek kecocokan data | Baris, Maks Kredit, Baki per produk = pivot database (KPP DEMAND → KPP) |
| Login (v1.12) | Tambah pengguna → login dengan NPP + kode aktivasi; coba juga sandi = NPP dan kode yang sama untuk kedua kalinya | Kode → buat sandi → QR → kode 6 digit; sandi = NPP ditolak; kode bekas ditolak |
| QR sekali pakai | Buka QR di 2 jendela, biarkan 3 menit, login ulang setelah aktif | QR lama ditolak; QR kedaluwarsa wajib dibuat ulang; QR tidak tampil lagi setelah aktif |
| Keluar otomatis | Diamkan aplikasi 5 menit | Peringatan 30 detik → kembali ke halaman masuk; (v1.12) token yang 7 menit tidak dipakai ditolak server |
| Penguncian (v1.12) | Salah sandi 5×, 7×, 10× | Dikunci 15, 30, lalu 60 menit dan terbuka otomatis; sesi yang sedang aktif di perangkat lain tetap berjalan |
| Riwayat sandi (v1.7) | Ganti sandi dengan sandi yang pernah dipakai / mengandung NPP | Ditolak dengan pesan yang jelas |
| Masa berlaku sandi (v1.7; v1.12) | Sandi berumur > 30 hari | Akun ber-2FA: layar *Verifikasi sebelum ganti sandi* (kode authenticator) → buat sandi baru → langsung masuk |
| 1 Super Admin (v1.7) | Edit pengguna lain | Tidak ada pilihan Super Admin; server menolak |
| Upliner (v1.7) | Isi Upliner RM = NPP BBM, login sebagai BBM | Dashboard, Daftar Debitur, Penagihan & Pipeline = data BBM + seluruh bawahannya |
| Sinkronkan (v1.7) | Login sebagai RM | Tombol *Sinkronkan Google Sheets* tidak tampil |
| Produk (v1.7) | Sub menu SME & SBP, Dashboard | SME: BCM, CCC, SCF, KPP SUPPLY • SBP: BWU, CCC, KUR, KPP DEMAND, KUR PMI; grafik produk: BCM = gabungan SME |
| Tanggal Base Data (v1.7) | Import 2 tanggal berbeda → pilih tanggal lama di tombol *Posisi data* | Angka mengikuti tanggal itu + banner oranye; *Kembali ke data terbaru* |
| Jangka Waktu (v1.7) | Detail Debitur BCM, KUR & KUR PMI | Jangka waktu terisi |
| Format Excel (v1.7) | Import file Excel (BATCH + No Surat) → klik sel G6 → ubah Plafond → Cetak / PDF | Kolom Nama disorot; angsuran & rasio berubah; PDF A4 sama dengan cetak Excel |
| Pipeline (v1.7) | RM tambah pipeline SME; PRM tambah pipeline SBP Tambahan | Nama RM terkunci ke akunnya; Net Baki Debet = Nominal − Outstanding; total di mini dashboard |
| Fitur WA (v1.9) | Login RM; lalu Super Admin centang WA Blast untuk RM | Awalnya tanpa Kirim WA, ikon chat, WA Blast; setelah dicentang fitur muncul |
| Unduh (v1.9) | Daftar Debitur & Kualitas Kredit → Unduh → Excel / PDF | Tombol berputar *Mengunduh…* → hijau *Terunduh*; file terunduh |
| Kolom unduhan (v1.9) | Unduh Excel Daftar Debitur | Kolom No … Maks Kredit, Baki Debet, Kol, Tgl Booking, Jatuh Tempo, Angsuran, Saldo Blokir, Saldo Akhir, Restrukturisasi, Status |
| Suku Bunga (v1.9) | Petakan Suku Bunga → import → buka Detail Debitur | Suku bunga tampil di kanan Jangka Waktu (mis. 8,5%) |
| Nominal (v1.9) | Lihat tabel & kartu | Rp. 100,1 Jt / Rp. 9,1 M (1 desimal) |
| Pipeline (v1.9) | Login RM, lalu PRM / ARM | RM hanya Pipeline SME; PRM / ARM hanya Pipeline SBP |
| Nominal < 1 Jt (v1.10) | Daftar Debitur & Penagihan: debitur dengan saldo akhir Rp 735.000 | Tabel, PDF & Cetak: **Rp. 0,7 Jt** (kursor di angka → Rp. 735.000); Excel: 735000 |
| Unduh SME per rekening (v1.10) | Daftar Debitur → SME → Unduh → Excel | Debitur 2 rekening = 2 baris (tanpa koma); 19 kolom s.d. Status |
| Unduh Penagihan (v1.10) | Penagihan → Excel / PDF / Cetak | 18 kolom: … Kekurangan Saldo, Umur Tunggakan, Tgk Pokok, Tgk Bunga, RM Pengelola, Indikator Risiko |
| Kecepatan unduh (v1.10) | Klik Unduh → Excel | File langsung terunduh (tanpa menunggu); menu Unduh hanya "Excel" & "PDF" |
| Tata letak (v1.10) | Daftar Debitur di laptop & HP | Laptop: tab Semua/SME/SBP & 3 tombol 1 baris; HP: Unduh dan Sinkronkan berdampingan |
| Dashboard (v1.10) | Kartu Total Maks Kredit & Jatuh Tempo ≤ 30 Hari | Perubahan vs bulan lalu terisi; klik kartu JT → Daftar Debitur dengan jumlah sama |
| Grafik (v1.10) | Dashboard → Performa per Produk Kredit | Urutan BCM, BWU, CCC, KUR, KPP DEMAND, KUR PMI |
| Akun Nonaktif (v1.11) | Super Admin set Status = Nonaktif → pengguna itu login dengan sandi benar | Notifikasi "Status Anda Nonaktif, silahkan Hubungi Administrator !!"; sandi salah → "NPP atau kata sandi salah" |
| Pipeline (v1.11) | Pipeline → Tambah Pipeline → Nama RM | Pengguna Nonaktif tidak ada di pilihan |
| Full Name (v1.11) | Import Data → Full Name Debitur Umum → Pindai → Jalankan import | Debitur dengan CIF cocok tampil dengan nama lengkap di semua menu; CIF tidak cocok tetap nama dari JBA |
| Kode aktivasi (v1.12) | Tambah Pengguna; lalu Reset akses → Reset sandi & 2FA | Jendela kode `XXXXX-XXXXX` tampil sekali (tidak muncul di Audit_Log / Sheets); kode lama tidak berlaku setelah reset |
| Hapus pengguna (v1.12) | 🗑️ Hapus pengguna uji | Hilang dari daftar & sheet Pengguna; sesinya ditolak; Super Admin & akun sendiri tanpa tombol hapus |
| Gerbang wajib (v1.12) | Panggil URL `/exec` langsung; buka Keamanan Sistem | Ditolak; tidak ada tombol *Matikan gerbang* |
| Logout (v1.12) | Keluar, lalu pakai lagi token lama (mis. tab lain yang masih terbuka) | Ditolak, kembali ke halaman masuk |
| Reset sandi saja (v1.13) | Akun ber-2FA → Reset akses → Reset sandi saja → login NPP + kode | Diminta kode authenticator (bukan QR) → buat sandi baru → masuk; sandi lama ditolak; authenticator tetap sama |
| Logo login (v1.13) | Unggah logo aplikasi & logo halaman login berbeda → Simpan → keluar | Sidebar & laporan memakai logo aplikasi; halaman masuk memakai logo login; *Pakai logo aplikasi* mengembalikannya |
| Juklak (v1.14) | Super Admin: + pada folder SME → pilih PDF; lalu login RM → Juklak → klik folder → klik berkas | PDF tersimpan di Drive (📂 Juklak/SME) & baris di sheet `Juklak`; RM bisa membuka & mengunduh, tidak melihat tombol + / hapus |
| Juklak hanya PDF (v1.14) | Unggah gambar / berkas Word yang diganti nama `.pdf`, atau PDF > 6 MB | Ditolak dengan pesan; tidak ada berkas baru |
| Juklak cepat (v1.15) | Login → tunggu 2 detik → klik menu Juklak; buka PDF → tutup tab → buka lagi | Menu tampil seketika (tanpa *Memuat Juklak…*); pembukaan PDF kedua seketika; di HP Android PDF langsung terunduh |
| RM tanpa KUR PMI (v1.15) | Login akun RM → Dashboard, Daftar Debitur, Kualitas, cari nama debitur KUR PMI | Tidak ada debitur/produk KUR PMI; akun PRM / ARM tetap melihat KUR PMI |
| Performance RM (v1.16) | Login RM → menu Performance | Hanya nama sendiri; Baki Debet = debitur aktif miliknya (tanpa KUR PMI); isi Penurunan → Proyeksi berubah; Simpan → tersimpan di sheet `Performance` |
| Performance atasan & Super Admin (v1.16) | Login BBM / Super Admin → pilih nama → ubah isian; Super Admin nyalakan *Pipeline otomatis* | Atasan hanya melihat bawahannya; Pipeline = jumlah Rencana Pencairan menu Pipeline bulan itu |
| Riwayat Jan–Des (v1.16) | Super Admin → Riwayat bulan lalu → link base data lama → Pindai → Simpan | Grafik bulan itu terisi; sheet Debitur tidak berubah |
| Tampilan HP (v1.14) | HP: Dashboard, Daftar Debitur, Pipeline, Pengaturan → Profil | Posisi data sejajar produk / Unduh; kolom Nama Debitur di tabel Prioritas Tindakan beku; kotak Pipeline 2 per baris; aturan sandi rapi |
| Daftar Debitur (v1.8) | Daftar Debitur → SME → filter Kol. 1 | 5 kotak: Total Debitur = "Total: N debitur", Total Baki Debet, Lancar, Perhatian, NPL; rapi di HP (2 + 3 kotak) |
| KUR PMI tanpa filter (v1.8) | Saklar ON, login PRM/ARM 67221 | KUR PMI milik NPP 53221 ikut tampil (dan sebaliknya); produk lain tetap NPP sendiri; saklar OFF → hanya miliknya |
| Penagihan (v1.8) | Buka menu Penagihan | Tidak ada debitur KUR PMI; filter produk tanpa KUR PMI |
| Performa (v1.8) | Pilih tanggal lama → kembali ke terbaru → pilih tanggal lama lagi | Pemilihan kedua & kembali ke terbaru tampil seketika |
| Import (v1.8) | Pindai & Jalankan import base data besar (2 profil) | Laporan tampil tanpa popup "Respons server tidak valid" |
| Akurasi | Bandingkan KPI dengan SUM/COUNT di Sheets | Sama (uji sampel per produk) |
| Sinkronisasi | Ubah, tambah, hapus baris Debitur | Tampil di web ≤ 60 detik |
| WA Blast | Nomor tidak valid, opt-out, kirim ganda, 200+ penerima | Dilewati / peringatan / terkirim bertahap |
| Ekspor | Excel, PDF & Cetak dengan filter aktif | Tampilan sama dengan tabel aplikasi; isi sesuai filter, mencantumkan logo, waktu cetak & nama pengguna; PDF tersimpan di Drive |
| Responsif | HP, tablet, desktop | Navigasi bawah berbentuk pil melayang di HP (menu aktif = ikon + nama), kartu Penagihan rapi 1 kolom, tabel bisa digeser |
| Kerahasiaan | Lihat Network di DevTools | Tidak ada nomor WA lengkap/token di respons; token sesi dikirim di body |

---

## 9. Pemecahan masalah

| Gejala | Penyebab | Solusi |
|---|---|---|
| Banner "Mode demo" masih tampil | `GAS_URL` belum diisi | Edit `js/config.js`, push ulang, Ctrl+Shift+R |
| "Respons server bukan JSON" | Akses Web App bukan *Anyone* / URL `/dev` | Deploy ulang: *Siapa saja*, pakai URL `/exec` |
| RM / PRM tidak melihat tombol Kirim WA / ikon chat (v1.9) | Fitur WA bawaan hanya Super Admin | Normal. Bila diperlukan: Pengguna & Peran → Peran & Hak Akses Menu → centang **WA Blast** untuk peran itu → Simpan |
| Suku Bunga / Restrukturisasi kosong di Detail / unduhan (v1.9) | Kolom belum dipetakan atau rekening lama tidak ditimpa | Import Data → Atur kolom → Suku Bunga (%) & Restrukturisasi → Jalankan import dengan **Timpa data yang sudah ada** |
| RM tidak melihat Pipeline SBP (v1.9) | Pipeline per peran: RM = SME, PRM / ARM = SBP | Normal. Pipeline SBP diisi PRM / ARM (atau atasan / Super Admin) |
| Kolom Umur Tunggakan / Tgk Pokok / Tgk Bunga kosong di unduhan (v1.10) | Kolom belum dipetakan atau rekening lama tidak ditimpa | Import Data → Atur kolom → *Umur Tunggakan (hari)*, *Tgk Pokok*, *Tgk Bunga* → Jalankan import dengan **Timpa data yang sudah ada** |
| Dashboard: "Perubahan vs bulan lalu" masih "—" (v1.10) | Belum ada snapshot bulan lalu **dan** belum ada base data bertanggal (`Tgl_Data`) bulan lalu | Import base data posisi akhir bulan lalu (dengan Tanggal Base Data), atau tunggu snapshot otomatis akhir bulan |
| Nama debitur masih tersamar (mis. ANXXXXXX) (v1.11) | CIF tidak ada di sheet Full Name, kolom CIF Debitur Umum belum dipetakan, atau kartu Full Name belum dicentang | Periksa hasil **Pindai** (jumlah CIF cocok / tidak ditemukan); petakan CIF di Atur kolom Debitur Umum & sheet Full Name; centang Full Name Debitur Umum → Jalankan import |
| Pengguna Nonaktif masih muncul di Nama RM (v1.11) | Halaman Pipeline dibuka sebelum status disimpan | Tutup form, buka ulang Tambah Pipeline (daftar disegarkan otomatis) |
| PDF belum muncul di folder Drive "Ekspor Laporan" (v1.10) | Salinan Drive diantrekan & disimpan pemicu `warmupCache` | Tunggu ± 5 menit. Pastikan pemicu `warmupCache` aktif (Pemicu → 4 pemicu dari setup) |
| "Proses di server melebihi batas waktu Apps Script" (v1.8) | Import / data sangat besar melebihi batas 6 menit Apps Script | Aplikasi otomatis mengulang per profil; bila masih gagal, centang 1 profil saja lalu jalankan. Import aman diulang |
| "Kuota harian Google Apps Script sedang habis" (v1.8) | Kuota akun Google (UrlFetch / waktu pemicu) habis | Tunggu beberapa menit / esok hari; kurangi WA blast besar bersamaan |
| Popup *"Respons server tidak valid. Periksa deployment Apps Script (akses "Anyone")"* saat Import (v1.7) | Import lama membaca seluruh kolom & baris berulang sehingga Apps Script kehabisan waktu | Upgrade backend ke v1.8 (langkah A) — bukan masalah akses deployment |
| PRM / ARM melihat debitur KUR PMI milik NPP lain (v1.8) | Saklar **KUR PMI tampil untuk semua peran** = ON (bawaan) | Normal. Bila tidak dikehendaki: Akses Data → matikan saklar → Simpan. (Sejak v1.15 peran **RM / segmen SME** tidak pernah melihat KUR PMI.) |
| RM masih melihat KUR PMI setelah upgrade (v1.15) | Backend belum *Versi baru* v1.15, atau peran akun itu di Akses Data bukan segmen SME | Lakukan langkah backend v1.15 (Deploy → Versi baru); cek **Pengaturan → Akses Data** peran tersebut = segmen **SME** |
| Menu Performance: "Server FinSight belum diperbarui ke v1.16.0" (v1.16) | Frontend v1.16 tetapi backend lama / `Performa.js` belum ter-push | Lakukan langkah backend v1.16 (pastikan **Performa.js** ikut ter-push) → Deploy → Versi baru |
| Grafik Performance bulan lalu kosong (v1.16) | Bulan itu tidak ada di kolom Tgl_Data sheet Debitur / riwayat belum dihitung | Tunggu ±5–10 menit (pemicu warmup) atau jalankan `hitungRiwayatPerforma`; untuk bulan sebelum v1.16 pakai **Riwayat bulan lalu** |
| RM tidak menemukan datanya di Performance (v1.16) | NPP akun tidak sama dengan isi kolom `NPP_RM` base data | Samakan NPP di Pengguna & Peran dengan kolom NPP_RM (5 digit) |
| "Aplikasi belum di-setup" | `setupAppEnvironment` belum dijalankan | Jalankan dari editor |
| Kode authenticator selalu salah | Jam HP tidak otomatis | Aktifkan *tanggal & waktu otomatis* di HP |
| "QR sudah tidak berlaku" saat aktivasi | QR baru dibuat di jendela/HP lain, atau lewat 3 menit | Masuk ulang / klik **Buat QR baru**, lalu pindai QR terbaru saja |
| Tiba-tiba kembali ke halaman masuk | 5 menit tanpa aktivitas | Normal (keamanan). Login ulang |
| Kolom Rek Pinjaman/Afil kosong | Header belum ada di sheet Debitur | Jalankan `setupAppEnvironment` atau tambah header `Rek_Pinjaman` & `Rek_Afiliasi` |
| Debitur KUR PMI masuk grup "Belum terdaftar" | Nama di `PT_PMI` tidak ada di daftar PT | Tambahkan di Pengaturan → Mitra KUR PMI, atau perbaiki tulisan di sheet |
| "Akun Anda baru saja masuk di perangkat lain" | Akun dipakai login di perangkat lain | Normal (1 akun = 1 perangkat). Bila bukan Anda, segera ganti sandi / minta Reset akses |
| Menu tertentu hilang | Menu tidak dicentang untuk peran Anda | Minta Super Admin mengatur di Pengguna & Peran → Peran & Hak Akses Menu |
| "Kode aktivasi sudah kedaluwarsa" (v1.12) | Kode lebih dari 24 jam | Super Admin → Pengguna & Peran → **Reset akses → Reset sandi & 2FA** → kode baru |
| "NPP, kata sandi, atau kode aktivasi salah" untuk akun yang belum pernah login (v1.12) | Sandi awal = NPP tidak berlaku lagi, atau kode salah ketik / sudah dipakai | Minta Super Admin **Reset akses → Reset sandi & 2FA** → masuk dengan kode baru |
| "Langkah login kedaluwarsa" setelah memasukkan kode aktivasi (v1.12) | Sandi baru tidak dibuat dalam 10 menit; kode sudah hangus | Minta kode baru lewat Reset akses |
| "Server belum siap: gerbang keamanan belum dikonfigurasi" (v1.12) | `GATEWAY_SECRET` kosong (gerbang gagal-tertutup) | Isi Properti skrip `GATEWAY_SECRET` (sama dengan Worker), atau `matikanGerbang` → aktifkan gerbang lewat aplikasi → `tutupGerbangDarurat` |
| "Sesi berakhir karena tidak ada aktivitas selama 7 menit" (v1.12) | Tidak ada permintaan ke server selama 7 menit (mis. HP terkunci, tab di latar belakang) | Normal (keamanan). Login ulang |
| "Demi keamanan, masukkan kode authenticator terlebih dahulu…" (v1.12) | Sandi kedaluwarsa pada akun ber-2FA | Masuk ulang dari halaman login: NPP + sandi → kode authenticator → buat sandi baru |
| Tombol **Reset sandi saja** abu-abu (v1.13) | Backend masih versi lama | Pasang backend v1.13 (clasp push + Deploy versi baru), muat ulang halaman Pengguna & Peran |
| Setelah *Reset sandi saja*, pengguna tidak punya kode authenticator (HP hilang) (v1.13) | Pilihan ini mempertahankan authenticator lama | Super Admin → Reset akses → **Reset sandi & 2FA** |
| Halaman masuk masih menampilkan logo lama (v1.13) | Tampilan tersimpan di perangkat | Muat ulang halaman masuk (Ctrl+Shift+R); logo terbaru diambil otomatis dari server |
| Menu Juklak: "Server FinSight belum diperbarui ke v1.14.0" (v1.14) | Frontend v1.14 tetapi backend lama / belum *Versi baru* | Lakukan langkah backend v1.14 (pastikan **Juklak.js** ikut ter-push) → Deploy versi baru → muat ulang |
| "Fitur ini belum terpasang di server" saat membuka Juklak (v1.14) | Berkas `Juklak` belum ada di proyek Apps Script (salin manual) | Tambahkan skrip `Juklak` (isi `Juklak.js`) → Simpan → Deploy versi baru |
| "Berkas bukan PDF yang valid" (v1.14) | Berkas bukan PDF asli (mis. Word/gambar yang diganti namanya) atau PDF rusak/terpotong | Buka dokumen di Word/Google Docs → Simpan/Unduh sebagai PDF → unggah ulang |
| PDF Juklak tidak terbuka di tab baru (v1.14) | Browser memblokir pop-up / HP tidak punya penampil PDF di browser | PDF otomatis diunduh — buka dari folder *Download*; atau pakai tombol **Unduh** |
| Apps Script tidak bisa disimpan: *SyntaxError: Unexpected token 'export'* (berkas `Worker.gs`) | `worker.js` (kode Cloudflare) ikut ditempel ke Apps Script | Di Apps Script: ⋮ di samping `Worker.gs` → **Hapus** → Ctrl+S. `worker.js` dipasang di Cloudflare (Bagian 6b) |
| "Akses langsung ke server ditolak" | Gerbang aktif, tetapi `GAS_URL` masih ke `/exec` atau rahasia Worker berbeda | Arahkan `GAS_URL` ke Worker / samakan `GATEWAY_SECRET`; darurat: `matikanGerbang` (akses langsung 2 jam, v1.12) |
| Kotak Turnstile tidak muncul / gagal | Hostname widget tidak cocok | Tambahkan hostname aplikasi di widget Turnstile; darurat: `matikanTurnstile` |
| GitHub menampilkan ✗ **Workers Builds: finsight-gateway** setiap push (log: *Could not read package.json*) | Worker gerbang tersambung ke repository frontend (Git integration), jadi Cloudflare mencoba mem-build Worker dari folder frontend | Cloudflare → Workers & Pages → `finsight-gateway` → **Settings → Build → Git repository → Disconnect**. Worker tetap berjalan dengan versi terakhir. Jangan menambah `package.json` ke repository frontend |
| "Terlalu banyak permintaan" (429) | Batas per IP di Worker | Tunggu 1 menit; bila wajar sering terjadi, naikkan batas di `worker.js` |
| Halaman login masih menampilkan nama & subjudul | Frontend/backend belum v1.4, atau pengaturan dicentang | Cek footer v1.4.0; Pengaturan → Logo Aplikasi → hapus centang *Tampilkan nama aplikasi & subjudul* → Simpan logo |
| Analisa: "Aksi tidak dikenal" / format tidak termuat | Frontend v1.4 tetapi backend belum diperbarui / belum *Versi baru* | Ganti 4 berkas backend → Deploy → Kelola deployment → Edit → **Versi baru** |
| Hasil cetak terpotong / ada halaman kosong | Skala atau margin dialog cetak diubah | Dialog cetak: ukuran **A4**, margin **Default/Tidak ada**, skala **100%**, matikan *Header & footer* |
| Huruf di PDF sedikit berbeda dengan berkas asli | Font Calibri/Arial/Tahoma tidak terpasang (mis. di HP/Linux) | Cetak dari laptop Windows/Mac; di perangkat lain dipakai font pengganti yang ukurannya setara |
| Import analisa: baris dilewati | Kolom wajib (Nama, Perusahaan, NIK, Jangka Waktu, Plafond) kosong | Lengkapi baris yang disebutkan di ringkasan, import ulang |
| Pemetaan: daftar kolom sumber kosong | Spreadsheet belum dibaca atau Baris judul salah | Klik **Baca spreadsheet** / **Baca kolom spreadsheet**, cek nomor Baris judul |
| Detail KUR PMI "belum ditemukan" | Rek Afil di sheet Debitur tidak ada di spreadsheet KUR PMI | Samakan nomor Rek Afil (0 di depan boleh hilang) |
| Debitur hilang dari daftar | Rek Pinjaman ganda (atau Rek Afil / CIF ganda bila Rek Pinjaman kosong) | Lihat peringatan kuning di Daftar Debitur (nomor baris) & perbaiki di sheet |
| RM melihat 0 debitur (v1.5) | NPP di kolom `NPP_RM` tidak sama dengan NPP login RM, atau segmen RM tidak cocok | Periksa NPP di sheet (5 digit); Pengaturan → Akses Data → atur segmen / filter NPP peran tersebut |
| PT KUR PMI tidak tampil (v1.5) | PT belum terdaftar di Mitra KUR PMI, sheet-nya tidak ada / tidak dicentang | Tambahkan PT di daftar Mitra, pilih sheet-nya → **Simpan & terapkan** |
| Debitur KUR PMI lama hilang (v1.5) | Sumber per PT aktif dan debitur itu tidak ada di sheet PT mana pun | Normal — tambahkan ke sheet PT, atau periksa kolom pencocokan (Rek Afil / Rek Pinjaman) |
| Edit di Word: "Drive API … disabled" / gagal membuat dokumen | Layanan Drive belum aktif di proyek Apps Script | Editor Apps Script → **Layanan +** → **Drive API** → Tambahkan → Simpan → Deploy versi baru → coba lagi |
| Filter Unit kosong | Kolom `Unit` belum berisi data | Petakan *Unit* di Import Data atau isi kolom `Unit` di sheet |
| "Aksi tidak dikenal" setelah upgrade v1.5 | Backend belum v1.5 / belum *Versi baru* / berkas `Akses` belum dibuat | Lakukan langkah **Upgrade A** lengkap → Deploy → Kelola deployment → Edit → **Versi baru** |
| Jumlah debitur / baki di aplikasi beda dengan pivot database (v1.6) | Rek Pinjaman ganda, baris tanpa kunci, rekening KUR pindah ke KUR PMI, atau sheet Debitur belum di-import ulang | Pengaturan → Sinkronisasi & Data → **Cek kecocokan data per produk**; import ulang dari database terbaru |
| RM / PRM / ARM tidak melihat debiturnya (v1.6) | NPP login ≠ NPP RM pengelola di kolom NPP, filter NPP belum dicentang, atau kolom NPP salah | Akses Data → **Cek NPP**; centang "Hanya debitur dengan NPP RM sendiri"; petakan kolom NPP RM yang benar |
| Sub menu SCF / KPP SUPPLY kosong (v1.7) | Nilai produk di database berbeda | Diawali `SCF` → SCF; diawali `KPP SUP` → KPP SUPPLY. Cek **Sinkronisasi & Data → Cek kecocokan data per produk** (baris *Tidak ditampilkan*) |
| "Akun dikunci sementara…" (v1.12) | 5× / 7× / 10× salah sandi atau kode | Tunggu 15 / 30 / 60 menit (terbuka otomatis) atau Super Admin → Reset akses → **Buka kunci akun**; Super Admin sendiri: `bukaBlokirAkun()` di editor |
| "Kata sandi ini pernah Anda gunakan" (v1.7) | Sandi baru = salah satu sandi lama | Buat sandi lain yang belum pernah dipakai |
| Super Admin kedua tidak bisa masuk (v1.7) | Hanya 1 Super Admin yang berlaku | Ubah perannya di Pengguna & Peran, atau pindahkan Super Admin dengan `pindahkanSuperAdmin` |
| Dashboard BBM / Branch Manager kosong atau masih semua data (v1.7) | Upliner bawahan belum diisi, atau *Data bawahan* tidak dicentang untuk perannya | Isi Upliner di Pengguna & Peran; Akses Data → centang **Data bawahan (downliner)** |
| Tombol *Posisi data* tidak bisa dipilih (v1.7) | Kolom `Tgl_Data` belum dipetakan / kosong | Import Data → Atur kolom → **Tanggal Base Data** → import ulang |
| Format Excel: "Judul kolom BATCH tidak ditemukan" (v1.7) | Sheet BATCH tidak punya judul NO / NAMA di kolom A/B | Pakai sheet BATCH dari file format KUR PMI, atau **Template import (.xlsx)** |
| Pipeline: "Anda hanya dapat mengisi pipeline atas nama …" (v1.7) | RM/PRM mengisi untuk orang lain | Normal — atasan (BBM/Branch Manager) atau Super Admin yang dapat mengisi untuk bawahan |
| Data baru tidak muncul | Pemicu belum terpasang | Pengaturan → Sinkronisasi → *Pemicu aktif* harus 4; bila kosong jalankan setup lagi |
| Tren Kol kosong | Snapshot baru 1 bulan | Normal — tren terisi otomatis tiap akhir bulan |
| Pesan WA "Antre" terus | Mode Fonnte tanpa token / kuota habis | Isi token, cek kuota di menu Gateway |
| Tampilan versi lama | Cache PWA | Naikkan `VERSI` di `sw.js`, atau Ctrl+Shift+R |
| 404 di GitHub Pages | Yang di-push folder induk | Push ulang dari folder yang berisi `index.html` (`git push --force`) |
