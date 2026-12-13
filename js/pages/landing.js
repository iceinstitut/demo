window.ICEApp = window.ICEApp || {};

(function () {
  var openFaqIdx = 0;

  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function renderLandingPage(state) {
    var esc = window.ICEApp.Layout.esc;
    var courseCalc = window.ICEApp.Store.calculateTarif('Course', 1);
    var microCalc = window.ICEApp.Store.calculateTarif('Program Mikrokredensial', 2);
    var freeQuota = state.tarif && state.tarif.freeRevisionQuota != null ? state.tarif.freeRevisionQuota : 1;

    var features = [
      {
        tag: 'AI Pre-Check',
        title: 'Pemeriksaan Awal Berbantuan AI',
        desc: 'Sistem mengecek kelengkapan format & kriteria wajib 1:1 rubrik secara otomatis sebelum tagihan diterbitkan.'
      },
      {
        tag: 'SLA 3 Hari',
        title: 'Kurasi Paralel & Independen (Blind)',
        desc: 'Dua kurator sesuai bidang ilmu menilai secara bersamaan tanpa saling melihat hasil untuk menjaga objektivitas.'
      },
      {
        tag: 'SLA 2 Hari',
        title: 'Rekonsiliasi & Ruang Diskusi Tercatat',
        desc: 'Perbedaan skor atau keputusan dimensi otomatis masuk ruang rekonsiliasi dengan seluruh komunikasi terekam.'
      },
      {
        tag: 'A4 Landscape',
        title: 'Sertifikat 2 Halaman & QR Verifikasi',
        desc: 'Terbit otomatis saat lulus, memuat badge Lulus Kurasi, QR Code publik, dan transkrip Dimensi → Komponen → Kriteria.'
      },
      {
        tag: 'Kuota Revisi',
        title: 'Perbaikan Terstruktur & Kurasi Ulang',
        desc: 'Catatan perbaikan jelas per kriteria ditambah kuota kurasi ulang gratis (' + freeQuota + 'x) bersama kurator yang sama.'
      },
      {
        tag: 'Akuntabel',
        title: 'Audit Trail & Perlindungan Pelapor',
        desc: 'Seluruh aktivitas tercatat hingga tingkat menit, dilengkapi portal laporan publik berbentuk tiket yang melindungi pelapor.'
      }
    ];

    var featuresHtml = features.map(function (f) {
      return (
        '<div class="ice-card p-5 hover:border-[#ee1522]/50 transition group">' +
          '<span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fde8e9] text-[#ee1522] mb-3">' + esc(f.tag) + '</span>' +
          '<h3 class="text-base font-extrabold text-slate-900 group-hover:text-[#ee1522] transition">' + esc(f.title) + '</h3>' +
          '<p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">' + esc(f.desc) + '</p>' +
        '</div>'
      );
    }).join('');

    var steps = [
      { no: '01', title: 'Pilih Layanan & Bentuk', desc: 'Tentukan Course atau Program Mikrokredensial dalam bentuk Self-Paced / Instructor-paced.' },
      { no: '02', title: 'Isi Rubrik & Cek AI', desc: 'Lengkapi form 1:1 rubrik dan akses uji LMS, lalu validasi kelengkapan via Checklist AI.' },
      { no: '03', title: 'Bayar Tagihan Otomatis', desc: 'Pembayaran via Virtual Account, QRIS, atau Kartu terkonfirmasi otomatis dalam hitungan detik.' },
      { no: '04', title: 'Kurasi 2 Kurator Ahli', desc: 'Penilaian paralel 3 hari, diikuti rekonsiliasi 2 hari apabila ditemukan perbedaan penilaian.' },
      { no: '05', title: 'Terbit Sertifikat & QR', desc: 'Course/Program lulus langsung memperoleh sertifikat 2 halaman siap verifikasi publik.' }
    ];

    var stepsHtml = steps.map(function (st) {
      return (
        '<div class="relative p-4 rounded-xl bg-white border border-slate-200 flex flex-col gap-2">' +
          '<div class="w-8 h-8 rounded-lg bg-[#ee1522] text-white font-extrabold text-xs flex items-center justify-center">' + st.no + '</div>' +
          '<div class="text-sm font-extrabold text-slate-900">' + esc(st.title) + '</div>' +
          '<p class="text-xs text-slate-600 leading-relaxed">' + esc(st.desc) + '</p>' +
        '</div>'
      );
    }).join('');

    var testimonials = [
      {
        quote: 'Checklist AI di awal sangat memangkas waktu revisi administratif tim dosen kami. Catatan kurator per kriteria juga sangat spesifik dan mudah ditindaklanjuti di LMS.',
        name: 'Dr. Rina Kusumawati',
        role: 'Ketua Pusat Pembelajaran Daring • Universitas Nusantara Digital (Dummy)'
      },
      {
        quote: 'Adanya verifikasi publik via QR Code membuat mitra industri kami jauh lebih percaya terhadap kredensial mikro yang diterbitkan lembaga.',
        name: 'Budi Santoso, M.Kom.',
        role: 'Pengembang Program Pelatihan • EduTech Akademi Indonesia (Dummy)'
      },
      {
        quote: 'Proses kurasi paralel dan ruang rekonsiliasi menjaga standar mutu antar-kurator tetap objektif serta terdokumentasi rapi.',
        name: 'Prof. Hendra Wijaya',
        role: 'Kurator Bidang Informatika • ICE Institute (Dummy)'
      }
    ];

    var testiHtml = testimonials.map(function (t) {
      return (
        '<div class="ice-card p-5 flex flex-col justify-between gap-4">' +
          '<p class="text-xs sm:text-sm text-slate-700 leading-relaxed italic">"' + esc(t.quote) + '"</p>' +
          '<div class="pt-3 border-t border-slate-100">' +
            '<div class="text-xs font-extrabold text-slate-900">' + esc(t.name) + '</div>' +
            '<div class="text-[11px] text-slate-500">' + esc(t.role) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var faqs = [
      {
        q: 'Apa perbedaan layanan Course dan Program Mikrokredensial?',
        a: 'Layanan Course menilai 1 mata kuliah menggunakan Rubrik Course (7 Dimensi, 108 kriteria). Sedangkan Program Mikrokredensial menilai paket program beserta beberapa Course penyusun di dalamnya menggunakan kombinasi Rubrik Micro-credential (5 Dimensi, 50 kriteria) dan Rubrik Course.'
      },
      {
        q: 'Berapa lama proses kurasi berlangsung?',
        a: 'Kurator memiliki batas waktu maksimal 3 hari kerja untuk kurasi paralel independen. Apabila terdapat perbedaan skor atau keputusan dimensi antar-kurator, tahap rekonsiliasi berlangsung maksimal 2 hari.'
      },
      {
        q: 'Bagaimana jika hasil kurasi dinyatakan Belum Lulus?',
        a: 'Anda menerima catatan perbaikan terstruktur (Dimensi → Komponen → Kriteria) tanpa batas waktu revisi. Tersedia kuota kurasi ulang gratis (' + freeQuota + 'x sesuai ketentuan admin) menggunakan dua kurator yang sama; selebihnya dikenakan tagihan kurasi ulang.'
      },
      {
        q: 'Apakah publik dapat memverifikasi sertifikat dan melaporkan ketidaksesuaian?',
        a: 'Ya. Siapa pun dapat memverifikasi status dan skor sertifikat melalui ID, QR Code, atau URL verifikasi tanpa login. Untuk melihat dokumen publik atau mengirim tiket laporan, pengunjung cukup mendaftar Akun Publik secara gratis (identitas pelapor dilindungi).'
      },
      {
        q: 'Siapa saja yang bisa mendaftar sebagai Pelanggan?',
        a: 'Aplikasi Kurasi ICE Institute melayani pengajuan baik dari Institusi/Perguruan Tinggi/Lembaga Pelatihan maupun pendaftar Perorangan (praktisi/dosen).'
      }
    ];

    var faqsHtml = faqs.map(function (fq, idx) {
      var isOpen = openFaqIdx === idx;
      return (
        '<div class="border border-slate-200 rounded-xl bg-white overflow-hidden">' +
          '<button type="button" data-faq-toggle="' + idx + '" class="w-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50">' +
            '<span class="text-sm font-bold text-slate-900">' + esc(fq.q) + '</span>' +
            '<span class="text-[#ee1522] font-extrabold text-sm shrink-0">' + (isOpen ? '−' : '+') + '</span>' +
          '</button>' +
          (isOpen ? '<div class="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">' + esc(fq.a) + '</div>' : '') +
        '</div>'
      );
    }).join('');

    return (
      '<div class="min-h-screen flex flex-col bg-[#f8fafc]">' +
        window.ICEApp.Layout.renderDemoBar(state) +

        '<!-- Sticky Landing Header -->' +
        '<header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">' +
          '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">' +
            '<a href="#top" class="flex items-center gap-2.5 shrink-0">' +
              '<div class="w-9 h-9 rounded-lg bg-[#ee1522] text-white font-extrabold flex items-center justify-center text-sm shadow-sm">ICE</div>' +
              '<div>' +
                '<div class="text-sm font-extrabold text-slate-900 leading-tight">Aplikasi Kurasi</div>' +
                '<div class="text-[11px] font-medium text-slate-500 leading-tight">ICE Institute</div>' +
              '</div>' +
            '</a>' +

            '<nav class="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">' +
              '<a href="#keunggulan" class="hover:text-[#ee1522] transition">Keunggulan</a>' +
              '<a href="#alur" class="hover:text-[#ee1522] transition">Alur Kurasi</a>' +
              '<a href="#layanan" class="hover:text-[#ee1522] transition">Layanan &amp; Tarif</a>' +
              '<a href="#verifikasi" class="hover:text-[#ee1522] transition">Cek Sertifikat</a>' +
              '<a href="#faq" class="hover:text-[#ee1522] transition">FAQ</a>' +
            '</nav>' +

            '<div class="flex items-center gap-2">' +
              '<button type="button" id="lp-btn-login" class="px-3.5 py-2 rounded-lg text-xs font-bold text-slate-700 hover:text-[#ee1522] border border-slate-200 bg-white">Masuk</button>' +
              '<button type="button" id="lp-cta-hero" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary shadow-sm">Ajukan Kurasi →</button>' +
            '</div>' +
          '</div>' +
        '</header>' +

        '<!-- HERO SECTION -->' +
        '<section id="top" class="relative overflow-hidden bg-slate-950 text-white">' +
          '<div class="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#ee1522]/25 blur-3xl pointer-events-none"></div>' +
          '<div class="absolute -left-24 bottom-0 w-72 h-72 rounded-full bg-[#ee1522]/10 blur-3xl pointer-events-none"></div>' +

          '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">' +
            '<div class="lg:col-span-7 space-y-6">' +
              '<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#fde8e9]">' +
                '<span class="w-2 h-2 rounded-full bg-[#ee1522]"></span>' +
                'Platform Resmi Penjaminan Mutu Course &amp; Program Mikrokredensial' +
              '</div>' +
              '<h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight">' +
                'Validasi Kualitas Pembelajaran Daring Anda dengan <span class="text-[#ee1522]">Kurasi Resmi</span> ICE Institute' +
              '</h1>' +
              '<p class="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">' +
                'Dari pemeriksaan kelengkapan awal berbantuan AI, penilaian paralel independen oleh 2 kurator ahli, hingga penerbitan sertifikat 2 halaman ber-QR Code verifikasi publik—semua terpantau transparan dalam satu platform.' +
              '</p>' +

              '<div class="flex flex-wrap items-center gap-3 pt-1">' +
                '<button type="button" id="lp-cta-main" class="px-6 py-3.5 rounded-xl text-sm font-extrabold btn-ice-primary shadow-lg shadow-red-950/40">Mulai Ajukan Kurasi Sekarang →</button>' +
                '<button type="button" id="lp-btn-verify-jump" class="px-5 py-3.5 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition">Verifikasi Sertifikat Publik</button>' +
              '</div>' +

              '<div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800 text-xs">' +
                '<div><div class="text-xl font-extrabold text-white">3 Hari</div><div class="text-slate-400">SLA Kurasi Paralel</div></div>' +
                '<div><div class="text-xl font-extrabold text-white">2 Kurator</div><div class="text-slate-400">Independen &amp; Blind</div></div>' +
                '<div><div class="text-xl font-extrabold text-white">108 + 50</div><div class="text-slate-400">Kriteria Rubrik v1.0</div></div>' +
                '<div><div class="text-xl font-extrabold text-white">3 Tahun</div><div class="text-slate-400">Masa Berlaku Sertifikat</div></div>' +
              '</div>' +
            '</div>' +

            '<!-- Hero Right Conversion Card -->' +
            '<div class="lg:col-span-5">' +
              '<div class="bg-white text-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4">' +
                '<div class="flex items-center justify-between pb-3 border-b border-slate-100">' +
                  '<div>' +
                    '<div class="text-[11px] font-bold uppercase tracking-wider text-[#ee1522]">Cek Keaslian Instan</div>' +
                    '<div class="text-base font-extrabold text-slate-900">Verifikasi Sertifikat Kurasi</div>' +
                  '</div>' +
                  '<span class="px-2.5 py-1 rounded-full text-[10px] font-bold badge-success">Publik 24/7</span>' +
                '</div>' +

                '<form id="form-lp-hero-verify" class="space-y-2.5">' +
                  '<label class="block text-xs font-semibold text-slate-700">Masukkan ID Sertifikat / URL Verifikasi</label>' +
                  '<div class="flex gap-2">' +
                    '<input id="lp-hero-cert-id" type="text" class="ice-input text-xs" value="ICE-CUR-2026-000184" placeholder="ICE-CUR-2026-XXXXXX">' +
                    '<button type="submit" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary shrink-0">Cek</button>' +
                  '</div>' +
                '</form>' +

                '<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">' +
                  '<div class="flex items-center justify-between">' +
                    '<span class="font-mono font-bold text-slate-600">ICE-CUR-2026-000184</span>' +
                    '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-success">Sertifikat Berlaku</span>' +
                  '</div>' +
                  '<div class="font-bold text-slate-900">Program Mikrokredensial Manajemen Proyek Digital</div>' +
                  '<div class="text-[11px] text-slate-500">Universitas Nusantara Digital • Skor Akhir: <strong class="text-[#ee1522]">376,4</strong></div>' +
                '</div>' +

                '<div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">' +
                  '<span class="text-slate-500">Pengelola Course baru?</span>' +
                  '<button type="button" id="lp-hero-demo-cust" class="font-bold text-[#ee1522] hover:underline">Coba Wizard Pengajuan Demo →</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- SOCIAL PROOF STRIP (DUMMY DATA) -->' +
        '<section class="bg-white border-b border-slate-200">' +
          '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">' +
            '<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">' +
              '<div class="text-xs font-bold uppercase tracking-wider text-slate-400">Dipercaya Mitra Akademik &amp; Industri (Data Dummy Simulasi)</div>' +
              '<div class="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-extrabold text-slate-400">' +
                '<span>120+ Course Terkurasi</span>' +
                '<span class="text-slate-200">•</span>' +
                '<span>45+ Perguruan Tinggi &amp; Lembaga</span>' +
                '<span class="text-slate-200">•</span>' +
                '<span>98% Tepat SLA</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- KEUNGGULAN PLATFORM -->' +
        '<section id="keunggulan" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">' +
          '<div class="text-center max-w-2xl mx-auto space-y-2">' +
            '<div class="text-xs font-extrabold uppercase tracking-wider text-[#ee1522]">Mengapa Aplikasi Kurasi ICE Institute?</div>' +
            '<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Proses Kurasi Modern, Objektif, &amp; Terdokumentasi Penuh</h2>' +
            '<p class="text-xs sm:text-sm text-slate-600">Dirancang khusus untuk menjawab kebutuhan akuntabilitas mutu Course dan Program Mikrokredensial Anda.</p>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">' + featuresHtml + '</div>' +
        '</section>' +

        '<!-- ALUR PROSES END-TO-END -->' +
        '<section id="alur" class="bg-slate-100/80 border-y border-slate-200 py-14">' +
          '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">' +
            '<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">' +
              '<div>' +
                '<div class="text-xs font-extrabold uppercase tracking-wider text-[#ee1522]">Alur Terstruktur</div>' +
                '<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">5 Langkah Menuju Sertifikat Kurasi</h2>' +
              '</div>' +
              '<button type="button" id="lp-btn-scenarios" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-outline bg-white shrink-0">Lihat 17 Skenario Proses Bisnis →</button>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">' + stepsHtml + '</div>' +
          '</div>' +
        '</section>' +

        '<!-- LAYANAN & TARIF TRANSPARAN -->' +
        '<section id="layanan" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">' +
          '<div class="text-center max-w-2xl mx-auto space-y-2">' +
            '<div class="text-xs font-extrabold uppercase tracking-wider text-[#ee1522]">Pilihan Layanan Kurasi</div>' +
            '<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Transparansi Biaya &amp; Cakupan Penilaian</h2>' +
            '<p class="text-xs sm:text-sm text-slate-600">Mendukung model pembelajaran <strong>Self-Paced</strong> maupun <strong>Instructor-paced</strong> untuk Institusi dan Perorangan.</p>' +
          '</div>' +

          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">' +
            '<!-- Card 1: Course -->' +
            '<div class="ice-card p-6 sm:p-7 flex flex-col justify-between gap-6">' +
              '<div class="space-y-4">' +
                '<div class="flex items-center justify-between">' +
                  '<span class="px-3 py-1 rounded-full text-xs font-bold badge-info">Layanan Tunggal</span>' +
                  '<span class="text-xs text-slate-500">7 Dimensi • 108 Kriteria</span>' +
                '</div>' +
                '<div>' +
                  '<h3 class="text-xl font-extrabold text-slate-900">Kurasi Course</h3>' +
                  '<p class="text-xs sm:text-sm text-slate-600 mt-1">Ideal untuk satu mata kuliah daring atau MOOC (Self-Paced / Instructor-paced).</p>' +
                '</div>' +
                '<div class="pt-2">' +
                  '<div class="text-xs text-slate-500">Simulasi Total (termasuk Platform, Sertifikat &amp; PPN 11%)</div>' +
                  '<div class="text-3xl font-extrabold text-slate-900 mt-0.5">' + formatRp(courseCalc.total) + '</div>' +
                '</div>' +
                '<ul class="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">' +
                  '<li>✓ Pemeriksaan kelengkapan awal otomatis AI</li>' +
                  '<li>✓ Penilaian paralel oleh 2 kurator bidang ilmu sejenis</li>' +
                  '<li>✓ Kuota kurasi ulang gratis (' + freeQuota + 'x) jika belum lulus</li>' +
                  '<li>✓ Sertifikat 2 halaman A4 Landscape + QR Verifikasi</li>' +
                '</ul>' +
              '</div>' +
              '<button type="button" data-lp-apply="Course" class="w-full py-3 rounded-xl text-sm font-bold btn-ice-outline">Ajukan Kurasi Course →</button>' +
            '</div>' +

            '<!-- Card 2: Program Mikrokredensial -->' +
            '<div class="ice-card p-6 sm:p-7 flex flex-col justify-between gap-6 border-2 border-[#ee1522] relative">' +
              '<span class="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#ee1522] text-white text-[11px] font-extrabold shadow">Paket Terpadu</span>' +
              '<div class="space-y-4">' +
                '<div class="flex items-center justify-between">' +
                  '<span class="px-3 py-1 rounded-full text-xs font-bold bg-[#fde8e9] text-[#ee1522]">Multi-Course</span>' +
                  '<span class="text-xs text-slate-500">5 Dimensi Mikro + 7 Dimensi/Course</span>' +
                '</div>' +
                '<div>' +
                  '<h3 class="text-xl font-extrabold text-slate-900">Kurasi Program Mikrokredensial</h3>' +
                  '<p class="text-xs sm:text-sm text-slate-600 mt-1">Kurasi menyeluruh struktur program mikrokredensial sekaligus seluruh Course penyusunnya.</p>' +
                '</div>' +
                '<div class="pt-2">' +
                  '<div class="text-xs text-slate-500">Contoh Simulasi 2 Course (Tarif Dasar + per Course + PPN 11%)</div>' +
                  '<div class="text-3xl font-extrabold text-[#ee1522] mt-0.5">' + formatRp(microCalc.total) + '</div>' +
                '</div>' +
                '<ul class="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">' +
                  '<li>✓ Penilaian Rubrik Micro-credential (50 kriteria) + Rubrik Course</li>' +
                  '<li>✓ Pemetaan capaian pembelajaran &amp; Peta Unit Kredensial Mikro</li>' +
                  '<li>✓ Kuota kurasi ulang gratis (' + freeQuota + 'x) &amp; rekam versi materi</li>' +
                  '<li>✓ Sertifikat 2 halaman A4 Landscape + Publikasi Dokumen Terpilih</li>' +
                '</ul>' +
              '</div>' +
              '<button type="button" data-lp-apply="Program Mikrokredensial" class="w-full py-3 rounded-xl text-sm font-bold btn-ice-primary">Ajukan Program Mikrokredensial →</button>' +
            '</div>' +
          '</div>' +
          '<p class="text-center text-[11px] text-slate-500">*Angka tarif di atas merupakan nilai simulasi prototipe dan dapat disesuaikan sewaktu-waktu oleh Tim Keuangan &amp; Super Admin.</p>' +
        '</section>' +

        '<!-- VERIFIKASI & PUBLIK -->' +
        '<section id="verifikasi" class="bg-slate-900 text-white py-12">' +
          '<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">' +
            '<div class="space-y-2">' +
              '<div class="text-xs font-bold uppercase tracking-wider text-[#fde8e9]">Transparansi Publik</div>' +
              '<h2 class="text-2xl font-extrabold">Verifikasi Sertifikat &amp; Akses Dokumen Publik</h2>' +
              '<p class="text-xs sm:text-sm text-slate-300 max-w-xl">Cek keaslian sertifikat tanpa login, atau buat Akun Publik gratis untuk melihat dokumen publik yang disetujui serta melaporkan ketidaksesuaian.</p>' +
            '</div>' +
            '<div class="flex flex-wrap gap-3 shrink-0">' +
              '<button type="button" id="lp-go-public-anon" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-900 hover:bg-slate-100">Buka Portal Verifikasi</button>' +
              '<button type="button" id="lp-go-reg-public" class="px-5 py-2.5 rounded-xl text-xs font-bold btn-ice-primary">Daftar Akun Publik Gratis</button>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- TESTIMONI & FAQ -->' +
        '<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">' +
          '<div class="space-y-6">' +
            '<div class="text-center">' +
              '<div class="text-xs font-extrabold uppercase tracking-wider text-[#ee1522]">Pengalaman Pengguna (Dummy)</div>' +
              '<h2 class="text-2xl font-extrabold text-slate-900 mt-1">Dampak Kurasi Terstruktur</h2>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-5">' + testiHtml + '</div>' +
          '</div>' +

          '<div id="faq" class="max-w-3xl mx-auto space-y-4">' +
            '<div class="text-center space-y-1 mb-6">' +
              '<div class="text-xs font-extrabold uppercase tracking-wider text-[#ee1522]">Pertanyaan Umum</div>' +
              '<h2 class="text-2xl font-extrabold text-slate-900">Frequently Asked Questions</h2>' +
            '</div>' +
            '<div class="space-y-2.5">' + faqsHtml + '</div>' +
          '</div>' +
        '</section>' +

        '<!-- BOTTOM CONVERSION CTA -->' +
        '<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">' +
          '<div class="rounded-2xl bg-[#ee1522] text-white p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">' +
            '<div class="space-y-2 text-center lg:text-left">' +
              '<h2 class="text-2xl sm:text-3xl font-extrabold">Siap Mengajukan Kurasi Course atau Program Anda?</h2>' +
              '<p class="text-xs sm:text-sm text-white/90 max-w-xl">Buat akun Institusi atau Perorangan sekarang dan jalankan pemeriksaan kelengkapan awal berbasis AI dalam hitungan menit.</p>' +
            '</div>' +
            '<div class="flex flex-wrap justify-center gap-3 shrink-0">' +
              '<button type="button" id="lp-cta-bottom-reg" class="px-6 py-3 rounded-xl text-sm font-extrabold bg-white text-[#ee1522] hover:bg-slate-100 shadow">Daftar Pelanggan Sekarang</button>' +
              '<button type="button" id="lp-cta-bottom-internal" class="px-5 py-3 rounded-xl text-sm font-bold border border-white/40 hover:bg-white/10 text-white">Portal Tim Internal</button>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- FOOTER -->' +
        '<footer class="bg-slate-950 text-slate-400 border-t border-slate-800 py-8 text-xs">' +
          '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">' +
            '<div class="flex items-center gap-2">' +
              '<span class="w-6 h-6 rounded bg-[#ee1522] text-white font-bold flex items-center justify-center text-[10px]">ICE</span>' +
              '<span class="font-semibold text-slate-200">Aplikasi Kurasi ICE Institute</span>' +
              '<span>• Prototipe Interaktif v1.0</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-4">' +
              '<button type="button" id="lp-foot-rubric" class="hover:text-white">Master Rubrik (108 + 50)</button>' +
              '<button type="button" id="lp-foot-auth" class="hover:text-white">Login / Daftar</button>' +
              '<button type="button" id="lp-foot-verify" class="hover:text-white">Verifikasi Publik</button>' +
            '</div>' +
          '</div>' +
        '</footer>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderLanding = renderLandingPage;
  window.ICEApp.LandingCtrl = {
    toggleFaq: function (idx) {
      openFaqIdx = openFaqIdx === idx ? -1 : idx;
    }
  };
})();

