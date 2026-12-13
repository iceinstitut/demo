window.ICEApp = window.ICEApp || {};

(function () {
  var filterState = {
    rubricType: 'course', // 'course' | 'micro'
    mode: 'all', // 'all' | 'self' | 'instructor' | 'micro'
    dimNo: 'all',
    search: ''
  };

  function renderRubricExplorer() {
    var esc = window.ICEApp.Layout.esc;
    var isCourse = filterState.rubricType === 'course';
    var items = isCourse ? window.ICEApp.RUBRIC_COURSE : window.ICEApp.RUBRIC_MICRO;
    var meta = isCourse ? window.ICEApp.RUBRIC_COURSE_META : window.ICEApp.RUBRIC_MICRO_META;

    // Group dimension options
    var dimsMap = {};
    items.forEach(function (it) { dimsMap[it.dimensiNo] = it.dimensi; });
    var dimNos = Object.keys(dimsMap).map(Number).sort(function (a, b) { return a - b; });

    var dimOptions = '<option value="all">Semua Dimensi (' + dimNos.length + ')</option>' +
      dimNos.map(function (n) {
        return '<option value="' + n + '"' + (String(filterState.dimNo) === String(n) ? ' selected' : '') + '>' + esc(dimsMap[n]) + '</option>';
      }).join('');

    var q = filterState.search.trim().toLowerCase();
    var filtered = items.filter(function (it) {
      if (filterState.dimNo !== 'all' && String(it.dimensiNo) !== String(filterState.dimNo)) return false;
      if (q && (it.dimensi + ' ' + it.komponen + ' ' + it.kriteria).toLowerCase().indexOf(q) === -1) return false;
      if (filterState.mode === 'self' && isCourse && !it.wajibSelfPaced) return false;
      if (filterState.mode === 'instructor' && isCourse && !it.wajibInstructorPaced) return false;
      if (filterState.mode === 'micro' && !it.wajibKredensialMikro) return false;
      return true;
    });

    // Group by Dimensi -> Komponen
    var grouped = {};
    filtered.forEach(function (it) {
      if (!grouped[it.dimensi]) grouped[it.dimensi] = { bobot: it.bobotDimensi, comps: {} };
      if (!grouped[it.dimensi].comps[it.komponen]) grouped[it.dimensi].comps[it.komponen] = { bobot: it.bobotKomponen, rows: [] };
      grouped[it.dimensi].comps[it.komponen].rows.push(it);
    });

    var notesHtml = meta.notes.map(function (n) {
      return '<li>' + esc(n) + '</li>';
    }).join('');

    var bodyHtml = Object.keys(grouped).map(function (dimName) {
      var dObj = grouped[dimName];
      var compsHtml = Object.keys(dObj.comps).map(function (compName) {
        var cObj = dObj.comps[compName];
        var rowsHtml = cObj.rows.map(function (r) {
          var badges = [];
          if (isCourse) {
            if (r.wajibSelfPaced) badges.push('<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#fde8e9] text-[#ee1522]">Wajib Self-Paced</span>');
            if (r.wajibInstructorPaced) badges.push('<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700">Wajib Instructor</span>');
            if (r.wajibKredensialMikro) badges.push('<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800">Wajib Mikro</span>');
          } else {
            if (r.wajibKredensialMikro) badges.push('<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#fde8e9] text-[#ee1522]">Wajib Kredensial Mikro</span>');
          }
          if (badges.length === 0) {
            badges.push('<span class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">Opsional / Tambahan</span>');
          }

          return (
            '<tr class="border-t border-slate-100 hover:bg-slate-50/70">' +
              '<td class="py-2.5 px-3 text-xs font-mono text-slate-400 whitespace-nowrap align-top">' + esc(r.id) + '</td>' +
              '<td class="py-2.5 px-3 text-xs sm:text-sm text-slate-800 align-top">' + esc(r.kriteria) + '</td>' +
              '<td class="py-2.5 px-3 align-top"><div class="flex flex-wrap gap-1">' + badges.join('') + '</div></td>' +
              '<td class="py-2.5 px-3 text-xs font-semibold text-slate-700 text-right whitespace-nowrap align-top">' + r.bobotKriteria + '</td>' +
            '</tr>'
          );
        }).join('');

        return (
          '<div class="border border-slate-200 rounded-lg overflow-hidden bg-white">' +
            '<div class="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">' +
              '<span class="text-xs sm:text-sm font-bold text-slate-800">Komponen: ' + esc(compName) + '</span>' +
              '<span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">Bobot Komponen: ' + cObj.bobot + '% (' + cObj.rows.length + ' kriteria)</span>' +
            '</div>' +
            '<div class="overflow-x-auto">' +
              '<table class="w-full text-left border-collapse">' +
                '<thead><tr class="text-[11px] uppercase tracking-wider text-slate-500 bg-white border-b border-slate-100">' +
                  '<th class="py-2 px-3 w-24">Kode</th>' +
                  '<th class="py-2 px-3">Kriteria Penilaian (Ada = 1 / Tidak Ada = 0)</th>' +
                  '<th class="py-2 px-3 w-52">Status Wajib</th>' +
                  '<th class="py-2 px-3 w-24 text-right">Bobot</th>' +
                '</tr></thead>' +
                '<tbody>' + rowsHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="ice-card p-4 sm:p-5 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">' +
            '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 capitalize">' + esc(dimName) + '</h3>' +
            '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-[#fde8e9] text-[#ee1522]">Bobot Dimensi: ' + dObj.bobot + '%</span>' +
          '</div>' +
          '<div class="space-y-3">' + compsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<!-- Header Banner -->' +
        '<div class="ice-card p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">' +
          '<div>' +
            '<div class="inline-flex items-center gap-2 text-xs font-bold text-[#ee1522] uppercase tracking-wider mb-1">Master Data Rubrik ' + esc(meta.version) + '</div>' +
            '<h2 class="text-lg font-extrabold text-slate-900">Instrumen Penilaian Course & Micro-credential</h2>' +
            '<p class="text-xs sm:text-sm text-slate-600 mt-1">Seluruh <strong>108 kriteria Course (7 Dimensi)</strong> dan <strong>50 kriteria Micro-credential (5 Dimensi)</strong> siap dipakai pada form pengajuan dan workspace kurator.</p>' +
          '</div>' +
          '<div class="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200 shrink-0">' +
            '<button data-rubric-type="course" class="px-3.5 py-2 rounded-lg text-xs font-bold transition ' + (isCourse ? 'bg-[#ee1522] text-white shadow' : 'text-slate-600 hover:text-slate-900') + '">Rubrik Course (108)</button>' +
            '<button data-rubric-type="micro" class="px-3.5 py-2 rounded-lg text-xs font-bold transition ' + (!isCourse ? 'bg-[#ee1522] text-white shadow' : 'text-slate-600 hover:text-slate-900') + '">Rubrik Micro-credential (50)</button>' +
          '</div>' +
        '</div>' +

        '<!-- Management Placeholder Notes -->' +
        '<div class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">' +
          '<div class="font-bold mb-1">Catatan Placeholder Manajemen (' + (isCourse ? 'Rubrik Course' : 'Rubrik Micro-credential') + '):</div>' +
          '<ul class="list-disc pl-5 space-y-0.5">' + notesHtml + '</ul>' +
        '</div>' +

        '<!-- Filters -->' +
        '<div class="ice-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">' +
          '<div>' +
            '<label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Filter Dimensi</label>' +
            '<select id="rx-dim" class="ice-input">' + dimOptions + '</select>' +
          '</div>' +
          '<div>' +
            '<label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Filter Kriteria Wajib</label>' +
            '<select id="rx-mode" class="ice-input">' +
              '<option value="all"' + (filterState.mode === 'all' ? ' selected' : '') + '>Tampilkan Semua Kriteria</option>' +
              (isCourse
                ? '<option value="self"' + (filterState.mode === 'self' ? ' selected' : '') + '>Hanya Wajib Self-Paced</option>' +
                  '<option value="instructor"' + (filterState.mode === 'instructor' ? ' selected' : '') + '>Hanya Wajib Instructor-paced</option>'
                : '') +
              '<option value="micro"' + (filterState.mode === 'micro' ? ' selected' : '') + '>Hanya Wajib Kredensial-Mikro</option>' +
            '</select>' +
          '</div>' +
          '<div class="sm:col-span-2">' +
            '<label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Cari Kriteria / Komponen</label>' +
            '<input id="rx-search" type="text" class="ice-input" placeholder="Ketik kata kunci (contoh: SKKNI, LMS, plagiarisme, teaser)..." value="' + esc(filterState.search) + '">' +
          '</div>' +
        '</div>' +

        '<div class="text-xs font-semibold text-slate-500">Menampilkan <strong class="text-slate-900">' + filtered.length + '</strong> dari ' + items.length + ' kriteria.</div>' +
        (filtered.length ? '<div class="space-y-4">' + bodyHtml + '</div>' : '<div class="ice-card p-8 text-center text-sm text-slate-500">Tidak ada kriteria yang cocok dengan filter pencarian.</div>') +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderRubricExplorer = renderRubricExplorer;
  window.ICEApp.RubricExplorerState = filterState;
})();

