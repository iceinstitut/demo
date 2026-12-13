window.ICEApp = window.ICEApp || {};

(function () {
  function renderAuthPage(state) {
    var esc = window.ICEApp.Layout.esc;
    var tab = state.authTab || 'login';
    var bidangOptions = window.ICEApp.BIDANG_ILMU.map(function (b) {
      return '<option value="' + esc(b) + '">' + esc(b) + '</option>';
    }).join('');

    var tabs = [
      { id: 'login', label: 'Masuk' },
      { id: 'reg-customer', label: 'Daftar Pelanggan' },
      { id: 'reg-internal', label: 'Role Internal' },
      { id: 'reg-public', label: 'Akun Publik Gratis' }
    ];

    var tabsHtml = tabs.map(function (t) {
      var active = tab === t.id;
      return '<button data-auth-tab="' + t.id + '" class="px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition ' +
        (active ? 'bg-[#ee1522] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100') + '">' + esc(t.label) + '</button>';
    }).join('');

    var formHtml = '';
    if (tab === 'login') {
      var demoQuick = [
        { role: 'PELANGGAN', label: 'Pelanggan (Institusi)', email: 'rina@univ-nusantara.ac.id' },
        { role: 'TIM_KURASI', label: 'Kurator 1 (Prof. Hendra)', email: 'hendra.kurator@ice.ac.id' },
        { role: 'SUPER_ADMIN', label: 'Super Admin', email: 'admin@ice.ac.id' },
        { role: 'TIM_KEUANGAN', label: 'Tim Keuangan', email: 'keuangan@ice.ac.id' },
        { role: 'TIM_PENINJAU', label: 'Tim Peninjau', email: 'peninjau@ice.ac.id' },
        { role: 'PIMPINAN', label: 'Pimpinan (Read-Only)', email: 'pimpinan@ice.ac.id' },
        { role: 'PUBLIK', label: 'Akun Publik', email: 'fajar.publik@gmail.com' }
      ].map(function (d) {
        return '<button type="button" data-quick-login="' + esc(d.email) + '" class="text-left px-2.5 py-2 rounded-lg border border-slate-200 hover:border-[#ee1522] hover:bg-[#fde8e9]/40 transition">' +
          '<div class="text-xs font-semibold text-slate-800">' + esc(d.label) + '</div>' +
          '<div class="text-[11px] text-slate-500 truncate">' + esc(d.email) + '</div>' +
        '</button>';
      }).join('');

      formHtml = (
        '<form id="form-login" class="space-y-4">' +
          '<div>' +
            '<label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>' +
            '<input id="login-email" type="email" required class="ice-input" placeholder="nama@institusi.ac.id" value="rina@univ-nusantara.ac.id">' +
          '</div>' +
          '<div>' +
            '<label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi</label>' +
            '<input id="login-password" type="password" required class="ice-input" placeholder="Masukkan kata sandi" value="demo">' +
          '</div>' +
          '<button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-sm btn-ice-primary">Masuk ke Aplikasi</button>' +
        '</form>' +
        '<div class="mt-6 pt-5 border-t border-slate-200">' +
          '<div class="text-xs font-bold text-slate-700 mb-2">Login Cepat Akun Demo (Password: <code class="bg-slate-100 px-1 rounded">demo</code>)</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' + demoQuick + '</div>' +
        '</div>'
      );
    } else if (tab === 'reg-customer') {
      formHtml = (
        '<form id="form-reg-customer" class="space-y-3.5">' +
          '<div>' +
            '<label class="block text-xs font-semibold text-slate-700 mb-1.5">Tipe Pendaftar *</label>' +
            '<div class="grid grid-cols-2 gap-2">' +
              '<label class="flex items-center gap-2 p-2.5 border border-slate-200 rounded-lg cursor-pointer has-[:checked]:border-[#ee1522] has-[:checked]:bg-[#fde8e9]/40">' +
                '<input type="radio" name="custType" value="Institusi" checked class="accent-[#ee1522]">' +
                '<span class="text-xs font-semibold">Institusi / Lembaga</span>' +
              '</label>' +
              '<label class="flex items-center gap-2 p-2.5 border border-slate-200 rounded-lg cursor-pointer has-[:checked]:border-[#ee1522] has-[:checked]:bg-[#fde8e9]/40">' +
                '<input type="radio" name="custType" value="Perorangan" class="accent-[#ee1522]">' +
                '<span class="text-xs font-semibold">Perorangan</span>' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<div id="cust-inst-fields" class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Nama Institusi / Lembaga *</label>' +
              '<input id="rc-inst" type="text" class="ice-input" placeholder="Universitas / Lembaga Pelatihan">' +
            '</div>' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Lembaga *</label>' +
              '<select id="rc-inst-type" class="ice-input">' +
                '<option>Perguruan Tinggi</option><option>Lembaga Pelatihan</option><option>Korporasi / Industri</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap / PIC *</label>' +
              '<input id="rc-name" type="text" required class="ice-input" placeholder="Nama lengkap">' +
            '</div>' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Jabatan / Profesi</label>' +
              '<input id="rc-pos" type="text" class="ice-input" placeholder="Dosen / Pengelola Program">' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Email *</label>' +
              '<input id="rc-email" type="email" required class="ice-input" placeholder="email@domain.ac.id">' +
            '</div>' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp *</label>' +
              '<input id="rc-phone" type="text" required class="ice-input" placeholder="0812xxxx">' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">NPWP / NIK (untuk Tagihan) *</label>' +
              '<input id="rc-npwp" type="text" required class="ice-input" placeholder="00.000.000.0-000.000">' +
            '</div>' +
            '<div>' +
              '<label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi *</label>' +
              '<input id="rc-pass" type="password" required class="ice-input" placeholder="Min. 6 karakter">' +
            '</div>' +
          '</div>' +
          '<button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-sm btn-ice-primary">Daftar sebagai Pelanggan</button>' +
        '</form>'
      );
    } else if (tab === 'reg-internal') {
      formHtml = (
        '<div class="space-y-4">' +
          '<div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">' +
            '<strong>Dua Jalur Akun Role Internal:</strong> Daftar mandiri (disetujui Super Admin) atau aktivasi instan menggunakan <strong>Token Invite</strong> dari Super Admin (contoh token aktif: <code class="font-bold bg-white px-1.5 py-0.5 rounded border border-amber-300">INV-ICE-2026</code>).' +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">' +
            '<button type="button" id="int-mode-self" class="py-1.5 text-xs font-semibold rounded-md bg-white shadow-sm text-slate-900">1. Registrasi Mandiri</button>' +
            '<button type="button" id="int-mode-invite" class="py-1.5 text-xs font-semibold rounded-md text-slate-600">2. Aktivasi via Invite</button>' +
          '</div>' +
          '<form id="form-reg-internal-self" class="space-y-3">' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label><input id="ri-name" required class="ice-input" placeholder="Nama lengkap & gelar"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Email *</label><input id="ri-email" type="email" required class="ice-input" placeholder="nama@ice.ac.id"></div>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Peran yang Diajukan *</label>' +
                '<select id="ri-role" class="ice-input">' +
                  '<option value="TIM_KURASI">Tim Kurasi</option>' +
                  '<option value="TIM_KEUANGAN">Tim Keuangan</option>' +
                  '<option value="TIM_PENINJAU">Tim Peninjau</option>' +
                  '<option value="PIMPINAN">Pimpinan (Read-Only)</option>' +
                '</select>' +
              '</div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Bidang Ilmu (Kurator/Peninjau)</label>' +
                '<select id="ri-bidang" class="ice-input">' + bidangOptions + '</select>' +
              '</div>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">No. HP *</label><input id="ri-phone" required class="ice-input" placeholder="0812xxxx"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi *</label><input id="ri-pass" type="password" required class="ice-input" placeholder="Minimal 6 karakter"></div>' +
            '</div>' +
            '<button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-sm btn-ice-primary">Kirim Permintaan Aktivasi ke Super Admin</button>' +
          '</form>' +
          '<form id="form-reg-internal-invite" class="space-y-3 hidden">' +
            '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Kode / Token Undangan *</label><input id="iv-token" required class="ice-input" value="INV-ICE-2026" placeholder="INV-XXXX-2026"></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label><input id="iv-name" required class="ice-input" placeholder="Nama lengkap"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">No. HP</label><input id="iv-phone" class="ice-input" placeholder="0812xxxx"></div>' +
            '</div>' +
            '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Buat Kata Sandi *</label><input id="iv-pass" type="password" required class="ice-input" placeholder="Minimal 6 karakter"></div>' +
            '<button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-sm btn-ice-primary">Aktifkan Akun Otomatis</button>' +
          '</form>' +
        '</div>'
      );
    } else if (tab === 'reg-public') {
      formHtml = (
        '<form id="form-reg-public" class="space-y-3.5">' +
          '<div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">' +
            'Akun Publik <strong>gratis</strong> diperlukan untuk membuka <strong>dokumen publik</strong> pada halaman verifikasi sertifikat dan mengirimkan <strong>tiket laporan publik</strong>.' +
          '</div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label><input id="rp-name" required class="ice-input" placeholder="Nama lengkap"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Email *</label><input id="rp-email" type="email" required class="ice-input" placeholder="nama@email.com"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Instansi / Asal *</label><input id="rp-inst" required class="ice-input" placeholder="Perusahaan / Kampus / Umum"></div>' +
          '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi *</label><input id="rp-pass" type="password" required class="ice-input" placeholder="Buat kata sandi"></div>' +
          '<button type="submit" class="w-full py-2.5 rounded-lg font-semibold text-sm btn-ice-primary">Buat Akun Publik Gratis</button>' +
        '</form>'
      );
    }

    return (
      '<div class="min-h-screen flex flex-col bg-[#f8fafc]">' +
        window.ICEApp.Layout.renderDemoBar(state) +
        '<div class="flex-1 flex items-center justify-center p-4 lg:p-8">' +
          '<div class="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">' +
            '<!-- Left Brand Hero -->' +
            '<div class="lg:col-span-5 rounded-2xl bg-slate-900 text-white p-7 flex flex-col justify-between relative overflow-hidden">' +
              '<div class="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#ee1522]/20 blur-2xl"></div>' +
              '<div>' +
                '<div class="inline-flex items-center gap-2.5 mb-6">' +
                  '<div class="w-10 h-10 rounded-xl bg-[#ee1522] flex items-center justify-center font-extrabold text-sm shadow-lg">ICE</div>' +
                  '<div>' +
                    '<div class="text-sm font-bold leading-tight">Aplikasi Kurasi</div>' +
                    '<div class="text-xs text-slate-400">ICE Institute</div>' +
                  '</div>' +
                '</div>' +
                '<h2 class="text-2xl font-extrabold leading-snug mb-3">Platform Kurasi Course & Program Mikrokredensial</h2>' +
                '<p class="text-sm text-slate-300 leading-relaxed">Penjaminan mutu pembelajaran daring yang terstruktur, transparan, dan akuntabel dengan standar rubrik terversi.</p>' +
              '</div>' +
              '<div class="mt-8 space-y-3 text-xs text-slate-300">' +
                '<div class="flex items-start gap-2.5"><span class="w-5 h-5 rounded-full bg-[#ee1522] text-white flex items-center justify-center shrink-0 font-bold">1</span><span>Pemeriksaan kelengkapan awal otomatis berbantuan AI.</span></div>' +
                '<div class="flex items-start gap-2.5"><span class="w-5 h-5 rounded-full bg-[#ee1522] text-white flex items-center justify-center shrink-0 font-bold">2</span><span>Kurasi paralel independen oleh 2 kurator & ruang rekonsiliasi tercatat.</span></div>' +
                '<div class="flex items-start gap-2.5"><span class="w-5 h-5 rounded-full bg-[#ee1522] text-white flex items-center justify-center shrink-0 font-bold">3</span><span>Sertifikat 2 halaman A4 Landscape dengan QR Code verifikasi publik.</span></div>' +
              '</div>' +
              '<div class="mt-8 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">' +
                '<button id="auth-go-landing" class="text-slate-300 hover:text-white underline">← Kembali ke Landing Page</button>' +
                '<button id="auth-go-public" class="font-semibold text-white hover:text-[#fde8e9] underline">Portal Verifikasi Publik →</button>' +
              '</div>' +
            '</div>' +
            '<!-- Right Form Card -->' +
            '<div class="lg:col-span-7 ice-card p-6 sm:p-8">' +
              '<div class="flex flex-wrap gap-1.5 mb-6 pb-3 border-b border-slate-200">' +
                tabsHtml +
              '</div>' +
              formHtml +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderAuth = renderAuthPage;
})();

