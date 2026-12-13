window.ICEApp = window.ICEApp || {};

(function () {
  var auditFilter = '';

  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function renderAdmDashboard(state) {
    var esc = window.ICEApp.Layout.esc;
    var needManual = state.submissions.filter(function (s) { return s.status === 'Menunggu Penugasan Kurator'; }).length;
    var reconOverdue = state.submissions.filter(function (s) { return s.status === 'Rekonsiliasi Melewati Batas'; }).length;
    var pendingUsers = state.users.filter(function (u) { return u.role === 'PENDING_INTERNAL'; }).length;
    var openTickets = (state.tickets || []).filter(function (t) { return t.status.indexOf('Selesai') !== 0; }).length;

    var verRows = (state.rubricVersions || []).map(function (v) {
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2 px-3 font-mono font-bold text-[#ee1522]">' + esc(v.version) + '</td>' +
          '<td class="py-2 px-3 text-slate-600">' + esc(v.releaseDate) + '</td>' +
          '<td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (v.status === 'Aktif' ? 'badge-success' : 'badge-neutral') + '">' + esc(v.status) + '</span></td>' +
          '<td class="py-2 px-3 text-slate-700">' + esc(v.notes) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">' +
          '<div class="ice-card p-4 border-l-4 border-l-amber-500"><div class="text-xs text-slate-500">Butuh Penugasan Kurator</div><div class="text-2xl font-extrabold text-amber-600 mt-1">' + needManual + '</div><button data-nav-page="adm-assign" class="text-[11px] font-bold text-[#ee1522] mt-2 hover:underline">Tugaskan Sekarang →</button></div>' +
          '<div class="ice-card p-4 border-l-4 border-l-[#ee1522]"><div class="text-xs text-slate-500">Rekonsiliasi &gt; 2 Hari</div><div class="text-2xl font-extrabold text-[#ee1522] mt-1">' + reconOverdue + '</div><button data-nav-page="adm-assign" class="text-[11px] font-bold text-[#ee1522] mt-2 hover:underline">Ambil Tindakan →</button></div>' +
          '<div class="ice-card p-4 border-l-4 border-l-orange-500"><div class="text-xs text-slate-500">Tiket Laporan Terbuka</div><div class="text-2xl font-extrabold text-orange-600 mt-1">' + openTickets + '</div><button data-nav-page="adm-tickets" class="text-[11px] font-bold text-[#ee1522] mt-2 hover:underline">Kelola Tiket →</button></div>' +
          '<div class="ice-card p-4 border-l-4 border-l-sky-500"><div class="text-xs text-slate-500">Pendaftar Internal Pending</div><div class="text-2xl font-extrabold text-sky-700 mt-1">' + pendingUsers + '</div><button data-nav-page="adm-users" class="text-[11px] font-bold text-[#ee1522] mt-2 hover:underline">Setujui Role →</button></div>' +
        '</div>' +

        '<div class="ice-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
            '<div>' +
              '<h3 class="text-sm font-bold text-slate-900">Versioning Komponen Kurasi (Bag. 23.2)</h3>' +
              '<p class="text-xs text-slate-500">Pembaruan versi rubrik tidak mengubah hasil dan sertifikat historis yang sudah terbit.</p>' +
            '</div>' +
          '</div>' +
          '<form id="form-publish-rubric-ver" class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">' +
            '<input id="adm-rub-ver" required class="ice-input text-xs" placeholder="Versi baru (mis. v1.1)">' +
            '<input id="adm-rub-note" required class="ice-input text-xs sm:col-span-2" placeholder="Catatan perubahan komponen/kriteria...">' +
            '<button type="submit" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Terbitkan Versi Rubrik</button>' +
          '</form>' +
          '<div class="overflow-x-auto border border-slate-200 rounded-lg">' +
            '<table class="w-full text-left border-collapse">' +
              '<thead><tr class="text-[11px] uppercase text-slate-500 bg-slate-50"><th class="py-2 px-3">Versi</th><th class="py-2 px-3">Tanggal</th><th class="py-2 px-3">Status</th><th class="py-2 px-3">Keterangan</th></tr></thead>' +
              '<tbody>' + verRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAdmTarif(state) {
    var esc = window.ICEApp.Layout.esc;
    var t = state.tarif;

    var flexRows = (t.flexibleComponents || []).map(function (fc) {
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(fc.name) + '</td>' +
          '<td class="py-2.5 px-3 font-bold text-slate-800">' + formatRp(fc.amount) + '</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (fc.active ? 'badge-success' : 'badge-neutral') + '">' + (fc.active ? 'Aktif' : 'Nonaktif') + '</span></td>' +
          '<td class="py-2.5 px-3 text-right"><button type="button" data-toggle-flex="' + esc(fc.id) + '" class="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold hover:border-[#ee1522]">' + (fc.active ? 'Nonaktifkan' : 'Aktifkan') + '</button></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-5 space-y-3 border-l-4 border-l-[#ee1522]">' +
          '<h2 class="text-base font-extrabold text-slate-900">Pengaturan Kuota Revisi / Kurasi Ulang Gratis</h2>' +
          '<p class="text-xs text-slate-600">Sesuai keputusan manajemen, Super Admin mengatur batas berapa kali pelanggan boleh melakukan kurasi ulang secara gratis setelah berstatus Belum Lulus sebelum dikenakan tagihan ulang.</p>' +
          '<form id="form-adm-quota" class="flex flex-wrap items-end gap-3">' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Kuota Revisi Gratis (Default: 1)</label>' +
              '<input id="adm-free-quota" type="number" min="0" max="10" required class="ice-input !w-40" value="' + esc(t.freeRevisionQuota) + '">' +
            '</div>' +
            '<button type="submit" class="px-4 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Simpan Kuota Revisi</button>' +
          '</form>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
          '<div class="lg:col-span-5 ice-card p-5 space-y-3">' +
            '<h3 class="text-sm font-bold text-slate-900">Tambah Komponen Tarif Fleksibel</h3>' +
            '<p class="text-xs text-slate-500">Super Admin dapat menambah komponen biaya fleksibel yang otomatis masuk ke rincian tagihan checkout pelanggan.</p>' +
            '<form id="form-adm-add-flex" class="space-y-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Komponen Biaya *</label><input id="adm-flex-name" required class="ice-input" placeholder="cth. Biaya Penguji Teknis Khusus"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp) *</label><input id="adm-flex-amt" type="number" min="0" required class="ice-input" placeholder="150000"></div>' +
              '<button type="submit" class="w-full py-2.5 rounded-lg text-xs font-bold btn-ice-primary">+ Tambah Komponen Fleksibel</button>' +
            '</form>' +
          '</div>' +
          '<div class="lg:col-span-7 ice-card p-5">' +
            '<h3 class="text-sm font-bold text-slate-900 mb-3">Daftar Komponen Tarif Fleksibel</h3>' +
            '<div class="overflow-x-auto">' +
              '<table class="w-full text-left border-collapse">' +
                '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Komponen</th><th class="py-2 px-3">Nominal</th><th class="py-2 px-3">Status</th><th class="py-2 px-3 text-right">Aksi</th></tr></thead>' +
                '<tbody>' + flexRows + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAdmAssign(state) {
    var esc = window.ICEApp.Layout.esc;
    var allCurators = state.users.filter(function (u) { return u.role === 'TIM_KURASI'; });
    var activeCurators = allCurators.filter(function (u) { return u.status === 'Aktif'; });
    var curOptions = activeCurators.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' (' + esc((c.bidangIlmu || []).join(', ')) + ')</option>';
    }).join('');

    var manualQueue = state.submissions.filter(function (s) { return s.status === 'Menunggu Penugasan Kurator'; });
    var manualHtml = manualQueue.length ? manualQueue.map(function (s) {
      return (
        '<form class="form-manual-assign p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3" data-sub-id="' + esc(s.id) + '">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><span class="text-xs font-mono text-slate-500">' + esc(s.id) + '</span><h4 class="text-sm font-extrabold text-slate-900">' + esc(s.title) + '</h4><div class="text-xs text-slate-600">Bidang: <strong>' + esc(s.bidangIlmu) + '</strong></div></div>' +
            '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold badge-warn">Butuh Penugasan Manual</span>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">' +
            '<div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Kurator 1 *</label><select class="ice-input man-cur1 text-xs">' + curOptions + '</select></div>' +
            '<div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Kurator 2 *</label><select class="ice-input man-cur2 text-xs">' + curOptions + '</select></div>' +
            '<button type="submit" class="px-4 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Tugaskan 2 Kurator →</button>' +
          '</div>' +
        '</form>'
      );
    }).join('') : '<div class="text-xs text-slate-500 p-4 border border-dashed border-slate-200 rounded-lg text-center">Tidak ada pengajuan menunggu penugasan manual.</div>';

    var overdueSubs = state.submissions.filter(function (s) {
      return s.status === 'Rekonsiliasi Melewati Batas' || s.status === 'Tahap Rekonsiliasi';
    });
    var overdueHtml = overdueSubs.length ? overdueSubs.map(function (s) {
      var isOverdue = s.status === 'Rekonsiliasi Melewati Batas';
      return (
        '<div class="p-4 rounded-xl border ' + (isOverdue ? 'border-red-300 bg-red-50/50' : 'border-orange-200 bg-orange-50/40') + ' space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><span class="text-xs font-mono text-slate-500">' + esc(s.id) + '</span><h4 class="text-sm font-extrabold text-slate-900">' + esc(s.title) + '</h4></div>' +
            '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ' + (isOverdue ? 'badge-danger' : 'badge-orange') + '">' + esc(s.status) + '</span>' +
          '</div>' +
          (isOverdue
            ? '<div class="flex flex-wrap gap-2">' +
                '<button type="button" data-adm-recon="' + esc(s.id) + '" data-action="extend" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white">1. Perpanjang Batas Waktu (+2 Hari)</button>' +
                '<button type="button" data-adm-recon="' + esc(s.id) + '" data-action="replace" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white">2. Ganti Kurator</button>' +
                '<button type="button" data-adm-recon="' + esc(s.id) + '" data-action="force_pass" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white">3A. Tetapkan Lulus</button>' +
                '<button type="button" data-adm-recon="' + esc(s.id) + '" data-action="force_fail" class="px-3 py-1.5 rounded-lg text-xs font-bold btn-ice-primary">3B. Tetapkan Belum Lulus</button>' +
              '</div>'
            : '<div class="flex items-center justify-between text-xs"><span class="text-slate-600">Masih dalam batas waktu rekonsiliasi 2 hari.</span><button type="button" data-sim-overdue="' + esc(s.id) + '" class="px-3 py-1.5 rounded-lg font-bold border border-red-300 text-red-700 hover:bg-red-50">Simulasikan Lewat 2 Hari</button></div>') +
        '</div>'
      );
    }).join('') : '<div class="text-xs text-slate-500 p-4 border border-dashed border-slate-200 rounded-lg text-center">Tidak ada rekonsiliasi aktif atau melewati batas.</div>';

    var activeCurations = state.submissions.filter(function (s) { return s.status === 'Sedang Dikurasi'; });
    var replaceHtml = activeCurations.length ? activeCurations.map(function (s) {
      var c1 = state.users.find(function (u) { return u.id === (s.curators || [])[0]; });
      var c2 = state.users.find(function (u) { return u.id === (s.curators || [])[1]; });
      return (
        '<form class="form-replace-curator p-4 rounded-xl border border-slate-200 bg-white space-y-2.5" data-sub-id="' + esc(s.id) + '">' +
          '<div class="text-sm font-bold text-slate-900">' + esc(s.title) + ' <span class="text-xs font-mono text-slate-400">(' + esc(s.id) + ')</span></div>' +
          '<div class="text-xs text-slate-600">Kurator 1: <strong>' + esc(c1 ? c1.name : '-') + '</strong> | Kurator 2: <strong>' + esc(c2 ? c2.name : '-') + '</strong></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">' +
            '<div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Slot Terlambat (&gt;3 Hari)</label><select class="ice-input rep-slot text-xs"><option value="1">Kurator 1 (' + esc(c1 ? c1.name : '-') + ')</option><option value="2">Kurator 2 (' + esc(c2 ? c2.name : '-') + ')</option></select></div>' +
            '<div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Kurator Pengganti</label><select class="ice-input rep-new text-xs">' + curOptions + '</select></div>' +
            '<button type="submit" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white">Ganti Kurator (Reset dari Awal)</button>' +
          '</div>' +
        '</form>'
      );
    }).join('') : '<div class="text-xs text-slate-500 p-4 border border-dashed border-slate-200 rounded-lg text-center">Tidak ada kurasi berjalan.</div>';

    var curStatusRows = allCurators.map(function (c) {
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2 px-3 font-semibold text-slate-900">' + esc(c.name) + '</td>' +
          '<td class="py-2 px-3 text-slate-600">' + esc((c.bidangIlmu || []).join(', ')) + '</td>' +
          '<td class="py-2 px-3 text-center font-bold">' + (c.missedCount || 0) + ' / 3</td>' +
          '<td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (c.status === 'Blacklist' ? 'badge-danger' : 'badge-success') + '">' + esc(c.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-5 space-y-3"><h3 class="text-sm font-bold text-slate-900">1. Penugasan Kurator Manual (Saat Sistem Tidak Menemukan 2 Kurator)</h3>' + manualHtml + '</div>' +
        '<div class="ice-card p-5 space-y-3"><h3 class="text-sm font-bold text-slate-900">2. Eskalasi Rekonsiliasi Melewati Batas (&gt; 2 Hari)</h3>' + overdueHtml + '</div>' +
        '<div class="ice-card p-5 space-y-3"><h3 class="text-sm font-bold text-slate-900">3. Penggantian Kurator Tidak Menyelesaikan Tugas (&gt; 3 Hari)</h3><p class="text-xs text-slate-500">Kurator pengganti memulai dari awal secara blind. Kurator lama tidak mendapat SK dan hitungan kegagalannya bertambah (3x = Blacklist).</p>' + replaceHtml + '</div>' +
        '<div class="ice-card p-5 overflow-x-auto"><h3 class="text-sm font-bold text-slate-900 mb-3">Monitoring Status & Blacklist Kurator</h3><table class="w-full text-left border-collapse"><thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Nama Kurator</th><th class="py-2 px-3">Bidang Ilmu</th><th class="py-2 px-3 text-center">Gagal Selesai</th><th class="py-2 px-3">Status</th></tr></thead><tbody>' + curStatusRows + '</tbody></table></div>' +
      '</div>'
    );
  }

  function renderAdmPublicDocs(state) {
    var esc = window.ICEApp.Layout.esc;
    var skRows = (state.skList || []).map(function (sk) {
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2 px-3 font-mono font-bold text-[#ee1522]">' + esc(sk.id) + '</td>' +
          '<td class="py-2 px-3 font-semibold text-slate-900">' + esc(sk.curatorName) + '</td>' +
          '<td class="py-2 px-3 text-slate-600">' + esc(sk.submissionTitle) + '</td>' +
          '<td class="py-2 px-3 font-bold">' + formatRp(sk.amount) + '</td>' +
          '<td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-info">' + esc(sk.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    var certSubs = state.submissions.filter(function (s) { return s.status === 'Sertifikat Berlaku' || s.status === 'Sertifikat Tidak Berlaku'; });
    var docsHtml = certSubs.map(function (s) {
      var docs = (state.publicDocs || {})[s.id] || [
        { id: 'DOC-1', name: 'RPS / Course Outline', type: 'PDF', isPublic: true },
        { id: 'DOC-2', name: 'Daftar Materi & Asesmen', type: 'PDF', isPublic: false },
        { id: 'DOC-3', name: 'Kredensial Akses LMS', type: 'Rahasia', isPublic: false }
      ];
      var items = docs.map(function (d) {
        return (
          '<label class="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-slate-200 bg-white text-xs cursor-pointer hover:bg-slate-50">' +
            '<div><strong>' + esc(d.name) + '</strong> <span class="text-slate-400">(' + esc(d.type) + ')</span></div>' +
            '<input type="checkbox" data-toggle-pubdoc="' + esc(s.id) + '" data-doc-id="' + esc(d.id) + '" ' + (d.isPublic ? 'checked' : '') + ' class="accent-[#ee1522]">' +
          '</label>'
        );
      }).join('');
      return '<div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2"><div class="text-sm font-bold text-slate-900">' + esc(s.title) + ' <span class="text-xs font-mono text-slate-500">(' + esc(s.certificateId || s.id) + ')</span></div><div class="space-y-1.5">' + items + '</div></div>';
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-5 space-y-3">' +
          '<h3 class="text-sm font-bold text-slate-900">Penetapan Dokumen yang Boleh Ditampilkan Secara Publik</h3>' +
          '<p class="text-xs text-slate-500">Super Admin menentukan dokumen mana saja yang dapat diakses pemegang Akun Publik pada halaman verifikasi sertifikat.</p>' +
          '<div class="space-y-3">' + docsHtml + '</div>' +
        '</div>' +
        '<div class="ice-card p-5 overflow-x-auto">' +
          '<h3 class="text-sm font-bold text-slate-900 mb-3">Daftar Seluruh SK Kurator Terbit (' + (state.skList || []).length + ')</h3>' +
          '<table class="w-full text-left border-collapse"><thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">No. SK</th><th class="py-2 px-3">Kurator</th><th class="py-2 px-3">Objek Kurasi</th><th class="py-2 px-3">Honor</th><th class="py-2 px-3">Status</th></tr></thead><tbody>' + skRows + '</tbody></table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAdmTickets(state) {
    var esc = window.ICEApp.Layout.esc;
    var reviewers = state.users.filter(function (u) { return u.role === 'TIM_PENINJAU'; });
    var revOpts = reviewers.map(function (r) {
      return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>';
    }).join('');

    var tktCards = (state.tickets || []).length ? state.tickets.map(function (tkt) {
      var isClosed = tkt.status.indexOf('Selesai') === 0;
      var readyForDecision = tkt.status === 'Menunggu Keputusan Super Admin';

      return (
        '<div class="ice-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">' +
            '<div>' +
              '<div class="text-xs font-mono font-bold text-[#ee1522]">' + esc(tkt.id) + ' • Sertifikat: ' + esc(tkt.certificateId) + ' • ' + esc(tkt.createdAt) + '</div>' +
              '<h3 class="text-base font-extrabold text-slate-900 mt-0.5">' + esc(tkt.submissionTitle) + '</h3>' +
              '<div class="text-xs text-slate-500 mt-0.5">Distribusi: <strong>' + esc(tkt.distributionMode) + '</strong> • Peninjau: <strong>' + esc(tkt.reviewerName || 'Belum ditunjuk') + '</strong></div>' +
            '</div>' +
            '<span class="px-3 py-1 rounded-full text-xs font-bold ' + (isClosed ? 'badge-neutral' : (readyForDecision ? 'badge-warn' : 'badge-active')) + '">' + esc(tkt.status) + '</span>' +
          '</div>' +
          '<div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">' +
            '<div class="text-red-700 font-bold">🔒 Pelapor (Dilindungi, Tidak Dibocorkan ke Pemilik): ' + esc(tkt.reporterName) + ' (' + esc(tkt.reporterEmail) + ')</div>' +
            '<div class="text-slate-800"><strong>Uraian Laporan:</strong> ' + esc(tkt.description) + '</div>' +
            '<div class="text-slate-500">Bukti Lampiran: ' + esc(tkt.evidenceName || '-') + '</div>' +
          '</div>' +
          (tkt.findings
            ? '<div class="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs space-y-1"><div class="font-bold text-amber-900">Temuan & Rekomendasi Tim Peninjau:</div><div>' + esc(tkt.findings) + '</div><div class="font-bold mt-1">Rekomendasi: ' + esc(tkt.recommendation) + '</div></div>'
            : '') +
          (!isClosed
            ? '<div class="flex flex-wrap items-end justify-between gap-3 pt-2 border-t border-slate-100">' +
                '<form class="form-assign-reviewer flex items-end gap-2" data-ticket-id="' + esc(tkt.id) + '">' +
                  '<div><label class="block text-[11px] font-semibold text-slate-600 mb-1">Tunjuk / Ganti Tim Peninjau Manual</label><select class="ice-input adm-rev-select text-xs">' + revOpts + '</select></div>' +
                  '<button type="submit" class="px-3 py-2 rounded-lg text-xs font-bold btn-ice-outline">Simpan Peninjau</button>' +
                '</form>' +
                (readyForDecision
                  ? '<form class="form-decide-ticket flex flex-wrap items-end gap-2" data-ticket-id="' + esc(tkt.id) + '">' +
                      '<input type="text" class="ice-input adm-tkt-note text-xs !w-64" placeholder="Catatan / alasan keputusan..." required>' +
                      '<button type="submit" data-decision="keep" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white">Sertifikat Tetap Berlaku</button>' +
                      '<button type="submit" data-decision="revoke" class="px-3.5 py-2 rounded-lg text-xs font-bold btn-ice-primary">Nyatakan Tidak Berlaku</button>' +
                    '</form>'
                  : '') +
              '</div>'
            : '<div class="text-xs text-slate-600"><strong>Catatan Keputusan Super Admin:</strong> ' + esc(tkt.adminDecisionNote || '-') + ' (' + esc(tkt.decidedAt || '') + ')</div>') +
        '</div>'
      );
    }).join('') : '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada tiket laporan publik.</div>';

    return '<div class="space-y-4">' + tktCards + '</div>';
  }

  function renderAuditView(state, onlyFinance) {
    var esc = window.ICEApp.Layout.esc;
    var q = auditFilter.trim().toLowerCase();
    var list = (state.auditTrail || []).filter(function (a) {
      if (onlyFinance) {
        var text = (a.actor + ' ' + a.action + ' ' + a.target + ' ' + a.detail).toLowerCase();
        if (text.indexOf('bayar') === -1 && text.indexOf('tarif') === -1 && text.indexOf('sk') === -1 && text.indexOf('keuangan') === -1 && text.indexOf('honor') === -1 && text.indexOf('inv-') === -1) return false;
      }
      if (q && (a.actor + ' ' + a.action + ' ' + a.target + ' ' + a.detail).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var rows = list.map(function (a) {
      return (
        '<tr class="border-t border-slate-100 text-xs hover:bg-slate-50">' +
          '<td class="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">' + esc(a.timestamp) + '</td>' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(a.actor) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-800">' + esc(a.action) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-700">' + esc(a.target) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-500">' + esc(a.detail || '-') + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="ice-card p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '<div><h2 class="text-base font-extrabold text-slate-900">' + (onlyFinance ? 'Audit Trail Keuangan' : 'Audit Trail Menyeluruh') + '</h2><p class="text-xs text-slate-500">Mencatat siapa, aktivitas, objek, tanggal & waktu hingga tingkat menit.</p></div>' +
          '<input id="audit-search" type="text" class="ice-input !w-72 text-xs" placeholder="Cari aktor, aktivitas, atau ID objek..." value="' + esc(auditFilter) + '">' +
        '</div>' +
        '<div class="overflow-x-auto">' +
          '<table class="w-full text-left border-collapse">' +
            '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Waktu</th><th class="py-2 px-3">Pelaku</th><th class="py-2 px-3">Aktivitas</th><th class="py-2 px-3">Objek</th><th class="py-2 px-3">Perubahan / Detail</th></tr></thead>' +
            '<tbody>' + (rows || '<tr><td colspan="5" class="p-6 text-center text-xs text-slate-500">Tidak ada log cocok.</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderAdmDashboard = renderAdmDashboard;
  window.ICEApp.Pages.renderAdmTarif = renderAdmTarif;
  window.ICEApp.Pages.renderAdmAssign = renderAdmAssign;
  window.ICEApp.Pages.renderAdmPublicDocs = renderAdmPublicDocs;
  window.ICEApp.Pages.renderAdmTickets = renderAdmTickets;
  window.ICEApp.Pages.renderAdmAudit = function (s) { return renderAuditView(s, false); };
  window.ICEApp.AdminCtrl = {
    setAuditFilter: function (v) { auditFilter = v; },
    renderAuditView: renderAuditView
  };
})();

