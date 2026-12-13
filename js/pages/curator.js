window.ICEApp = window.ICEApp || {};

(function () {
  var taskTab = 'all'; // 'all' | 'active' | 'reconcile' | 'done'
  var openDim = 1;
  var workspaceRubricTab = 'course'; // 'course' | 'micro'
  var showAllInReconcile = false;

  // Local working draft per submissionId+slot: { [key]: { scores: {}, notes: {} } }
  var workingDrafts = {};

  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function isCourseMandatory(it, sub) {
    if (sub.serviceType === 'Program Mikrokredensial') {
      return !!it.wajibKredensialMikro || (sub.learningMode === 'Self-Paced' ? !!it.wajibSelfPaced : !!it.wajibInstructorPaced);
    }
    return sub.learningMode === 'Self-Paced' ? !!it.wajibSelfPaced : !!it.wajibInstructorPaced;
  }

  function getActiveCurator(state) {
    var u = window.ICEApp.Store.getCurrentUser();
    if (u && u.role === 'TIM_KURASI') return u;
    return state.users.find(function (x) { return x.role === 'TIM_KURASI'; });
  }

  function getWorkingCopy(state, subId, slot) {
    var key = subId + '_slot_' + slot;
    var ass = state.assessments[subId] || { curator1: { scores: {}, notes: {} }, curator2: { scores: {}, notes: {} } };
    var saved = slot === 2 ? ass.curator2 : ass.curator1;
    if (!workingDrafts[key]) {
      workingDrafts[key] = {
        scores: Object.assign({}, saved.scores || {}),
        notes: Object.assign({}, saved.notes || {})
      };
    }
    return workingDrafts[key];
  }

  function resetWorkingCopy(subId, slot) {
    delete workingDrafts[subId + '_slot_' + slot];
  }

  function fillCuratorPreset(state, sub, slot, mode) {
    var wc = getWorkingCopy(state, sub.id, slot);
    var courseItems = window.ICEApp.RUBRIC_COURSE || [];
    var microItems = sub.serviceType === 'Program Mikrokredensial' ? (window.ICEApp.RUBRIC_MICRO || []) : [];

    courseItems.forEach(function (it, idx) {
      var req = isCourseMandatory(it, sub);
      if (mode === 'pass') {
        wc.scores[it.id] = 1;
        wc.notes[it.id] = '';
      } else if (mode === 'fail') {
        if (req && (idx === 19 || idx === 68 || idx === 97)) {
          wc.scores[it.id] = 0;
          wc.notes[it.id] = 'Belum ditemukan bukti yang sesuai pada dokumen/LMS untuk kriteria ' + it.id + '.';
        } else {
          wc.scores[it.id] = 1;
          wc.notes[it.id] = '';
        }
      } else if (mode === 'diff') {
        // Make substantial difference on Dimensi 4 & 6
        if (it.dimensiNo === 4 || it.dimensiNo === 6) {
          wc.scores[it.id] = idx % 2 === 0 ? 0 : 1;
          if (wc.scores[it.id] === 0) {
            wc.notes[it.id] = 'Menurut Kurator ' + slot + ', item ini belum memadai.';
          }
        } else {
          wc.scores[it.id] = 1;
          wc.notes[it.id] = '';
        }
      }
    });

    microItems.forEach(function (it, idx) {
      if (mode === 'pass') {
        wc.scores[it.id] = 1;
        wc.notes[it.id] = '';
      } else if (mode === 'fail') {
        if (it.wajibKredensialMikro && idx === 10) {
          wc.scores[it.id] = 0;
          wc.notes[it.id] = 'Peta Unit Kredensial Mikro perlu diperjelas.';
        } else {
          wc.scores[it.id] = 1;
        }
      } else if (mode === 'diff') {
        wc.scores[it.id] = idx % 3 === 0 ? 0 : 1;
      }
    });
  }

  function renderCuratorSwitcherBar(state) {
    var esc = window.ICEApp.Layout.esc;
    var activeCur = getActiveCurator(state);
    var curators = state.users.filter(function (u) { return u.role === 'TIM_KURASI'; });
    var btns = curators.map(function (c, idx) {
      var isAct = activeCur && activeCur.id === c.id;
      return (
        '<button type="button" data-switch-curator="' + esc(c.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ' +
          (isAct ? 'bg-[#ee1522] text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:border-[#ee1522]') + '">' +
          'Kurator ' + (idx + 1) + ': ' + esc(c.name) +
        '</button>'
      );
    }).join('');

    return (
      '<div class="ice-card p-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">' +
        '<div class="text-xs text-slate-700">' +
          '<strong class="text-slate-900">Simulasi Dua Kurator Independen:</strong> Tukar akun kurator aktif untuk menguji <em>Mode Blind</em> & <em>Rekonsiliasi</em>.' +
        '</div>' +
        '<div class="flex flex-wrap gap-2">' + btns + '</div>' +
      '</div>'
    );
  }

  function renderCuratorTasks(state) {
    var esc = window.ICEApp.Layout.esc;
    var activeCur = getActiveCurator(state);
    var mySubs = state.submissions.filter(function (s) {
      return activeCur && (s.curators || []).indexOf(activeCur.id) !== -1;
    });

    var activeCount = mySubs.filter(function (s) { return s.status === 'Sedang Dikurasi' || s.status === 'Menunggu Kurasi Ulang'; }).length;
    var reconCount = mySubs.filter(function (s) { return s.status === 'Tahap Rekonsiliasi' || s.status === 'Rekonsiliasi Melewati Batas'; }).length;
    var doneCount = mySubs.filter(function (s) { return ['Sertifikat Berlaku', 'Belum Lulus - Revisi Diperlukan', 'Lulus Kurasi'].indexOf(s.status) !== -1; }).length;

    var filtered = mySubs.filter(function (s) {
      if (taskTab === 'active') return s.status === 'Sedang Dikurasi' || s.status === 'Menunggu Kurasi Ulang';
      if (taskTab === 'reconcile') return s.status === 'Tahap Rekonsiliasi' || s.status === 'Rekonsiliasi Melewati Batas';
      if (taskTab === 'done') return ['Sertifikat Berlaku', 'Belum Lulus - Revisi Diperlukan', 'Lulus Kurasi'].indexOf(s.status) !== -1;
      return true;
    });

    var cardsHtml = filtered.length ? filtered.map(function (s) {
      var sm = window.ICEApp.STATUS_META[s.status] || { cls: 'badge-neutral' };
      var ass = state.assessments[s.id] || {};
      var slot = (s.curators || []).indexOf(activeCur.id) === 1 ? 2 : 1;
      var mySubmitted = slot === 2 ? ass.curator2Submitted : ass.curator1Submitted;
      var partnerSubmitted = slot === 2 ? ass.curator1Submitted : ass.curator2Submitted;

      var slaBadge = '';
      var actionBtn = '';
      if (s.status === 'Tahap Rekonsiliasi') {
        slaBadge = '<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-orange-100 text-orange-800">⏱ SLA Rekonsiliasi: 2 Hari</span>';
        actionBtn = '<button type="button" data-open-cur-reconcile="' + esc(s.id) + '" class="px-3.5 py-2 rounded-lg text-xs font-bold btn-ice-primary">Masuk Ruang Rekonsiliasi →</button>';
      } else if (s.status === 'Sedang Dikurasi') {
        slaBadge = '<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800">⏱ SLA Kurasi: 3 Hari</span>';
        actionBtn = '<button type="button" data-open-cur-work="' + esc(s.id) + '" class="px-3.5 py-2 rounded-lg text-xs font-bold ' + (mySubmitted ? 'btn-ice-outline' : 'btn-ice-primary') + '">' + (mySubmitted ? 'Lihat Penilaian Saya (Menunggu Pasangan)' : 'Mulai / Lanjutkan Kurasi →') + '</button>';
      } else {
        actionBtn = '<button type="button" data-open-cur-work="' + esc(s.id) + '" class="px-3.5 py-2 rounded-lg text-xs font-semibold btn-ice-outline">Lihat Detail Penilaian</button>';
      }

      return (
        '<div class="ice-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">' +
          '<div class="space-y-1.5">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="text-xs font-mono text-slate-500">' + esc(s.id) + ' (' + esc(s.courseVersion || 'v1.0') + ')</span>' +
              '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ' + sm.cls + '">' + esc(s.status) + '</span>' +
              slaBadge +
            '</div>' +
            '<h3 class="text-base font-extrabold text-slate-900">' + esc(s.title) + '</h3>' +
            '<div class="text-xs text-slate-600">' + esc(s.serviceType) + ' (' + esc(s.learningMode) + ') • ' + esc(s.bidangIlmu) + ' • Pemilik: ' + esc(s.ownerName) + '</div>' +
            '<div class="flex flex-wrap gap-3 pt-1 text-[11px]">' +
              '<span class="font-semibold ' + (mySubmitted ? 'text-emerald-700' : 'text-amber-700') + '">• Status Anda (Kurator ' + slot + '): ' + (mySubmitted ? 'Sudah Submit' : 'Belum Submit') + '</span>' +
              '<span class="font-semibold ' + (partnerSubmitted ? 'text-emerald-700' : 'text-slate-500') + '">• Kurator Pasangan: ' + (partnerSubmitted ? 'Sudah Submit' : 'Belum Submit') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="shrink-0">' + actionBtn + '</div>' +
        '</div>'
      );
    }).join('') : '<div class="ice-card p-8 text-center text-sm text-slate-500">Tidak ada tugas kurasi pada kategori ini.</div>';

    var tabs = [
      { id: 'all', label: 'Semua (' + mySubs.length + ')' },
      { id: 'active', label: 'Kurasi Aktif (' + activeCount + ')' },
      { id: 'reconcile', label: 'Perlu Rekonsiliasi (' + reconCount + ')' },
      { id: 'done', label: 'Selesai (' + doneCount + ')' }
    ].map(function (tb) {
      var act = taskTab === tb.id;
      return '<button type="button" data-cur-tab="' + tb.id + '" class="px-3 py-1.5 rounded-lg text-xs font-bold ' + (act ? 'bg-[#ee1522] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50') + '">' + esc(tb.label) + '</button>';
    }).join('');

    return (
      '<div class="space-y-5">' +
        renderCuratorSwitcherBar(state) +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Kurasi Aktif (SLA 3 Hari)</div><div class="text-2xl font-extrabold text-purple-700 mt-1">' + activeCount + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Tahap Rekonsiliasi (SLA 2 Hari)</div><div class="text-2xl font-extrabold text-orange-600 mt-1">' + reconCount + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Penugasan Selesai</div><div class="text-2xl font-extrabold text-emerald-700 mt-1">' + doneCount + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Aturan Penugasan</div><div class="text-xs font-bold text-slate-800 mt-2">Wajib Diterima (Tidak Ada Opsi Tolak)</div></div>' +
        '</div>' +
        '<div class="flex flex-wrap gap-2">' + tabs + '</div>' +
        '<div class="space-y-3">' + cardsHtml + '</div>' +
      '</div>'
    );
  }

  function renderCuratorWorkspace(state) {
    var esc = window.ICEApp.Layout.esc;
    var activeCur = getActiveCurator(state);
    var mySubs = state.submissions.filter(function (s) {
      return activeCur && (s.curators || []).indexOf(activeCur.id) !== -1;
    });
    var sub = mySubs.find(function (s) { return s.id === state.selectedCuratorSubId; }) || mySubs[0];
    if (!sub) {
      return '<div class="space-y-4">' + renderCuratorSwitcherBar(state) + '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada pengajuan yang ditugaskan kepada kurator ini.</div></div>';
    }

    var ass = state.assessments[sub.id] || { curator1: { scores: {}, notes: {} }, curator2: { scores: {}, notes: {} } };
    var slot = (sub.curators || []).indexOf(activeCur.id) === 1 ? 2 : 1;
    var mySubmitted = slot === 2 ? ass.curator2Submitted : ass.curator1Submitted;
    var partnerSubmitted = slot === 2 ? ass.curator1Submitted : ass.curator2Submitted;
    var bothSubmitted = ass.curator1Submitted && ass.curator2Submitted;

    var wc = getWorkingCopy(state, sub.id, slot);
    var preview = window.ICEApp.Store.evaluateCuratorPreview(sub, wc.scores);

    var subOptions = mySubs.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (s.id === sub.id ? ' selected' : '') + '>' + esc(s.id + ' — ' + s.title + ' [' + s.status + ']') + '</option>';
    }).join('');

    // Decide active rubric items
    var isMicroSub = sub.serviceType === 'Program Mikrokredensial';
    var showMicroTable = isMicroSub && workspaceRubricTab === 'micro';
    var activeItems = showMicroTable ? (window.ICEApp.RUBRIC_MICRO || []) : (window.ICEApp.RUBRIC_COURSE || []);

    var dims = {};
    activeItems.forEach(function (it) {
      if (!dims[it.dimensiNo]) dims[it.dimensiNo] = { name: it.dimensi, bobot: it.bobotDimensi, items: [] };
      dims[it.dimensiNo].items.push(it);
    });

    var totalCriteriaCount = (window.ICEApp.RUBRIC_COURSE || []).length + (isMicroSub ? (window.ICEApp.RUBRIC_MICRO || []).length : 0);
    var filledCount = Object.keys(wc.scores).filter(function (k) { return wc.scores[k] === 0 || wc.scores[k] === 1; }).length;

    var accordionHtml = Object.keys(dims).map(function (dNo) {
      var dObj = dims[dNo];
      var isOpen = String(openDim) === String(dNo);
      var rowsHtml = dObj.items.map(function (it) {
        var req = showMicroTable ? !!it.wajibKredensialMikro : isCourseMandatory(it, sub);
        var val = wc.scores[it.id];
        var note = wc.notes[it.id] || '';
        return (
          '<div class="p-3.5 rounded-xl border ' + (val === 0 ? 'border-amber-300 bg-amber-50/40' : (val === 1 ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white')) + ' space-y-2">' +
            '<div class="flex flex-col md:flex-row md:items-start justify-between gap-3">' +
              '<div class="text-xs flex-1">' +
                '<div class="flex flex-wrap items-center gap-1.5 mb-1">' +
                  '<span class="font-mono text-slate-400">' + esc(it.id) + '</span>' +
                  '<span class="font-semibold text-slate-500">[' + esc(it.komponen) + ']</span>' +
                  (req ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#fde8e9] text-[#ee1522]">Wajib</span>' : '<span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500">Opsional</span>') +
                  '<span class="text-[10px] text-slate-400">Bobot: ' + it.bobotKriteria + '</span>' +
                '</div>' +
                '<div class="text-slate-900 font-medium text-xs sm:text-sm">' + esc(it.kriteria) + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-2 shrink-0">' +
                '<label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + (val === 1 ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50') + '">' +
                  '<input type="radio" name="cur-sc-' + esc(it.id) + '" data-cur-score="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" value="1" ' + (val === 1 ? 'checked' : '') + ' ' + (mySubmitted ? 'disabled' : '') + ' class="sr-only"> Ada (1)' +
                '</label>' +
                '<label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + (val === 0 ? 'border-red-500 bg-[#ee1522] text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50') + '">' +
                  '<input type="radio" name="cur-sc-' + esc(it.id) + '" data-cur-score="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" value="0" ' + (val === 0 ? 'checked' : '') + ' ' + (mySubmitted ? 'disabled' : '') + ' class="sr-only"> Tidak Ada (0)' +
                '</label>' +
              '</div>' +
            '</div>' +
            '<input type="text" data-cur-note="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" ' + (mySubmitted ? 'disabled' : '') + ' class="ice-input text-xs ' + (val === 0 ? 'border-amber-300 bg-white' : '') + '" placeholder="' + (val === 0 ? 'Wajib isi catatan perbaikan/alasan karena Tidak Ada (0)...' : 'Catatan/saran kurator (opsional)...') + '" value="' + esc(note) + '">' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="border border-slate-200 rounded-xl overflow-hidden bg-white">' +
          '<button type="button" data-cur-dim="' + dNo + '" class="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-2 text-left">' +
            '<div>' +
              '<div class="text-sm font-bold text-slate-900 capitalize">' + esc(dObj.name) + '</div>' +
              '<div class="text-[11px] text-slate-500">Bobot Dimensi: ' + dObj.bobot + '% • ' + dObj.items.length + ' kriteria</div>' +
            '</div>' +
            '<span class="text-xs font-bold text-[#ee1522]">' + (isOpen ? 'Tutup ▲' : 'Buka ▼') + '</span>' +
          '</button>' +
          (isOpen ? '<div class="p-4 space-y-2.5 border-t border-slate-200">' + rowsHtml + '</div>' : '') +
        '</div>'
      );
    }).join('');

    var blindBanner = !bothSubmitted
      ? '<div class="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 text-xs">' +
          '<div><strong class="text-[#fde8e9]">🔒 Mode Kurasi Independen (Blind):</strong> Anda login sebagai <strong>Kurator ' + slot + ' (' + esc(activeCur.name) + ')</strong>. Hasil penilaian kurator pasangan ' + (partnerSubmitted ? '<span class="text-emerald-400 font-bold">(sudah submit)</span>' : '(belum submit)') + ' disembunyikan sampai kedua kurator menyelesaikan kurasi.</div>' +
          '<span class="px-2.5 py-1 rounded bg-white/10 font-bold">SLA: 3 Hari</span>' +
        '</div>'
      : '<div class="p-4 rounded-xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-3 text-xs text-orange-900">' +
          '<div><strong>Kedua Kurator Telah Submit:</strong> Status pengajuan saat ini <strong>' + esc(sub.status) + '</strong>.</div>' +
          (sub.status === 'Tahap Rekonsiliasi' ? '<button type="button" data-open-cur-reconcile="' + esc(sub.id) + '" class="px-3.5 py-2 rounded-lg font-bold btn-ice-primary">Buka Ruang Rekonsiliasi →</button>' : '') +
        '</div>';

    var microSwitchHtml = isMicroSub
      ? '<div class="flex gap-2">' +
          '<button type="button" data-cur-rubric-tab="micro" class="px-3.5 py-2 rounded-lg text-xs font-bold ' + (showMicroTable ? 'bg-[#ee1522] text-white' : 'bg-white border border-slate-200 text-slate-700') + '">1. Rubrik Micro-credential (50)</button>' +
          '<button type="button" data-cur-rubric-tab="course" class="px-3.5 py-2 rounded-lg text-xs font-bold ' + (!showMicroTable ? 'bg-[#ee1522] text-white' : 'bg-white border border-slate-200 text-slate-700') + '">2. Rubrik Course Penyusun (108)</button>' +
        '</div>'
      : '';

    return (
      '<div class="space-y-5">' +
        renderCuratorSwitcherBar(state) +
        '<div class="ice-card p-4 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="flex-1 min-w-[240px]">' +
            '<label class="block text-[11px] font-bold uppercase text-slate-500 mb-1">Pilih Tugas Pengajuan</label>' +
            '<select id="cur-select-sub" class="ice-input">' + subOptions + '</select>' +
          '</div>' +
          '<button type="button" data-nav-page="cur-tasks" class="px-3.5 py-2 rounded-lg text-xs font-semibold btn-ice-outline">← Daftar Tugas</button>' +
        '</div>' +

        blindBanner +

        '<!-- LMS Access & Quick Preset -->' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4">' +
          '<div class="lg:col-span-7 ice-card p-4 space-y-2">' +
            '<div class="text-xs font-extrabold text-slate-900 uppercase">Bahan Kurasi & Akses Uji LMS</div>' +
            '<div class="text-sm font-bold text-slate-900">' + esc(sub.title) + ' <span class="text-xs font-normal text-slate-500">(' + esc(sub.serviceType) + ' • ' + esc(sub.learningMode) + ')</span></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">' +
              '<div class="p-2 rounded bg-slate-50 border border-slate-200"><span class="text-slate-500 block">URL LMS</span><strong class="break-all">' + esc(sub.lmsUrl || '-') + '</strong></div>' +
              '<div class="p-2 rounded bg-slate-50 border border-slate-200"><span class="text-slate-500 block">Username</span><strong>' + esc(sub.lmsUser || 'kurator_demo') + '</strong></div>' +
              '<div class="p-2 rounded bg-slate-50 border border-slate-200"><span class="text-slate-500 block">Password</span><strong>' + esc(sub.lmsPass || 'Demo#2026') + '</strong></div>' +
            '</div>' +
          '</div>' +
          '<div class="lg:col-span-5 ice-card p-4 flex flex-col justify-between gap-3">' +
            '<div>' +
              '<div class="flex items-center justify-between text-xs"><span class="text-slate-500 font-semibold">Progress Penilaian</span><strong>' + filledCount + ' / ' + totalCriteriaCount + '</strong></div>' +
              '<div class="flex items-center justify-between text-xs mt-1"><span class="text-slate-500 font-semibold">Estimasi Skor (Skala 400 Placeholder)</span><strong class="text-base ' + (preview.overallPass ? 'text-emerald-700' : 'text-[#ee1522]') + '">' + preview.totalScore + ' / 347.94</strong></div>' +
            '</div>' +
            (!mySubmitted
              ? '<div class="flex flex-wrap gap-1.5">' +
                  '<button type="button" data-cur-preset="pass" class="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Preset: Lulus</button>' +
                  '<button type="button" data-cur-preset="fail" class="px-2.5 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold">Preset: Belum Lulus</button>' +
                  '<button type="button" data-cur-preset="diff" class="px-2.5 py-1.5 rounded bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold">Preset: Picu Rekonsiliasi</button>' +
                '</div>'
              : '<div class="text-xs font-bold text-emerald-700">✓ Anda sudah melakukan submit final untuk tahap ini.</div>') +
          '</div>' +
        '</div>' +

        microSwitchHtml +

        '<div class="space-y-3">' + accordionHtml + '</div>' +

        (!mySubmitted
          ? '<div class="ice-card p-4 sticky bottom-3 shadow-lg flex flex-wrap items-center justify-between gap-3 border-[#ee1522]/30">' +
              '<div class="text-xs text-slate-600">Terisi <strong>' + filledCount + '</strong> dari <strong>' + totalCriteriaCount + '</strong> kriteria • Estimasi total: <strong>' + preview.totalScore + '</strong></div>' +
              '<div class="flex gap-2">' +
                '<button type="button" id="btn-cur-save-draft" data-sub-id="' + esc(sub.id) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-outline">Simpan Draft</button>' +
                '<button type="button" id="btn-cur-submit-final" data-sub-id="' + esc(sub.id) + '" class="px-5 py-2 rounded-lg text-xs font-bold btn-ice-primary">Submit Penilaian Final →</button>' +
              '</div>' +
            '</div>'
          : '') +
      '</div>'
    );
  }

  function renderCuratorReconcile(state) {
    var esc = window.ICEApp.Layout.esc;
    var activeCur = getActiveCurator(state);
    var reconSubs = state.submissions.filter(function (s) {
      return s.status === 'Tahap Rekonsiliasi' || s.status === 'Rekonsiliasi Melewati Batas';
    });
    var sub = reconSubs.find(function (s) { return s.id === state.selectedCuratorSubId; }) || reconSubs[0];

    if (!sub) {
      return (
        '<div class="space-y-4">' +
          renderCuratorSwitcherBar(state) +
          '<div class="ice-card p-8 text-center space-y-3">' +
            '<div class="text-base font-bold text-slate-900">Tidak ada pengajuan di Tahap Rekonsiliasi</div>' +
            '<p class="text-xs text-slate-600">Rekonsiliasi hanya muncul apabila kedua kurator telah submit dan sistem mendeteksi perbedaan skor atau keputusan dimensi.</p>' +
            '<button type="button" data-nav-page="cur-tasks" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Kembali ke Daftar Tugas</button>' +
          '</div>' +
        '</div>'
      );
    }

    var ass = state.assessments[sub.id];
    var slot = (sub.curators || []).indexOf(activeCur.id) === 1 ? 2 : 1;
    var wc = getWorkingCopy(state, sub.id, slot);
    var res1 = window.ICEApp.Store.evaluateCuratorPreview(sub, slot === 1 ? wc.scores : ass.curator1.scores);
    var res2 = window.ICEApp.Store.evaluateCuratorPreview(sub, slot === 2 ? wc.scores : ass.curator2.scores);

    var dimCompareRows = res1.dimensions.map(function (d1, idx) {
      var d2 = res2.dimensions[idx];
      var diffDecision = d1.pass !== (d2 && d2.pass);
      var diffScore = Math.abs(d1.score - (d2 ? d2.score : 0)) > 10;
      var hasDiff = diffDecision || diffScore;
      return (
        '<tr class="border-t border-slate-100 text-xs ' + (hasDiff ? 'bg-orange-50/60' : '') + '">' +
          '<td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(d1.dim) + '</td>' +
          '<td class="py-2.5 px-3 text-center"><strong>' + d1.score + '%</strong> <span class="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold ' + (d1.pass ? 'badge-success' : 'badge-danger') + '">' + (d1.pass ? 'Lolos' : 'Tidak Lolos') + '</span></td>' +
          '<td class="py-2.5 px-3 text-center"><strong>' + (d2 ? d2.score : 0) + '%</strong> <span class="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold ' + (d2 && d2.pass ? 'badge-success' : 'badge-danger') + '">' + (d2 && d2.pass ? 'Lolos' : 'Tidak Lolos') + '</span></td>' +
          '<td class="py-2.5 px-3 text-right">' + (hasDiff ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-orange">Perlu Rekonsiliasi</span>' : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-success">Selaras</span>') + '</td>' +
        '</tr>'
      );
    }).join('');

    // Criteria differing between K1 and K2
    var allItems = (window.ICEApp.RUBRIC_COURSE || []).concat(sub.serviceType === 'Program Mikrokredensial' ? (window.ICEApp.RUBRIC_MICRO || []) : []);
    var scores1 = slot === 1 ? wc.scores : ass.curator1.scores;
    var scores2 = slot === 2 ? wc.scores : ass.curator2.scores;
    var notes1 = slot === 1 ? wc.notes : (ass.curator1.notes || {});
    var notes2 = slot === 2 ? wc.notes : (ass.curator2.notes || {});

    var diffItems = allItems.filter(function (it) {
      var s1 = scores1[it.id];
      var s2 = scores2[it.id];
      if (showAllInReconcile) return true;
      return s1 !== s2;
    });

    var diffHtml = diffItems.length ? diffItems.map(function (it) {
      var s1 = scores1[it.id];
      var s2 = scores2[it.id];
      var myVal = slot === 1 ? s1 : s2;
      var myNote = slot === 1 ? (notes1[it.id] || '') : (notes2[it.id] || '');
      return (
        '<div class="p-3.5 rounded-xl border ' + (s1 !== s2 ? 'border-orange-300 bg-orange-50/40' : 'border-slate-200 bg-white') + ' space-y-2">' +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div class="text-xs flex-1">' +
              '<span class="font-mono text-slate-400 mr-1">' + esc(it.id) + '</span>' +
              '<span class="font-bold text-slate-700">' + esc(it.dimensi) + ' → ' + esc(it.komponen) + '</span>' +
              '<div class="text-slate-900 font-semibold mt-0.5">' + esc(it.kriteria) + '</div>' +
            '</div>' +
            '<div class="flex items-center gap-2 text-[11px] shrink-0">' +
              '<span class="px-2 py-0.5 rounded bg-slate-100 font-bold">K1: ' + (s1 === 1 ? 'Ada (1)' : 'Tidak Ada (0)') + '</span>' +
              '<span class="px-2 py-0.5 rounded bg-slate-100 font-bold">K2: ' + (s2 === 1 ? 'Ada (1)' : 'Tidak Ada (0)') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">' +
            '<div class="text-[11px] text-slate-600">Ubah Penilaian Anda (<strong>Kurator ' + slot + '</strong>):</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<label class="px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer ' + (myVal === 1 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200') + '">' +
                '<input type="radio" name="rec-sc-' + esc(it.id) + '" data-cur-score="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" value="1" ' + (myVal === 1 ? 'checked' : '') + ' class="sr-only"> Ada (1)' +
              '</label>' +
              '<label class="px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer ' + (myVal === 0 ? 'bg-[#ee1522] text-white border-[#ee1522]' : 'bg-white text-slate-700 border-slate-200') + '">' +
                '<input type="radio" name="rec-sc-' + esc(it.id) + '" data-cur-score="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" value="0" ' + (myVal === 0 ? 'checked' : '') + ' class="sr-only"> Tidak Ada (0)' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<input type="text" data-cur-note="' + esc(it.id) + '" data-sub-id="' + esc(sub.id) + '" class="ice-input text-xs" placeholder="Alasan perubahan / catatan rekonsiliasi..." value="' + esc(myNote) + '">' +
        '</div>'
      );
    }).join('') : '<div class="p-4 text-xs text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200 font-semibold">Seluruh kriteria sudah sama! Klik "Simpan Revisi & Bandingkan Ulang" untuk menyelesaikan rekonsiliasi.</div>';

    var chatHtml = (ass.discussions || []).map(function (m) {
      var mine = m.authorId === activeCur.id;
      return (
        '<div class="p-3 rounded-xl text-xs ' + (mine ? 'bg-[#fde8e9]/60 border border-[#ee1522]/20 ml-6' : 'bg-slate-100 border border-slate-200 mr-6') + '">' +
          '<div class="flex items-center justify-between gap-2 mb-1">' +
            '<strong class="text-slate-900">' + esc(m.authorName) + '</strong>' +
            '<span class="text-[10px] text-slate-500">' + esc(m.time) + '</span>' +
          '</div>' +
          '<p class="text-slate-800 leading-relaxed">' + esc(m.text) + '</p>' +
        '</div>'
      );
    }).join('');

    var reasonsHtml = (ass.reconcileReasons || []).map(function (r) {
      return '<li>' + esc(r) + '</li>';
    }).join('');

    return (
      '<div class="space-y-5">' +
        renderCuratorSwitcherBar(state) +
        '<div class="p-4 rounded-xl bg-orange-50 border-2 border-orange-300 flex flex-wrap items-center justify-between gap-3">' +
          '<div>' +
            '<div class="text-xs font-extrabold text-orange-800 uppercase">Ruang Rekonsiliasi Hasil Kurasi • SLA 2 Hari (Dimulai: ' + esc(ass.reconcileStartedAt || '-') + ')</div>' +
            '<h2 class="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">' + esc(sub.title) + '</h2>' +
            '<ul class="list-disc pl-5 text-xs text-orange-900 mt-1">' + reasonsHtml + '</ul>' +
          '</div>' +
          '<div class="text-right text-xs">' +
            '<div>Skor Total K1: <strong>' + res1.totalScore + '</strong></div>' +
            '<div>Skor Total K2: <strong>' + res2.totalScore + '</strong></div>' +
            '<div class="text-[11px] text-slate-500">Ambang Lulus: 347.94</div>' +
          '</div>' +
        '</div>' +

        '<!-- Comparison Table -->' +
        '<div class="ice-card p-5 overflow-x-auto">' +
          '<h3 class="text-sm font-bold text-slate-900 mb-3">Perbandingan Skor & Keputusan per Dimensi</h3>' +
          '<table class="w-full text-left border-collapse">' +
            '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200"><th class="py-2 px-3">Dimensi</th><th class="py-2 px-3 text-center">Kurator 1</th><th class="py-2 px-3 text-center">Kurator 2</th><th class="py-2 px-3 text-right">Status</th></tr></thead>' +
            '<tbody>' + dimCompareRows + '</tbody>' +
          '</table>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
          '<!-- Left: Differing Criteria & Revision -->' +
          '<div class="lg:col-span-7 ice-card p-5 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<h3 class="text-sm font-bold text-slate-900">Kriteria Berselisih (' + diffItems.length + ')</h3>' +
              '<div class="flex gap-2">' +
                '<button type="button" id="btn-rec-align" data-sub-id="' + esc(sub.id) + '" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Samakan Nilai dengan Pasangan</button>' +
                '<button type="button" id="btn-rec-toggle-all" class="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-semibold">' + (showAllInReconcile ? 'Hanya yang Berselisih' : 'Lihat Semua') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">' + diffHtml + '</div>' +
            '<div class="pt-3 border-t border-slate-200 flex justify-end">' +
              '<button type="button" id="btn-rec-submit" data-sub-id="' + esc(sub.id) + '" class="px-5 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Simpan Revisi & Bandingkan Ulang →</button>' +
            '</div>' +
          '</div>' +

          '<!-- Right: Discussion Thread -->' +
          '<div class="lg:col-span-5 ice-card p-5 flex flex-col justify-between gap-3">' +
            '<div>' +
              '<h3 class="text-sm font-bold text-slate-900 mb-1">Ruang Diskusi Antar-Kurator</h3>' +
              '<p class="text-[11px] text-slate-500 mb-3">Seluruh komunikasi tercatat otomatis di Audit Trail sistem.</p>' +
              '<div class="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">' + (chatHtml || '<div class="text-xs text-slate-400 text-center py-8">Belum ada pesan diskusi.</div>') + '</div>' +
            '</div>' +
            '<form id="form-reconcile-chat" data-sub-id="' + esc(sub.id) + '" class="pt-3 border-t border-slate-200 flex gap-2">' +
              '<input id="rec-chat-input" type="text" required class="ice-input text-xs" placeholder="Tulis klarifikasi atau alasan perubahan...">' +
              '<button type="submit" class="px-3.5 py-2 rounded-lg text-xs font-bold btn-ice-primary shrink-0">Kirim</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCuratorHonor(state) {
    var esc = window.ICEApp.Layout.esc;
    var activeCur = getActiveCurator(state);
    var mySks = (state.skList || []).filter(function (sk) {
      return activeCur && sk.curatorId === activeCur.id;
    });

    var readyCount = mySks.filter(function (x) { return x.status === 'SK Terbit'; }).length;
    var waitingCount = mySks.filter(function (x) { return x.status === 'Diajukan Kurator'; }).length;
    var paidTotal = mySks.filter(function (x) { return x.status === 'Sudah Dibayar' || x.status === 'Disetujui Keuangan'; }).reduce(function (a, b) { return a + b.amount; }, 0);

    var skCards = mySks.length ? mySks.map(function (sk) {
      var badgeCls = sk.status === 'Sudah Dibayar' || sk.status === 'Disetujui Keuangan' ? 'badge-success' : (sk.status === 'Diajukan Kurator' ? 'badge-info' : 'badge-warn');
      return (
        '<div class="ice-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">' +
            '<div>' +
              '<div class="text-xs font-mono font-bold text-[#ee1522]">' + esc(sk.id) + ' • Terbit: ' + esc(sk.issuedAt) + '</div>' +
              '<h3 class="text-base font-extrabold text-slate-900 mt-0.5">' + esc(sk.submissionTitle) + '</h3>' +
              '<div class="text-xs text-slate-500">ID Pengajuan: ' + esc(sk.submissionId) + ' • Honor Jasa Kurator: <strong class="text-slate-900">' + formatRp(sk.amount) + '</strong></div>' +
            '</div>' +
            '<span class="px-3 py-1 rounded-full text-xs font-bold ' + badgeCls + '">' + esc(sk.status) + '</span>' +
          '</div>' +
          (sk.status === 'SK Terbit'
            ? '<form class="form-claim-sk grid grid-cols-1 sm:grid-cols-3 gap-3 items-end" data-sk-id="' + esc(sk.id) + '">' +
                '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Rekening Bank *</label><input type="text" required class="ice-input sk-bank text-xs" value="' + esc(sk.bankAccount) + '"></div>' +
                '<div><label class="block text-xs font-semibold text-slate-700 mb-1">NPWP *</label><input type="text" required class="ice-input sk-npwp text-xs" value="' + esc(sk.npwp) + '"></div>' +
                '<button type="submit" class="px-4 py-2.5 rounded-lg text-xs font-bold btn-ice-primary">Ajukan Pembayaran ke Keuangan →</button>' +
              '</form>'
            : '<div class="text-xs text-slate-600">Rekening: <strong>' + esc(sk.bankAccount) + '</strong> • NPWP: <strong>' + esc(sk.npwp) + '</strong>' + (sk.claimedAt ? ' • Diajukan: ' + esc(sk.claimedAt) : '') + '</div>') +
        '</div>'
      );
    }).join('') : '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada SK Kurator terbit untuk akun ini. Selesaikan penilaian kurasi agar SK terbit otomatis.</div>';

    return (
      '<div class="space-y-5">' +
        renderCuratorSwitcherBar(state) +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">SK Siap Diajukan</div><div class="text-2xl font-extrabold text-amber-600 mt-1">' + readyCount + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Menunggu Persetujuan Keuangan</div><div class="text-2xl font-extrabold text-sky-700 mt-1">' + waitingCount + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500">Honor Disetujui / Dibayar</div><div class="text-2xl font-extrabold text-emerald-700 mt-1">' + formatRp(paidTotal) + '</div></div>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">' +
          '<strong>Ketentuan SK Otomatis:</strong> 1 penugasan kurasi yang diselesaikan hingga tuntas menerbitkan <strong>1 SK</strong> secara otomatis. Kedua kurator yang menyelesaikan tugas memperoleh nilai honor yang sama.' +
        '</div>' +
        '<div class="space-y-3">' + skCards + '</div>' +
      '</div>'
    );
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderCurTasks = renderCuratorTasks;
  window.ICEApp.Pages.renderCurWorkspace = renderCuratorWorkspace;
  window.ICEApp.Pages.renderCurReconcile = renderCuratorReconcile;
  window.ICEApp.Pages.renderCurHonor = renderCuratorHonor;
  window.ICEApp.CuratorCtrl = {
    setTaskTab: function (t) { taskTab = t; },
    toggleDim: function (d) { openDim = String(openDim) === String(d) ? null : d; },
    setRubricTab: function (t) { workspaceRubricTab = t; openDim = 1; },
    toggleShowAllReconcile: function () { showAllInReconcile = !showAllInReconcile; },
    getWorkingCopy: getWorkingCopy,
    resetWorkingCopy: resetWorkingCopy,
    fillPreset: fillCuratorPreset,
    getActiveCurator: getActiveCurator
  };
})();
