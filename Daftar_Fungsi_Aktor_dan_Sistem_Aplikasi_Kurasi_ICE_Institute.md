# Daftar Fungsi Lengkap Setiap Jenis Pengguna & Sistem
## Aplikasi Kurasi ICE Institute

**Tanggal:** 13 Desember 2026  
**Basis Dokumen:**
- [Bisnis_Proses_Dokumen_Kurasi_Course_Mikrokredensial_20260808_kirim20260928.md](file:///d:/Antigravity%20IDE/Project/mockup_aplikasi_kurasi/Bisnis_Proses_Dokumen_Kurasi_Course_Mikrokredensial_20260808_kirim20260928.md)
- [Detail Rubrik dan Instrumen Penilaian.md](file:///d:/Antigravity%20IDE/Project/mockup_aplikasi_kurasi/Detail%20Rubrik%20dan%20Instrumen%20Penilaian.md)
- [Keputusan_Desain_dan_Handoff_IT_Aplikasi_Kurasi_ICE_Institute.md](file:///d:/Antigravity%20IDE/Project/mockup_aplikasi_kurasi/Keputusan_Desain_dan_Handoff_IT_Aplikasi_Kurasi_ICE_Institute.md)
- [Dokumen_Pelengkap_UI_UX_Specification_dan_Handoff_Brief.md](file:///d:/Antigravity%20IDE/Project/mockup_aplikasi_kurasi/Dokumen_Pelengkap_UI_UX_Specification_dan_Handoff_Brief.md)

---

## Ringkasan Aktor & Sistem
Aplikasi memiliki **7 jenis pengguna** (6 peran terautentikasi + Pengunjung/Akun Publik) serta **1 Mesin Sistem Otomatis (termasuk Bantuan AI)**:

1. **Publik / Pengunjung (Tanpa Login & Akun Publik Gratis)**
2. **Pelanggan (`Institusi / Lembaga` & `Perorangan`)**
3. **Tim Kurasi (Kurator 1 & Kurator 2)**
4. **Super Admin**
5. **Tim Keuangan**
6. **Tim Peninjau**
7. **Pimpinan (*Read-Only*)**
8. **Sistem Otomatis (System & AI Engine)**

---

## 1. Publik / Pengunjung

### A. Pengunjung Tanpa Login
1. Mengakses **Landing Page** aplikasi (informasi layanan `Course` dan `Program Mikrokredensial`, alur proses, simulasi tarif, dan FAQ).
2. Melakukan **verifikasi keaslian sertifikat** menggunakan **ID Sertifikat**, **QR Code**, atau **URL Verifikasi**.
3. Melihat **status sertifikat** (`Sertifikat Berlaku` atau `Sertifikat Tidak Berlaku` beserta catatan alasan ketidakberlakuan jika dicabut).
4. Melihat **informasi Course/Program**, **skor hasil kurasi**, rincian **Dimensi → Komponen → Kriteria**, serta **versi komponen kurasi** yang digunakan.

### B. Pemegang Akun Publik Gratis
5. Mendaftar dan masuk menggunakan **Akun Publik gratis** (`Nama`, `Email`, `Instansi/Asal`, `Password`).
6. Melihat/mengunduh **dokumen publik** pada halaman verifikasi sertifikat (hanya dokumen yang telah diizinkan oleh Super Admin).
7. Mengirimkan **Laporan Publik berbentuk Tiket** melalui tombol **Laporkan** (mengisi kategori laporan, uraian laporan, dan unggah dokumen/bukti pendukung) dengan jaminan **identitas pelapor dilindungi** dan tidak dibocorkan ke pemilik Course/Program.

---

## 2. Pelanggan (`Institusi / Lembaga` & `Perorangan`)

1. **Registrasi & Profil Akun**: Membuat akun dengan tipe **Institusi/Lembaga** atau **Perorangan**, melengkapi data PIC/NPWP, dan mengelola profil.
2. **Multi-Pengajuan**: Membuat dan mengelola banyak pengajuan **Course** maupun **Program Mikrokredensial** dalam satu akun.
3. **Memilih Layanan & Bentuk Pembelajaran**:
   - Memilih layanan **Course** atau **Program Mikrokredensial**.
   - Memilih bentuk pembelajaran **Self-Paced** atau **Instructor-paced**.
4. **Mengisi Form & Mengunggah Bahan Kurasi (1:1 Rubrik)**:
   - Untuk **Course**: mengisi form selaras 7 Dimensi (108 kriteria) sesuai penanda wajib bentuk pembelajaran.
   - Untuk **Program Mikrokredensial**: mengisi form informasi & materi **Micro-credential** (5 Dimensi, 50 kriteria) terlebih dahulu, lalu mengisi daftar **Course penyusun** di dalamnya (1 atau lebih Course, masing-masing 7 Dimensi dengan penanda wajib `Kredensial-Mikro`).
   - Mengisi **URL LMS beserta kredensial akun uji (username & password)** untuk keperluan pemeriksaan kurator.
   - Menyetujui ketentuan bahwa dokumen tertentu dapat ditampilkan untuk keperluan **verifikasi publik**.
5. **Pemeriksaan Awal & Pelengkapan**: Mengirim pengajuan ke Pemeriksaan Awal (AI), membaca hasil **Checklist Kelengkapan Otomatis**, dan melengkapi data/dokumen apabila masih ada kekurangan (`Perlu Pelengkapan`).
6. **Pembayaran Tagihan**: Melihat rincian tagihan (`Harga Pokok / Tarif Dasar + Biaya per Course + Platform + Sertifikat + Komponen Fleksibel + PPN 11%`), memilih metode pembayaran (`Virtual Account`, `QRIS`, `Kartu`) dalam batas waktu **24 jam**, dan memantau status pembayaran.
7. **Pemantauan & Notifikasi**: Memantau progres seluruh pengajuan melalui Dashboard Pelanggan serta menerima notifikasi di sistem dan email (termasuk pengingat harian jika belum melengkapi/revisi >3 hari).
8. **Membaca Hasil & Melakukan Revisi**:
   - Melihat skor per dimensi dan catatan perbaikan terstruktur (**Dimensi → Komponen → Kriteria → Catatan Kurator**).
   - Memperbaiki data/dokumen dan menyesuaikan konten di **LMS** (tanpa batas waktu revisi).
   - Melihat sisa **kuota revisi/kurasi ulang gratis** (pengaturan Super Admin).
   - Mengklik **Konfirmasi Revisi Selesai** untuk memicu kurasi ulang (langsung berjalan jika kuota gratis masih ada, atau membayar tagihan kurasi ulang jika kuota habis).
   - Mengulang siklus revisi dan kurasi ulang hingga memenuhi syarat lulus.
9. **Riwayat & Audit Trail Terbatas**: Melihat riwayat versi Course/Program (`v1.0`, `v1.1`, ...) serta log aktivitas khusus untuk pengajuan miliknya.
10. **Sertifikat Lulus Kurasi**: Mempratinjau dan mencetak/mengunduh **Sertifikat 2 Halaman (A4 Landscape + QR Code)** setelah dinyatakan lulus.
11. **Tindak Lanjut Pencabutan Sertifikat**: Menerima pemberitahuan beserta alasan jika sertifikat dinyatakan tidak berlaku (tanpa mengetahui identitas pelapor), lalu memutuskan apakah akan mengajukan **kurasi ulang berbayar** atau tidak.

---

## 3. Tim Kurasi (Kurator 1 & Kurator 2)

1. **Aktivasi & Profil Kurator**: Melakukan registrasi mandiri (menunggu persetujuan Super Admin) atau aktivasi instan melalui tautan/token **Invite**; mengelola bidang ilmu, nomor rekening bank, dan NPWP.
2. **Menerima & Memantau Tugas**: Melihat daftar tugas kurasi pertama, kurasi ulang, dan tahap rekonsiliasi beserta countdown SLA (**3 hari** kurasi, **2 hari** rekonsiliasi). *(Kurator tidak memiliki opsi menolak penugasan).*
3. **Mengakses Bahan & LMS**: Melihat data pengajuan, dokumen unggahan, dan menggunakan kredensial uji untuk memeriksa langsung kondisi Course/Program di LMS.
4. **Kurasi Paralel Independen (*Mode Blind*)**:
   - Menilai secara bersamaan tanpa dapat melihat hasil kurator pasangan sebelum kedua kurator selesai submit.
   - Memberikan penilaian biner **`Ada (1)`** atau **`Tidak Ada (0)`** serta **Catatan/Saran** di setiap kriteria pada Rubrik Course (108 kriteria) dan/atau Rubrik Micro-credential (50 kriteria).
   - Menyimpan *draft* penilaian dan melakukan **Submit Penilaian Final**.
5. **Rekonsiliasi Hasil Kurasi (SLA 2 Hari)**:
   - Melihat perbandingan skor dan keputusan dimensi antara Kurator 1 dan Kurator 2 apabila sistem mendeteksi perbedaan.
   - Memfilter kriteria yang berselisih.
   - Berkomunikasi dengan kurator pasangan melalui **Ruang Diskusi Kurator** di dalam sistem (seluruh pesan tercatat dengan timestamp hingga menit).
   - Mengubah/merevisi penilaian (`Ada/Tidak Ada` dan catatan) lalu mengirimkannya untuk perbandingan ulang oleh sistem.
6. **Kurasi Ulang**: Menilai kembali Course/Program yang sama setelah pelanggan mengonfirmasi revisi selesai.
7. **SK & Pengajuan Pembayaran Honor**:
   - Melihat daftar SK yang terbit otomatis (`1 penugasan selesai = 1 SK`).
   - Memverifikasi nomor rekening & NPWP, lalu mengklik **Ajukan Pembayaran** honor jasa kurator ke Tim Keuangan serta memantau status pencairannya.
8. **Audit Trail Terbatas**: Melihat riwayat aktivitas yang terkait dengan proses kurasinya.

---

## 4. Super Admin

1. **Manajemen Pengguna & Hak Akses**:
   - Menyetujui dan menaikkan hak akses pendaftar mandiri untuk role internal (*Tim Kurasi, Tim Keuangan, Tim Peninjau, Pimpinan*).
   - Mengirim **undangan (invite)** dengan role otomatis.
   - Mengelola akun pelanggan serta memantau/mengelola status **Blacklist** kurator.
2. **Manajemen Rubrik & Versioning**: Mengelola master komponen/kriteria kurasi dan menerbitkan **versi rubrik baru** (`v1.0 → v1.1`, dst.) tanpa mengubah data/sertifikat historis.
3. **Manajemen Tarif & Kuota Revisi**:
   - Menambah, mengaktifkan, atau menonaktifkan **komponen tarif fleksibel**.
   - Mengelola tarif sesuai kewenangan dan mengatur jumlah **kuota revisi/kurasi ulang gratis** (atas perintah manajemen).
4. **Penugasan & Eskalasi Kurasi**:
   - Menentukan **2 kurator secara manual** apabila sistem tidak menemukan 2 kurator otomatis yang sesuai bidang ilmu.
   - Mengganti kurator yang tidak menyelesaikan tugas dalam batas waktu **3 hari** (kurator pengganti memulai dari awal secara *blind*; kurator lama tidak memperoleh SK).
   - Mengambil tindakan saat **Rekonsiliasi Melewati Batas (> 2 hari)** melalui 3 opsi aksi: **Perpanjang Batas Waktu**, **Ganti Salah Satu/Kedua Kurator**, atau **Tetapkan Hasil Akhir** secara langsung.
5. **Pengelolaan SK & Dokumen Publik**: Memantau seluruh SK kurator yang terbit dan **menentukan dokumen mana saja yang boleh ditampilkan secara publik** pada setiap pengajuan lulus.
6. **Penanganan Tiket Laporan Publik**:
   - Memantau tiket masuk, menunjuk atau mengganti **Tim Peninjau** secara manual (melengkapi distribusi otomatis sistem).
   - Membaca temuan & rekomendasi dari Tim Peninjau.
   - Mengambil **keputusan akhir** atas laporan publik: menetapkan **Sertifikat Tetap Berlaku** (tutup tiket + simpan catatan) atau **Sertifikat Tidak Berlaku** (beri catatan/alasan, beritahu pemilik dengan tawaran kurasi ulang berbayar, sambil melindungi identitas pelapor).
7. **Akses Informasi & Audit Trail Menyeluruh**: Melihat seluruh data aplikasi dan menelusuri seluruh **Audit Trail** dari semua aktor.

---

## 5. Tim Keuangan

1. **Penetapan Nilai Tarif & Pajak**: Memasukkan dan memperbarui nilai rupiah untuk komponen biaya (`Harga Pokok Course`, `Tarif Dasar Program`, `Biaya per Course dalam Program`, `Biaya Platform`, `Biaya Sertifikat`, nilai komponen fleksibel), persentase **PPN**, serta standar **honor jasa kurator** berdasarkan keputusan pimpinan.
2. **Pemantauan Transaksi Pelanggan**: Memantau seluruh tagihan dan status pembayaran pelanggan (yang dikonfirmasi otomatis oleh sistem).
3. **Persetujuan Pembayaran Jasa Kurator**: Memeriksa permohonan pembayaran honor kurator berbasis SK, menyetujui pembayaran (`Diajukan Kurator` → `Sudah Dibayar`), dan mencatat tanggal pembayarannya.
4. **Pelaporan Keuangan**: Menyusun ringkasan dan mengekspor **laporan keuangan** (pemasukan tagihan vs beban pembayaran honor kurator).
5. **Audit Trail Keuangan**: Melihat rekam jejak aktivitas yang berkaitan dengan tarif, tagihan, pembayaran pelanggan, dan honor kurator.

---

## 6. Tim Peninjau

1. **Menerima Tiket Peninjauan**: Melihat daftar tiket laporan publik yang didistribusikan otomatis oleh sistem atau ditunjuk oleh Super Admin.
2. **Pemeriksaan 4-Sisi Laporan Publik**:
   - Memeriksa uraian laporan publik.
   - Memeriksa dokumen/bukti pendukung dari pelapor *(identitas pelapor bersifat rahasia)*.
   - Membandingkan dengan data hasil kurasi dan versi dokumen historis saat lulus.
   - Memeriksa kondisi Course/Program yang sebenarnya di LMS saat ini.
3. **Menyusun Temuan & Rekomendasi**: Menyusun uraian temuan lapangan dan memberikan rekomendasi (`Sertifikat Tetap Berlaku` atau `Sertifikat Tidak Berlaku`) kepada **Super Admin** untuk keputusan akhir.
4. **Audit Trail Tugas**: Melihat log aktivitas sesuai tiket laporan yang ditugaskan.

---

## 7. Pimpinan (*Read-Only*)

1. **Dashboard Eksekutif (*Read-Only*)**: Memantau ringkasan jumlah pengajuan, kelulusan, sertifikat aktif/dicabut, pemasukan, dan tiket laporan publik.
2. **Penelusuran Operasional (*Read-Only*)**: Melihat seluruh data pengajuan, hasil kurasi, master rubrik, SK, keuangan, dan tiket laporan layaknya Super Admin **tanpa hak mengubah atau menghapus data**.
3. **Audit Trail Menyeluruh (*Read-Only*)**: Menelusuri seluruh rekam jejak aktivitas semua aktor di dalam sistem.

---

## 8. Sistem Otomatis (System & AI Engine)

Berikut adalah fungsi-fungsi yang dijalankan otomatis oleh sistem tanpa intervensi manual rutin:

1. **Pemeriksaan Awal Berbantuan AI**: Memvalidasi kelengkapan format, dokumen, dan kriteria wajib (1:1 terhadap rubrik `Self-Paced`, `Instructor-paced`, atau `Kredensial-Mikro`), lalu menghasilkan **Checklist Kelengkapan Otomatis** beserta saran perbaikan jika ada kekurangan.
2. **Kalkulasi Tarif & Penerbitan Tagihan**: Menghitung total tagihan (`Course` atau `Tarif Dasar Program + per Course` + komponen fleksibel aktif + PPN), lalu menerbitkan invoice dengan masa berlaku pembayaran (24 jam).
3. **Konfirmasi Pembayaran Otomatis**: Memeriksa dan mengonfirmasi status pembayaran pelanggan secara otomatis dari metode pembayaran (VA/QRIS/Kartu), bukan pemeriksaan manual oleh Tim Keuangan.
4. **Penentuan & Penugasan 2 Kurator Otomatis**: Mencocokkan bidang ilmu Course/Program dengan bidang ilmu kurator aktif (mengecualikan kurator berstatus `Blacklist`), lalu menugaskan 2 kurator secara paralel—atau memberi notifikasi ke Super Admin jika `<2` kurator tersedia.
5. **Isolasi Penilaian (*Mode Blind*)**: Menyembunyikan hasil penilaian antar-kurator selama proses kurasi independen berlangsung hingga keduanya selesai submit.
6. **Perhitungan Skor & Deteksi Perbedaan**:
   - Menghitung skor per kriteria (`Ada = 1` / `Tidak Ada = 0`), per dimensi, dan skor total.
   - Membandingkan hasil Kurator 1 dan Kurator 2 setelah keduanya submit untuk mendeteksi **perbedaan skor (standar deviasi)** maupun **perbedaan keputusan dimensi**, lalu otomatis memicu **Tahap Rekonsiliasi** jika ada perbedaan.
7. **Penetapan Kelulusan Otomatis**: Menentukan status **Lulus** atau **Belum Lulus** berdasarkan 3 aturan: seluruh kriteria wajib terpenuhi, nilai minimum Dimensi 1, 3, 4, dan 6 terpenuhi, serta skor total memenuhi ambang batas kelulusan. Jika belum lulus, menyusun daftar catatan perbaikan per kriteria untuk pelanggan.
8. **Manajemen SLA & Eskalasi**:
   - Menjalankan timer SLA **3 hari** untuk kurasi/kurasi ulang dan **2 hari** untuk rekonsiliasi (dihitung sejak kedua kurator submit).
   - Mengirim alert eskalasi ke Super Admin jika kurasi `>3 hari` atau rekonsiliasi `>2 hari`.
   - Otomatis memberikan status **`Blacklist`** kepada kurator yang gagal menyelesaikan **3 penugasan**.
9. **Pengaturan Kuota Revisi & Kurasi Ulang**: Mengecek sisa kuota revisi gratis saat pelanggan mengonfirmasi revisi selesai—jika kuota masih ada, langsung mengembalikan ke **2 kurator yang sama**; jika kuota habis, otomatis menerbitkan tagihan kurasi ulang.
10. **Penerbitan Sertifikat 2 Halaman Otomatis**: Menerbitkan sertifikat A4 Landscape (Halaman 1: badge Lulus Kurasi, ID, QR Code, URL verifikasi, tanggal lulus, masa berlaku 3 tahun; Halaman 2: transkrip Dimensi → Komponen → Kriteria → Skor + versi rubrik) segera setelah lulus.
11. **Penerbitan SK Kurator Otomatis**: Menerbitkan **1 SK Kurator** secara otomatis untuk setiap kurator yang menyelesaikan tugas kurasi hingga tuntas.
12. **Distribusi Tiket Laporan Publik**: Membuat tiket dari laporan publik dan mendistribusikannya otomatis ke Tim Peninjau yang tersedia.
13. **Versioning Historis**: Menyimpan riwayat versi Course/Program (`v1.0`, `v1.1`, ...) dan mengikat sertifikat lama ke versi komponen kurasi yang berlaku saat diterbitkan.
14. **Audit Trail Menyeluruh**: Mencatat seluruh aktivitas penting secara otomatis (*siapa → melakukan apa → terhadap objek apa → tanggal & waktu hingga tingkat menit → perubahan yang terjadi*).
15. **Notifikasi Real-Time & Pengingat Harian**: Mengirimkan notifikasi di dalam sistem dan email kepada seluruh aktor terkait pada setiap perubahan status penting, serta mengirim **pengingat harian otomatis** apabila pelanggan belum melengkapi data atau revisi lebih dari **3 hari**.

