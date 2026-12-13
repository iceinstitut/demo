window.ICEApp = window.ICEApp || {};

(function () {
  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function renderFinDashboard(state) {
    var esc = window.ICEApp.Layout.esc;
    var paidInvoices = (state.invoices || []).filter(function (i) { return i.status === 'Lunas'; });
    var pendingInvoices = (state.invoices || []).filter(function (i) { return i.status !== 'Lunas'; });
    var revenue = paidInvoices.reduce(function (a, b) { return a + b.total; }, 0);
    var pendingAmt = pendingInvoices.reduce(function (a, b) { return a + b.total; }, 0);
    var waitingHonor = (state.skList || []).filter(function (s) { return s.status === 'Diajukan Kurator'; });
    var paidHonor = (state.skList || []).filter(function (s) { return s.status === 'Sudah Dibayar'; }).reduce(function (a, b) { return a + b.amount; }, 0);

    return (
      '<div class="space-y-5">' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Total Pemasukan Lunas</div><div class="text-xl font-extrabold text-emerald-700 mt-1">' + formatRp(revenue) + '</div><div class="text-[11px] text-slate-400 mt-1">' + paidInvoices.length + ' transaksi terkonfirmasi otomatis</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Tagihan Menunggu Bayar</div><div class="text-xl font-extrabold text-amber-600 mt-1">' + formatRp(pendingAmt) + '</div><div class="text-[11px] text-slate-400 mt-1">' + pendingInvoices.length + ' invoice aktif</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Honor Kurator Perlu Persetujuan</div><div class="text-xl font-extrabold text-[#ee1522] mt-1">' + waitingHonor.length + ' Permohonan</div><button data-nav-page="fin-honor" class="text-[11px] font-bold text-[#ee1522] mt-1 hover:underline">Proses Persetujuan →</button></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Total Honor Kurator Dibayar</div><div class="text-xl font-extrabold text-slate-900 mt-1">' + formatRp(paidHonor) + '</div></div>' +
        '</div>' +
        '<div class="ice-card p-5 text-xs text-slate-700">' +
          '<strong>Catatan Proses Bisnis (Bag. 4.4):</strong> Pemeriksaan pembayaran pelanggan dikonfirmasi secara otomatis oleh sistem. Tim Keuangan berfokus pada penetapan nilai tarif, pemantauan transaksi, persetujuan honor kurator berbasis SK, dan pelaporan keuangan.' +
        '</div>' +
      '</div>'
    );
  }

  function renderFinTarif(state) {
    var esc = window.ICEApp.Layout.esc;
    var t = state.tarif;
    return (
      '<div class="ice-card p-6 max-w-3xl space-y-5">' +
        '<div>' +
          '<h2 class="text-base font-extrabold text-slate-900">Pengaturan Nilai Tarif, Pajak, & Honor Kurator</h2>' +
          '<p class="text-xs text-slate-500 mt-0.5">Nilai yang diubah di sini langsung berlaku pada kalkulasi checkout pengajuan baru.</p>' +
        '</div>' +
        '<form id="form-fin-tarif" class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Harga Pokok Course (Rp)</label><input id="ft-course" type="number" required class="ice-input" value="' + esc(t.courseBase) + '"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Tarif Dasar Program Mikrokredensial (Rp)</label><input id="ft-micro" type="number" required class="ice-input" value="' + esc(t.microBase) + '"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Biaya per Course dalam Program (Rp)</label><input id="ft-percourse" type="number" required class="ice-input" value="' + esc(t.perCourseInMicro) + '"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Biaya Platform (Rp)</label><input id="ft-platform" type="number" required class="ice-input" value="' + esc(t.platformFee) + '"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Biaya Sertifikat (Rp)</label><input id="ft-cert" type="number" required class="ice-input" value="' + esc(t.certificateFee) + '"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Persentase PPN (%)</label><input id="ft-ppn" type="number" step="0.5" required class="ice-input" value="' + Math.round((t.ppnRate || 0.11) * 100) + '"></div>' +
          '<div class="sm:col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Standar Honor Jasa per Kurator per Penugasan (Rp)</label><input id="ft-curfee" type="number" required class="ice-input" value="' + esc(t.curatorFeePerAssignment) + '"></div>' +
          '<div class="sm:col-span-2 pt-2"><button type="submit" class="px-5 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Simpan Nilai Tarif & Pajak</button></div>' +
        '</form>' +
      '</div>'
    );
  }

  function renderFinTransactions(state) {
    var esc = window.ICEApp.Layout.esc;
    var rows = (state.invoices || []).map(function (inv) {
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2.5 px-3 font-mono font-bold text-slate-700">' + esc(inv.id) + '</td>' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(inv.submissionTitle) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(inv.serviceType) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(inv.method || '-') + '</td>' +
          '<td class="py-2.5 px-3 font-bold text-slate-900">' + formatRp(inv.total) + '</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (inv.status === 'Lunas' ? 'badge-success' : 'badge-warn') + '">' + esc(inv.status) + '</span></td>' +
          '<td class="py-2.5 px-3 text-slate-500">' + esc(inv.paidAt || inv.expiresAt) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="ice-card p-5 space-y-4 overflow-x-auto">' +
        '<h2 class="text-base font-extrabold text-slate-900">Pemantauan Transaksi Pembayaran Pelanggan</h2>' +
        '<table class="w-full text-left border-collapse">' +
          '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Invoice</th><th class="py-2 px-3">Pengajuan</th><th class="py-2 px-3">Layanan</th><th class="py-2 px-3">Metode</th><th class="py-2 px-3">Total (+PPN)</th><th class="py-2 px-3">Status</th><th class="py-2 px-3">Waktu Bayar / Batas</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>'
    );
  }

  function renderFinHonor(state) {
    var esc = window.ICEApp.Layout.esc;
    var skList = state.skList || [];
    var revenue = (state.invoices || []).filter(function (i) { return i.status === 'Lunas'; }).reduce(function (a, b) { return a + b.total; }, 0);
    var honorPaid = skList.filter(function (s) { return s.status === 'Sudah Dibayar'; }).reduce(function (a, b) { return a + b.amount; }, 0);

    var rows = skList.map(function (sk) {
      var cls = sk.status === 'Sudah Dibayar' ? 'badge-success' : (sk.status === 'Diajukan Kurator' ? 'badge-warn' : 'badge-neutral');
      return (
        '<tr class="border-t border-slate-100 text-xs">' +
          '<td class="py-2.5 px-3 font-mono font-bold text-[#ee1522]">' + esc(sk.id) + '</td>' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(sk.curatorName) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(sk.submissionTitle) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + esc(sk.bankAccount) + '</td>' +
          '<td class="py-2.5 px-3 font-bold text-slate-900">' + formatRp(sk.amount) + '</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + cls + '">' + esc(sk.status) + '</span></td>' +
          '<td class="py-2.5 px-3 text-right">' +
            (sk.status === 'Diajukan Kurator'
              ? '<button type="button" data-approve-honor="' + esc(sk.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-bold btn-ice-primary">Setujui & Bayar</button>'
              : (sk.status === 'Sudah Dibayar' ? '<span class="text-emerald-700 font-semibold">Dibayar ' + esc(sk.paidAt) + '</span>' : '<span class="text-slate-400">Menunggu klaim kurator</span>')) +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-5 overflow-x-auto space-y-3">' +
          '<h2 class="text-base font-extrabold text-slate-900">Persetujuan Pembayaran Jasa Kurator (Berbasis SK)</h2>' +
          '<table class="w-full text-left border-collapse">' +
            '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">No. SK</th><th class="py-2 px-3">Kurator</th><th class="py-2 px-3">Pengajuan</th><th class="py-2 px-3">Rekening</th><th class="py-2 px-3">Honor</th><th class="py-2 px-3">Status</th><th class="py-2 px-3 text-right">Aksi</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +

        '<div class="ice-card p-5 flex flex-wrap items-center justify-between gap-4">' +
          '<div class="space-y-1 text-xs">' +
            '<h3 class="text-sm font-bold text-slate-900">Ringkasan Laporan Keuangan (Placeholder Format)</h3>' +
            '<div>Total Pemasukan Pelanggan Lunas: <strong>' + formatRp(revenue) + '</strong> • Total Beban Honor Kurator Dibayar: <strong>' + formatRp(honorPaid) + '</strong> • Selisih Bersih: <strong class="text-emerald-700">' + formatRp(revenue - honorPaid) + '</strong></div>' +
          '</div>' +
          '<button type="button" id="btn-fin-export" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-outline">Unduh Laporan Keuangan (CSV Demo)</button>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderFinDashboard = renderFinDashboard;
  window.ICEApp.Pages.renderFinTarif = renderFinTarif;
  window.ICEApp.Pages.renderFinTransactions = renderFinTransactions;
  window.ICEApp.Pages.renderFinHonor = renderFinHonor;
  window.ICEApp.Pages.renderFinAudit = function (s) { return window.ICEApp.AdminCtrl.renderAuditView(s, true); };
})();

