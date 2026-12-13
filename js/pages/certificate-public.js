window.ICEApp = window.ICEApp || {};

(function () {
  var previewDocId = null;

  function renderQrSvg(text, size) {
    var s = size || 108;
    var cells = 21;
    var cellSize = s / cells;
    var hash = 2166136261;
    for (var i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = (hash * 16777619) >>> 0;
    }

    function isFinder(r, c) {
      var inTopLeft = r < 7 && c < 7;
      var inTopRight = r < 7 && c >= cells - 7;
      var inBottomLeft = r >= cells - 7 && c < 7;
      if (!inTopLeft && !inTopRight && !inBottomLeft) return null;
      var lr = r >= cells - 7 ? r - (cells - 7) : r;
      var lc = c >= cells - 7 ? c - (cells - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    }

    var rects = '';
    for (var r = 0; r < cells; r++) {
      for (var c = 0; c < cells; c++) {
        var f = isFinder(r, c);
        var filled = false;
        if (f !== null) {
          filled = f;
        } else if (r === 6 || c === 6) {
          filled = (r + c) % 2 === 0;
        } else {
          var seed = ((hash + r * 31 + c * 17) ^ (r * c + 7)) >>> 0;
          filled = (seed % 7) < 3;
        }
        if (filled) {
          rects += '<rect x="' + (c * cellSize).toFixed(2) + '" y="' + (r * cellSize).toFixed(2) + '" width="' + cellSize.toFixed(2) + '" height="' + cellSize.toFixed(2) + '" fill="#0f172a"/>';
        }
      }
    }
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" xmlns="http://www.w3.org/2000/svg" class="bg-white p-1.5 rounded border border-slate-300">' + rects + '</svg>';
  }

  function getCertifiedSubmissions(state) {
    return state.submissions.filter(function (s) {
      return s.certificateId || s.status === 'Sertifikat Berlaku' || s.status === 'Sertifikat Tidak Berlaku' || s.status === 'Lulus Kurasi';
    });
  }

  function buildCertificateCriteriaRows(sub) {
    var items = sub.serviceType === 'Program Mikrokredensial'
      ? (window.ICEApp.RUBRIC_MICRO || []).slice(0, 12).concat((window.ICEApp.RUBRIC_COURSE || []).slice(0, 12))
      : (window.ICEApp.RUBRIC_COURSE || []).slice(0, 24);
    var ass = (window.ICEApp.Store.getState().assessments || {})[sub.id];
    return items.map(function (it) {
      var s1 = ass && ass.curator1 && ass.curator1.scores && ass.curator1.scores[it.id] !== undefined ? ass.curator1.scores[it.id] : 1;
      var s2 = ass && ass.curator2 && ass.curator2.scores && ass.curator2.scores[it.id] !== undefined ? ass.curator2.scores[it.id] : 1;
      var avg = ((s1 + s2) / 2) * it.bobotKriteria;
      return {
        id: it.id,
        dimensi: it.dimensi,
        komponen: it.komponen,
        kriteria: it.kriteria,
        scoreDisplay: avg.toFixed(2) + ' / ' + it.bobotKriteria
      };
    });
  }

  function renderCertificatePages(sub) {
    var esc = window.ICEApp.Layout.esc;
    var certId = sub.certificateId || ('ICE-CUR-2026-' + sub.id.slice(-3) + '101');
    var verifyUrl = 'https://kurasi.iceinstitute.ac.id/verifikasi/' + certId;
    var isRevoked = sub.status === 'Sertifikat Tidak Berlaku';
    var passedDate = (sub.passedAt || '2026-11-25').slice(0, 10);
    var validUntil = sub.validUntil || '2029-11-25';
    var summary = sub.lastScoreSummary || { totalScore: 376.4, passingThreshold: 347.94, dimensionScores: [] };

    var dimSummaryRows = (summary.dimensionScores || []).map(function (d) {
      return (
        '<tr class="border-t border-slate-200 text-[11px]">' +
          '<td class="py-1.5 px-2.5 font-semibold text-slate-800">' + esc(d.dim) + '</td>' +
          '<td class="py-1.5 px-2.5 text-right font-bold text-slate-900">' + d.score + '%</td>' +
          '<td class="py-1.5 px-2.5 text-right text-slate-500">' + (d.min != null ? d.min + '%' : '-') + '</td>' +
          '<td class="py-1.5 px-2.5 text-right"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold ' + (d.pass ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800') + '">' + (d.pass ? 'Memenuhi' : 'Belum') + '</span></td>' +
        '</tr>'
      );
    }).join('');

    var detailRows = buildCertificateCriteriaRows(sub).map(function (r) {
      return (
        '<tr class="border-t border-slate-100 text-[10px]">' +
          '<td class="py-1 px-2 text-slate-600">' + esc(r.dimensi) + '</td>' +
          '<td class="py-1 px-2 text-slate-700 font-medium">' + esc(r.komponen) + '</td>' +
          '<td class="py-1 px-2 text-slate-800">' + esc(r.kriteria) + '</td>' +
          '<td class="py-1 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">' + esc(r.scoreDisplay) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-8">' +
        '<!-- HALAMAN 1: A4 LANDSCAPE -->' +
        '<div class="cert-page p-8 sm:p-10 flex flex-col justify-between overflow-hidden">' +
          '<div class="absolute inset-3 border-2 border-[#ee1522]/80 pointer-events-none"></div>' +
          '<div class="absolute inset-4 border border-slate-300 pointer-events-none"></div>' +
          (isRevoked ? '<div class="absolute inset-0 flex items-center justify-center pointer-events-none"><div class="text-5xl font-black text-red-600/20 border-8 border-red-600/20 px-8 py-4 -rotate-12 uppercase">Sertifikat Tidak Berlaku</div></div>' : '') +

          '<div class="relative z-10 flex items-start justify-between gap-4">' +
            '<div class="flex items-center gap-3">' +
              '<div class="w-12 h-12 rounded-xl bg-[#ee1522] text-white font-extrabold flex items-center justify-center text-base shadow">ICE</div>' +
              '<div>' +
                '<div class="text-xs font-extrabold tracking-widest uppercase text-[#ee1522]">ICE Institute • Penjaminan Mutu Pembelajaran Daring</div>' +
                '<div class="text-xl font-extrabold text-slate-900">SERTIFIKAT KURASI</div>' +
              '</div>' +
            '</div>' +
            '<div class="text-right">' +
              '<div class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border-2 ' + (isRevoked ? 'border-red-600 bg-red-50 text-red-700' : 'border-[#ee1522] bg-[#fde8e9] text-[#ee1522]') + ' text-xs font-extrabold uppercase tracking-wider">' +
                (isRevoked ? '✕ TIDAK BERLAKU' : '★ LULUS KURASI') +
              '</div>' +
              '<div class="text-[11px] font-mono text-slate-500 mt-1.5">ID: ' + esc(certId) + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="relative z-10 text-center my-8 space-y-3 max-w-3xl mx-auto">' +
            '<div class="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">Diberikan Kepada</div>' +
            '<div class="text-xl sm:text-2xl font-bold text-slate-800">' + esc(sub.ownerName) + '</div>' +
            '<div class="text-xs text-slate-600">Atas pencapaian standar mutu pada ' + esc(sub.serviceType) + ' (' + esc(sub.learningMode) + '):</div>' +
            '<h2 class="text-2xl sm:text-3xl font-extrabold text-[#ee1522] leading-tight">' + esc(sub.title) + '</h2>' +
            '<div class="text-xs font-semibold text-slate-600">Bidang Ilmu: ' + esc(sub.bidangIlmu) + ' • Versi Materi: ' + esc(sub.courseVersion || 'v1.0') + '</div>' +
          '</div>' +

          '<div class="relative z-10 flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-slate-200">' +
            '<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 text-xs">' +
              '<div><span class="text-slate-500 block text-[11px]">Tanggal Lulus Kurasi</span><strong class="text-slate-900">' + esc(passedDate) + '</strong></div>' +
              '<div><span class="text-slate-500 block text-[11px]">Masa Berlaku</span><strong class="text-slate-900">s.d. ' + esc(validUntil) + ' (3 Tahun)*</strong></div>' +
              '<div><span class="text-slate-500 block text-[11px]">Versi Komponen Kurasi</span><strong class="text-slate-900">' + esc(sub.rubricVersion || 'v1.0') + '</strong></div>' +
              '<div class="col-span-2 sm:col-span-3"><span class="text-slate-500 block text-[11px]">URL Verifikasi Publik</span><span class="font-mono text-[11px] text-[#ee1522] font-semibold">' + esc(verifyUrl) + '</span></div>' +
              '<div class="col-span-2 sm:col-span-3 text-[10px] text-slate-400">*Sertifikat berlaku selama 3 tahun dengan catatan Course/Program tidak mengalami perubahan substansial.</div>' +
            '</div>' +
            '<div class="flex flex-col items-center gap-1">' +
              renderQrSvg(verifyUrl, 96) +
              '<span class="text-[10px] font-mono text-slate-500">Scan QR Verifikasi</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<!-- HALAMAN 2: A4 LANDSCAPE (RINCIAN PENILAIAN) -->' +
        '<div class="cert-page p-8 sm:p-10 flex flex-col justify-between overflow-hidden">' +
          '<div class="absolute inset-3 border border-slate-300 pointer-events-none"></div>' +
          '<div class="relative z-10 space-y-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#ee1522]">' +
              '<div>' +
                '<div class="text-[11px] font-bold uppercase tracking-wider text-[#ee1522]">Halaman 2 — Transkrip Rincian Hasil Penilaian Kurasi</div>' +
                '<h3 class="text-base font-extrabold text-slate-900">' + esc(sub.title) + '</h3>' +
              '</div>' +
              '<div class="text-right text-xs">' +
                '<div>ID Sertifikat: <strong class="font-mono">' + esc(certId) + '</strong></div>' +
                '<div>Versi Komponen Kurasi: <strong>' + esc(sub.rubricVersion || 'v1.0') + '</strong> • Skor Total: <strong class="text-[#ee1522]">' + esc(summary.totalScore) + '</strong></div>' +
              '</div>' +
            '</div>' +

            '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4">' +
              '<div class="lg:col-span-5">' +
                '<div class="text-xs font-bold text-slate-800 mb-1.5">Rekapitulasi Skor per Dimensi</div>' +
                '<table class="w-full text-left border border-slate-200">' +
                  '<thead><tr class="text-[10px] uppercase text-slate-500 bg-slate-50"><th class="py-1.5 px-2.5">Dimensi</th><th class="py-1.5 px-2.5 text-right">Skor</th><th class="py-1.5 px-2.5 text-right">Min</th><th class="py-1.5 px-2.5 text-right">Status</th></tr></thead>' +
                  '<tbody>' + (dimSummaryRows || '<tr><td colspan="4" class="p-3 text-xs text-slate-500">Seluruh dimensi memenuhi syarat kelulusan.</td></tr>') + '</tbody>' +
                '</table>' +
              '</div>' +
              '<div class="lg:col-span-7">' +
                '<div class="text-xs font-bold text-slate-800 mb-1.5">Cuplikan Rincian Dimensi → Komponen → Kriteria → Skor</div>' +
                '<table class="w-full text-left border border-slate-200">' +
                  '<thead><tr class="text-[10px] uppercase text-slate-500 bg-slate-50"><th class="py-1 px-2">Dimensi</th><th class="py-1 px-2">Komponen</th><th class="py-1 px-2">Kriteria</th><th class="py-1 px-2 text-right">Skor</th></tr></thead>' +
                  '<tbody>' + detailRows + '</tbody>' +
                '</table>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="relative z-10 pt-3 mt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">' +
            '<span>Dokumen diterbitkan otomatis oleh Aplikasi Kurasi ICE Institute • Mengacu pada Rubrik ' + esc(sub.rubricVersion || 'v1.0') + '</span>' +
            '<span>Halaman 2 dari 2 (A4 Landscape)</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCustCertificates(state) {
    var esc = window.ICEApp.Layout.esc;
    var certs = getCertifiedSubmissions(state);
    var active = certs.find(function (s) { return s.certificateId === state.selectedCertId; }) || certs[0];

    if (!active) {
      return '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada pengajuan yang memiliki sertifikat.</div>';
    }

    var selector = certs.map(function (c) {
      return '<option value="' + esc(c.certificateId) + '"' + (c.certificateId === active.certificateId ? ' selected' : '') + '>' + esc(c.certificateId + ' — ' + c.title + ' [' + c.status + ']') + '</option>';
    }).join('');

    var isRevoked = active.status === 'Sertifikat Tidak Berlaku';

    return (
      '<div class="space-y-5">' +
        '<div class="no-print ice-card p-4 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="flex-1 min-w-[260px]">' +
            '<label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Pilih Sertifikat (A4 Landscape • 2 Halaman)</label>' +
            '<select id="cert-select-id" class="ice-input">' + selector + '</select>' +
          '</div>' +
          '<div class="flex flex-wrap gap-2">' +
            '<button type="button" id="btn-print-cert" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Cetak / Simpan PDF (A4 Landscape)</button>' +
            '<button type="button" data-open-pub-verify="' + esc(active.certificateId) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-outline">Uji Verifikasi Publik →</button>' +
          '</div>' +
        '</div>' +

        (isRevoked
          ? '<div class="no-print p-4 rounded-xl bg-red-50 border-2 border-red-300 flex flex-wrap items-center justify-between gap-3">' +
              '<div class="text-xs text-red-900">' +
                '<div class="font-extrabold text-sm">Sertifikat Dinyatakan Tidak Berlaku</div>' +
                '<div class="mt-0.5"><strong>Catatan Super Admin:</strong> ' + esc(active.revocationNote || 'Berdasarkan hasil peninjauan laporan publik.') + '</div>' +
                '<div class="text-[11px] text-slate-600 mt-0.5">Identitas pelapor dirahasiakan. Anda dapat mengajukan kurasi ulang (berbayar) dan tidak diwajibkan apabila tidak bersedia.</div>' +
              '</div>' +
              '<button type="button" data-recure-revoked="' + esc(active.id) + '" class="px-4 py-2.5 rounded-lg text-xs font-bold btn-ice-primary shrink-0">Ajukan Kurasi Ulang (Berbayar) →</button>' +
            '</div>'
          : '') +

        renderCertificatePages(active) +
      '</div>'
    );
  }

  function renderPublicPortal(state, focusDocsMode) {
    var esc = window.ICEApp.Layout.esc;
    var user = window.ICEApp.Store.getCurrentUser();
    var isLoggedIn = !!user;
    var certs = getCertifiedSubmissions(state);
    var sub = certs.find(function (s) { return s.certificateId === state.selectedCertId; }) || certs[0];

    var authStrip = (
      '<div class="ice-card p-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs">' +
        '<div>' +
          (isLoggedIn
            ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold mr-2">Login Aktif</span> Masuk sebagai <strong>' + esc(user.name) + '</strong> (' + esc(user.email) + ') — Anda dapat melihat dokumen publik & mengirim tiket laporan.'
            : '<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold mr-2">Tanpa Login</span> Anda melihat sebagai pengunjung publik umum (dokumen publik & form laporan terkunci hingga login Akun Publik gratis).') +
        '</div>' +
        '<div class="flex flex-wrap gap-2">' +
          (isLoggedIn
            ? '<button type="button" id="pub-sim-anon" class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold hover:border-[#ee1522]">Simulasikan Pengunjung Tanpa Login</button>'
            : '<button type="button" id="pub-quick-login" class="px-3 py-1.5 rounded-lg font-bold btn-ice-primary">Login Cepat Akun Publik Demo</button>' +
              '<button type="button" id="pub-go-register" class="px-3 py-1.5 rounded-lg font-semibold btn-ice-outline">Daftar Akun Publik Gratis</button>') +
        '</div>' +
      '</div>'
    );

    var searchBox = (
      '<div class="ice-card p-5 space-y-3 border-l-4 border-l-[#ee1522]">' +
        '<h2 class="text-base font-extrabold text-slate-900">Portal Verifikasi Publik Sertifikat Kurasi</h2>' +
        '<form id="form-pub-search" class="flex flex-wrap gap-2">' +
          '<input id="pub-search-input" type="text" class="ice-input flex-1 min-w-[220px]" placeholder="Masukkan ID Sertifikat atau URL Verifikasi (cth. ICE-CUR-2026-000184)" value="' + esc(sub ? sub.certificateId : '') + '">' +
          '<button type="submit" class="px-5 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Verifikasi Sertifikat</button>' +
          '<button type="button" id="pub-scan-qr-demo" class="px-4 py-2.5 rounded-lg text-xs font-bold btn-ice-outline">Simulasi Scan QR Code</button>' +
        '</form>' +
      '</div>'
    );

    if (!sub) {
      return '<div class="space-y-5">' + authStrip + searchBox + '<div class="ice-card p-8 text-center text-sm text-slate-500">Masukkan ID Sertifikat yang valid untuk melihat hasil verifikasi.</div></div>';
    }

    var isRevoked = sub.status === 'Sertifikat Tidak Berlaku';
    var summary = sub.lastScoreSummary || { totalScore: 376.4, dimensionScores: [] };
    var dimRows = (summary.dimensionScores || []).map(function (d) {
      return '<tr class="border-t border-slate-100 text-xs"><td class="py-2 px-3 font-medium text-slate-800">' + esc(d.dim) + '</td><td class="py-2 px-3 text-right font-bold">' + d.score + '%</td><td class="py-2 px-3 text-right"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (d.pass ? 'badge-success' : 'badge-danger') + '">' + (d.pass ? 'Memenuhi' : 'Tidak') + '</span></td></tr>';
    }).join('');

    var docsList = ((state.publicDocs || {})[sub.id] || [
      { id: 'DOC-1', name: 'RPS / Course Outline', type: 'PDF', isPublic: true },
      { id: 'DOC-2', name: 'Daftar Materi & Asesmen', type: 'PDF', isPublic: false }
    ]).filter(function (d) { return d.isPublic; });

    var gatedSection = '';
    if (!isLoggedIn) {
      gatedSection = (
        '<div class="ice-card p-6 bg-slate-50 border-2 border-dashed border-slate-300 text-center space-y-3">' +
          '<div class="text-sm font-extrabold text-slate-900">🔒 Dokumen Publik & Tombol Laporkan Memerlukan Login Akun Publik Gratis</div>' +
          '<p class="text-xs text-slate-600 max-w-xl mx-auto">Sesuai ketentuan proses bisnis (Bag. 20–21), pengunjung wajib masuk menggunakan Akun Publik (gratis) untuk melihat dokumen yang ditetapkan Super Admin serta mengirimkan tiket laporan publik.</p>' +
          '<div class="flex justify-center gap-2">' +
            '<button type="button" id="pub-quick-login-2" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Masuk Akun Publik Demo</button>' +
            '<button type="button" id="pub-go-register-2" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-outline">Daftar Akun Publik Gratis</button>' +
          '</div>' +
        '</div>'
      );
    } else {
      var docItemsHtml = docsList.length ? docsList.map(function (d) {
        var isPrev = previewDocId === d.id;
        return (
          '<div class="p-3 rounded-lg border border-slate-200 bg-white space-y-2">' +
            '<div class="flex items-center justify-between gap-2 text-xs">' +
              '<div><strong>📄 ' + esc(d.name) + '</strong> <span class="text-slate-400">(' + esc(d.type) + ')</span></div>' +
              '<button type="button" data-pub-preview-doc="' + esc(d.id) + '" class="px-2.5 py-1 rounded border border-slate-200 font-semibold hover:border-[#ee1522]">' + (isPrev ? 'Tutup Preview' : 'Lihat Dokumen') + '</button>' +
            '</div>' +
            (isPrev ? '<div class="p-3 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-700"><strong>Pratinjau Dokumen Publik (' + esc(d.name) + '):</strong> Memuat ringkasan struktur pembelajaran, capaian kompetensi SKKNI, dan bukti kurasi resmi untuk ' + esc(sub.title) + '.</div>' : '') +
          '</div>'
        );
      }).join('') : '<div class="text-xs text-slate-500">Belum ada dokumen yang ditetapkan Super Admin untuk ditampilkan ke publik pada pengajuan ini.</div>';

      gatedSection = (
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
          '<div class="lg:col-span-6 ice-card p-5 space-y-3">' +
            '<h3 class="text-sm font-bold text-slate-900">Dokumen Publik yang Ditetapkan Super Admin (' + docsList.length + ')</h3>' +
            '<div class="space-y-2">' + docItemsHtml + '</div>' +
          '</div>' +
          '<div class="lg:col-span-6 ice-card p-5 space-y-3 border-t-4 border-t-[#ee1522]">' +
            '<h3 class="text-sm font-bold text-slate-900">Laporkan Ketidaksesuaian (Tiket Publik)</h3>' +
            '<div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">🔒 <strong>Perlindungan Identitas Pelapor:</strong> Identitas Anda dicatat untuk verifikasi tiket dan <strong>tidak akan dibocorkan</strong> kepada pemilik Course/Program apabila laporan terbukti.</div>' +
            '<form id="form-pub-report" data-sub-id="' + esc(sub.id) + '" class="space-y-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Laporan *</label><select id="pub-rep-cat" class="ice-input text-xs"><option>Konten LMS Tidak Sesuai / Hilang</option><option>Pelanggaran Integritas / Plagiarisme</option><option>Perubahan Substansial Tanpa Kurasi Ulang</option></select></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Uraian Laporan *</label><textarea id="pub-rep-desc" required rows="3" class="ice-input text-xs" placeholder="Jelaskan temuan ketidaksesuaian pada Course/Program ini..."></textarea></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Dokumen / Bukti Pendukung *</label><input id="pub-rep-ev" required class="ice-input text-xs" value="bukti_screenshot_publik.png" placeholder="Nama file atau tautan bukti pendukung"></div>' +
              '<button type="submit" class="w-full py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Kirim Tiket Laporan Publik →</button>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="space-y-5">' +
        authStrip +
        searchBox +
        '<div class="ice-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">' +
            '<div>' +
              '<div class="text-xs font-mono text-slate-500">ID Sertifikat: ' + esc(sub.certificateId) + ' • Versi Rubrik: ' + esc(sub.rubricVersion || 'v1.0') + '</div>' +
              '<h3 class="text-lg font-extrabold text-slate-900 mt-0.5">' + esc(sub.title) + '</h3>' +
              '<div class="text-xs text-slate-600">' + esc(sub.serviceType) + ' (' + esc(sub.learningMode) + ') • Penyelenggara: ' + esc(sub.ownerName) + '</div>' +
            '</div>' +
            '<span class="px-3.5 py-1.5 rounded-full text-xs font-extrabold ' + (isRevoked ? 'badge-danger' : 'badge-success') + '">' + esc(sub.status) + '</span>' +
          '</div>' +
          (isRevoked ? '<div class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"><strong>Catatan Ketidakberlakuan:</strong> ' + esc(sub.revocationNote || 'Sertifikat dinyatakan tidak berlaku oleh Super Admin.') + '</div>' : '') +
          '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">' +
            '<div class="lg:col-span-9 overflow-x-auto">' +
              '<div class="text-xs font-bold text-slate-800 mb-2">Hasil Skor Kurasi (Skor Total: <span class="text-[#ee1522]">' + esc(summary.totalScore) + '</span>)</div>' +
              '<table class="w-full text-left border border-slate-200"><thead><tr class="text-[11px] uppercase text-slate-500 bg-slate-50"><th class="py-2 px-3">Dimensi</th><th class="py-2 px-3 text-right">Skor</th><th class="py-2 px-3 text-right">Status</th></tr></thead><tbody>' + dimRows + '</tbody></table>' +
            '</div>' +
            '<div class="lg:col-span-3 flex flex-col items-center gap-1.5">' +
              renderQrSvg('https://kurasi.iceinstitute.ac.id/verifikasi/' + sub.certificateId, 110) +
              '<span class="text-[10px] font-mono text-slate-500">' + esc(sub.certificateId) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        gatedSection +
      '</div>'
    );
  }

  function renderScenariosModal(state) {
    if (!state.showScenariosModal) return '';
    var esc = window.ICEApp.Layout.esc;
    var scenarios = [
      { no: 1, title: 'Pengajuan lengkap → lulus → sertifikat terbit', role: 'PELANGGAN', page: 'cust-wizard' },
      { no: 2, title: 'Pengajuan tidak lengkap (AI Check) → dilengkapi', role: 'PELANGGAN', page: 'cust-wizard' },
      { no: 3, title: 'Kurasi belum lulus → revisi (kuota 1x) → kurasi ulang', role: 'PELANGGAN', page: 'cust-dashboard' },
      { no: 4, title: 'Dua kurator memiliki skor berbeda (Rekonsiliasi)', role: 'TIM_KURASI', page: 'cur-reconcile' },
      { no: 5, title: 'Dua kurator memiliki keputusan dimensi berbeda', role: 'TIM_KURASI', page: 'cur-reconcile' },
      { no: 6, title: 'Rekonsiliasi selesai dalam 2 hari', role: 'TIM_KURASI', page: 'cur-reconcile' },
      { no: 7, title: 'Rekonsiliasi melewati 2 hari (3 Aksi Super Admin)', role: 'SUPER_ADMIN', page: 'adm-assign' },
      { no: 8, title: 'Kurator terlambat >3 hari → diganti (mulai dari awal)', role: 'SUPER_ADMIN', page: 'adm-assign' },
      { no: 9, title: 'Kurator gagal 3 penugasan → status Blacklist otomatis', role: 'SUPER_ADMIN', page: 'adm-assign' },
      { no: 10, title: 'Tidak ada 2 kurator tersedia → penugasan manual', role: 'SUPER_ADMIN', page: 'adm-assign' },
      { no: 11, title: 'Sertifikat 2 halaman A4 Landscape + QR Code terbit', role: 'PELANGGAN', page: 'cust-certificates' },
      { no: 12, title: 'Verifikasi publik & login Akun Publik lihat dokumen', role: 'PUBLIK', page: 'pub-verify' },
      { no: 13, title: 'Laporan publik tidak terbukti → sertifikat tetap berlaku', role: 'TIM_PENINJAU', page: 'rev-tickets' },
      { no: 14, title: 'Laporan publik terbukti → sertifikat tidak berlaku', role: 'SUPER_ADMIN', page: 'adm-tickets' },
      { no: 15, title: 'Kurasi ulang berbayar setelah sertifikat tidak berlaku', role: 'PELANGGAN', page: 'cust-certificates' },
      { no: 16, title: 'Versioning Course/Program & Versi Komponen Kurasi', role: 'SUPER_ADMIN', page: 'adm-dashboard' },
      { no: 17, title: 'Penelusuran Audit Trail lengkap & akses Pimpinan Read-Only', role: 'PIMPINAN', page: 'ldr-audit' }
    ];

    var rows = scenarios.map(function (sc) {
      return (
        '<div class="p-2.5 rounded-lg border border-slate-200 hover:border-[#ee1522] flex items-center justify-between gap-2 text-xs bg-white">' +
          '<div><strong class="text-[#ee1522] mr-1.5">#' + sc.no + '</strong><span class="font-medium text-slate-800">' + esc(sc.title) + '</span></div>' +
          '<button type="button" data-jump-scenario="' + sc.role + '|' + sc.page + '" class="px-2.5 py-1 rounded bg-slate-900 hover:bg-[#ee1522] text-white text-[11px] font-bold shrink-0">Uji →</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="no-print fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">' +
        '<div class="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">' +
          '<div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">' +
            '<div><h3 class="text-sm font-extrabold">Checklist Uji 17 Skenario Proses Bisnis (Bag. 36 Tahap 5)</h3><p class="text-[11px] text-slate-300">Klik tombol Uji untuk melompat langsung ke peran dan layar terkait.</p></div>' +
            '<button type="button" id="btn-close-scenarios" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-[#ee1522] text-xs font-bold">Tutup ✕</button>' +
          '</div>' +
          '<div class="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50">' + rows + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderCustCertificates = renderCustCertificates;
  window.ICEApp.Pages.renderPubVerify = function (s) { return renderPublicPortal(s, false); };
  window.ICEApp.Pages.renderPubDocs = function (s) { return renderPublicPortal(s, true); };
  window.ICEApp.Pages.renderScenariosModal = renderScenariosModal;
  window.ICEApp.CertPublicCtrl = {
    togglePreviewDoc: function (id) {
      previewDocId = previewDocId === id ? null : id;
    }
  };
})();

