window.ICEApp = window.ICEApp || {};

(function () {
  var dashFilter = { search: '', status: 'all', service: 'all' };

  var wizardState = {
    step: 1, // 1: Layanan & Bentuk, 2: Form 1:1 Rubrik & LMS, 3: Hasil AI Check
    existingId: null,
    serviceType: 'Course',
    learningMode: 'Self-Paced',
    title: '',
    bidangIlmu: window.ICEApp.BIDANG_ILMU[0],
    lmsUrl: '',
    lmsUser: '',
    lmsPass: '',
    publicConsent: false,
    // For Course: { [criteriaId]: value }
    courseFields: {},
    // For Program Mikrokredensial:
    microFields: {}, // { [criteriaId]: value }
    coursesInside: [
      { id: 'MC-CRS-1', title: 'Course Penyusun 1', bidangIlmu: window.ICEApp.BIDANG_ILMU[0], fields: {} }
    ],
    activeCourseTab: 0,
    openDim: 1,
    aiResult: null
  };

  var checkoutMethod = 'Virtual Account';
  var countdownSeconds = 23 * 3600 + 59 * 60 + 48;
  var timerStarted = false;

  function ensureTimer() {
    if (timerStarted) return;
    timerStarted = true;
    setInterval(function () {
      if (countdownSeconds > 0) countdownSeconds--;
      var el = document.getElementById('checkout-countdown');
      if (el) el.textContent = formatCountdown(countdownSeconds);
    }, 1000);
  }

  function formatCountdown(sec) {
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function isCourseCriteriaRequired(item, serviceType, learningMode) {
    if (serviceType === 'Program Mikrokredensial') {
      return !!item.wajibKredensialMikro || (learningMode === 'Self-Paced' ? !!item.wajibSelfPaced : !!item.wajibInstructorPaced);
    }
    return learningMode === 'Self-Paced' ? !!item.wajibSelfPaced : !!item.wajibInstructorPaced;
  }

  function fillWizardDemo(completeMode) {
    var isMicro = wizardState.serviceType === 'Program Mikrokredensial';
    wizardState.title = isMicro
      ? 'Program Mikrokredensial Kecerdasan Artifisial Terapan'
      : 'Pengembangan Aplikasi Web Modern & Aksesibel';
    wizardState.bidangIlmu = 'Teknologi Informasi & Ilmu Komputer';
    wizardState.lmsUrl = 'https://lms.univ-nusantara.ac.id/course/demo-kurasi';
    wizardState.lmsUser = 'kurator_uji_ice';
    wizardState.lmsPass = 'Kurasi#2026';
    wizardState.publicConsent = true;

    if (!isMicro) {
      wizardState.courseFields = {};
      window.ICEApp.RUBRIC_COURSE.forEach(function (it, idx) {
        var req = isCourseCriteriaRequired(it, 'Course', wizardState.learningMode);
        if (completeMode) {
          wizardState.courseFields[it.id] = 'Tersedia di LMS & Dokumen RPS Bagian ' + it.dimensiNo + ' (' + it.id + ')';
        } else {
          // Leave 3 mandatory criteria empty to simulate AI catching gaps
          if (req && (idx === 2 || idx === 30 || idx === 68)) {
            wizardState.courseFields[it.id] = '';
          } else if (req) {
            wizardState.courseFields[it.id] = 'Sudah dilengkapi pada modul/dokumen (' + it.id + ')';
          }
        }
      });
    } else {
      wizardState.microFields = {};
      window.ICEApp.RUBRIC_MICRO.forEach(function (it, idx) {
        var req = !!it.wajibKredensialMikro;
        if (completeMode) {
          wizardState.microFields[it.id] = 'Terpenuhi pada Dokumen Program Mikrokredensial (' + it.id + ')';
        } else if (req && idx === 3) {
          wizardState.microFields[it.id] = '';
        } else if (req) {
          wizardState.microFields[it.id] = 'Sudah tersedia (' + it.id + ')';
        }
      });

      wizardState.coursesInside = [
        { id: 'MC-CRS-1', title: 'Fundamental Machine Learning', bidangIlmu: wizardState.bidangIlmu, fields: {} },
        { id: 'MC-CRS-2', title: 'Implementasi AI pada Industri', bidangIlmu: wizardState.bidangIlmu, fields: {} }
      ];
      wizardState.coursesInside.forEach(function (crs, cIdx) {
        window.ICEApp.RUBRIC_COURSE.forEach(function (it, idx) {
          var req = isCourseCriteriaRequired(it, 'Program Mikrokredensial', wizardState.learningMode);
          if (completeMode) {
            crs.fields[it.id] = 'Tersedia di Course ' + (cIdx + 1) + ' (' + it.id + ')';
          } else if (req && cIdx === 0 && (idx === 0 || idx === 21)) {
            crs.fields[it.id] = '';
          } else if (req) {
            crs.fields[it.id] = 'Lengkap di Course ' + (cIdx + 1);
          }
        });
      });
      wizardState.activeCourseTab = 0;
    }
  }

  function evaluateAiPrecheck() {
    var missing = [];
    var totalChecked = 0;
    var passedCount = 0;

    if (!wizardState.title.trim()) missing.push({ group: 'Identitas Umum', id: 'GEN-TITLE', label: 'Judul Course / Program belum diisi', suggestion: 'Masukkan judul resmi Course atau Program Mikrokredensial.' });
    if (!wizardState.lmsUrl.trim() || !wizardState.lmsUser.trim() || !wizardState.lmsPass.trim()) {
      missing.push({ group: 'Akses Uji LMS', id: 'GEN-LMS', label: 'URL LMS atau Kredensial Uji Kurator belum lengkap', suggestion: 'Lengkapi URL LMS beserta username & password akun uji agar kurator dapat masuk.' });
    }
    if (!wizardState.publicConsent) {
      missing.push({ group: 'Persetujuan Publikasi', id: 'GEN-CONSENT', label: 'Persetujuan tampilan dokumen verifikasi publik belum dicentang', suggestion: 'Centang pernyataan persetujuan publikasi dokumen.' });
    }

    var dimSummary = [];

    if (wizardState.serviceType === 'Course') {
      var dimMap = {};
      window.ICEApp.RUBRIC_COURSE.forEach(function (it) {
        if (!isCourseCriteriaRequired(it, 'Course', wizardState.learningMode)) return;
        totalChecked++;
        if (!dimMap[it.dimensi]) dimMap[it.dimensi] = { name: it.dimensi, total: 0, ok: 0, missing: [] };
        dimMap[it.dimensi].total++;
        var val = (wizardState.courseFields[it.id] || '').trim();
        if (val) {
          passedCount++;
          dimMap[it.dimensi].ok++;
        } else {
          var itemErr = {
            group: it.dimensi,
            id: it.id,
            label: it.komponen + ' — ' + it.kriteria,
            suggestion: 'AI mendeteksi kolom/dokumen untuk kriteria wajib "' + it.kriteria + '" masih kosong.'
          };
          missing.push(itemErr);
          dimMap[it.dimensi].missing.push(itemErr);
        }
      });
      Object.keys(dimMap).forEach(function (k) { dimSummary.push(dimMap[k]); });
    } else {
      // Micro-credential rubric
      var mDimMap = {};
      window.ICEApp.RUBRIC_MICRO.forEach(function (it) {
        if (!it.wajibKredensialMikro) return;
        totalChecked++;
        var grp = '[Micro] ' + it.dimensi;
        if (!mDimMap[grp]) mDimMap[grp] = { name: grp, total: 0, ok: 0, missing: [] };
        mDimMap[grp].total++;
        var val = (wizardState.microFields[it.id] || '').trim();
        if (val) {
          passedCount++;
          mDimMap[grp].ok++;
        } else {
          var mErr = {
            group: grp,
            id: it.id,
            label: it.komponen + ' — ' + it.kriteria,
            suggestion: 'AI mendeteksi informasi Program Mikrokredensial untuk "' + it.kriteria + '" belum terisi.'
          };
          missing.push(mErr);
          mDimMap[grp].missing.push(mErr);
        }
      });
      Object.keys(mDimMap).forEach(function (k) { dimSummary.push(mDimMap[k]); });

      // Courses inside Micro-credential
      wizardState.coursesInside.forEach(function (crs, idx) {
        var cGrp = '[Course ' + (idx + 1) + ': ' + (crs.title || 'Tanpa Judul') + ']';
        var cStat = { name: cGrp, total: 0, ok: 0, missing: [] };
        window.ICEApp.RUBRIC_COURSE.forEach(function (it) {
          if (!isCourseCriteriaRequired(it, 'Program Mikrokredensial', wizardState.learningMode)) return;
          totalChecked++;
          cStat.total++;
          var val = ((crs.fields || {})[it.id] || '').trim();
          if (val) {
            passedCount++;
            cStat.ok++;
          } else {
            var cErr = {
              group: cGrp,
              id: it.id,
              label: it.dimensi + ' → ' + it.kriteria,
              suggestion: 'Lengkapi kriteria wajib pada ' + cGrp + '.'
            };
            missing.push(cErr);
            cStat.missing.push(cErr);
          }
        });
        dimSummary.push(cStat);
      });
    }

    var passed = missing.length === 0;
    return {
      passed: passed,
      totalChecked: totalChecked,
      passedCount: passedCount,
      missing: missing,
      dimSummary: dimSummary
    };
  }

  function renderDashboard(state) {
    var esc = window.ICEApp.Layout.esc;
    var subs = state.submissions;

    var needAction = subs.filter(function (s) {
      return ['Perlu Pelengkapan', 'Menunggu Pembayaran', 'Belum Lulus - Revisi Diperlukan'].indexOf(s.status) !== -1;
    }).length;
    var inReview = subs.filter(function (s) {
      return ['Sedang Dikurasi', 'Tahap Rekonsiliasi', 'Menunggu Penugasan Kurator', 'Menunggu Kurasi Ulang'].indexOf(s.status) !== -1;
    }).length;
    var passed = subs.filter(function (s) {
      return ['Lulus Kurasi', 'Sertifikat Berlaku'].indexOf(s.status) !== -1;
    }).length;

    var q = dashFilter.search.trim().toLowerCase();
    var filtered = subs.filter(function (s) {
      if (dashFilter.status !== 'all' && s.status !== dashFilter.status) return false;
      if (dashFilter.service !== 'all' && s.serviceType !== dashFilter.service) return false;
      if (q && (s.title + ' ' + s.id + ' ' + s.bidangIlmu).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var rowsHtml = filtered.length ? filtered.map(function (s) {
      var sm = window.ICEApp.STATUS_META[s.status] || { cls: 'badge-neutral' };
      var actionBtn = '<button data-open-sub="' + esc(s.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-semibold btn-ice-outline">Detail</button>';
      if (s.status === 'Menunggu Pembayaran') {
        var inv = state.invoices.find(function (i) { return i.submissionId === s.id && i.status === 'Menunggu Pembayaran'; });
        actionBtn = '<button data-pay-inv="' + esc(inv ? inv.id : '') + '" class="px-3 py-1.5 rounded-lg text-xs font-semibold btn-ice-primary">Bayar Tagihan</button>';
      } else if (s.status === 'Belum Lulus - Revisi Diperlukan') {
        actionBtn = '<button data-open-sub="' + esc(s.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-semibold btn-ice-primary">Revisi Sekarang</button>';
      } else if (s.status === 'Perlu Pelengkapan') {
        actionBtn = '<button data-edit-wizard="' + esc(s.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-semibold btn-ice-primary">Lengkapi Data</button>';
      }

      var reminderNote = (s.status === 'Belum Lulus - Revisi Diperlukan' && s.daysSinceRevisionNotice > 3)
        ? '<div class="mt-1 text-[11px] font-semibold text-amber-700">⏰ Pengingat Harian Aktif (' + s.daysSinceRevisionNotice + ' hari belum revisi)</div>'
        : '';

      var microCount = s.serviceType === 'Program Mikrokredensial' && s.coursesInside
        ? '<span class="text-[11px] text-slate-500 block">' + s.coursesInside.length + ' Course penyusun</span>'
        : '';

      return (
        '<tr class="border-t border-slate-100 hover:bg-slate-50/70">' +
          '<td class="py-3 px-3 align-top">' +
            '<div class="text-xs font-mono text-slate-500">' + esc(s.id) + '</div>' +
            '<div class="text-[11px] text-slate-400">Versi ' + esc(s.courseVersion || 'v1.0') + '</div>' +
          '</td>' +
          '<td class="py-3 px-3 align-top">' +
            '<div class="text-sm font-bold text-slate-900">' + esc(s.title) + '</div>' +
            '<div class="text-xs text-slate-500">' + esc(s.bidangIlmu) + '</div>' +
            reminderNote +
          '</td>' +
          '<td class="py-3 px-3 align-top text-xs text-slate-700">' +
            '<strong>' + esc(s.serviceType) + '</strong>' +
            '<span class="block text-slate-500">' + esc(s.learningMode) + '</span>' +
            microCount +
          '</td>' +
          '<td class="py-3 px-3 align-top">' +
            '<span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ' + sm.cls + '">' + esc(s.status) + '</span>' +
          '</td>' +
          '<td class="py-3 px-3 align-top text-right whitespace-nowrap">' +
            '<div class="flex justify-end gap-1.5">' + actionBtn + '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('') : '<tr><td colspan="5" class="p-8 text-center text-sm text-slate-500">Belum ada pengajuan yang cocok dengan filter.</td></tr>';

    var statusOpts = '<option value="all">Semua Status</option>' +
      Object.keys(window.ICEApp.STATUS_META).map(function (st) {
        return '<option value="' + esc(st) + '"' + (dashFilter.status === st ? ' selected' : '') + '>' + esc(st) + '</option>';
      }).join('');

    return (
      '<div class="space-y-5">' +
        '<!-- Top Hero Action -->' +
        '<div class="ice-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-[#ee1522]">' +
          '<div>' +
            '<h2 class="text-lg font-extrabold text-slate-900">Pemantauan Pengajuan Kurasi Anda</h2>' +
            '<p class="text-xs sm:text-sm text-slate-600 mt-0.5">Kelola seluruh pengajuan <strong>Course</strong> dan <strong>Program Mikrokredensial</strong>, pantau status kurasi, tagihan, hingga revisi dalam satu halaman.</p>' +
          '</div>' +
          '<button id="btn-new-submission" class="px-4 py-2.5 rounded-lg text-sm font-bold btn-ice-primary shrink-0">+ Ajukan Kurasi Baru</button>' +
        '</div>' +

        '<!-- KPI Grid -->' +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">' +
          '<div class="ice-card p-4"><div class="text-xs text-slate-500 font-medium">Total Pengajuan</div><div class="text-2xl font-extrabold text-slate-900 mt-1">' + subs.length + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-amber-700 font-medium">Perlu Aksi Anda</div><div class="text-2xl font-extrabold text-amber-600 mt-1">' + needAction + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-purple-700 font-medium">Proses Kurasi</div><div class="text-2xl font-extrabold text-purple-700 mt-1">' + inReview + '</div></div>' +
          '<div class="ice-card p-4"><div class="text-xs text-emerald-700 font-medium">Lulus & Sertifikat Aktif</div><div class="text-2xl font-extrabold text-emerald-700 mt-1">' + passed + '</div></div>' +
        '</div>' +

        '<!-- Filter & Table -->' +
        '<div class="ice-card p-4 sm:p-5 space-y-4">' +
          '<div class="grid grid-cols-1 sm:grid-cols-4 gap-3">' +
            '<input id="cd-search" type="text" class="ice-input sm:col-span-2" placeholder="Cari judul, ID pengajuan, atau bidang ilmu..." value="' + esc(dashFilter.search) + '">' +
            '<select id="cd-service" class="ice-input">' +
              '<option value="all">Semua Layanan</option>' +
              '<option value="Course"' + (dashFilter.service === 'Course' ? ' selected' : '') + '>Course</option>' +
              '<option value="Program Mikrokredensial"' + (dashFilter.service === 'Program Mikrokredensial' ? ' selected' : '') + '>Program Mikrokredensial</option>' +
            '</select>' +
            '<select id="cd-status" class="ice-input">' + statusOpts + '</select>' +
          '</div>' +
          '<div class="overflow-x-auto">' +
            '<table class="w-full text-left border-collapse">' +
              '<thead><tr class="text-[11px] uppercase text-slate-500 border-b border-slate-200">' +
                '<th class="py-2 px-3">ID / Versi</th>' +
                '<th class="py-2 px-3">Judul & Bidang Ilmu</th>' +
                '<th class="py-2 px-3">Layanan</th>' +
                '<th class="py-2 px-3">Status</th>' +
                '<th class="py-2 px-3 text-right">Aksi</th>' +
              '</tr></thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderRubricFormBlock(items, valuesMap, prefix, serviceType, learningMode, isMicroTable) {
    var esc = window.ICEApp.Layout.esc;
    var dims = {};
    items.forEach(function (it) {
      if (!dims[it.dimensiNo]) dims[it.dimensiNo] = { name: it.dimensi, items: [] };
      dims[it.dimensiNo].items.push(it);
    });

    return Object.keys(dims).map(function (dNo) {
      var dObj = dims[dNo];
      var reqCount = 0;
      var reqFilled = 0;
      dObj.items.forEach(function (it) {
        var req = isMicroTable ? !!it.wajibKredensialMikro : isCourseCriteriaRequired(it, serviceType, learningMode);
        if (req) {
          reqCount++;
          if ((valuesMap[it.id] || '').trim()) reqFilled++;
        }
      });
      var isOpen = String(wizardState.openDim) === String(dNo);

      var rowsHtml = dObj.items.map(function (it) {
        var req = isMicroTable ? !!it.wajibKredensialMikro : isCourseCriteriaRequired(it, serviceType, learningMode);
        var val = valuesMap[it.id] || '';
        return (
          '<div class="p-3 rounded-lg border ' + (req && !val.trim() ? 'border-slate-200 bg-white' : 'border-emerald-200 bg-emerald-50/30') + '">' +
            '<div class="flex flex-wrap items-start justify-between gap-2 mb-1.5">' +
              '<div class="text-xs font-semibold text-slate-800">' +
                '<span class="font-mono text-slate-400 mr-1.5">' + esc(it.id) + '</span>' +
                '<span class="text-slate-500">[' + esc(it.komponen) + ']</span> ' +
                esc(it.kriteria) +
              '</div>' +
              (req
                ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-[#fde8e9] text-[#ee1522] shrink-0">Wajib</span>'
                : '<span class="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500 shrink-0">Opsional</span>') +
            '</div>' +
            '<input type="text" data-rubric-input="' + esc(prefix) + '" data-criteria-id="' + esc(it.id) + '" class="ice-input text-xs" placeholder="Masukkan keterangan, tautan dokumen/LMS, atau bukti pendukung..." value="' + esc(val) + '">' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="border border-slate-200 rounded-xl overflow-hidden bg-white">' +
          '<button type="button" data-toggle-dim="' + dNo + '" class="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-3 text-left">' +
            '<div>' +
              '<div class="text-sm font-bold text-slate-900 capitalize">' + esc(dObj.name) + '</div>' +
              '<div class="text-[11px] text-slate-500">Item wajib terisi: <strong>' + reqFilled + ' / ' + reqCount + '</strong> (Total ' + dObj.items.length + ' kriteria)</div>' +
            '</div>' +
            '<span class="text-xs font-bold ' + (reqFilled === reqCount ? 'text-emerald-700' : 'text-[#ee1522]') + '">' + (isOpen ? 'Tutup ▲' : 'Buka ▼') + '</span>' +
          '</button>' +
          (isOpen ? '<div class="p-4 space-y-2.5 border-t border-slate-200">' + rowsHtml + '</div>' : '') +
        '</div>'
      );
    }).join('');
  }

  function renderWizard(state) {
    var esc = window.ICEApp.Layout.esc;
    var s = wizardState;
    var stepLabels = [
      { n: 1, t: '1. Layanan & Bentuk' },
      { n: 2, t: '2. Form 1:1 Rubrik & LMS' },
      { n: 3, t: '3. Pemeriksaan Awal AI' },
      { n: 4, t: '4. Tagihan & Pembayaran' }
    ];

    var stepperHtml = stepLabels.map(function (st) {
      var active = s.step === st.n;
      var done = s.step > st.n;
      return (
        '<div class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold ' +
          (active ? 'bg-[#ee1522] text-white' : (done ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500')) + '">' +
          '<span>' + esc(st.t) + '</span>' +
        '</div>'
      );
    }).join('');

    var bodyHtml = '';

    if (s.step === 1) {
      var estCourse = window.ICEApp.Store.calculateTarif('Course', 1);
      var estMicro = window.ICEApp.Store.calculateTarif('Program Mikrokredensial', 2);
      bodyHtml = (
        '<div class="space-y-6">' +
          '<div>' +
            '<h3 class="text-sm font-bold text-slate-900 mb-2.5">Langkah 1A — Pilih Jenis Layanan Kurasi *</h3>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
              '<label class="p-4 rounded-xl border-2 cursor-pointer transition ' + (s.serviceType === 'Course' ? 'border-[#ee1522] bg-[#fde8e9]/30' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
                '<input type="radio" name="wiz-service" value="Course" ' + (s.serviceType === 'Course' ? 'checked' : '') + ' class="accent-[#ee1522] mr-2">' +
                '<span class="text-sm font-extrabold text-slate-900">Course Tunggal</span>' +
                '<p class="text-xs text-slate-600 mt-1.5">Kurasi untuk 1 mata kuliah/course daring menggunakan <strong>Rubrik Course (7 Dimensi, 108 kriteria)</strong>.</p>' +
                '<div class="mt-2 text-xs font-bold text-[#ee1522]">Estimasi tarif mulai ' + formatRp(estCourse.total) + ' (termasuk PPN 11%)</div>' +
              '</label>' +
              '<label class="p-4 rounded-xl border-2 cursor-pointer transition ' + (s.serviceType === 'Program Mikrokredensial' ? 'border-[#ee1522] bg-[#fde8e9]/30' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
                '<input type="radio" name="wiz-service" value="Program Mikrokredensial" ' + (s.serviceType === 'Program Mikrokredensial' ? 'checked' : '') + ' class="accent-[#ee1522] mr-2">' +
                '<span class="text-sm font-extrabold text-slate-900">Program Mikrokredensial</span>' +
                '<p class="text-xs text-slate-600 mt-1.5">Kurasi paket program + multi-course di dalamnya. Mengisi <strong>Rubrik Micro-credential (5 Dimensi)</strong> dilanjutkan <strong>Rubrik Course</strong> tiap mata kuliah.</p>' +
                '<div class="mt-2 text-xs font-bold text-[#ee1522]">Tarif Dasar + per Course (contoh 2 course: ' + formatRp(estMicro.total) + ')</div>' +
              '</label>' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<h3 class="text-sm font-bold text-slate-900 mb-2.5">Langkah 1B — Pilih Bentuk Pembelajaran *</h3>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
              '<label class="p-4 rounded-xl border-2 cursor-pointer transition ' + (s.learningMode === 'Self-Paced' ? 'border-[#ee1522] bg-[#fde8e9]/30' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
                '<input type="radio" name="wiz-mode" value="Self-Paced" ' + (s.learningMode === 'Self-Paced' ? 'checked' : '') + ' class="accent-[#ee1522] mr-2">' +
                '<span class="text-sm font-extrabold text-slate-900">Self-Paced</span>' +
                '<p class="text-xs text-slate-600 mt-1">Belajar mandiri sesuai kecepatan peserta (kriteria wajib mengikuti kolom <code>Self-Paced</code>).</p>' +
              '</label>' +
              '<label class="p-4 rounded-xl border-2 cursor-pointer transition ' + (s.learningMode === 'Instructor-paced' ? 'border-[#ee1522] bg-[#fde8e9]/30' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
                '<input type="radio" name="wiz-mode" value="Instructor-paced" ' + (s.learningMode === 'Instructor-paced' ? 'checked' : '') + ' class="accent-[#ee1522] mr-2">' +
                '<span class="text-sm font-extrabold text-slate-900">Instructor-paced</span>' +
                '<p class="text-xs text-slate-600 mt-1">Dipandu pengajar/tutor dengan jadwal terstruktur (kriteria Tutor, Vicon, dll. menjadi wajib).</p>' +
              '</label>' +
            '</div>' +
          '</div>' +

          '<div class="flex justify-end pt-3 border-t border-slate-200">' +
            '<button type="button" id="wiz-next-2" class="px-5 py-2.5 rounded-lg text-sm font-bold btn-ice-primary">Lanjut ke Pengisian Form →</button>' +
          '</div>' +
        '</div>'
      );
    } else if (s.step === 2) {
      var bidangOptions = window.ICEApp.BIDANG_ILMU.map(function (b) {
        return '<option value="' + esc(b) + '"' + (s.bidangIlmu === b ? ' selected' : '') + '>' + esc(b) + '</option>';
      }).join('');

      var rubricSectionHtml = '';
      if (s.serviceType === 'Course') {
        rubricSectionHtml = (
          '<div class="space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<h3 class="text-sm font-extrabold text-slate-900">Isian Data 1:1 Rubrik Course (7 Dimensi — Mode: ' + esc(s.learningMode) + ')</h3>' +
              '<span class="text-xs text-slate-500">Klik tiap Dimensi untuk membuka daftar kriteria</span>' +
            '</div>' +
            renderRubricFormBlock(window.ICEApp.RUBRIC_COURSE, s.courseFields, 'course', 'Course', s.learningMode, false) +
          '</div>'
        );
      } else {
        var courseTabsHtml = s.coursesInside.map(function (c, idx) {
          var active = s.activeCourseTab === idx;
          return (
            '<div class="inline-flex items-center gap-1 rounded-lg border ' + (active ? 'border-[#ee1522] bg-[#fde8e9]' : 'border-slate-200 bg-white') + ' p-1">' +
              '<button type="button" data-mc-tab="' + idx + '" class="px-2.5 py-1 text-xs font-bold ' + (active ? 'text-[#ee1522]' : 'text-slate-700') + '">Course ' + (idx + 1) + ': ' + esc(c.title || 'Baru') + '</button>' +
              (s.coursesInside.length > 1 ? '<button type="button" data-mc-del="' + idx + '" class="px-1.5 text-xs text-slate-400 hover:text-red-600" title="Hapus course">✕</button>' : '') +
            '</div>'
          );
        }).join('');
        var activeCrs = s.coursesInside[s.activeCourseTab] || s.coursesInside[0];

        rubricSectionHtml = (
          '<div class="space-y-6">' +
            '<div class="space-y-3">' +
              '<div class="p-3 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-between">' +
                '<span>Tahap 2A — Informasi & Materi Program Mikrokredensial (5 Dimensi)</span>' +
                '<span class="text-[#fde8e9]">Rubrik Micro-credential</span>' +
              '</div>' +
              renderRubricFormBlock(window.ICEApp.RUBRIC_MICRO, s.microFields, 'micro', 'Program Mikrokredensial', s.learningMode, true) +
            '</div>' +

            '<div class="space-y-3">' +
              '<div class="p-3 rounded-lg bg-[#ee1522] text-white text-xs font-bold flex flex-wrap items-center justify-between gap-2">' +
                '<span>Tahap 2B — Informasi Course Penyusun di dalam Program (7 Dimensi, Wajib Kredensial-Mikro)</span>' +
                '<button type="button" id="btn-add-mc-course" class="px-2.5 py-1 rounded bg-white text-[#ee1522] font-bold hover:bg-slate-100">+ Tambah Course</button>' +
              '</div>' +
              '<div class="flex flex-wrap gap-2">' + courseTabsHtml + '</div>' +
              '<div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">' +
                '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                  '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Judul Course #' + (s.activeCourseTab + 1) + ' *</label><input id="mc-crs-title" type="text" class="ice-input" value="' + esc(activeCrs.title) + '"></div>' +
                  '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Bidang Ilmu Course</label><input type="text" class="ice-input bg-slate-100" readonly value="' + esc(s.bidangIlmu) + '"></div>' +
                '</div>' +
                renderRubricFormBlock(window.ICEApp.RUBRIC_COURSE, activeCrs.fields, 'mc-course-' + s.activeCourseTab, 'Program Mikrokredensial', s.learningMode, false) +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      bodyHtml = (
        '<div class="space-y-5">' +
          '<!-- Quick Demo Fill Bar -->' +
          '<div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">' +
            '<div class="text-xs text-amber-900"><strong>Shortcut Demo Prototipe:</strong> Isi cepat semua 108/50 field rubrik untuk menguji Pemeriksaan Awal AI.</div>' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" id="wiz-demo-complete" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Isi Data Lengkap (Lulus AI)</button>' +
              '<button type="button" id="wiz-demo-partial" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">Isi Sebagian (Simulasi Kurang)</button>' +
            '</div>' +
          '</div>' +

          '<!-- General Identity & LMS -->' +
          '<div class="p-4 rounded-xl border border-slate-200 bg-white space-y-3">' +
            '<h3 class="text-sm font-extrabold text-slate-900">Identitas Utama & Kredensial Akses Uji LMS untuk Kurator</h3>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Judul ' + esc(s.serviceType) + ' *</label><input id="wiz-title" type="text" class="ice-input" placeholder="Masukkan judul resmi" value="' + esc(s.title) + '"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Bidang Ilmu (untuk Pencocokan Kurator) *</label><select id="wiz-bidang" class="ice-input">' + bidangOptions + '</select></div>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">URL LMS *</label><input id="wiz-lms-url" type="url" class="ice-input" placeholder="https://lms.kampus.ac.id/..." value="' + esc(s.lmsUrl) + '"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Username Uji Kurator *</label><input id="wiz-lms-user" type="text" class="ice-input" placeholder="kurator_demo" value="' + esc(s.lmsUser) + '"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Password Uji Kurator *</label><input id="wiz-lms-pass" type="text" class="ice-input" placeholder="Pass#2026" value="' + esc(s.lmsPass) + '"></div>' +
            '</div>' +
            '<p class="text-[11px] text-slate-500">Tip uji penugasan manual Super Admin: pilih bidang ilmu <strong>Kesehatan & Kedokteran</strong> untuk mensimulasikan kondisi kurator otomatis belum tersedia (&lt;2 kurator).</p>' +
          '</div>' +

          rubricSectionHtml +

          '<!-- Public Document Consent -->' +
          '<label class="flex items-start gap-2.5 p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">' +
            '<input id="wiz-consent" type="checkbox" ' + (s.publicConsent ? 'checked' : '') + ' class="mt-0.5 accent-[#ee1522]">' +
            '<span class="text-xs text-slate-700 leading-relaxed"><strong>Persetujuan Verifikasi Publik (Wajib):</strong> Saya menyatakan bahwa dokumen dan data yang diunggah adalah benar dan menyetujui bahwa dokumen tertentu dapat ditampilkan pada halaman verifikasi publik apabila lulus kurasi.</span>' +
          '</label>' +

          '<div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">' +
            '<button type="button" id="wiz-back-1" class="px-4 py-2 rounded-lg text-xs font-semibold btn-ice-outline">← Kembali ke Pilih Layanan</button>' +
            '<button type="button" id="wiz-run-ai" class="px-5 py-2.5 rounded-lg text-sm font-bold btn-ice-primary">Kirim untuk Pemeriksaan Awal (AI) →</button>' +
          '</div>' +
        '</div>'
      );
    } else if (s.step === 3) {
      var ai = s.aiResult || evaluateAiPrecheck();
      var summaryRows = ai.dimSummary.map(function (d) {
        var ok = d.missing.length === 0;
        return (
          '<div class="p-3 rounded-lg border ' + (ok ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50') + ' flex items-center justify-between gap-3">' +
            '<div>' +
              '<div class="text-xs sm:text-sm font-bold text-slate-900 capitalize">' + esc(d.name) + '</div>' +
              '<div class="text-[11px] text-slate-600">Item wajib terpenuhi: ' + d.ok + ' dari ' + d.total + '</div>' +
            '</div>' +
            (ok
              ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold badge-success">✓ Lengkap</span>'
              : '<span class="px-2.5 py-1 rounded-full text-xs font-bold badge-warn">✗ Kurang ' + d.missing.length + ' item</span>') +
          '</div>'
        );
      }).join('');

      var missingHtml = ai.missing.length ? (
        '<div class="p-4 rounded-xl border border-red-200 bg-red-50/60 space-y-2">' +
          '<div class="text-xs font-extrabold text-red-800 uppercase">Daftar Kekurangan yang Harus Dilengkapi (' + ai.missing.length + ')</div>' +
          '<ul class="space-y-2">' +
            ai.missing.map(function (m) {
              return '<li class="text-xs text-slate-800 bg-white p-2.5 rounded-lg border border-red-100">' +
                '<div class="font-bold text-red-700">' + esc(m.group) + ' • ' + esc(m.id) + '</div>' +
                '<div class="mt-0.5">' + esc(m.label) + '</div>' +
                '<div class="text-[11px] text-slate-500 mt-0.5">Saran AI: ' + esc(m.suggestion) + '</div>' +
              '</li>';
            }).join('') +
          '</ul>' +
        '</div>'
      ) : '';

      bodyHtml = (
        '<div class="space-y-5">' +
          '<div class="p-5 rounded-xl border-2 ' + (ai.passed ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50') + ' flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
            '<div>' +
              '<div class="text-xs font-bold uppercase ' + (ai.passed ? 'text-emerald-700' : 'text-amber-800') + '">Hasil Pemeriksaan Awal Sistem + AI</div>' +
              '<h3 class="text-lg font-extrabold text-slate-900 mt-0.5">' + (ai.passed ? 'Seluruh Persyaratan Wajib Lengkap!' : 'Pengajuan Belum Lengkap — Perlu Pelengkapan') + '</h3>' +
              '<p class="text-xs text-slate-700 mt-1">Total kriteria wajib diperiksa: <strong>' + ai.passedCount + ' / ' + ai.totalChecked + '</strong> terpenuhi.</p>' +
            '</div>' +
            (ai.passed
              ? '<button type="button" id="wiz-go-billing" class="px-5 py-2.5 rounded-lg text-sm font-bold btn-ice-primary shrink-0">Lanjut ke Tagihan & Pembayaran →</button>'
              : '<button type="button" id="wiz-back-2" class="px-5 py-2.5 rounded-lg text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white shrink-0">← Lengkapi Data yang Kurang</button>') +
          '</div>' +

          missingHtml +

          '<div class="space-y-2.5">' +
            '<h4 class="text-sm font-bold text-slate-900">Checklist Kelengkapan Otomatis per Bagian</h4>' +
            summaryRows +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="space-y-5">' +
        '<div class="ice-card p-4 flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap gap-2">' + stepperHtml + '</div>' +
          '<button type="button" data-nav-page="cust-dashboard" class="text-xs font-semibold text-slate-500 hover:text-[#ee1522]">Kembali ke Dashboard</button>' +
        '</div>' +
        '<div class="ice-card p-5 sm:p-6">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  function renderBilling(state) {
    ensureTimer();
    var esc = window.ICEApp.Layout.esc;
    var invoices = state.invoices;
    var activeInv = state.selectedInvoiceId
      ? invoices.find(function (i) { return i.id === state.selectedInvoiceId; })
      : invoices.find(function (i) { return i.status === 'Menunggu Pembayaran'; }) || invoices[0];

    var listHtml = invoices.map(function (inv) {
      var isSel = activeInv && activeInv.id === inv.id;
      return (
        '<button type="button" data-select-inv="' + esc(inv.id) + '" class="w-full text-left p-3.5 rounded-xl border transition ' + (isSel ? 'border-[#ee1522] bg-[#fde8e9]/40' : 'border-slate-200 bg-white hover:bg-slate-50') + '">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-xs font-mono font-bold text-slate-700">' + esc(inv.id) + '</span>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (inv.status === 'Lunas' ? 'badge-success' : 'badge-warn') + '">' + esc(inv.status) + '</span>' +
          '</div>' +
          '<div class="text-xs font-bold text-slate-900 mt-1 truncate">' + esc(inv.submissionTitle) + '</div>' +
          '<div class="text-xs font-semibold text-[#ee1522] mt-1">' + formatRp(inv.total) + '</div>' +
        '</button>'
      );
    }).join('');

    var detailHtml = '';
    if (!activeInv) {
      detailHtml = '<div class="ice-card p-8 text-center text-sm text-slate-500">Belum ada tagihan.</div>';
    } else {
      var isPaid = activeInv.status === 'Lunas';
      var itemRows = activeInv.items.map(function (it) {
        return '<div class="flex justify-between py-2 border-b border-slate-100 text-xs sm:text-sm"><span class="text-slate-600">' + esc(it.label) + '</span><span class="font-semibold text-slate-900">' + formatRp(it.amount) + '</span></div>';
      }).join('');

      var methodPanel = '';
      if (!isPaid) {
        var methods = ['Virtual Account', 'QRIS', 'Kartu Kredit / Debit'];
        var methodTabs = methods.map(function (m) {
          var act = checkoutMethod === m;
          return '<button type="button" data-pay-method="' + esc(m) + '" class="px-3 py-2 rounded-lg text-xs font-bold border ' + (act ? 'border-[#ee1522] bg-[#fde8e9] text-[#ee1522]' : 'border-slate-200 bg-white text-slate-700') + '">' + esc(m) + '</button>';
        }).join('');

        var methodBody = '';
        if (checkoutMethod === 'Virtual Account') {
          methodBody = '<div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"><div>Nomor Virtual Account (BCA / Mandiri / BNI):</div><div class="text-base font-mono font-extrabold text-slate-900">' + esc(activeInv.vaNumber) + '</div><div class="text-slate-500">Pembayaran akan terkonfirmasi otomatis oleh sistem setelah transfer selesai.</div></div>';
        } else if (checkoutMethod === 'QRIS') {
          methodBody = '<div class="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-4"><div class="w-20 h-20 bg-white border border-slate-300 rounded-lg flex items-center justify-center font-mono text-[10px] text-center p-1 font-bold">QRIS<br>ICE-PAY</div><div class="text-xs text-slate-600"><strong>Scan QRIS</strong> menggunakan aplikasi e-wallet atau mobile banking Anda untuk pembayaran instan.</div></div>';
        } else {
          methodBody = '<div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2 text-xs"><input class="ice-input col-span-2" value="4242 •••• •••• 4242" readonly><input class="ice-input" value="12/28" readonly><input class="ice-input" value="•••" readonly></div>';
        }

        methodPanel = (
          '<div class="space-y-3 pt-4 border-t border-slate-200">' +
            '<div class="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">' +
              '<span class="font-semibold text-amber-900">Batas Waktu Pembayaran (24 Jam):</span>' +
              '<span id="checkout-countdown" class="font-mono font-extrabold text-amber-800 text-sm">' + formatCountdown(countdownSeconds) + '</span>' +
            '</div>' +
            '<div class="text-xs font-bold text-slate-700">Pilih Metode Pembayaran (Dummy):</div>' +
            '<div class="flex flex-wrap gap-2">' + methodTabs + '</div>' +
            methodBody +
            '<button type="button" data-confirm-pay="' + esc(activeInv.id) + '" class="w-full py-3 rounded-lg text-sm font-bold btn-ice-primary">Simulasikan Pembayaran Berhasil →</button>' +
          '</div>'
        );
      } else {
        methodPanel = (
          '<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">' +
            '<div>' +
              '<div class="text-xs font-bold text-emerald-800">Pembayaran Dikonfirmasi Otomatis</div>' +
              '<div class="text-xs text-emerald-700 mt-0.5">Metode: ' + esc(activeInv.method) + ' • Dibayar pada: ' + esc(activeInv.paidAt) + '</div>' +
            '</div>' +
            '<button type="button" data-open-sub="' + esc(activeInv.submissionId) + '" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800">Pantau Status Kurasi →</button>' +
          '</div>'
        );
      }

      detailHtml = (
        '<div class="ice-card p-5 sm:p-6 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">' +
            '<div>' +
              '<div class="text-xs font-mono text-slate-500">INVOICE ' + esc(activeInv.id) + '</div>' +
              '<h3 class="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">' + esc(activeInv.submissionTitle) + '</h3>' +
              '<div class="text-xs text-slate-500">Layanan: ' + esc(activeInv.serviceType) + '</div>' +
            '</div>' +
            '<span class="px-3 py-1 rounded-full text-xs font-bold ' + (isPaid ? 'badge-success' : 'badge-warn') + '">' + esc(activeInv.status) + '</span>' +
          '</div>' +
          '<div>' +
            itemRows +
            '<div class="flex justify-between py-2 text-xs sm:text-sm"><span class="text-slate-600">Subtotal</span><span class="font-semibold">' + formatRp(activeInv.subtotal) + '</span></div>' +
            '<div class="flex justify-between py-2 text-xs sm:text-sm border-b border-slate-200"><span class="text-slate-600">PPN (11%)</span><span class="font-semibold">' + formatRp(activeInv.ppn) + '</span></div>' +
            '<div class="flex justify-between pt-3 text-base font-extrabold text-slate-900"><span>Total Tagihan</span><span class="text-[#ee1522]">' + formatRp(activeInv.total) + '</span></div>' +
          '</div>' +
          methodPanel +
        '</div>'
      );
    }

    return (
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
        '<div class="lg:col-span-4 space-y-3">' +
          '<div class="ice-card p-4 space-y-2.5">' +
            '<h3 class="text-sm font-bold text-slate-900">Daftar Tagihan (' + invoices.length + ')</h3>' +
            '<div class="space-y-2">' + listHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lg:col-span-8">' + detailHtml + '</div>' +
      '</div>'
    );
  }

  function renderSubmissionDetail(state) {
    var esc = window.ICEApp.Layout.esc;
    var sub = state.submissions.find(function (s) { return s.id === state.selectedSubmissionId; }) || state.submissions[0];
    if (!sub) return '<div class="ice-card p-6 text-sm text-slate-500">Pengajuan tidak ditemukan.</div>';

    var sm = window.ICEApp.STATUS_META[sub.status] || { cls: 'badge-neutral', desc: '' };
    var quotaTotal = state.tarif.freeRevisionQuota || 0;
    var quotaLeft = Math.max(0, quotaTotal - (sub.revisionUsed || 0));

    var curatorNames = (sub.curators || []).map(function (cid, idx) {
      var u = state.users.find(function (x) { return x.id === cid; });
      return 'Kurator ' + (idx + 1) + ': ' + (u ? u.name : cid);
    });

    var actionBannerHtml = '';
    if (sub.status === 'Perlu Pelengkapan') {
      actionBannerHtml = (
        '<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="text-xs text-amber-900"><strong>Perlu Pelengkapan:</strong> Terdapat ' + ((sub.aiMissingItems || []).length) + ' item wajib yang belum lengkap dari hasil Pemeriksaan Awal AI.</div>' +
          '<button type="button" data-edit-wizard="' + esc(sub.id) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Lengkapi Data di Wizard →</button>' +
        '</div>'
      );
    } else if (sub.status === 'Menunggu Pembayaran') {
      var pendInv = state.invoices.find(function (i) { return i.submissionId === sub.id && i.status === 'Menunggu Pembayaran'; });
      actionBannerHtml = (
        '<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="text-xs text-amber-900"><strong>Menunggu Pembayaran:</strong> Tagihan 24 jam telah diterbitkan agar proses dapat berlanjut ke penugasan 2 kurator.</div>' +
          '<button type="button" data-pay-inv="' + esc(pendInv ? pendInv.id : '') + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Bayar Tagihan Sekarang →</button>' +
        '</div>'
      );
    } else if (sub.status === 'Sertifikat Berlaku') {
      actionBannerHtml = (
        '<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="text-xs text-emerald-900"><strong>Lulus Kurasi & Sertifikat Berlaku (' + esc(sub.certificateId || '') + '):</strong> Sertifikat 2 halaman A4 Landscape siap diunduh dan diverifikasi publik.</div>' +
          '<button type="button" data-open-cert="' + esc(sub.id) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Lihat & Unduh Sertifikat →</button>' +
        '</div>'
      );
    } else if (sub.status === 'Sertifikat Tidak Berlaku') {
      actionBannerHtml = (
        '<div class="p-4 rounded-xl bg-red-50 border border-red-300 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="text-xs text-red-900"><strong>Sertifikat Tidak Berlaku:</strong> ' + esc(sub.revocationNote || 'Dinyatakan tidak berlaku berdasarkan keputusan Super Admin.') + ' Anda dapat mengajukan kurasi ulang berbayar.</div>' +
          '<button type="button" data-recure-revoked="' + esc(sub.id) + '" class="px-4 py-2 rounded-lg text-xs font-bold btn-ice-primary">Ajukan Kurasi Ulang (Berbayar) →</button>' +
        '</div>'
      );
    }

    var revisionHtml = '';
    if (sub.status === 'Belum Lulus - Revisi Diperlukan' && sub.lastScoreSummary) {
      var sc = sub.lastScoreSummary;
      var dimRows = sc.dimensionScores.map(function (d) {
        return (
          '<tr class="border-t border-slate-100 text-xs">' +
            '<td class="py-2 px-3 font-medium text-slate-800">' + esc(d.dim) + '</td>' +
            '<td class="py-2 px-3 font-bold text-slate-900 text-right">' + d.score + '</td>' +
            '<td class="py-2 px-3 text-slate-500 text-right">' + (d.min != null ? d.min : '-') + '</td>' +
            '<td class="py-2 px-3 text-right">' + (d.pass ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-success">Memenuhi</span>' : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold badge-danger">Di Bawah Minimum</span>') + '</td>' +
          '</tr>'
        );
      }).join('');

      var noteCards = sc.improvementNotes.map(function (n, idx) {
        return (
          '<div class="p-4 rounded-xl border border-amber-200 bg-white space-y-2">' +
            '<div class="flex flex-wrap items-start justify-between gap-2">' +
              '<div class="text-xs font-bold text-[#ee1522]">' + esc(n.dimensi) + ' → ' + esc(n.komponen) + '</div>' +
              '<label class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 cursor-pointer">' +
                '<input type="checkbox" class="rev-check-item accent-emerald-600" checked> Sudah Diperbaiki' +
              '</label>' +
            '</div>' +
            '<div class="text-xs font-semibold text-slate-900">' + esc(n.criteriaId) + ': ' + esc(n.kriteria) + '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">' +
              '<div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200"><span class="font-bold text-slate-700 block mb-0.5">Catatan Kurator 1:</span>' + esc(n.curator1Note) + '</div>' +
              '<div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200"><span class="font-bold text-slate-700 block mb-0.5">Catatan Kurator 2:</span>' + esc(n.curator2Note) + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      revisionHtml = (
        '<div class="ice-card p-5 space-y-5 border-2 border-amber-300">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
            '<div>' +
              '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold badge-warn">Belum Lulus — Revisi Diperlukan</span>' +
              '<h3 class="text-base font-extrabold text-slate-900 mt-1">Hasil Kurasi & Catatan Perbaikan (Dimensi → Komponen → Kriteria)</h3>' +
            '</div>' +
            '<div class="text-right">' +
              '<div class="text-xs text-slate-500">Skor Total / Ambang Lulus</div>' +
              '<div class="text-lg font-extrabold text-[#ee1522]">' + sc.totalScore + ' <span class="text-xs font-normal text-slate-500">/ ' + sc.passingThreshold + '</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="p-3.5 rounded-xl ' + (quotaLeft > 0 ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900') + ' text-xs flex flex-wrap items-center justify-between gap-2">' +
            '<div><strong>Kuota Kurasi Ulang Gratis (Pengaturan Super Admin):</strong> Sisa <strong>' + quotaLeft + ' dari ' + quotaTotal + '</strong> kesempatan gratis. ' + (quotaLeft > 0 ? 'Revisi kali ini GRATIS menggunakan 2 kurator yang sama.' : 'Kuota gratis habis — konfirmasi revisi akan menerbitkan tagihan bayar ulang.') + '</div>' +
          '</div>' +

          '<div class="overflow-x-auto border border-slate-200 rounded-lg">' +
            '<table class="w-full text-left border-collapse">' +
              '<thead><tr class="text-[11px] uppercase text-slate-500 bg-slate-50"><th class="py-2 px-3">Dimensi</th><th class="py-2 px-3 text-right">Skor</th><th class="py-2 px-3 text-right">Minimum</th><th class="py-2 px-3 text-right">Status</th></tr></thead>' +
              '<tbody>' + dimRows + '</tbody>' +
            '</table>' +
          '</div>' +

          '<div class="space-y-2.5">' +
            '<h4 class="text-sm font-bold text-slate-900">Catatan Perbaikan dari Kurator (' + sc.improvementNotes.length + ' Kriteria)</h4>' +
            noteCards +
          '</div>' +

          '<form id="form-confirm-revision" data-sub-id="' + esc(sub.id) + '" class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Perbarui URL LMS (jika berubah)</label><input id="rev-lms-url" type="url" class="ice-input" value="' + esc(sub.lmsUrl || '') + '"></div>' +
              '<div><label class="block text-xs font-semibold text-slate-700 mb-1">Ringkasan Perubahan Revisi *</label><input id="rev-summary" required class="ice-input" value="Telah melengkapi subtitle CC video, rubrik portofolio, dan aturan keterlambatan di LMS"></div>' +
            '</div>' +
            '<button type="submit" class="px-5 py-2.5 rounded-lg text-sm font-bold btn-ice-primary">' + (quotaLeft > 0 ? 'Konfirmasi Revisi Selesai (Gratis → Kurasi Ulang)' : 'Konfirmasi Revisi & Terbitkan Tagihan Kurasi Ulang') + '</button>' +
          '</form>' +
        '</div>'
      );
    }

    var versionsHtml = (sub.versions || []).map(function (v) {
      return '<div class="flex items-start gap-3 py-2 border-b border-slate-100 last:border-0 text-xs"><span class="px-2 py-0.5 rounded bg-slate-100 font-mono font-bold text-slate-800">' + esc(v.version) + '</span><div><div class="font-semibold text-slate-800">' + esc(v.note) + '</div><div class="text-slate-400">' + esc(v.date) + '</div></div></div>';
    }).join('');

    var relatedAudit = state.auditTrail.filter(function (a) {
      return a.target.indexOf(sub.id) !== -1;
    }).map(function (a) {
      return '<div class="py-2 border-b border-slate-100 last:border-0 text-xs"><div class="font-semibold text-slate-900">' + esc(a.action) + '</div><div class="text-slate-600">' + esc(a.actor) + ' • ' + esc(a.timestamp) + '</div>' + (a.detail ? '<div class="text-slate-500 mt-0.5">' + esc(a.detail) + '</div>' : '') + '</div>';
    }).join('');

    return (
      '<div class="space-y-5">' +
        '<div class="flex items-center justify-between">' +
          '<button type="button" data-nav-page="cust-dashboard" class="text-xs font-semibold text-slate-600 hover:text-[#ee1522]">← Kembali ke Dashboard Pengajuan</button>' +
        '</div>' +

        '<div class="ice-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">' +
            '<div>' +
              '<div class="text-xs font-mono text-slate-500">' + esc(sub.id) + ' • Versi Course: ' + esc(sub.courseVersion || 'v1.0') + ' • Versi Rubrik: ' + esc(sub.rubricVersion || 'v1.0') + '</div>' +
              '<h2 class="text-lg font-extrabold text-slate-900 mt-0.5">' + esc(sub.title) + '</h2>' +
              '<div class="text-xs text-slate-600 mt-0.5">' + esc(sub.serviceType) + ' (' + esc(sub.learningMode) + ') • ' + esc(sub.bidangIlmu) + '</div>' +
            '</div>' +
            '<span class="px-3 py-1 rounded-full text-xs font-bold ' + sm.cls + '">' + esc(sub.status) + '</span>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">' +
            '<div><span class="text-slate-500 block">Tautan LMS Uji</span><strong class="text-slate-900 break-all">' + esc(sub.lmsUrl || '-') + '</strong></div>' +
            '<div><span class="text-slate-500 block">Kurator Ditugaskan</span><strong class="text-slate-900">' + (curatorNames.length ? esc(curatorNames.join(' | ')) : 'Belum ditetapkan') + '</strong></div>' +
            '<div><span class="text-slate-500 block">Kuota Revisi Terpakai</span><strong class="text-slate-900">' + (sub.revisionUsed || 0) + ' dari ' + quotaTotal + ' gratis</strong></div>' +
          '</div>' +
        '</div>' +

        actionBannerHtml +

        revisionHtml +

        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-5">' +
          '<div class="ice-card p-5">' +
            '<h3 class="text-sm font-bold text-slate-900 mb-3">Riwayat Versi Pengajuan</h3>' +
            (versionsHtml || '<div class="text-xs text-slate-500">Belum ada riwayat versi.</div>') +
          '</div>' +
          '<div class="ice-card p-5">' +
            '<h3 class="text-sm font-bold text-slate-900 mb-3">Audit Trail Pengajuan (Akses Terbatas Pelanggan)</h3>' +
            (relatedAudit || '<div class="text-xs text-slate-500">Belum ada log audit tercatat untuk pengajuan ini.</div>') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function resetWizardNew() {
    wizardState.step = 1;
    wizardState.existingId = null;
    wizardState.title = '';
    wizardState.lmsUrl = '';
    wizardState.lmsUser = '';
    wizardState.lmsPass = '';
    wizardState.publicConsent = false;
    wizardState.courseFields = {};
    wizardState.microFields = {};
    wizardState.coursesInside = [
      { id: 'MC-CRS-1', title: 'Course Penyusun 1', bidangIlmu: wizardState.bidangIlmu, fields: {} }
    ];
    wizardState.activeCourseTab = 0;
    wizardState.openDim = 1;
    wizardState.aiResult = null;
  }

  function loadSubmissionToWizard(sub) {
    wizardState.existingId = sub.id;
    wizardState.serviceType = sub.serviceType;
    wizardState.learningMode = sub.learningMode;
    wizardState.title = sub.title;
    wizardState.bidangIlmu = sub.bidangIlmu;
    wizardState.lmsUrl = sub.lmsUrl || '';
    wizardState.lmsUser = sub.lmsUser || '';
    wizardState.lmsPass = sub.lmsPass || '';
    wizardState.publicConsent = !!sub.publicConsent;
    wizardState.courseFields = Object.assign({}, sub.rubricFields || {});
    wizardState.microFields = Object.assign({}, sub.microFields || {});
    if (sub.coursesInside && sub.coursesInside.length) {
      wizardState.coursesInside = JSON.parse(JSON.stringify(sub.coursesInside));
    }
    wizardState.step = 2;
    wizardState.openDim = 1;
    wizardState.aiResult = null;
  }

  window.ICEApp.Pages = window.ICEApp.Pages || {};
  window.ICEApp.Pages.renderCustDashboard = renderDashboard;
  window.ICEApp.Pages.renderCustWizard = renderWizard;
  window.ICEApp.Pages.renderCustBilling = renderBilling;
  window.ICEApp.Pages.renderCustDetail = renderSubmissionDetail;
  window.ICEApp.CustomerCtrl = {
    dashFilter: dashFilter,
    wizardState: wizardState,
    resetWizardNew: resetWizardNew,
    loadSubmissionToWizard: loadSubmissionToWizard,
    fillWizardDemo: fillWizardDemo,
    evaluateAiPrecheck: evaluateAiPrecheck,
    setCheckoutMethod: function (m) { checkoutMethod = m; },
    getCheckoutMethod: function () { return checkoutMethod; }
  };
})();

