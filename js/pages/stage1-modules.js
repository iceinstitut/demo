window.ICEApp = window.ICEApp || {};

(function () {
  function renderAdmUsers(state) {
    var esc = window.ICEApp.Layout.esc;
    var pending = state.users.filter(function (u) { return u.role === 'PENDING_INTERNAL'; });
    var activeUsers = state.users.filter(function (u) { return u.role !== 'PENDING_INTERNAL'; });
    var bidangOptions = window.ICEApp.BIDANG_ILMU.map(function (b) {
      return '<option value="' + esc(b) + '">' + esc(b) + '</option>';
    }).join('');

    var pendingHtml = pending.length
      ? pending.map(function (u) {
          return (
            '<div class="p-4 rounded-xl border border-amber-200 bg-amber-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
              '<div>' +
                '<div class="text-sm font-bold text-slate-900">' + esc(u.name) + ' <span class="text-xs font-normal text-slate-500">(' + esc(u.email) + ')</span></div>' +
                '<div class="text-xs text-slate-600 mt-0.5">Mengajukan peran: <strong>' + esc(u.requestedRole) + '</strong> • Bidang: ' + esc((u.bidangIlmu || []).join(', ') || '-') + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-2">' +
                '<select id="approve-role-' + esc(u.id) + '" class="ice-input !w-auto text-xs">' +
                  '<option value="TIM_KURASI"' + (u.requestedRole === 'TIM_KURASI' ? ' selected' : '') + '>Tim Kurasi</option>' +
                  '<option value="TIM_KEUANGAN"' + (u.requestedRole === 'TIM_KEUANGAN' ? ' selected' : '') + '>Tim Keuangan</option>' +
                  '<option value="TIM_PENINJAU"' + (u.requestedRole === 'TIM_PENINJAU' ? ' selected' : '') + '>Tim Peninjau</option>' +
                  '<option value="PIMPINAN"' + (u.requestedRole === 'PIMPINAN' ? ' selected' : '') + '>Pimpinan (Read-Only)</option>' +
                '</select>' +
                '<button data-approve-user="' + esc(u.id) + '" class="px-3 py-2 rounded-lg text-xs font-semibold btn-ice-primary whitespace-nowrap">Setujui & Aktifkan</button>' +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="text-xs text-slate-500 p-4 border border-dashed border-slate-200 rounded-lg text-center">Tidak ada pendaftar role internal yang menunggu persetujuan.</div>';

    var invitesHtml = state.invites.map(function (inv) {
      return (
        '<tr class="border-t border-slate-100">' +
          '<td class="py-2.5 px-3 text-xs font-mono font-bold text-[#ee1522]">' + esc(inv.token) + '</td>' +
          '<td class="py-2.5 px-3 text-xs text-slate-800">' + esc(inv.email) + '</td>' +
          '<td class="py-2.5 px-3 text-xs font-semibold text-slate-700">' + esc(inv.targetRole) + '</td>' +
          '<td class="py-2.5 px-3 text-xs text-slate-600">' + esc(inv.bidangIlmu || '-') + '</td>' +
          '<td class="py-2.5 px-3 text-xs">' +
            (inv.used ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold badge-neutral">Sudah Dipakai</span>' : '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold badge-success">Aktif</span>') +
          '</td>' +
        '</tr>'
      );
    }).join('');

    var usersHtml = activeUsers.map(function (u) {
      var roleCfg = window.ICEApp.ROLE_CONFIG[u.role];
      return (
        '<tr class="border-t border-slate-100 hover:bg-slate-50">' +
          '<td class="py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-900">' + esc(u.name) + '</td>' +
          '<td class="py-2.5 px-3 text-xs text-slate-600">' + esc(u.email) + '</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ' + (roleCfg ? roleCfg.badgeCls : 'badge-neutral') + '">' + esc(roleCfg ? roleCfg.label : u.role) + '</span></td>' +
          '<td class="py-2.5 px-3 text-xs text-slate-600">' + esc(u.institution || (u.bidangIlmu || []).join(', ') || '-') + '</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold badge-success">' + esc(u.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-6">' +
        '<div class="ice-card p-5 space-y-3">' +
          '<div class="flex items-center justify-between">' +
            '<h2 class="text-base font-bold text-slate-900">Antrean Persetujuan Role Internal (Registrasi Mandiri)</h2>' +
            '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fde8e9] text-[#ee1522]">' + pending.length + ' Menunggu</span>' +
          '</div>' +
          '<div class="space-y-2.5">' + pendingHtml + '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
          '<div class="lg:col-span-5 ice-card p-5">' +
            '<h3 class="text-sm font-bold text-slate-900 mb-3">Kirim Undangan (Invite Otomatis)</h3>' +
            '<form id="form-create-invite" class="space-y-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Email Calon Pengguna *</label><input id="adm-inv-email" type="email" required class="ice-input" placeholder="nama@ice.ac.id"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Role Otomatis *</label>' +
                '<select id="adm-inv-role" class="ice-input">' +
                  '<option value="TIM_KURASI">Tim Kurasi</option>' +
                  '<option value="TIM_KEUANGAN">Tim Keuangan</option>' +
                  '<option value="TIM_PENINJAU">Tim Peninjau</option>' +
                  '<option value="PIMPINAN">Pimpinan (Read-Only)</option>' +
                '</select>' +
              '</div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Bidang Ilmu</label><select id="adm-inv-bidang" class="ice-input">' + bidangOptions + '</select></div>' +
              '<button type="submit" class="w-full py-2 rounded-lg text-xs font-semibold btn-ice-primary">Generate Token Undangan</button>' +
            '</form>' +
          '</div>' +
          '<div class="lg:col-span-7 ice-card p-5 overflow-hidden">' +
            '<h3 class="text-sm font-bold text-slate-900 mb-3">Daftar Token Undangan</h3>' +
            '<div class="overflow-x-auto">' +
              '<table class="w-full text-left border-collapse">' +
                '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Token</th><th class="py-2 px-3">Email</th><th class="py-2 px-3">Role</th><th class="py-2 px-3">Bidang</th><th class="py-2 px-3">Status</th></tr></thead>' +
                '<tbody>' + invitesHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ice-card p-5 overflow-hidden">' +
          '<h3 class="text-sm font-bold text-slate-900 mb-3">Daftar Pengguna Aktif (' + activeUsers.length + ')</h3>' +
          '<div class="overflow-x-auto">' +
            '<table class="w-full text-left border-collapse">' +
              '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Nama</th><th class="py-2 px-3">Email</th><th class="py-2 px-3">Peran</th><th class="py-2 px-3">Institusi / Bidang</th><th class="py-2 px-3">Status</th></tr></thead>' +
              '<tbody>' + usersHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderProfile(state) {
    var esc = window.ICEApp.Layout.esc;
    var u = window.ICEApp.Store.getCurrentUser();
    if (!u) {
      return '<div class="ice-card p-6 text-sm text-slate-600">Anda sedang melihat sebagai pengunjung tanpa login. Silakan masuk atau daftar melalui layar Autentikasi.</div>';
    }
    var cfg = window.ICEApp.ROLE_CONFIG[u.role];
    return (
      '<div class="ice-card p-6 max-w-2xl space-y-4">' +
        '<div class="flex items-center gap-4 pb-4 border-b border-slate-200">' +
          '<div class="w-14 h-14 rounded-2xl bg-[#fde8e9] text-[#ee1522] font-extrabold text-xl flex items-center justify-center">' + esc(u.name.charAt(0)) + '</div>' +
          '<div>' +
            '<h2 class="text-lg font-bold text-slate-900">' + esc(u.name) + '</h2>' +
            '<div class="text-xs text-slate-500">' + esc(u.email) + '</div>' +
            '<span class="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ' + (cfg ? cfg.badgeCls : 'badge-neutral') + '">' + esc(cfg ? cfg.label : u.role) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">' +
          '<div><span class="block text-xs text-slate-500">Tipe / Institusi</span><strong>' + esc(u.customerType ? u.customerType + ' — ' + u.institution : (u.institution || 'Internal ICE Institute')) + '</strong></div>' +
          '<div><span class="block text-xs text-slate-500">No. Telepon</span><strong>' + esc(u.phone || '-') + '</strong></div>' +
          '<div><span class="block text-xs text-slate-500">NPWP</span><strong>' + esc(u.npwp || '-') + '</strong></div>' +
          '<div><span class="block text-xs text-slate-500">Bidang Ilmu</span><strong>' + esc((u.bidangIlmu || []).join(', ') || '-') + '</strong></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderStagePlaceholder(state, pageId) {
    var esc = window.ICEApp.Layout.esc;
    var cfg = window.ICEApp.ROLE_CONFIG[state.activeRole] || window.ICEApp.ROLE_CONFIG.PELANGGAN;
    var menu = cfg.menus.find(function (m) { return m.id === pageId; }) || { label: pageId, stage: 2 };
    var stageDesc = {
      2: 'Tahap 2 — Alur Inti Pelanggan (Wizard Pengajuan 1:1 Rubrik, Checklist AI, Checkout PPN 11%, & Revisi)',
      3: 'Tahap 3 — Alur Tim Kurasi (Penilaian Paralel Blind Ada/Tidak Ada, Rekonsiliasi 2 Hari, & SK/Honor)',
      4: 'Tahap 4 — Panel Tata Kelola (Super Admin, Tim Keuangan, Tim Peninjau, & Pimpinan Read-Only)',
      5: 'Tahap 5 — Sertifikat 2 Halaman A4 Landscape, Verifikasi Publik, & Tiket Laporan'
    };

    var sampleRows = state.submissions.map(function (s) {
      var sm = window.ICEApp.STATUS_META[s.status] || { cls: 'badge-neutral' };
      return (
        '<tr class="border-t border-slate-100">' +
          '<td class="py-2.5 px-3 text-xs font-mono text-slate-500">' + esc(s.id) + '</td>' +
          '<td class="py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-900">' + esc(s.title) + '</td>' +
          '<td class="py-2.5 px-3 text-xs text-slate-600">' + esc(s.serviceType) + ' (' + esc(s.learningMode) + ')</td>' +
          '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ' + sm.cls + '">' + esc(s.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-6 border-l-4 border-l-[#ee1522]">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
            '<div>' +
              '<span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fde8e9] text-[#ee1522] mb-2">Akan Dibangun di ' + esc(stageDesc[menu.stage] || 'Tahap Berikutnya') + '</span>' +
              '<h2 class="text-lg font-extrabold text-slate-900">Layar "' + esc(menu.label) + '"</h2>' +
              '<p class="text-xs sm:text-sm text-slate-600 mt-1">Pada <strong>Tahap 1</strong> ini, fondasi Design System, navigasi 7 peran, autentikasi 3 jalur, Manajemen Pengguna/Invite, dan Master Rubrik (108 + 50 kriteria) sudah aktif dan dapat Anda uji.</p>' +
            '</div>' +
            '<div class="flex flex-wrap gap-2">' +
              '<button data-nav-page="rubric-explorer" class="px-3.5 py-2 rounded-lg text-xs font-semibold btn-ice-primary">Buka Master Rubrik</button>' +
              '<button id="placeholder-go-auth" class="px-3.5 py-2 rounded-lg text-xs font-semibold btn-ice-outline">Uji Layar Login / Daftar</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ice-card p-5">' +
          '<h3 class="text-sm font-bold text-slate-900 mb-3">Pratinjau Data Pengajuan Awal di State Store</h3>' +
          '<div class="overflow-x-auto">' +
            '<table class="w-full text-left border-collapse">' +
              '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">ID</th><th class="py-2 px-3">Judul</th><th class="py-2 px-3">Layanan & Bentuk</th><th class="py-2 px-3">Status</th></tr></thead>' +
              '<tbody>' + sampleRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderAdmUsers = renderAdmUsers;
  window.ICEApp.Pages.renderProfile = renderProfile;
  window.ICEApp.Pages.renderStagePlaceholder = renderStagePlaceholder;
})();

