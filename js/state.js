window.ICEApp = window.ICEApp || {};

(function () {
  var STORAGE_KEY = 'ice_kurasi_proto_v6';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nowMinute() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return (
      d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
    );
  }

  function createInitialState() {
    var ass = clone(window.ICEApp.SEED_ASSESSMENTS);
    // Populate full baseline scores for SUB-2026-004 so reconciliation table shows all 108 criteria cleanly
    if (ass['SUB-2026-004']) {
      var a4 = ass['SUB-2026-004'];
      (window.ICEApp.RUBRIC_COURSE || []).forEach(function (it) {
        if (a4.curator1.scores[it.id] === undefined) a4.curator1.scores[it.id] = 1;
        if (a4.curator2.scores[it.id] === undefined) {
          a4.curator2.scores[it.id] = (it.dimensiNo === 4 && !it.wajibSelfPaced) ? 0 : 1;
        }
      });
    }
    return {
      stage: 5,
      currentView: 'landing', // 'landing' | 'auth' | 'app'
      activeRole: 'PELANGGAN',
      currentUserId: null,
      activePage: 'cust-dashboard',
      authTab: 'login', // 'login' | 'reg-customer' | 'reg-internal' | 'reg-public'
      selectedSubmissionId: 'SUB-2026-003',
      selectedInvoiceId: null,
      selectedCuratorSubId: 'SUB-2026-001',
      selectedTicketId: 'TKT-2026-001',
      selectedCertId: 'ICE-CUR-2026-000184',
      showScenariosModal: false,
      users: clone(window.ICEApp.SEED_USERS),
      invites: clone(window.ICEApp.SEED_INVITES),
      submissions: clone(window.ICEApp.SEED_SUBMISSIONS),
      invoices: clone(window.ICEApp.SEED_INVOICES),
      assessments: ass,
      skList: clone(window.ICEApp.SEED_SKS),
      tickets: clone(window.ICEApp.SEED_TICKETS),
      publicDocs: clone(window.ICEApp.SEED_PUBLIC_DOCS),
      rubricVersions: clone(window.ICEApp.SEED_RUBRIC_VERSIONS),
      tarif: clone(window.ICEApp.DEFAULT_TARIF),
      notifications: clone(window.ICEApp.SEED_NOTIFICATIONS),
      auditTrail: clone(window.ICEApp.SEED_AUDIT)
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.users) return createInitialState();
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  var state = loadState();
  var listeners = [];

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in private mode
    }
  }

  function notify() {
    saveState();
    listeners.forEach(function (fn) {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function addAudit(actor, action, target, detail) {
    state.auditTrail.unshift({
      id: 'AUD-' + Date.now(),
      actor: actor,
      action: action,
      target: target,
      timestamp: nowMinute(),
      detail: detail || ''
    });
  }

  function addNotification(targetRole, title, message) {
    state.notifications.unshift({
      id: 'NTF-' + Date.now(),
      targetRole: targetRole,
      title: title,
      message: message,
      time: nowMinute(),
      read: false
    });
  }

  function isCriteriaMandatory(it, serviceType, learningMode, isMicroTable) {
    if (isMicroTable) return !!it.wajibKredensialMikro;
    if (serviceType === 'Program Mikrokredensial') {
      return !!it.wajibKredensialMikro || (learningMode === 'Self-Paced' ? !!it.wajibSelfPaced : !!it.wajibInstructorPaced);
    }
    return learningMode === 'Self-Paced' ? !!it.wajibSelfPaced : !!it.wajibInstructorPaced;
  }

  function evaluateCuratorScores(sub, scoresMap) {
    var items = [];
    (window.ICEApp.RUBRIC_COURSE || []).forEach(function (it) {
      items.push({ item: it, isMicro: false, key: it.id });
    });
    if (sub.serviceType === 'Program Mikrokredensial') {
      (window.ICEApp.RUBRIC_MICRO || []).forEach(function (it) {
        items.push({ item: it, isMicro: true, key: it.id });
      });
    }

    var dimMap = {};
    items.forEach(function (wrap) {
      var it = wrap.item;
      var dimKey = (wrap.isMicro ? 'Micro • ' : '') + it.dimensi;
      if (!dimMap[dimKey]) {
        dimMap[dimKey] = {
          dimKey: dimKey,
          dimensiNo: it.dimensiNo,
          isMicro: wrap.isMicro,
          bobotDimensi: it.bobotDimensi,
          totalWeight: 0,
          earnedWeight: 0,
          mandatoryTotal: 0,
          mandatoryMet: 0,
          missingMandatory: []
        };
      }
      var d = dimMap[dimKey];
      var val = scoresMap && scoresMap[wrap.key] !== undefined ? Number(scoresMap[wrap.key]) : 0;
      var req = isCriteriaMandatory(it, sub.serviceType, sub.learningMode, wrap.isMicro);
      d.totalWeight += it.bobotKriteria;
      if (val === 1) d.earnedWeight += it.bobotKriteria;
      if (req) {
        d.mandatoryTotal++;
        if (val === 1) d.mandatoryMet++;
        else d.missingMandatory.push(it);
      }
    });

    var minRuleDims = [1, 3, 4, 6];
    var dimList = Object.keys(dimMap).map(function (k) {
      var d = dimMap[k];
      var pct = d.totalWeight > 0 ? Math.round((d.earnedWeight / d.totalWeight) * 1000) / 10 : 0;
      var hasMin = !d.isMicro && minRuleDims.indexOf(d.dimensiNo) !== -1;
      var minVal = hasMin ? 75 : null;
      var mandatoryOk = d.mandatoryMet === d.mandatoryTotal;
      var minOk = !hasMin || pct >= minVal;
      return {
        dim: d.dimKey,
        dimensiNo: d.dimensiNo,
        isMicro: d.isMicro,
        bobotDimensi: d.bobotDimensi,
        score: pct,
        min: minVal,
        mandatoryMet: d.mandatoryMet,
        mandatoryTotal: d.mandatoryTotal,
        mandatoryOk: mandatoryOk,
        pass: mandatoryOk && minOk
      };
    });

    // Weighted average across Course rubric dimensions (sum bobotDimensi = 100) scaled x4 to match 347.94 / 400 threshold
    var courseDims = dimList.filter(function (d) { return !d.isMicro; });
    var weightedPct = courseDims.reduce(function (acc, d) { return acc + (d.score * d.bobotDimensi) / 100; }, 0);
    if (sub.serviceType === 'Program Mikrokredensial') {
      var microDims = dimList.filter(function (d) { return d.isMicro; });
      var microPct = microDims.reduce(function (acc, d) { return acc + (d.score * d.bobotDimensi) / 100; }, 0);
      weightedPct = (weightedPct + microPct) / 2;
    }
    var totalScore = Math.round(weightedPct * 4 * 100) / 100;
    var allDimPass = dimList.every(function (d) { return d.pass; });
    var overallPass = allDimPass && totalScore >= 347.94;

    return {
      dimensions: dimList,
      totalScore: totalScore,
      passingThreshold: 347.94,
      allDimPass: allDimPass,
      overallPass: overallPass
    };
  }

  function issueCuratorSks(sub) {
    (sub.curators || []).forEach(function (cid) {
      var exists = state.skList.some(function (sk) {
        return sk.submissionId === sub.id && sk.curatorId === cid && sk.courseVersion === (sub.courseVersion || 'v1.0');
      });
      if (exists) return;
      var u = state.users.find(function (x) { return x.id === cid; });
      if (!u) return;
      var skId = 'SK-ICE-2026-' + String(state.skList.length + 1).padStart(3, '0');
      state.skList.unshift({
        id: skId,
        submissionId: sub.id,
        submissionTitle: sub.title,
        courseVersion: sub.courseVersion || 'v1.0',
        curatorId: u.id,
        curatorName: u.name,
        issuedAt: nowMinute(),
        amount: state.tarif.curatorFeePerAssignment || 500000,
        status: 'SK Terbit',
        bankAccount: u.bankAccount || 'Belum diisi — lengkapi saat pengajuan',
        npwp: u.npwp || '-',
        claimedAt: null,
        paidAt: null
      });
      addAudit('Sistem SK Otomatis', 'Menerbitkan SK Kurator', skId + ' (' + u.name + ')', 'Tugas selesai: ' + sub.id);
    });
  }

  function ensureAssessment(subId) {
    if (!state.assessments[subId]) {
      state.assessments[subId] = {
        curator1Submitted: false,
        curator2Submitted: false,
        curator1: { scores: {}, notes: {} },
        curator2: { scores: {}, notes: {} },
        reconcileStartedAt: null,
        reconcileReasons: [],
        discussions: []
      };
    }
    return state.assessments[subId];
  }

  function compareAndResolveAssessment(subId) {
    var sub = state.submissions.find(function (s) { return s.id === subId; });
    var ass = ensureAssessment(subId);
    if (!sub || !ass.curator1Submitted || !ass.curator2Submitted) return;

    var res1 = evaluateCuratorScores(sub, ass.curator1.scores);
    var res2 = evaluateCuratorScores(sub, ass.curator2.scores);

    var scoreDiff = Math.abs(res1.totalScore - res2.totalScore);
    var stdDevProxy = Math.round((scoreDiff / 2) * 100) / 100;
    var reasons = [];
    if (scoreDiff > 15) {
      reasons.push('Perbedaan Skor Melebihi Ambang Standar Deviasi [Placeholder selisih ' + scoreDiff.toFixed(2) + ' poin / SD ' + stdDevProxy + ']');
    }
    var diffDims = [];
    res1.dimensions.forEach(function (d1, idx) {
      var d2 = res2.dimensions[idx];
      if (d2 && d1.pass !== d2.pass) {
        diffDims.push(d1.dim + ' (K1: ' + (d1.pass ? 'Lolos' : 'Tidak Lolos') + ' vs K2: ' + (d2.pass ? 'Lolos' : 'Tidak Lolos') + ')');
      }
    });
    if (diffDims.length > 0) {
      reasons.push('Perbedaan Keputusan Dimensi pada: ' + diffDims.join('; '));
    }

    if (reasons.length > 0) {
      sub.status = 'Tahap Rekonsiliasi';
      ass.reconcileStartedAt = ass.reconcileStartedAt || nowMinute();
      ass.reconcileReasons = reasons;
      addAudit('Sistem Perbandingan', 'Mendeteksi perbedaan hasil dua kurator', sub.id, reasons.join(' | '));
      addNotification('TIM_KURASI', 'Masuk Tahap Rekonsiliasi (SLA 2 Hari)', '"' + sub.title + '" memiliki perbedaan hasil. Silakan berdiskusi dan selaraskan penilaian dalam 2 hari.');
      addNotification('PELANGGAN', 'Proses Rekonsiliasi Kurator', 'Hasil kurasi "' + sub.title + '" sedang diselaraskan oleh kedua kurator.');
      showToast('Terdeteksi perbedaan hasil kurator! Proses masuk Tahap Rekonsiliasi (SLA 2 hari).', 'warn');
      return;
    }

    // Consensus reached!
    var avgTotal = Math.round(((res1.totalScore + res2.totalScore) / 2) * 100) / 100;
    var mergedDims = res1.dimensions.map(function (d1, idx) {
      var d2 = res2.dimensions[idx];
      var avgScore = Math.round(((d1.score + d2.score) / 2) * 10) / 10;
      return {
        dim: d1.dim,
        score: avgScore,
        min: d1.min,
        pass: d1.pass && d2.pass
      };
    });
    var finalPass = res1.overallPass && res2.overallPass && avgTotal >= 347.94;

    if (finalPass) {
      sub.status = 'Sertifikat Berlaku';
      sub.certificateId = sub.certificateId || ('ICE-CUR-2026-' + String(Math.floor(100000 + Math.random() * 899999)));
      sub.passedAt = nowMinute();
      sub.lastScoreSummary = {
        totalScore: avgTotal,
        passingThreshold: 347.94,
        dimensionScores: mergedDims,
        improvementNotes: []
      };
      addAudit('Sistem Kelulusan', 'Menetapkan LULUS KURASI & menerbitkan sertifikat', sub.id, 'Skor akhir: ' + avgTotal + ' | Sertifikat: ' + sub.certificateId);
      addNotification('PELANGGAN', 'Selamat! Course/Program Lulus Kurasi', '"' + sub.title + '" lulus dengan skor ' + avgTotal + '. Sertifikat ' + sub.certificateId + ' telah terbit.');
      issueCuratorSks(sub);
      showToast('Konsensus tercapai: LULUS KURASI! Sertifikat & SK Kurator otomatis terbit.', 'info');
    } else {
      var allItems = (window.ICEApp.RUBRIC_COURSE || []).concat(sub.serviceType === 'Program Mikrokredensial' ? (window.ICEApp.RUBRIC_MICRO || []) : []);
      var improvementNotes = [];
      allItems.forEach(function (it) {
        var s1 = ass.curator1.scores[it.id];
        var s2 = ass.curator2.scores[it.id];
        var n1 = (ass.curator1.notes || {})[it.id] || '';
        var n2 = (ass.curator2.notes || {})[it.id] || '';
        if (s1 === 0 || s2 === 0 || n1 || n2) {
          if (s1 === 0 || s2 === 0) {
            improvementNotes.push({
              criteriaId: it.id,
              dimensi: it.dimensi,
              komponen: it.komponen,
              kriteria: it.kriteria,
              curator1Note: n1 || (s1 === 0 ? 'Kriteria belum terpenuhi menurut Kurator 1.' : 'Sudah memenuhi.'),
              curator2Note: n2 || (s2 === 0 ? 'Kriteria belum terpenuhi menurut Kurator 2.' : 'Sudah memenuhi.'),
              fixed: false
            });
          }
        }
      });

      sub.status = 'Belum Lulus - Revisi Diperlukan';
      sub.daysSinceRevisionNotice = 0;
      sub.lastScoreSummary = {
        totalScore: avgTotal,
        passingThreshold: 347.94,
        dimensionScores: mergedDims,
        improvementNotes: improvementNotes.slice(0, 15)
      };
      addAudit('Sistem Kelulusan', 'Menetapkan BELUM LULUS — Revisi Diperlukan', sub.id, 'Skor akhir: ' + avgTotal + ' | Catatan: ' + improvementNotes.length + ' kriteria');
      addNotification('PELANGGAN', 'Hasil Kurasi Tersedia: Perlu Revisi', '"' + sub.title + '" belum lulus (skor ' + avgTotal + '). Silakan cek catatan perbaikan.');
      issueCuratorSks(sub);
      showToast('Konsensus tercapai: Belum Lulus. Catatan perbaikan dikirim ke pelanggan & SK Kurator terbit.', 'warn');
    }
  }

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    var bg = type === 'error' ? 'bg-red-700 text-white' : (type === 'warn' ? 'bg-amber-600 text-white' : 'bg-slate-900 text-white');
    el.className = 'px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 transition-all ' + bg;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 200);
    }, 3200);
  }

  window.ICEApp.Store = {
    getState: function () {
      return state;
    },
    subscribe: function (fn) {
      listeners.push(fn);
    },
    getCurrentUser: function () {
      if (!state.currentUserId) return null;
      return state.users.find(function (u) { return u.id === state.currentUserId; }) || null;
    },
    setAuthTab: function (tab) {
      state.authTab = tab;
      notify();
    },
    navigate: function (pageId) {
      state.activePage = pageId;
      state.currentView = 'app';
      notify();
    },
    goAuth: function (tab) {
      state.currentView = 'auth';
      if (tab) state.authTab = tab;
      notify();
    },
    goLanding: function () {
      state.currentView = 'landing';
      notify();
    },
    switchDemoRole: function (roleKey) {
      var user = state.users.find(function (u) { return u.role === roleKey && u.status === 'Aktif'; });
      var cfg = window.ICEApp.ROLE_CONFIG[roleKey];
      if (!cfg) return;
      state.activeRole = roleKey;
      state.currentUserId = user ? user.id : null;
      state.currentView = 'app';
      state.activePage = cfg.homePage;
      showToast('Mode Demo beralih ke peran: ' + cfg.label, 'info');
      notify();
    },
    loginWithCredentials: function (email, password) {
      var user = state.users.find(function (u) {
        return u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password;
      });
      if (!user) {
        showToast('Email atau kata sandi tidak cocok.', 'error');
        return false;
      }
      if (user.role === 'PENDING_INTERNAL') {
        showToast('Akun internal Anda masih menunggu persetujuan Super Admin.', 'warn');
        return false;
      }
      var cfg = window.ICEApp.ROLE_CONFIG[user.role] || window.ICEApp.ROLE_CONFIG.PELANGGAN;
      state.currentUserId = user.id;
      state.activeRole = user.role;
      state.currentView = 'app';
      state.activePage = cfg.homePage;
      addAudit(user.name, 'Login ke aplikasi', 'Sesi ' + cfg.label, 'Autentikasi berhasil');
      showToast('Selamat datang, ' + user.name + '!', 'info');
      notify();
      return true;
    },
    logout: function () {
      var u = this.getCurrentUser();
      if (u) addAudit(u.name, 'Logout dari aplikasi', 'Sesi', '');
      state.currentUserId = null;
      state.currentView = 'auth';
      state.authTab = 'login';
      notify();
    },
    registerCustomer: function (payload) {
      if (state.users.some(function (u) { return u.email.toLowerCase() === payload.email.toLowerCase(); })) {
        showToast('Email sudah terdaftar.', 'error');
        return false;
      }
      var newUser = {
        id: 'USR-CUST-' + Date.now(),
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role: 'PELANGGAN',
        customerType: payload.customerType,
        institution: payload.institution || 'Perorangan',
        institutionType: payload.institutionType || '-',
        picPosition: payload.picPosition || '-',
        phone: payload.phone,
        npwp: payload.npwp,
        status: 'Aktif'
      };
      state.users.push(newUser);
      state.currentUserId = newUser.id;
      state.activeRole = 'PELANGGAN';
      state.currentView = 'app';
      state.activePage = 'cust-dashboard';
      addAudit(newUser.name, 'Registrasi akun pelanggan (' + payload.customerType + ')', newUser.email, newUser.institution);
      showToast('Registrasi pelanggan berhasil! Anda otomatis masuk.', 'info');
      notify();
      return true;
    },
    registerInternalSelf: function (payload) {
      if (state.users.some(function (u) { return u.email.toLowerCase() === payload.email.toLowerCase(); })) {
        showToast('Email sudah terdaftar.', 'error');
        return false;
      }
      var newUser = {
        id: 'USR-PEND-' + Date.now(),
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role: 'PENDING_INTERNAL',
        requestedRole: payload.requestedRole,
        bidangIlmu: payload.bidangIlmu ? [payload.bidangIlmu] : [],
        phone: payload.phone,
        status: 'Menunggu Persetujuan Super Admin'
      };
      state.users.push(newUser);
      addNotification('SUPER_ADMIN', 'Pendaftar Role Internal Baru', newUser.name + ' mendaftar mandiri sebagai calon ' + payload.requestedRole + '.');
      addAudit(newUser.name, 'Registrasi mandiri role internal', payload.requestedRole, 'Menunggu persetujuan Super Admin');
      showToast('Pendaftaran berhasil dikirim! Menunggu persetujuan Super Admin.', 'info');
      notify();
      return true;
    },
    registerViaInvite: function (payload) {
      var inv = state.invites.find(function (i) {
        return i.token.toUpperCase() === payload.token.trim().toUpperCase() && !i.used;
      });
      if (!inv) {
        showToast('Kode/Token undangan tidak valid atau sudah digunakan.', 'error');
        return false;
      }
      var newUser = {
        id: 'USR-INV-' + Date.now(),
        name: payload.name,
        email: inv.email,
        password: payload.password,
        role: inv.targetRole,
        bidangIlmu: inv.bidangIlmu ? [inv.bidangIlmu] : [],
        phone: payload.phone || '-',
        status: 'Aktif'
      };
      inv.used = true;
      state.users.push(newUser);
      var cfg = window.ICEApp.ROLE_CONFIG[newUser.role];
      state.currentUserId = newUser.id;
      state.activeRole = newUser.role;
      state.currentView = 'app';
      state.activePage = cfg.homePage;
      addAudit(newUser.name, 'Aktivasi akun via invite link', inv.token, 'Role otomatis aktif: ' + cfg.label);
      showToast('Akun aktif dengan peran ' + cfg.label + '!', 'info');
      notify();
      return true;
    },
    registerPublic: function (payload) {
      if (state.users.some(function (u) { return u.email.toLowerCase() === payload.email.toLowerCase(); })) {
        showToast('Email sudah terdaftar.', 'error');
        return false;
      }
      var newUser = {
        id: 'USR-PUB-' + Date.now(),
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role: 'PUBLIK',
        institution: payload.institution,
        status: 'Aktif'
      };
      state.users.push(newUser);
      state.currentUserId = newUser.id;
      state.activeRole = 'PUBLIK';
      state.currentView = 'app';
      state.activePage = 'pub-verify';
      addAudit(newUser.name, 'Registrasi akun publik gratis', newUser.email, newUser.institution);
      showToast('Akun Publik gratis aktif! Anda kini dapat mengakses dokumen publik & laporan.', 'info');
      notify();
      return true;
    },
    approvePendingUser: function (userId, assignedRole) {
      var u = state.users.find(function (x) { return x.id === userId; });
      if (!u) return;
      u.role = assignedRole;
      u.status = 'Aktif';
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Menyetujui & menaikkan akses role internal', u.name, 'Role baru: ' + assignedRole);
      showToast('Akses untuk ' + u.name + ' aktif sebagai ' + assignedRole, 'info');
      notify();
    },
    createInvite: function (email, targetRole, bidangIlmu) {
      var token = 'INV-' + Math.random().toString(36).substring(2, 6).toUpperCase() + '-2026';
      var actor = this.getCurrentUser();
      state.invites.unshift({
        token: token,
        email: email,
        targetRole: targetRole,
        bidangIlmu: bidangIlmu || '-',
        createdBy: actor ? actor.name : 'Super Admin',
        createdAt: nowMinute(),
        used: false
      });
      addAudit(actor ? actor.name : 'Super Admin', 'Membuat undangan akun internal', email, 'Role: ' + targetRole + ' | Token: ' + token);
      showToast('Invite dibuat! Token: ' + token, 'info');
      notify();
      return token;
    },
    markAllNotificationsRead: function () {
      state.notifications.forEach(function (n) {
        if (n.targetRole === state.activeRole) n.read = true;
      });
      notify();
    },
    calculateTarif: function (serviceType, courseCount) {
      var t = state.tarif;
      var items = [];
      if (serviceType === 'Program Mikrokredensial') {
        var count = Math.max(1, Number(courseCount || 1));
        items.push({ label: 'Tarif Dasar Program Mikrokredensial', amount: t.microBase });
        items.push({ label: 'Biaya per Course (' + count + ' Course)', amount: t.perCourseInMicro * count });
      } else {
        items.push({ label: 'Harga Pokok Course', amount: t.courseBase });
      }
      items.push({ label: 'Biaya Platform', amount: t.platformFee });
      items.push({ label: 'Biaya Sertifikat', amount: t.certificateFee });
      (t.flexibleComponents || []).forEach(function (fc) {
        if (fc.active) items.push({ label: fc.name, amount: fc.amount });
      });
      var subtotal = items.reduce(function (acc, it) { return acc + it.amount; }, 0);
      var ppn = Math.round(subtotal * (t.ppnRate || 0.11));
      return {
        items: items,
        subtotal: subtotal,
        ppn: ppn,
        total: subtotal + ppn
      };
    },
    openSubmissionDetail: function (subId) {
      state.selectedSubmissionId = subId;
      state.activePage = 'cust-detail';
      state.currentView = 'app';
      notify();
    },
    openBilling: function (invId) {
      state.selectedInvoiceId = invId || null;
      state.activePage = 'cust-billing';
      state.currentView = 'app';
      notify();
    },
    submitWizardWithAi: function (payload, aiPassed, missingItems) {
      var user = this.getCurrentUser();
      var ownerId = user ? user.id : 'USR-CUST-1';
      var ownerName = user ? (user.institution && user.institution !== '-' ? user.institution : user.name) : 'Universitas Nusantara Digital';
      var courseCount = payload.serviceType === 'Program Mikrokredensial' ? (payload.coursesInside || []).length : 1;
      var calc = this.calculateTarif(payload.serviceType, courseCount);

      var subId = payload.existingId || ('SUB-2026-' + String(state.submissions.length + 1).padStart(3, '0'));
      var existing = state.submissions.find(function (s) { return s.id === subId; });

      var subData = {
        id: subId,
        title: payload.title,
        serviceType: payload.serviceType,
        learningMode: payload.learningMode,
        bidangIlmu: payload.bidangIlmu,
        ownerId: ownerId,
        ownerName: ownerName,
        coursesInside: payload.coursesInside || [],
        rubricFields: payload.rubricFields || {},
        microFields: payload.microFields || {},
        lmsUrl: payload.lmsUrl,
        lmsUser: payload.lmsUser,
        lmsPass: payload.lmsPass,
        publicConsent: !!payload.publicConsent,
        status: aiPassed ? 'Menunggu Pembayaran' : 'Perlu Pelengkapan',
        aiMissingItems: missingItems || [],
        rubricVersion: 'v1.0',
        courseVersion: existing ? existing.courseVersion : 'v1.0',
        revisionUsed: existing ? existing.revisionUsed : 0,
        createdAt: existing ? existing.createdAt : nowMinute(),
        curators: existing ? existing.curators : [],
        amountTotal: calc.total,
        versions: existing && existing.versions ? existing.versions : [
          { version: 'v1.0', date: nowMinute(), note: 'Pengajuan dibuat melalui Wizard Pelanggan' }
        ]
      };

      if (existing) {
        Object.assign(existing, subData);
      } else {
        state.submissions.unshift(subData);
      }

      addAudit(user ? user.name : ownerName, 'Menjalankan pemeriksaan awal (AI)', subId + ' (' + subData.title + ')', aiPassed ? 'Lengkap — lanjut tagihan' : 'Belum lengkap (' + (missingItems || []).length + ' item wajib kurang)');

      if (aiPassed) {
        var existingInv = state.invoices.find(function (inv) { return inv.submissionId === subId && inv.status === 'Menunggu Pembayaran'; });
        if (!existingInv) {
          var invId = 'INV-2026-' + String(state.invoices.length + 1).padStart(3, '0');
          existingInv = {
            id: invId,
            submissionId: subId,
            submissionTitle: subData.title,
            serviceType: subData.serviceType,
            ownerId: ownerId,
            items: calc.items,
            subtotal: calc.subtotal,
            ppn: calc.ppn,
            total: calc.total,
            method: 'Virtual Account',
            vaNumber: '8808-0026-' + String(Math.floor(1000 + Math.random() * 9000)) + '-4421',
            status: 'Menunggu Pembayaran',
            createdAt: nowMinute(),
            expiresAt: '24 Jam sejak diterbitkan'
          };
          state.invoices.unshift(existingInv);
        }
        state.selectedInvoiceId = existingInv.id;
        state.selectedSubmissionId = subId;
        addNotification('PELANGGAN', 'Tagihan Diterbitkan', 'Pemeriksaan awal "' + subData.title + '" lengkap. Silakan selesaikan pembayaran dalam 24 jam.');
        showToast('Pemeriksaan AI Lengkap! Tagihan otomatis diterbitkan.', 'info');
      } else {
        state.selectedSubmissionId = subId;
        addNotification('PELANGGAN', 'Pengajuan Perlu Pelengkapan', 'Terdapat ' + (missingItems || []).length + ' item wajib yang belum lengkap pada "' + subData.title + '".');
        showToast('Pemeriksaan AI menemukan kekurangan. Silakan lengkapi item wajib.', 'warn');
      }

      notify();
      return { submission: subData, invoiceId: state.selectedInvoiceId };
    },
    confirmPayment: function (invoiceId, method) {
      var inv = state.invoices.find(function (i) { return i.id === invoiceId; });
      if (!inv) return;
      var sub = state.submissions.find(function (s) { return s.id === inv.submissionId; });
      var user = this.getCurrentUser();
      inv.status = 'Lunas';
      inv.method = method || inv.method || 'Virtual Account';
      inv.paidAt = nowMinute();

      addAudit('Sistem Pembayaran', 'Konfirmasi pembayaran pelanggan otomatis', inv.id + ' / ' + inv.submissionId, 'Metode: ' + inv.method + ' — Rp ' + inv.total.toLocaleString('id-ID'));

      if (sub) {
        if (sub.curators && sub.curators.length === 2) {
          sub.status = 'Sedang Dikurasi';
          addNotification('TIM_KURASI', 'Kurasi Ulang Dimulai', 'Pembayaran kurasi ulang "' + sub.title + '" selesai. Kurasi ulang menggunakan 2 kurator yang sama.');
        } else {
          // Cari 2 kurator sesuai bidang ilmu dan tidak blacklist
          var matched = state.users.filter(function (u) {
            return u.role === 'TIM_KURASI' && u.status === 'Aktif' && (u.bidangIlmu || []).indexOf(sub.bidangIlmu) !== -1;
          });
          if (matched.length >= 2) {
            sub.curators = [matched[0].id, matched[1].id];
            sub.status = 'Sedang Dikurasi';
            addAudit('Sistem Penugasan', 'Menetapkan 2 kurator otomatis', sub.id, matched[0].name + ' & ' + matched[1].name);
            addNotification('TIM_KURASI', 'Penugasan Kurasi Baru', 'Anda ditugaskan mengkurasi "' + sub.title + '" (SLA 3 hari).');
            addNotification('PELANGGAN', 'Pembayaran Berhasil & Kurator Ditentukan', '"' + sub.title + '" sedang dikurasi oleh 2 kurator independen.');
          } else {
            sub.curators = [];
            sub.status = 'Menunggu Penugasan Kurator';
            addAudit('Sistem Penugasan', 'Kurator bidang ilmu tidak cukup (<2)', sub.id, 'Dieskalasi ke Super Admin');
            addNotification('SUPER_ADMIN', 'Butuh Penugasan Kurator Manual', 'Tidak tersedia 2 kurator otomatis untuk "' + sub.title + '" (' + sub.bidangIlmu + ').');
            addNotification('PELANGGAN', 'Pembayaran Berhasil', 'Pembayaran "' + sub.title + '" dikonfirmasi. Menunggu penugasan kurator oleh Super Admin.');
          }
        }
        state.selectedSubmissionId = sub.id;
      }

      showToast('Pembayaran berhasil dikonfirmasi oleh sistem!', 'info');
      notify();
    },
    confirmRevisionDone: function (subId, updatedLmsUrl, revisionNotes) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (!sub) return;
      var user = this.getCurrentUser();
      if (updatedLmsUrl) sub.lmsUrl = updatedLmsUrl;
      var quotaLeft = Math.max(0, (state.tarif.freeRevisionQuota || 0) - (sub.revisionUsed || 0));

      var nextVerNum = (sub.versions ? sub.versions.length : 1);
      var newVer = 'v1.' + nextVerNum;
      sub.courseVersion = newVer;
      sub.versions = sub.versions || [];
      sub.versions.unshift({
        version: newVer,
        date: nowMinute(),
        note: revisionNotes || 'Revisi selesai sesuai catatan kurator'
      });

      if (sub.lastScoreSummary && sub.lastScoreSummary.improvementNotes) {
        sub.lastScoreSummary.improvementNotes.forEach(function (n) { n.fixed = true; });
      }

      if (quotaLeft > 0) {
        sub.revisionUsed = (sub.revisionUsed || 0) + 1;
        sub.status = 'Sedang Dikurasi';
        state.assessments[sub.id] = {
          curator1Submitted: false,
          curator2Submitted: false,
          curator1: { scores: {}, notes: {} },
          curator2: { scores: {}, notes: {} },
          reconcileStartedAt: null,
          reconcileReasons: [],
          discussions: []
        };
        addAudit(user ? user.name : sub.ownerName, 'Konfirmasi revisi selesai (Kuota Gratis)', sub.id, 'Versi ' + newVer + ' — Kurasi ulang oleh 2 kurator yang sama');
        addNotification('TIM_KURASI', 'Kurasi Ulang Siap Dinilai', 'Pelanggan telah menyelesaikan revisi "' + sub.title + '" (' + newVer + '). SLA 3 hari.');
        addNotification('PELANGGAN', 'Kurasi Ulang Berlangsung', 'Revisi "' + sub.title + '" menggunakan kuota gratis. Kurasi ulang sedang berjalan.');
        showToast('Revisi dikonfirmasi (Kuota Gratis)! Masuk ke kurasi ulang oleh kurator yang sama.', 'info');
        notify();
        return { paidRequired: false };
      } else {
        var courseCount = sub.serviceType === 'Program Mikrokredensial' ? (sub.coursesInside || []).length : 1;
        var calc = this.calculateTarif(sub.serviceType, courseCount);
        var invId = 'INV-2026-' + String(state.invoices.length + 1).padStart(3, '0');
        var inv = {
          id: invId,
          submissionId: sub.id,
          submissionTitle: sub.title + ' (Kurasi Ulang)',
          serviceType: sub.serviceType,
          ownerId: sub.ownerId,
          items: calc.items,
          subtotal: calc.subtotal,
          ppn: calc.ppn,
          total: calc.total,
          method: 'Virtual Account',
          vaNumber: '8808-0026-' + String(Math.floor(1000 + Math.random() * 9000)) + '-7788',
          status: 'Menunggu Pembayaran',
          createdAt: nowMinute(),
          expiresAt: '24 Jam sejak diterbitkan'
        };
        state.invoices.unshift(inv);
        sub.status = 'Menunggu Pembayaran';
        state.selectedInvoiceId = inv.id;
        state.activePage = 'cust-billing';
        addAudit(user ? user.name : sub.ownerName, 'Konfirmasi revisi selesai (Kuota Gratis Habis)', sub.id, 'Tagihan kurasi ulang ' + invId + ' diterbitkan');
        addNotification('PELANGGAN', 'Tagihan Kurasi Ulang Diterbitkan', 'Kuota revisi gratis telah habis. Selesaikan pembayaran untuk memulai kurasi ulang "' + sub.title + '".');
        showToast('Kuota revisi gratis habis — tagihan kurasi ulang diterbitkan.', 'warn');
        notify();
        return { paidRequired: true, invoiceId: inv.id };
      }
    },
    switchCuratorUser: function (curatorUserId) {
      var u = state.users.find(function (x) { return x.id === curatorUserId && x.role === 'TIM_KURASI'; });
      if (!u) return;
      state.currentUserId = u.id;
      state.activeRole = 'TIM_KURASI';
      showToast('Beralih ke akun: ' + u.name, 'info');
      notify();
    },
    openCuratorWorkspace: function (subId, targetPage) {
      state.selectedCuratorSubId = subId;
      state.activePage = targetPage || 'cur-workspace';
      state.currentView = 'app';
      ensureAssessment(subId);
      notify();
    },
    getCuratorSlot: function (subId) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      var u = this.getCurrentUser();
      if (!sub || !u || !sub.curators) return 1;
      var idx = sub.curators.indexOf(u.id);
      return idx === 1 ? 2 : 1;
    },
    evaluateCuratorPreview: function (sub, scoresMap) {
      return evaluateCuratorScores(sub, scoresMap);
    },
    saveCuratorDraft: function (subId, slot, scores, notes) {
      var ass = ensureAssessment(subId);
      var key = slot === 2 ? 'curator2' : 'curator1';
      ass[key] = { scores: clone(scores), notes: clone(notes) };
      showToast('Draft penilaian Kurator ' + slot + ' disimpan.', 'info');
      notify();
    },
    submitCuratorFinal: function (subId, slot, scores, notes) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      var ass = ensureAssessment(subId);
      var u = this.getCurrentUser();
      var key = slot === 2 ? 'curator2' : 'curator1';
      ass[key] = { scores: clone(scores), notes: clone(notes) };
      if (slot === 2) {
        ass.curator2Submitted = true;
        ass.curator2SubmittedAt = nowMinute();
      } else {
        ass.curator1Submitted = true;
        ass.curator1SubmittedAt = nowMinute();
      }
      addAudit(u ? u.name : 'Kurator ' + slot, 'Submit penilaian kurasi final (Independen)', subId, 'Kurator ' + slot + ' selesai menilai');
      if (!(ass.curator1Submitted && ass.curator2Submitted)) {
        showToast('Penilaian Kurator ' + slot + ' berhasil dikirim! Menunggu kurator pasangan (Mode Blind).', 'info');
      } else {
        compareAndResolveAssessment(subId);
      }
      notify();
    },
    postReconcileMessage: function (subId, text) {
      if (!text || !text.trim()) return;
      var ass = ensureAssessment(subId);
      var u = this.getCurrentUser();
      var slot = this.getCuratorSlot(subId);
      ass.discussions.push({
        id: 'MSG-' + Date.now(),
        authorId: u ? u.id : 'USR-CUR-1',
        authorName: (u ? u.name : 'Kurator') + ' (Kurator ' + slot + ')',
        time: nowMinute(),
        text: text.trim()
      });
      addAudit(u ? u.name : 'Kurator', 'Mengirim pesan di Ruang Diskusi Rekonsiliasi', subId, text.trim());
      notify();
    },
    submitReconcileRevision: function (subId, slot, scores, notes) {
      var ass = ensureAssessment(subId);
      var u = this.getCurrentUser();
      var key = slot === 2 ? 'curator2' : 'curator1';
      ass[key] = { scores: clone(scores), notes: clone(notes) };
      addAudit(u ? u.name : 'Kurator ' + slot, 'Merevisi penilaian pada tahap rekonsiliasi', subId, 'Perubahan disimpan dan dibandingkan ulang');
      compareAndResolveAssessment(subId);
      notify();
    },
    claimSkHonor: function (skId, bankAccount, npwp) {
      var sk = state.skList.find(function (x) { return x.id === skId; });
      if (!sk) return;
      var u = this.getCurrentUser();
      sk.bankAccount = bankAccount || sk.bankAccount;
      sk.npwp = npwp || sk.npwp;
      sk.status = 'Diajukan Kurator';
      sk.claimedAt = nowMinute();
      if (u) {
        u.bankAccount = sk.bankAccount;
        u.npwp = sk.npwp;
      }
      addAudit(u ? u.name : sk.curatorName, 'Mengajukan permohonan pembayaran jasa kurator', sk.id + ' (' + sk.submissionId + ')', 'Rekening: ' + sk.bankAccount);
      addNotification('TIM_KEUANGAN', 'Permohonan Honor Kurator Baru', sk.curatorName + ' mengajukan pembayaran untuk ' + sk.id + ' (Rp ' + sk.amount.toLocaleString('id-ID') + ').');
      showToast('Permohonan pembayaran untuk ' + sk.id + ' berhasil diajukan ke Tim Keuangan!', 'info');
      notify();
    },
    // === Tahap 4: Super Admin, Tim Keuangan, Tim Peninjau ===
    updateFreeRevisionQuota: function (quota) {
      var u = this.getCurrentUser();
      state.tarif.freeRevisionQuota = Math.max(0, Number(quota || 0));
      addAudit(u ? u.name : 'Super Admin', 'Mengubah kuota revisi gratis', 'Pengaturan Tarif', 'Kuota baru: ' + state.tarif.freeRevisionQuota + ' kali');
      showToast('Kuota revisi gratis diperbarui menjadi ' + state.tarif.freeRevisionQuota + 'x.', 'info');
      notify();
    },
    addFlexibleComponent: function (name, amount) {
      if (!name || !name.trim()) return;
      var u = this.getCurrentUser();
      state.tarif.flexibleComponents.push({
        id: 'FLEX-' + Date.now(),
        name: name.trim(),
        amount: Math.max(0, Number(amount || 0)),
        active: true
      });
      addAudit(u ? u.name : 'Super Admin', 'Menambah komponen tarif fleksibel', name.trim(), 'Nominal: Rp ' + Number(amount || 0).toLocaleString('id-ID'));
      showToast('Komponen tarif fleksibel ditambahkan.', 'info');
      notify();
    },
    toggleFlexibleComponent: function (compId) {
      var fc = (state.tarif.flexibleComponents || []).find(function (c) { return c.id === compId; });
      if (!fc) return;
      fc.active = !fc.active;
      notify();
    },
    assignCuratorsManual: function (subId, cur1Id, cur2Id) {
      if (!cur1Id || !cur2Id || cur1Id === cur2Id) {
        showToast('Pilih 2 kurator yang berbeda.', 'error');
        return;
      }
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      var c1 = state.users.find(function (u) { return u.id === cur1Id; });
      var c2 = state.users.find(function (u) { return u.id === cur2Id; });
      if (!sub || !c1 || !c2) return;
      if (c1.status === 'Blacklist' || c2.status === 'Blacklist') {
        showToast('Kurator berstatus Blacklist tidak dapat dipilih.', 'error');
        return;
      }
      sub.curators = [c1.id, c2.id];
      sub.status = 'Sedang Dikurasi';
      ensureAssessment(sub.id);
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Menentukan 2 kurator secara manual', sub.id, c1.name + ' & ' + c2.name);
      addNotification('TIM_KURASI', 'Penugasan Kurasi Manual', 'Super Admin menugaskan Anda pada "' + sub.title + '" (SLA 3 hari).');
      addNotification('PELANGGAN', 'Kurator Telah Ditentukan', '"' + sub.title + '" kini sedang dikurasi oleh 2 kurator.');
      showToast('2 Kurator berhasil ditugaskan ke ' + sub.id + '.', 'info');
      notify();
    },
    replaceLateCurator: function (subId, slotToReplace, newCuratorId) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      var newCur = state.users.find(function (u) { return u.id === newCuratorId; });
      if (!sub || !newCur || newCur.status === 'Blacklist') {
        showToast('Kurator pengganti tidak valid atau berstatus Blacklist.', 'error');
        return;
      }
      if ((sub.curators || []).indexOf(newCuratorId) !== -1) {
        showToast('Kurator pengganti harus berbeda dari kurator pasangan yang sedang berjalan.', 'error');
        return;
      }
      var idx = slotToReplace === 2 ? 1 : 0;
      var oldId = sub.curators[idx];
      var oldCur = state.users.find(function (u) { return u.id === oldId; });
      if (oldCur) {
        oldCur.missedCount = (oldCur.missedCount || 0) + 1;
        if (oldCur.missedCount >= 3) {
          oldCur.status = 'Blacklist';
          addAudit('Sistem Blacklist', 'Memberikan status Blacklist otomatis (3x gagal)', oldCur.name, 'Tidak dapat dipilih otomatis lagi');
        }
      }
      sub.curators[idx] = newCur.id;
      var ass = ensureAssessment(sub.id);
      if (idx === 1) {
        ass.curator2Submitted = false;
        ass.curator2 = { scores: {}, notes: {} };
      } else {
        ass.curator1Submitted = false;
        ass.curator1 = { scores: {}, notes: {} };
      }
      sub.status = 'Sedang Dikurasi';
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Mengganti kurator terlambat (>3 hari)', sub.id, 'Diganti: ' + (oldCur ? oldCur.name : oldId) + ' → ' + newCur.name + ' (Mulai dari awal, kurator lama tidak dapat SK)');
      addNotification('TIM_KURASI', 'Penugasan Kurator Pengganti', 'Anda ditunjuk menggantikan kurator pada "' + sub.title + '". Penilaian dimulai dari awal.');
      showToast('Kurator diganti! Penilaian slot ' + slotToReplace + ' direset dari awal.', 'warn');
      notify();
    },
    simulateReconcileOverdue: function (subId) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (!sub) return;
      sub.status = 'Rekonsiliasi Melewati Batas';
      addAudit('Sistem SLA', 'Mendeteksi rekonsiliasi melewati batas 2 hari', sub.id, 'Notifikasi eskalasi dikirim ke Super Admin');
      addNotification('SUPER_ADMIN', 'Eskalasi Rekonsiliasi (>2 Hari)', '"' + sub.title + '" melewati batas waktu rekonsiliasi 2 hari.');
      showToast('Simulasi: ' + sub.id + ' masuk status Rekonsiliasi Melewati Batas.', 'warn');
      notify();
    },
    resolveReconcileOverdue: function (subId, actionType) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (!sub) return;
      var actor = this.getCurrentUser();
      var ass = ensureAssessment(sub.id);

      if (actionType === 'extend') {
        sub.status = 'Tahap Rekonsiliasi';
        ass.reconcileStartedAt = nowMinute() + ' (Diperpanjang +2 hari)';
        addAudit(actor ? actor.name : 'Super Admin', 'Memperpanjang batas waktu rekonsiliasi', sub.id, '+2 hari tambahan');
        addNotification('TIM_KURASI', 'Perpanjangan Waktu Rekonsiliasi', 'Super Admin memperpanjang batas waktu rekonsiliasi "' + sub.title + '".');
        showToast('Batas waktu rekonsiliasi diperpanjang (+2 hari).', 'info');
      } else if (actionType === 'replace') {
        sub.status = 'Menunggu Penugasan Kurator';
        sub.curators = [];
        state.assessments[sub.id] = {
          curator1Submitted: false,
          curator2Submitted: false,
          curator1: { scores: {}, notes: {} },
          curator2: { scores: {}, notes: {} },
          reconcileStartedAt: null,
          reconcileReasons: [],
          discussions: []
        };
        addAudit(actor ? actor.name : 'Super Admin', 'Mengganti kurator akibat rekonsiliasi melewati batas', sub.id, 'Siap penugasan ulang dari awal');
        showToast('Kurator dilepas. Silakan tunjuk kurator baru pada panel Penugasan Manual.', 'warn');
      } else if (actionType === 'force_pass') {
        sub.status = 'Sertifikat Berlaku';
        sub.certificateId = sub.certificateId || ('ICE-CUR-2026-' + String(Math.floor(100000 + Math.random() * 899999)));
        sub.passedAt = nowMinute();
        addAudit(actor ? actor.name : 'Super Admin', 'Menetapkan hasil akhir LULUS (Eskalasi Rekonsiliasi >2 hari)', sub.id, 'Sertifikat: ' + sub.certificateId);
        addNotification('PELANGGAN', 'Course/Program Lulus Kurasi', '"' + sub.title + '" ditetapkan lulus. Sertifikat ' + sub.certificateId + ' diterbitkan.');
        issueCuratorSks(sub);
        showToast('Super Admin menetapkan hasil akhir: LULUS & Sertifikat diterbitkan.', 'info');
      } else if (actionType === 'force_fail') {
        sub.status = 'Belum Lulus - Revisi Diperlukan';
        sub.daysSinceRevisionNotice = 0;
        sub.lastScoreSummary = sub.lastScoreSummary || {
          totalScore: 320.0,
          passingThreshold: 347.94,
          dimensionScores: [
            { dim: 'Dimensi 1 Informasi Mata Kuliah', score: 85, min: 80, pass: true },
            { dim: 'Dimensi 4 Material Pembelajaran', score: 70, min: 80, pass: false },
            { dim: 'Dimensi 6 Asesmen', score: 72, min: 80, pass: false }
          ],
          improvementNotes: [
            {
              criteriaId: 'CRS-069',
              dimensi: 'Dimensi 4 Material pembelajaran/ konten',
              komponen: 'Tambahan dukungan',
              kriteria: '(i) tersedia video subtitle atau CC (Close Captioning);',
              curator1Note: 'Keputusan akhir eskalasi: mohon lengkapi komponen materi & asesmen.',
              curator2Note: 'Perlu penyesuaian sebelum kurasi ulang.',
              fixed: false
            }
          ]
        };
        addAudit(actor ? actor.name : 'Super Admin', 'Menetapkan hasil akhir BELUM LULUS (Eskalasi Rekonsiliasi >2 hari)', sub.id, 'Dikembalikan ke pelanggan untuk revisi');
        addNotification('PELANGGAN', 'Hasil Kurasi: Perlu Revisi', '"' + sub.title + '" memerlukan revisi sebelum kurasi ulang.');
        issueCuratorSks(sub);
        showToast('Super Admin menetapkan hasil akhir: Belum Lulus (Pelanggan Revisi).', 'warn');
      }
      notify();
    },
    togglePublicDoc: function (subId, docId) {
      if (!state.publicDocs[subId]) {
        state.publicDocs[subId] = [
          { id: 'DOC-1', name: 'RPS / Course Outline', type: 'PDF', isPublic: true },
          { id: 'DOC-2', name: 'Daftar Materi & Asesmen', type: 'PDF', isPublic: false },
          { id: 'DOC-3', name: 'Kredensial Akses LMS', type: 'Rahasia', isPublic: false }
        ];
      }
      var doc = state.publicDocs[subId].find(function (d) { return d.id === docId; });
      if (!doc) return;
      doc.isPublic = !doc.isPublic;
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Mengubah visibilitas dokumen publik', subId + ' — ' + doc.name, doc.isPublic ? 'Ditampilkan ke Publik' : 'Disembunyikan dari Publik');
      notify();
    },
    publishRubricVersion: function (newVer, notes) {
      if (!newVer || !newVer.trim()) return;
      state.rubricVersions.forEach(function (v) { v.status = 'Arsip Historis'; });
      state.rubricVersions.unshift({
        version: newVer.trim(),
        releaseDate: nowMinute().slice(0, 10),
        status: 'Aktif',
        notes: notes || 'Pembaruan versi rubrik (sertifikat historis tetap merujuk versi sebelumnya)'
      });
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Menerbitkan versi komponen kurasi baru', newVer.trim(), 'Sertifikat lama tetap mempertahankan versi historisnya');
      showToast('Versi rubrik baru ' + newVer.trim() + ' diterbitkan!', 'info');
      notify();
    },
    assignTicketReviewer: function (ticketId, reviewerId, isManual) {
      var tkt = state.tickets.find(function (x) { return x.id === ticketId; });
      var rev = state.users.find(function (u) { return u.id === reviewerId; });
      if (!tkt || !rev) return;
      tkt.reviewerId = rev.id;
      tkt.reviewerName = rev.name;
      tkt.distributionMode = isManual ? 'Ditunjuk Manual Super Admin' : 'Otomatis oleh Sistem';
      if (tkt.status === 'Tiket Masuk') tkt.status = 'Dalam Peninjauan';
      var actor = this.getCurrentUser();
      addAudit(actor ? actor.name : 'Super Admin', 'Menunjuk Tim Peninjau tiket laporan', tkt.id, rev.name + ' (' + tkt.distributionMode + ')');
      addNotification('TIM_PENINJAU', 'Penugasan Tiket Laporan Publik', 'Anda ditunjuk meninjau tiket ' + tkt.id + ' untuk "' + tkt.submissionTitle + '".');
      showToast('Tim Peninjau ' + rev.name + ' ditugaskan ke ' + tkt.id, 'info');
      notify();
    },
    openReviewerWorkspace: function (ticketId) {
      state.selectedTicketId = ticketId;
      state.activePage = 'rev-workspace';
      state.currentView = 'app';
      notify();
    },
    submitReviewerFindings: function (ticketId, findings, recommendation) {
      var tkt = state.tickets.find(function (x) { return x.id === ticketId; });
      if (!tkt) return;
      var actor = this.getCurrentUser();
      tkt.findings = findings;
      tkt.recommendation = recommendation;
      tkt.status = 'Menunggu Keputusan Super Admin';
      tkt.reviewedAt = nowMinute();
      addAudit(actor ? actor.name : 'Tim Peninjau', 'Mengirim temuan & rekomendasi laporan publik', tkt.id, 'Rekomendasi: ' + recommendation);
      addNotification('SUPER_ADMIN', 'Hasil Peninjauan Laporan Siap Diputuskan', tkt.id + ' telah selesai ditinjau dengan rekomendasi: ' + recommendation + '.');
      showToast('Temuan & rekomendasi dikirim ke Super Admin.', 'info');
      notify();
    },
    decideTicketFinal: function (ticketId, decision, adminNote) {
      var tkt = state.tickets.find(function (x) { return x.id === ticketId; });
      if (!tkt) return;
      var sub = state.submissions.find(function (s) { return s.id === tkt.submissionId; });
      var actor = this.getCurrentUser();
      tkt.adminDecisionNote = adminNote || '';
      tkt.decidedAt = nowMinute();

      if (decision === 'keep') {
        tkt.status = 'Selesai (Sertifikat Tetap Berlaku)';
        addAudit(actor ? actor.name : 'Super Admin', 'Keputusan akhir tiket: Sertifikat Tetap Berlaku', tkt.id + ' / ' + tkt.certificateId, adminNote || 'Laporan tidak terbukti menyebabkan pencabutan');
        showToast('Tiket ' + tkt.id + ' ditutup. Sertifikat tetap berlaku.', 'info');
      } else {
        tkt.status = 'Selesai (Sertifikat Tidak Berlaku)';
        if (sub) {
          sub.status = 'Sertifikat Tidak Berlaku';
          sub.revocationNote = adminNote || 'Laporan publik terbukti pada peninjauan ulang.';
          sub.revokedAt = nowMinute();
        }
        addAudit(actor ? actor.name : 'Super Admin', 'Keputusan akhir tiket: Sertifikat Tidak Berlaku', tkt.id + ' / ' + tkt.certificateId, 'Alasan: ' + (adminNote || '-') + ' | Identitas pelapor dilindungi');
        addNotification('PELANGGAN', 'Pemberitahuan Status Sertifikat Tidak Berlaku', 'Sertifikat ' + tkt.certificateId + ' ("' + tkt.submissionTitle + '") dinyatakan Tidak Berlaku. Alasan: ' + (adminNote || '-') + '. Anda dapat mengajukan kurasi ulang berbayar.');
        showToast('Sertifikat dinyatakan Tidak Berlaku & pemilik diberitahu (identitas pelapor terlindungi).', 'warn');
      }
      notify();
    },
    updateFinanceTarif: function (payload) {
      var actor = this.getCurrentUser();
      state.tarif.courseBase = Number(payload.courseBase || 0);
      state.tarif.microBase = Number(payload.microBase || 0);
      state.tarif.perCourseInMicro = Number(payload.perCourseInMicro || 0);
      state.tarif.platformFee = Number(payload.platformFee || 0);
      state.tarif.certificateFee = Number(payload.certificateFee || 0);
      state.tarif.ppnRate = Number(payload.ppnPercent || 11) / 100;
      state.tarif.curatorFeePerAssignment = Number(payload.curatorFee || 500000);
      addAudit(actor ? actor.name : 'Tim Keuangan', 'Memperbarui nilai tarif & pajak sistem', 'Konfigurasi Tarif', 'Course: Rp ' + state.tarif.courseBase.toLocaleString('id-ID') + ' | Honor Kurator: Rp ' + state.tarif.curatorFeePerAssignment.toLocaleString('id-ID'));
      showToast('Nilai tarif, pajak, dan honor kurator berhasil disimpan.', 'info');
      notify();
    },
    approveSkHonorPayment: function (skId) {
      var sk = state.skList.find(function (x) { return x.id === skId; });
      if (!sk) return;
      var actor = this.getCurrentUser();
      sk.status = 'Sudah Dibayar';
      sk.paidAt = nowMinute();
      addAudit(actor ? actor.name : 'Tim Keuangan', 'Menyetujui & mencatat pembayaran jasa kurator', sk.id + ' (' + sk.curatorName + ')', 'Nominal: Rp ' + sk.amount.toLocaleString('id-ID'));
      addNotification('TIM_KURASI', 'Honor Kurator Telah Dibayarkan', 'Pembayaran untuk ' + sk.id + ' sebesar Rp ' + sk.amount.toLocaleString('id-ID') + ' telah disetujui Tim Keuangan.');
      showToast('Pembayaran honor ' + sk.id + ' disetujui & dicatat untuk laporan keuangan.', 'info');
      notify();
    },
    // === Tahap 5: Sertifikat, Verifikasi Publik, Tiket Laporan, & Uji Skenario ===
    openCertificatePreview: function (subId) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (sub && sub.certificateId) state.selectedCertId = sub.certificateId;
      state.activePage = 'cust-certificates';
      state.currentView = 'app';
      notify();
    },
    enterAnonymousPublic: function () {
      state.currentUserId = null;
      state.activeRole = 'PUBLIK';
      state.currentView = 'app';
      state.activePage = 'pub-verify';
      showToast('Anda kini melihat Portal Publik sebagai pengunjung tanpa login.', 'info');
      notify();
    },
    verifyCertificateByQuery: function (query) {
      var q = String(query || '').trim().toLowerCase();
      if (!q) return null;
      var found = state.submissions.find(function (s) {
        return s.certificateId && (
          s.certificateId.toLowerCase() === q ||
          s.certificateId.toLowerCase().indexOf(q) !== -1 ||
          q.indexOf(s.certificateId.toLowerCase()) !== -1
        );
      });
      if (found) {
        state.selectedCertId = found.certificateId;
        notify();
        return found;
      }
      showToast('ID Sertifikat atau URL verifikasi tidak ditemukan.', 'error');
      return null;
    },
    submitPublicReportTicket: function (subId, category, description, evidenceName) {
      var user = this.getCurrentUser();
      if (!user) {
        showToast('Anda wajib login Akun Publik gratis untuk mengirim laporan.', 'warn');
        return false;
      }
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (!sub) return false;
      var reviewers = state.users.filter(function (u) { return u.role === 'TIM_PENINJAU' && u.status === 'Aktif'; });
      var autoRev = reviewers[0] || null;
      var tktId = 'TKT-2026-' + String((state.tickets || []).length + 1).padStart(3, '0');
      state.tickets.unshift({
        id: tktId,
        submissionId: sub.id,
        certificateId: sub.certificateId || sub.id,
        submissionTitle: sub.title,
        reporterId: user.id,
        reporterName: user.name,
        reporterEmail: user.email,
        category: category,
        description: description,
        evidenceName: evidenceName || 'lampiran_bukti_publik.pdf',
        createdAt: nowMinute(),
        distributionMode: autoRev ? 'Otomatis oleh Sistem' : 'Menunggu Penunjukan Super Admin',
        reviewerId: autoRev ? autoRev.id : null,
        reviewerName: autoRev ? autoRev.name : null,
        status: autoRev ? 'Dalam Peninjauan' : 'Tiket Masuk',
        findings: '',
        recommendation: '',
        adminDecisionNote: ''
      });
      addAudit(user.name + ' (Publik)', 'Mengirim tiket laporan publik', tktId + ' (' + (sub.certificateId || sub.id) + ')', 'Identitas pelapor dilindungi • Distribusi: ' + (autoRev ? autoRev.name : 'Pending'));
      addNotification('TIM_PENINJAU', 'Tiket Laporan Publik Baru', 'Tiket ' + tktId + ' otomatis didistribusikan untuk ditinjau.');
      addNotification('SUPER_ADMIN', 'Laporan Publik Masuk', 'Tiket ' + tktId + ' untuk "' + sub.title + '" telah dibuat.');
      showToast('Tiket laporan ' + tktId + ' terkirim! Identitas Anda dilindungi.', 'info');
      notify();
      return tktId;
    },
    startPaidRecurationAfterRevoke: function (subId) {
      var sub = state.submissions.find(function (s) { return s.id === subId; });
      if (!sub) return;
      var user = this.getCurrentUser();
      var courseCount = sub.serviceType === 'Program Mikrokredensial' ? (sub.coursesInside || []).length : 1;
      var calc = this.calculateTarif(sub.serviceType, courseCount);
      var invId = 'INV-2026-' + String(state.invoices.length + 1).padStart(3, '0');
      var inv = {
        id: invId,
        submissionId: sub.id,
        submissionTitle: sub.title + ' (Kurasi Ulang Pasca Pencabutan)',
        serviceType: sub.serviceType,
        ownerId: sub.ownerId,
        items: calc.items,
        subtotal: calc.subtotal,
        ppn: calc.ppn,
        total: calc.total,
        method: 'Virtual Account',
        vaNumber: '8808-0026-' + String(Math.floor(1000 + Math.random() * 9000)) + '-9090',
        status: 'Menunggu Pembayaran',
        createdAt: nowMinute(),
        expiresAt: '24 Jam sejak diterbitkan'
      };
      state.invoices.unshift(inv);
      sub.courseVersion = 'v2.0';
      sub.versions = sub.versions || [];
      sub.versions.unshift({ version: 'v2.0', date: nowMinute(), note: 'Pengajuan kurasi ulang berbayar setelah sertifikat tidak berlaku' });
      sub.status = 'Menunggu Pembayaran';
      state.assessments[sub.id] = {
        curator1Submitted: false,
        curator2Submitted: false,
        curator1: { scores: {}, notes: {} },
        curator2: { scores: {}, notes: {} },
        reconcileStartedAt: null,
        reconcileReasons: [],
        discussions: []
      };
      state.selectedInvoiceId = inv.id;
      state.activePage = 'cust-billing';
      addAudit(user ? user.name : sub.ownerName, 'Memilih kurasi ulang berbayar pasca pencabutan sertifikat', sub.id, 'Invoice: ' + invId);
      showToast('Tagihan kurasi ulang berbayar diterbitkan. Silakan selesaikan pembayaran.', 'info');
      notify();
    },
    toggleScenariosModal: function (val) {
      state.showScenariosModal = val !== undefined ? val : !state.showScenariosModal;
      notify();
    },
    resetDemoData: function () {
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      showToast('Data demo berhasil direset ke kondisi awal.', 'info');
      notify();
    },
    toast: showToast
  };
})();

