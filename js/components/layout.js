window.ICEApp = window.ICEApp || {};

(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function iconSvg(name) {
    var paths = {
      'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
      'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      'layout-dashboard': '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
      'plus-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>',
      'credit-card': '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
      'award': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
      'user': '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      'clipboard-list': '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
      'check-square': '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
      'messages-square': '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
      'banknote': '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
      'activity': '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
      'users': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      'sliders': '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
      'git-branch': '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
      'folder-check': '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="m9 13 2 2 4-4"/>',
      'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
      'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
      'pie-chart': '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
      'percent': '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
      'receipt': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
      'wallet': '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
      'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
      'search-check': '<path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'
    };
    return '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths['layers']) + '</svg>';
  }

  function renderDemoBar(state) {
    var roleKeys = Object.keys(window.ICEApp.ROLE_CONFIG);
    var buttons = roleKeys.map(function (key) {
      var cfg = window.ICEApp.ROLE_CONFIG[key];
      var isActive = state.currentView === 'app' && state.activeRole === key;
      return '<button data-demo-role="' + key + '" class="px-2.5 py-1 rounded text-xs font-medium transition ' +
        (isActive ? 'bg-[#ee1522] text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white') +
        '">' + esc(cfg.short) + '</button>';
    }).join('');

    return (
      '<div class="no-print bg-slate-950 text-slate-200 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="inline-flex items-center gap-1.5 font-semibold text-white mr-1">' +
            '<span class="w-2 h-2 rounded-full bg-[#ee1522]"></span>' +
            'PROTOTIPE • Switcher Peran:' +
          '</span>' +
          buttons +
        '</div>' +
        '<div class="flex items-center gap-2">' +
          '<button id="demo-go-landing" class="px-2.5 py-1 rounded bg-[#ee1522] hover:bg-[#c8101b] text-white font-semibold">Landing Page</button>' +
          '<button id="demo-scenarios-btn" class="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold">Uji 17 Skenario</button>' +
          '<button id="demo-go-auth" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200">Layar Login / Daftar</button>' +
          '<button id="demo-reset" class="px-2.5 py-1 rounded border border-slate-700 hover:border-red-500 text-slate-300 hover:text-red-300">Reset Data</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderShell(state, contentHtml) {
    var cfg = window.ICEApp.ROLE_CONFIG[state.activeRole] || window.ICEApp.ROLE_CONFIG.PELANGGAN;
    var user = window.ICEApp.Store.getCurrentUser();
    var roleNotifs = state.notifications.filter(function (n) { return n.targetRole === state.activeRole; });
    var unreadCount = roleNotifs.filter(function (n) { return !n.read; }).length;
    var activeMenu = cfg.menus.find(function (m) { return m.id === state.activePage; }) || cfg.menus[0];

    var menuHtml = cfg.menus.map(function (m) {
      var active = m.id === state.activePage;
      var stageBadge = m.stage > 5
        ? '<span class="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">T' + m.stage + '</span>'
        : '<span class="ml-auto text-[10px] px-1.5 py-0.5 rounded ' + (active ? 'bg-white/20 text-white' : 'bg-emerald-950 text-emerald-400') + '">Aktif</span>';
      return (
        '<button data-nav-page="' + esc(m.id) + '" class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ' +
          (active ? 'nav-item-active shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white') + '">' +
          iconSvg(m.icon) +
          '<span class="truncate">' + esc(m.label) + '</span>' +
          stageBadge +
        '</button>'
      );
    }).join('');

    var notifItemsHtml = roleNotifs.length
      ? roleNotifs.slice(0, 5).map(function (n) {
          return (
            '<div class="p-3 border-b border-slate-100 last:border-0 ' + (n.read ? 'bg-white' : 'bg-red-50/40') + '">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="text-xs font-semibold text-slate-900">' + esc(n.title) + '</span>' +
                '<span class="text-[10px] text-slate-400">' + esc(n.time) + '</span>' +
              '</div>' +
              '<p class="text-xs text-slate-600 mt-1">' + esc(n.message) + '</p>' +
            '</div>'
          );
        }).join('')
      : '<div class="p-4 text-xs text-slate-500 text-center">Belum ada notifikasi untuk peran ini.</div>';

    return (
      '<div class="min-h-screen flex flex-col">' +
        renderDemoBar(state) +
        '<div class="flex-1 flex min-h-0">' +
          '<!-- Sidebar -->' +
          '<aside id="app-sidebar" class="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 hidden md:flex">' +
            '<div class="p-4 border-b border-slate-800 flex items-center gap-3">' +
              '<div class="w-9 h-9 rounded-lg bg-[#ee1522] text-white font-bold flex items-center justify-center text-sm shadow">ICE</div>' +
              '<div class="min-w-0">' +
                '<div class="text-sm font-bold text-white leading-tight truncate">Aplikasi Kurasi</div>' +
                '<div class="text-[11px] text-slate-400 truncate">ICE Institute</div>' +
              '</div>' +
            '</div>' +
            '<div class="px-4 py-3 border-b border-slate-800/80">' +
              '<div class="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Peran Aktif</div>' +
              '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ' + cfg.badgeCls + '">' + esc(cfg.label) + '</span>' +
            '</div>' +
            '<nav class="flex-1 p-3 space-y-1 overflow-y-auto">' +
              menuHtml +
            '</nav>' +
            '<div class="p-3 border-t border-slate-800 text-[11px] text-slate-400">' +
              '<div>Baseline: Proses Bisnis v1.0</div>' +
              '<div>Rubrik Master: v1.0 (108 + 50)</div>' +
            '</div>' +
          '</aside>' +
          '<!-- Main area -->' +
          '<div class="flex-1 flex flex-col min-w-0 bg-[#f8fafc]">' +
            '<header class="bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">' +
              '<div class="flex items-center gap-3 min-w-0">' +
                '<button id="mobile-menu-btn" class="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50" title="Menu">' +
                  '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>' +
                '</button>' +
                '<div class="min-w-0">' +
                  '<h1 class="text-base lg:text-lg font-bold text-slate-900 truncate">' + esc(activeMenu ? activeMenu.label : 'Dashboard') + '</h1>' +
                  '<p class="text-xs text-slate-500 hidden sm:block">Aplikasi Kurasi Course & Program Mikrokredensial — ICE Institute</p>' +
                '</div>' +
              '</div>' +
              '<div class="flex items-center gap-3 relative">' +
                '<!-- Notification Bell -->' +
                '<div class="relative">' +
                  '<button id="notif-toggle-btn" class="relative p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700">' +
                    '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
                    (unreadCount > 0 ? '<span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#ee1522] text-white text-[10px] font-bold flex items-center justify-center">' + unreadCount + '</span>' : '') +
                  '</button>' +
                  '<div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden">' +
                    '<div class="px-3 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">' +
                      '<span class="text-xs font-bold text-slate-800">Notifikasi Sistem</span>' +
                      '<button id="notif-mark-read" class="text-[11px] font-medium text-[#ee1522] hover:underline">Tandai semua dibaca</button>' +
                    '</div>' +
                    '<div class="max-h-72 overflow-y-auto">' + notifItemsHtml + '</div>' +
                  '</div>' +
                '</div>' +
                '<!-- User pill -->' +
                '<div class="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">' +
                  '<div class="w-8 h-8 rounded-full bg-[#fde8e9] text-[#ee1522] font-bold text-xs flex items-center justify-center">' +
                    esc(user ? user.name.charAt(0).toUpperCase() : 'P') +
                  '</div>' +
                  '<div class="text-right">' +
                    '<div class="text-xs font-semibold text-slate-900 leading-tight">' + esc(user ? user.name : 'Pengunjung Publik') + '</div>' +
                    '<div class="text-[11px] text-slate-500">' + esc(user ? user.email : 'Tanpa Login') + '</div>' +
                  '</div>' +
                '</div>' +
                '<button id="btn-logout" class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:border-[#ee1522] hover:text-[#ee1522]">Keluar</button>' +
              '</div>' +
            '</header>' +
            '<main class="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">' +
              contentHtml +
            '</main>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Layout = {
    esc: esc,
    renderDemoBar: renderDemoBar,
    renderShell: renderShell
  };
})();

