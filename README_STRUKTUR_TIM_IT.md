# Panduan Struktur Prototipe untuk Tim IT
## Aplikasi Kurasi ICE Institute

Prototipe interaktif ini dibangun menggunakan **HTML + Tailwind CSS CDN + JavaScript modular (tanpa memerlukan instalasi/build Node.js)** sehingga dapat dibuka langsung di browser (`index.html`) dan mudah dibaca oleh Tim Frontend, Backend, maupun QA.

---

## 1. Struktur Folder & File

```text
prototype/
├── index.html                        # Entry point utama & urutan pemuatan modul JS
├── css/
│   └── tokens.css                    # Design tokens (#ee1522), status badges, & aturan cetak A4 Landscape
└── js/
    ├── app.js                        # Router halaman & event delegation terpusat
    ├── state.js                      # State store (localStorage) + seluruh business logic simulasi
    ├── components/
    │   └── layout.js                 # Demo Role Switcher bar, Sidebar 7 peran, Topbar & Notifikasi
    ├── data/
    │   ├── rubric-course.js          # Master 108 kriteria Rubrik Course (7 Dimensi)
    │   ├── rubric-micro.js           # Master 50 kriteria Rubrik Micro-credential (5 Dimensi)
    │   └── mock-data.js              # Role config, status meta, tarif default, & seed data
    └── pages/
        ├── landing.js                # Landing page konversi tinggi (halaman awal prototipe)
        ├── auth.js                   # Login & 3 jalur registrasi (Pelanggan, Internal Mandiri/Invite, Publik)
        ├── rubric-explorer.js        # Penampil & filter master rubrik
        ├── customer.js               # Dashboard, Wizard 1:1 Rubrik, AI Check, Checkout, & Revisi
        ├── curator.js                # Daftar tugas, Penilaian Blind (1/0), Rekonsiliasi 2 Hari, & SK/Honor
        ├── admin.js                  # Super Admin (Tarif/Kuota, Eskalasi, Dokumen Publik, Tiket, Audit)
        ├── finance.js                # Tim Keuangan (Nilai Tarif/PPN, Transaksi, Honor SK, Ekspor CSV)
        ├── governance.js             # Tim Peninjau (Pemeriksaan 4-Sisi) & Pimpinan (Read-Only)
        ├── certificate-public.js     # Sertifikat 2 Halaman A4 Landscape + QR, Verifikasi Publik, & Modal 17 Skenario
        └── stage1-modules.js         # Manajemen Pengguna & Invite Super Admin serta Profil Akun
```

---

## 2. Catatan Implementasi Backend & Produksi untuk Tim IT

1. **State & Persistence (`js/state.js`)**:
   - Pada prototipe, seluruh transaksi dan status disimpan di `localStorage` browser dengan key `ice_kurasi_proto_v6`.
   - Pada implementasi produksi, seluruh aksi pada `window.ICEApp.Store` dipetakan ke REST/GraphQL API + database relasional dengan pencatatan **Audit Trail** wajib (`actor`, `action`, `target`, `timestamp` hingga menit, `detail`).
2. **Parameter Bisnis yang Masih Berstatus *Placeholder*** (menunggu angka final manajemen):
   - Nilai konversi skala biner `Ada (1) / Tidak Ada (0)` terhadap ambang batas kelulusan **`347,94`** serta nilai minimum Dimensi 1, 3, 4, dan 6 (lihat `evaluateCuratorScores` di `js/state.js`).
   - Koreksi bobot komponen pada `Detail Rubrik dan Instrumen Penilaian.md` (Course Dimensi 4 jumlah `bobot_komponen` 90; Dimensi 2 Komponen Tutor `bobot_komponen` 30 vs jumlah `bobot_kriteria` 50).
   - Ambang batas numerik & formula standar deviasi antar-kurator (saat ini memakai selisih skor `> 15` poin pada skala 400 + perbedaan keputusan dimensi).
   - Integrasi **Payment Gateway** resmi (VA, QRIS, Kartu), aturan PPN/PPh jasa kurator, dan format ekspor laporan keuangan final.
3. **Sertifikat & QR Code (`js/pages/certificate-public.js`)**:
   - Aturan cetak A4 Landscape 2 halaman sudah tersedia di `css/tokens.css` (`@page { size: A4 landscape; }` dan `.cert-page`).
   - Pada produksi, generator SVG QR placeholder dapat diganti library QR generator server-side/PDF engine (misal WeasyPrint / Puppeteer / PDFKit) yang mengarah ke URL verifikasi publik resmi.

