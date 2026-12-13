window.ICEApp = window.ICEApp || {};

(function () {
  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function renderRevTickets(state) {
    var esc = window.ICEApp.Layout.esc;
    var tickets = state.tickets || [];

    var rows = tickets.length ? tickets.map(function (tkt) {
      var isDone = tkt.status.indexOf('Selesai') === 0 || tkt.status === 'Menunggu Keputusan Super Admin';
      return (
        '<div class="ice-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
          '<div class="space-y-1">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="text-xs font-mono font-bold text-[#ee1522]">' + esc(tkt.id) + '</span>' +
              '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ' + (isDone ? 'badge-success' : 'badge-active') + '">' + esc(tkt.status) + '</span>' +
              '<span class="text-[11px] text-slate-500">(' + esc(tkt.distributionMode) + ')</span>' +
            '</div>' +
            '<h3 class="text-base font-extrabold text-slate-900">' + esc(tkt.submissionTitle) + '</h3>' +
            '<div class="text-xs text-slate-600">Kategori: ' + esc(tkt.category) + ' • Sertifikat: ' + esc(tkt.certificateId) + '</div>' +
          '</div>' +
          '<button type="button" data-open-rev="' + esc(tkt.id) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary shrink-0">' + (isDone ? 'Lihat Hasil Peninjauan' : 'Periksa Laporan →') + '</button>' +
        '</div>'
      );
    }).join('') : '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada tiket laporan publik yang ditugaskan.</div>';

    return '<div class="space-y-4">' + rows + '</div>';
  }

  function renderRevWorkspace(state) {
    var esc = window.ICEApp.Layout.esc;
    var tkt = (state.tickets || []).find(function (x) { return x.id === state.selectedTicketId; }) || (state.tickets || [])[0];
    if (!tkt) return '<div class="ice-card p-6 text-sm text-slate-500">Tiket laporan tidak ditemukan.</div>';

    var sub = state.submissions.find(function (s) { return s.id === tkt.submissionId; });
    var canSubmit = tkt.status === 'Tiket Masuk' || tkt.status === 'Dalam Peninjauan';

    return (
      '<div class="space-y-5">' +
        '<button type="button" data-nav-page="rev-tickets" class="text-xs font-semibold text-slate-600 hover:text-[#ee1522]">← Kembali ke Daftar Tiket</button>' +

        '<div class="ice-card p-5 border-l-4 border-l-orange-500">' +
          '<div class="text-xs font-mono font-bold text-orange-700">' + esc(tkt.id) + ' • Sertifikat: ' + esc(tkt.certificateId) + '</div>' +
          '<h2 class="text-lg font-extrabold text-slate-900 mt-0.5">' + esc(tkt.submissionTitle) + '</h2>' +
          '<p class="text-xs text-slate-600 mt-1">Tim Peninjau bertugas memeriksa 4 sisi objek, lalu memberikan <strong>Temuan & Rekomendasi</strong> kepada Super Admin.</p>' +
        '</div>' +

        '<!-- 4-Sided Examination Grid -->' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
          '<div class="ice-card p-4 space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-[#ee1522]">1. Isi Laporan Publik</div>' +
            '<div class="text-xs text-slate-700"><strong>Kategori:</strong> ' + esc(tkt.category) + '</div>' +
            '<p class="text-xs text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200">' + esc(tkt.description) + '</p>' +
          '</div>' +
          '<div class="ice-card p-4 space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-[#ee1522]">2. Bukti / Dokumen Pelapor</div>' +
            '<div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">' +
              '<span>📎 ' + esc(tkt.evidenceName || 'bukti_pelapor.pdf') + '</span>' +
              '<span class="px-2 py-0.5 rounded bg-slate-200 text-[10px] font-bold">Lampiran Tersedia</span>' +
            '</div>' +
            '<div class="text-[11px] text-red-700 font-semibold">🔒 Identitas pelapor bersifat rahasia dan tidak boleh dibocorkan ke pemilik Course.</div>' +
          '</div>' +
          '<div class="ice-card p-4 space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-[#ee1522]">3. Data Hasil Kurasi Historis</div>' +
            '<div class="text-xs text-slate-700">Versi Rubrik: <strong>' + esc(sub ? sub.rubricVersion : 'v1.0') + '</strong> • Versi Course saat Kurasi: <strong>' + esc(sub ? sub.courseVersion : 'v1.0') + '</strong></div>' +
            '<div class="text-xs text-slate-600">Status Kurasi: Lulus dengan pemenuhan 100% kriteria wajib pada saat tanggal kelulusan.</div>' +
          '</div>' +
          '<div class="ice-card p-4 space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-[#ee1522]">4. Kondisi Course / LMS Terkini</div>' +
            '<div class="text-xs text-slate-700"><strong>URL LMS:</strong> ' + esc(sub ? sub.lmsUrl : '-') + '</div>' +
            '<div class="text-xs text-slate-700"><strong>Akses Uji:</strong> ' + esc(sub ? (sub.lmsUser + ' / ' + sub.lmsPass) : '-') + '</div>' +
          '</div>' +
        '</div>' +

        '<!-- Findings & Recommendation Form -->' +
        '<div class="ice-card p-5 space-y-4">' +
          '<h3 class="text-sm font-bold text-slate-900">Susun Temuan & Rekomendasi untuk Super Admin</h3>' +
          (canSubmit
            ? '<form id="form-rev-submit" data-ticket-id="' + esc(tkt.id) + '" class="space-y-3">' +
                '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Uraian Temuan Pemeriksaan *</label><textarea id="rev-findings" required rows="3" class="ice-input" placeholder="Jelaskan perbandingan laporan dengan kondisi LMS sebenarnya...">Hasil pengecekan langsung ke LMS menunjukkan Modul 3 dan tautan asesmen proyek akhir memang sedang tidak dapat diakses / hilang.</textarea></div>' +
                '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Rekomendasi kepada Super Admin *</label>' +
                  '<select id="rev-recommendation" class="ice-input">' +
                    '<option value="Sertifikat Tidak Berlaku">Rekomendasikan Sertifikat Tidak Berlaku (Cabut Sementara sampai Kurasi Ulang)</option>' +
                    '<option value="Sertifikat Tetap Berlaku">Rekomendasikan Sertifikat Tetap Berlaku (Laporan Tidak Terbukti)</option>' +
                  '</select>' +
                '</div>' +
                '<button type="submit" class="px-5 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Kirim Temuan & Rekomendasi ke Super Admin →</button>' +
              '</form>'
            : '<div class="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs space-y-1">' +
                '<div><strong>Temuan Terkirim:</strong> ' + esc(tkt.findings) + '</div>' +
                '<div><strong>Rekomendasi:</strong> ' + esc(tkt.recommendation) + '</div>' +
                '<div><strong>Status Tiket:</strong> ' + esc(tkt.status) + '</div>' +
              '</div>') +
        '</div>' +
      '</div>'
    );
  }

  function renderLdrDashboard(state) {
    var totalSubs = state.submissions.length;
    var activeCerts = state.submissions.filter(function (s) { return s.status === 'Sertifikat Berlaku'; }).length;
    var revokedCerts = state.submissions.filter(function (s) { return s.status === 'Sertifikat Tidak Berlaku'; }).length;
    var revenue = (state.invoices || []).filter(function (i) { return i.status === 'Lunas'; }).reduce(function (a, b) { return a + b.total; }, 0);

    return (
      '<div class="space-y-5">' +
        '<div class="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center justify-between">' +
          '<div><strong>👁️ Mode Akses Pimpinan (Read-Only):</strong> Anda memiliki visibilitas penuh terhadap seluruh data operasional, keuangan, sertifikat, dan audit trail tanpa hak mengubah data.</div>' +
        '</div>' +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Total Pengajuan Masuk</div><div class="text-2xl font-extrabold text-slate-900 mt-1">' + totalSubs + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Sertifikat Berlaku</div><div class="text-2xl font-extrabold text-emerald-700 mt-1">' + activeCerts + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Sertifikat Dicabut</div><div class="text-2xl font-extrabold text-[#ee1522] mt-1">' + revokedCerts + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Total Pemasukan Terkonfirmasi</div><div class="text-xl font-extrabold text-slate-900 mt-1">' + formatRp(revenue) + '</div></div>' +
        '</div>' +
        renderLdrMonitor(state, true) +
      '</div>'
    );
  }

  function renderLdrMonitor(state, embedded) {
    var esc = window.ICEApp.Layout.esc;
    var subRows = state.submissions.map(function (s) {
      var sm = window.ICEApp.STATUS_META[s.status] || { cls: 'badge-neutral' };
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2.5 px-3 font-mono text-slate-500">' + esc(s.id) + '</td>' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(s.title) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(s.ownerName) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(s.serviceType) + ' (' + esc(s.learningMode) + ')</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + sm.cls + '">' + esc(s.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-4">' +
        (!embedded ? '<div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"><strong>👁️ Mode Read-Only Pimpinan:</strong> Seluruh data hanya dapat dilihat.</div>' : '') +
        '<div class="ice-card p-5 overflow-x-auto">' +
          '<h3 class="text-sm font-bold text-slate-900 mb-3">Seluruh Data Pengajuan & Status Kurasi</h3>' +
          '<table class="w-full text-left border-collapse">' +
            '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">ID</th><th class="py-2 px-3">Judul</th><th class="py-2 px-3">Pemilik</th><th class="py-2 px-3">Layanan</th><th class="py-2 px-3">Status</th></tr></thead>' +
            '<tbody>' + subRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderRevTickets = renderRevTickets;
  window.ICEApp.Pages.renderRevWorkspace = renderRevWorkspace;
  window.ICEApp.Pages.renderLdrDashboard = renderLdrDashboard;
  window.ICEApp.Pages.renderLdrMonitor = function (s) { return renderLdrMonitor(s, false); };
  window.ICEApp.Pages.renderLdrAudit = function (s) {
    return '<div class="space-y-4"><div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"><strong>👁️ Mode Read-Only Pimpinan:</strong> Akses lihat penuh seluruh Audit Trail sistem.</div>' + window.ICEApp.AdminCtrl.renderAuditView(s, false) + '</div>';
  };
})();

