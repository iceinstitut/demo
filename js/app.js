window.ICEApp = window.ICEApp || {};

(function () {
  var root = document.getElementById('app-root');

  function render() {
    var state = window.ICEApp.Store.getState();
    if (state.currentView === 'landing') {
      root.innerHTML = window.ICEApp.Pages.renderLanding(state) + window.ICEApp.Pages.renderScenariosModal(state);
      return;
    }
    if (state.currentView === 'auth') {
      root.innerHTML = window.ICEApp.Pages.renderAuth(state) + window.ICEApp.Pages.renderScenariosModal(state);
      return;
    }

    var pageHtml = '';
    if (state.activePage === 'rubric-explorer') {
      pageHtml = window.ICEApp.Pages.renderRubricExplorer(state);
    } else if (state.activePage === 'adm-users') {
      pageHtml = window.ICEApp.Pages.renderAdmUsers(state);
    } else if (state.activePage === 'profile') {
      pageHtml = window.ICEApp.Pages.renderProfile(state);
    } else if (state.activePage === 'cust-dashboard') {
      pageHtml = window.ICEApp.Pages.renderCustDashboard(state);
    } else if (state.activePage === 'cust-wizard') {
      pageHtml = window.ICEApp.Pages.renderCustWizard(state);
    } else if (state.activePage === 'cust-billing') {
      pageHtml = window.ICEApp.Pages.renderCustBilling(state);
    } else if (state.activePage === 'cust-detail') {
      pageHtml = window.ICEApp.Pages.renderCustDetail(state);
    } else if (state.activePage === 'cur-tasks') {
      pageHtml = window.ICEApp.Pages.renderCurTasks(state);
    } else if (state.activePage === 'cur-workspace') {
      pageHtml = window.ICEApp.Pages.renderCurWorkspace(state);
    } else if (state.activePage === 'cur-reconcile') {
      pageHtml = window.ICEApp.Pages.renderCurReconcile(state);
    } else if (state.activePage === 'cur-honor') {
      pageHtml = window.ICEApp.Pages.renderCurHonor(state);
    } else if (state.activePage === 'adm-dashboard') {
      pageHtml = window.ICEApp.Pages.renderAdmDashboard(state);
    } else if (state.activePage === 'adm-tarif') {
      pageHtml = window.ICEApp.Pages.renderAdmTarif(state);
    } else if (state.activePage === 'adm-assign') {
      pageHtml = window.ICEApp.Pages.renderAdmAssign(state);
    } else if (state.activePage === 'adm-public-docs') {
      pageHtml = window.ICEApp.Pages.renderAdmPublicDocs(state);
    } else if (state.activePage === 'adm-tickets') {
      pageHtml = window.ICEApp.Pages.renderAdmTickets(state);
    } else if (state.activePage === 'adm-audit') {
      pageHtml = window.ICEApp.Pages.renderAdmAudit(state);
    } else if (state.activePage === 'fin-dashboard') {
      pageHtml = window.ICEApp.Pages.renderFinDashboard(state);
    } else if (state.activePage === 'fin-tarif') {
      pageHtml = window.ICEApp.Pages.renderFinTarif(state);
    } else if (state.activePage === 'fin-transactions') {
      pageHtml = window.ICEApp.Pages.renderFinTransactions(state);
    } else if (state.activePage === 'fin-honor') {
      pageHtml = window.ICEApp.Pages.renderFinHonor(state);
    } else if (state.activePage === 'fin-audit') {
      pageHtml = window.ICEApp.Pages.renderFinAudit(state);
    } else if (state.activePage === 'rev-tickets') {
      pageHtml = window.ICEApp.Pages.renderRevTickets(state);
    } else if (state.activePage === 'rev-workspace') {
      pageHtml = window.ICEApp.Pages.renderRevWorkspace(state);
    } else if (state.activePage === 'ldr-dashboard') {
      pageHtml = window.ICEApp.Pages.renderLdrDashboard(state);
    } else if (state.activePage === 'ldr-monitor') {
      pageHtml = window.ICEApp.Pages.renderLdrMonitor(state);
    } else if (state.activePage === 'ldr-audit') {
      pageHtml = window.ICEApp.Pages.renderLdrAudit(state);
    } else if (state.activePage === 'cust-certificates') {
      pageHtml = window.ICEApp.Pages.renderCustCertificates(state);
    } else if (state.activePage === 'pub-verify') {
      pageHtml = window.ICEApp.Pages.renderPubVerify(state);
    } else if (state.activePage === 'pub-docs') {
      pageHtml = window.ICEApp.Pages.renderPubDocs(state);
    } else {
      pageHtml = window.ICEApp.Pages.renderStagePlaceholder(state, state.activePage);
    }

    root.innerHTML = window.ICEApp.Layout.renderShell(state, pageHtml) + window.ICEApp.Pages.renderScenariosModal(state);
  }

  // Delegated click events
  root.addEventListener('click', function (e) {
    var t = e.target;

    var demoBtn = t.closest('[data-demo-role]');
    if (demoBtn) {
      window.ICEApp.Store.switchDemoRole(demoBtn.getAttribute('data-demo-role'));
      return;
    }

    if (t.closest('#demo-go-auth') || t.closest('#placeholder-go-auth')) {
      window.ICEApp.Store.goAuth('login');
      return;
    }

    if (t.closest('#demo-go-landing') || t.closest('#auth-go-landing')) {
      window.ICEApp.Store.goLanding();
      return;
    }

    // === Landing Page Events ===
    if (t.closest('#lp-btn-login') || t.closest('#lp-foot-auth')) {
      window.ICEApp.Store.goAuth('login');
      return;
    }

    if (t.closest('#lp-cta-hero') || t.closest('#lp-cta-main') || t.closest('#lp-cta-bottom-reg')) {
      window.ICEApp.Store.goAuth('reg-customer');
      return;
    }

    if (t.closest('#lp-cta-bottom-internal')) {
      window.ICEApp.Store.goAuth('reg-internal');
      return;
    }

    if (t.closest('#lp-go-reg-public')) {
      window.ICEApp.Store.goAuth('reg-public');
      return;
    }

    if (t.closest('#lp-btn-verify-jump') || t.closest('#lp-go-public-anon') || t.closest('#lp-foot-verify')) {
      window.ICEApp.Store.enterAnonymousPublic();
      return;
    }

    if (t.closest('#lp-hero-demo-cust')) {
      window.ICEApp.CustomerCtrl.resetWizardNew();
      window.ICEApp.Store.switchDemoRole('PELANGGAN');
      window.ICEApp.Store.navigate('cust-wizard');
      return;
    }

    var lpApplyBtn = t.closest('[data-lp-apply]');
    if (lpApplyBtn) {
      var svcType = lpApplyBtn.getAttribute('data-lp-apply');
      window.ICEApp.CustomerCtrl.resetWizardNew();
      window.ICEApp.CustomerCtrl.wizardState.serviceType = svcType;
      window.ICEApp.Store.switchDemoRole('PELANGGAN');
      window.ICEApp.Store.navigate('cust-wizard');
      window.ICEApp.Store.toast('Layanan dipilih: ' + svcType + '. Silakan pilih bentuk pembelajaran.', 'info');
      return;
    }

    if (t.closest('#lp-btn-scenarios')) {
      window.ICEApp.Store.toggleScenariosModal(true);
      return;
    }

    if (t.closest('#lp-foot-rubric')) {
      window.ICEApp.Store.switchDemoRole('PELANGGAN');
      window.ICEApp.Store.navigate('rubric-explorer');
      return;
    }

    var faqBtn = t.closest('[data-faq-toggle]');
    if (faqBtn) {
      window.ICEApp.LandingCtrl.toggleFaq(Number(faqBtn.getAttribute('data-faq-toggle')));
      render();
      return;
    }

    if (t.closest('#demo-reset')) {
      window.ICEApp.Store.resetDemoData();
      return;
    }

    var navBtn = t.closest('[data-nav-page]');
    if (navBtn) {
      window.ICEApp.Store.navigate(navBtn.getAttribute('data-nav-page'));
      return;
    }

    var authTabBtn = t.closest('[data-auth-tab]');
    if (authTabBtn) {
      window.ICEApp.Store.setAuthTab(authTabBtn.getAttribute('data-auth-tab'));
      return;
    }

    var quickBtn = t.closest('[data-quick-login]');
    if (quickBtn) {
      window.ICEApp.Store.loginWithCredentials(quickBtn.getAttribute('data-quick-login'), 'demo');
      return;
    }

    if (t.closest('#auth-go-public')) {
      window.ICEApp.Store.switchDemoRole('PUBLIK');
      return;
    }

    if (t.closest('#btn-logout')) {
      window.ICEApp.Store.logout();
      return;
    }

    if (t.closest('#mobile-menu-btn')) {
      var sb = document.getElementById('app-sidebar');
      if (sb) sb.classList.toggle('hidden');
      return;
    }

    if (t.closest('#notif-toggle-btn')) {
      var dd = document.getElementById('notif-dropdown');
      if (dd) dd.classList.toggle('hidden');
      return;
    }

    if (t.closest('#notif-mark-read')) {
      window.ICEApp.Store.markAllNotificationsRead();
      return;
    }

    if (t.closest('#int-mode-self')) {
      document.getElementById('form-reg-internal-self').classList.remove('hidden');
      document.getElementById('form-reg-internal-invite').classList.add('hidden');
      t.closest('#int-mode-self').className = 'py-1.5 text-xs font-semibold rounded-md bg-white shadow-sm text-slate-900';
      document.getElementById('int-mode-invite').className = 'py-1.5 text-xs font-semibold rounded-md text-slate-600';
      return;
    }

    if (t.closest('#int-mode-invite')) {
      document.getElementById('form-reg-internal-invite').classList.remove('hidden');
      document.getElementById('form-reg-internal-self').classList.add('hidden');
      t.closest('#int-mode-invite').className = 'py-1.5 text-xs font-semibold rounded-md bg-white shadow-sm text-slate-900';
      document.getElementById('int-mode-self').className = 'py-1.5 text-xs font-semibold rounded-md text-slate-600';
      return;
    }

    var rubricTypeBtn = t.closest('[data-rubric-type]');
    if (rubricTypeBtn) {
      window.ICEApp.RubricExplorerState.rubricType = rubricTypeBtn.getAttribute('data-rubric-type');
      window.ICEApp.RubricExplorerState.dimNo = 'all';
      window.ICEApp.RubricExplorerState.mode = 'all';
      render();
      return;
    }

    var approveBtn = t.closest('[data-approve-user]');
    if (approveBtn) {
      var uid = approveBtn.getAttribute('data-approve-user');
      var sel = document.getElementById('approve-role-' + uid);
      window.ICEApp.Store.approvePendingUser(uid, sel ? sel.value : 'TIM_KURASI');
      return;
    }

    // === Tahap 2: Customer Flow Events ===
    var cCtrl = window.ICEApp.CustomerCtrl;

    if (t.closest('#btn-new-submission')) {
      cCtrl.resetWizardNew();
      window.ICEApp.Store.navigate('cust-wizard');
      return;
    }

    var openSubBtn = t.closest('[data-open-sub]');
    if (openSubBtn) {
      window.ICEApp.Store.openSubmissionDetail(openSubBtn.getAttribute('data-open-sub'));
      return;
    }

    var payInvBtn = t.closest('[data-pay-inv]');
    if (payInvBtn) {
      window.ICEApp.Store.openBilling(payInvBtn.getAttribute('data-pay-inv'));
      return;
    }

    var editWizBtn = t.closest('[data-edit-wizard]');
    if (editWizBtn) {
      var targetId = editWizBtn.getAttribute('data-edit-wizard');
      var subObj = window.ICEApp.Store.getState().submissions.find(function (s) { return s.id === targetId; });
      if (subObj) {
        cCtrl.loadSubmissionToWizard(subObj);
        window.ICEApp.Store.navigate('cust-wizard');
      }
      return;
    }

    if (t.closest('#wiz-next-2')) {
      cCtrl.wizardState.step = 2;
      render();
      return;
    }

    if (t.closest('#wiz-back-1')) {
      cCtrl.wizardState.step = 1;
      render();
      return;
    }

    if (t.closest('#wiz-back-2')) {
      cCtrl.wizardState.step = 2;
      render();
      return;
    }

    if (t.closest('#wiz-demo-complete')) {
      cCtrl.fillWizardDemo(true);
      window.ICEApp.Store.toast('Seluruh field wajib rubrik & LMS diisi otomatis.', 'info');
      render();
      return;
    }

    if (t.closest('#wiz-demo-partial')) {
      cCtrl.fillWizardDemo(false);
      window.ICEApp.Store.toast('Data diisi sebagian (ada item wajib sengaja dikosongkan untuk uji AI).', 'warn');
      render();
      return;
    }

    var toggleDimBtn = t.closest('[data-toggle-dim]');
    if (toggleDimBtn) {
      var dimNo = toggleDimBtn.getAttribute('data-toggle-dim');
      cCtrl.wizardState.openDim = String(cCtrl.wizardState.openDim) === String(dimNo) ? null : dimNo;
      render();
      return;
    }

    var mcTabBtn = t.closest('[data-mc-tab]');
    if (mcTabBtn) {
      cCtrl.wizardState.activeCourseTab = Number(mcTabBtn.getAttribute('data-mc-tab'));
      render();
      return;
    }

    var mcDelBtn = t.closest('[data-mc-del]');
    if (mcDelBtn) {
      var idxDel = Number(mcDelBtn.getAttribute('data-mc-del'));
      if (cCtrl.wizardState.coursesInside.length > 1) {
        cCtrl.wizardState.coursesInside.splice(idxDel, 1);
        cCtrl.wizardState.activeCourseTab = Math.max(0, cCtrl.wizardState.activeCourseTab - 1);
        render();
      }
      return;
    }

    if (t.closest('#btn-add-mc-course')) {
      var nextN = cCtrl.wizardState.coursesInside.length + 1;
      cCtrl.wizardState.coursesInside.push({
        id: 'MC-CRS-' + Date.now(),
        title: 'Course Penyusun ' + nextN,
        bidangIlmu: cCtrl.wizardState.bidangIlmu,
        fields: {}
      });
      cCtrl.wizardState.activeCourseTab = cCtrl.wizardState.coursesInside.length - 1;
      render();
      return;
    }

    if (t.closest('#wiz-run-ai')) {
      var aiRes = cCtrl.evaluateAiPrecheck();
      cCtrl.wizardState.aiResult = aiRes;
      cCtrl.wizardState.step = 3;
      var ws = cCtrl.wizardState;
      var res = window.ICEApp.Store.submitWizardWithAi({
        existingId: ws.existingId,
        title: ws.title || '(Tanpa Judul)',
        serviceType: ws.serviceType,
        learningMode: ws.learningMode,
        bidangIlmu: ws.bidangIlmu,
        coursesInside: ws.coursesInside,
        rubricFields: ws.courseFields,
        microFields: ws.microFields,
        lmsUrl: ws.lmsUrl,
        lmsUser: ws.lmsUser,
        lmsPass: ws.lmsPass,
        publicConsent: ws.publicConsent
      }, aiRes.passed, aiRes.missing);
      ws.existingId = res.submission.id;
      return;
    }

    if (t.closest('#wiz-go-billing')) {
      var st = window.ICEApp.Store.getState();
      window.ICEApp.Store.openBilling(st.selectedInvoiceId);
      return;
    }

    var selInvBtn = t.closest('[data-select-inv]');
    if (selInvBtn) {
      window.ICEApp.Store.openBilling(selInvBtn.getAttribute('data-select-inv'));
      return;
    }

    var payMethodBtn = t.closest('[data-pay-method]');
    if (payMethodBtn) {
      cCtrl.setCheckoutMethod(payMethodBtn.getAttribute('data-pay-method'));
      render();
      return;
    }

    var confirmPayBtn = t.closest('[data-confirm-pay]');
    if (confirmPayBtn) {
      var invId = confirmPayBtn.getAttribute('data-confirm-pay');
      window.ICEApp.Store.confirmPayment(invId, cCtrl.getCheckoutMethod());
      return;
    }

    // === Tahap 3: Curator Flow Events ===
    var curCtrl = window.ICEApp.CuratorCtrl;

    var swCurBtn = t.closest('[data-switch-curator]');
    if (swCurBtn) {
      window.ICEApp.Store.switchCuratorUser(swCurBtn.getAttribute('data-switch-curator'));
      return;
    }

    var curTabBtn = t.closest('[data-cur-tab]');
    if (curTabBtn) {
      curCtrl.setTaskTab(curTabBtn.getAttribute('data-cur-tab'));
      render();
      return;
    }

    var openWorkBtn = t.closest('[data-open-cur-work]');
    if (openWorkBtn) {
      window.ICEApp.Store.openCuratorWorkspace(openWorkBtn.getAttribute('data-open-cur-work'), 'cur-workspace');
      return;
    }

    var openRecBtn = t.closest('[data-open-cur-reconcile]');
    if (openRecBtn) {
      window.ICEApp.Store.openCuratorWorkspace(openRecBtn.getAttribute('data-open-cur-reconcile'), 'cur-reconcile');
      return;
    }

    var curDimBtn = t.closest('[data-cur-dim]');
    if (curDimBtn) {
      curCtrl.toggleDim(curDimBtn.getAttribute('data-cur-dim'));
      render();
      return;
    }

    var curRubTabBtn = t.closest('[data-cur-rubric-tab]');
    if (curRubTabBtn) {
      curCtrl.setRubricTab(curRubTabBtn.getAttribute('data-cur-rubric-tab'));
      render();
      return;
    }

    var presetBtn = t.closest('[data-cur-preset]');
    if (presetBtn) {
      var st3 = window.ICEApp.Store.getState();
      var sub3 = st3.submissions.find(function (s) { return s.id === st3.selectedCuratorSubId; });
      if (sub3) {
        var slot3 = window.ICEApp.Store.getCuratorSlot(sub3.id);
        curCtrl.fillPreset(st3, sub3, slot3, presetBtn.getAttribute('data-cur-preset'));
        window.ICEApp.Store.toast('Preset nilai kurator diterapkan.', 'info');
        render();
      }
      return;
    }

    if (t.closest('#btn-cur-save-draft')) {
      var sidDraft = t.closest('#btn-cur-save-draft').getAttribute('data-sub-id');
      var stDraft = window.ICEApp.Store.getState();
      var slotDraft = window.ICEApp.Store.getCuratorSlot(sidDraft);
      var wcDraft = curCtrl.getWorkingCopy(stDraft, sidDraft, slotDraft);
      window.ICEApp.Store.saveCuratorDraft(sidDraft, slotDraft, wcDraft.scores, wcDraft.notes);
      return;
    }

    if (t.closest('#btn-cur-submit-final')) {
      var sidFin = t.closest('#btn-cur-submit-final').getAttribute('data-sub-id');
      var stFin = window.ICEApp.Store.getState();
      var slotFin = window.ICEApp.Store.getCuratorSlot(sidFin);
      var wcFin = curCtrl.getWorkingCopy(stFin, sidFin, slotFin);
      window.ICEApp.Store.submitCuratorFinal(sidFin, slotFin, wcFin.scores, wcFin.notes);
      curCtrl.resetWorkingCopy(sidFin, slotFin);
      return;
    }

    if (t.closest('#btn-rec-toggle-all')) {
      curCtrl.toggleShowAllReconcile();
      render();
      return;
    }

    if (t.closest('#btn-rec-align')) {
      var sidAl = t.closest('#btn-rec-align').getAttribute('data-sub-id');
      var stAl = window.ICEApp.Store.getState();
      var assAl = stAl.assessments[sidAl];
      var slotAl = window.ICEApp.Store.getCuratorSlot(sidAl);
      if (assAl) {
        var partnerScores = slotAl === 1 ? assAl.curator2.scores : assAl.curator1.scores;
        var wcAl = curCtrl.getWorkingCopy(stAl, sidAl, slotAl);
        Object.keys(partnerScores).forEach(function (k) { wcAl.scores[k] = partnerScores[k]; });
        window.ICEApp.Store.toast('Nilai Anda diselaraskan dengan kurator pasangan. Klik Simpan Revisi untuk membandingkan ulang.', 'info');
        render();
      }
      return;
    }

    if (t.closest('#btn-rec-submit')) {
      var sidRec = t.closest('#btn-rec-submit').getAttribute('data-sub-id');
      var stRec = window.ICEApp.Store.getState();
      var slotRec = window.ICEApp.Store.getCuratorSlot(sidRec);
      var wcRec = curCtrl.getWorkingCopy(stRec, sidRec, slotRec);
      window.ICEApp.Store.submitReconcileRevision(sidRec, slotRec, wcRec.scores, wcRec.notes);
      curCtrl.resetWorkingCopy(sidRec, slotRec);
      return;
    }

    // === Tahap 4: Super Admin, Finance, Reviewer Events ===
    var togFlex = t.closest('[data-toggle-flex]');
    if (togFlex) {
      window.ICEApp.Store.toggleFlexibleComponent(togFlex.getAttribute('data-toggle-flex'));
      return;
    }

    var reconAdmBtn = t.closest('[data-adm-recon]');
    if (reconAdmBtn) {
      window.ICEApp.Store.resolveReconcileOverdue(reconAdmBtn.getAttribute('data-adm-recon'), reconAdmBtn.getAttribute('data-action'));
      return;
    }

    var simOverdueBtn = t.closest('[data-sim-overdue]');
    if (simOverdueBtn) {
      window.ICEApp.Store.simulateReconcileOverdue(simOverdueBtn.getAttribute('data-sim-overdue'));
      return;
    }

    var approveHonorBtn = t.closest('[data-approve-honor]');
    if (approveHonorBtn) {
      window.ICEApp.Store.approveSkHonorPayment(approveHonorBtn.getAttribute('data-approve-honor'));
      return;
    }

    if (t.closest('#btn-fin-export')) {
      var stExp = window.ICEApp.Store.getState();
      var csvRows = ['ID,Tipe,Keterangan,Nominal,Status,Tanggal'];
      (stExp.invoices || []).forEach(function (i) {
        csvRows.push([i.id, 'Pemasukan', '"' + i.submissionTitle + '"', i.total, i.status, i.paidAt || '-'].join(','));
      });
      (stExp.skList || []).forEach(function (s) {
        csvRows.push([s.id, 'Honor Kurator', '"' + s.curatorName + '"', s.amount, s.status, s.paidAt || '-'].join(','));
      });
      var blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'laporan_keuangan_ice_kurasi.csv';
      a.click();
      URL.revokeObjectURL(url);
      window.ICEApp.Store.toast('Laporan keuangan CSV diunduh.', 'info');
      return;
    }

    var openRevBtn = t.closest('[data-open-rev]');
    if (openRevBtn) {
      window.ICEApp.Store.openReviewerWorkspace(openRevBtn.getAttribute('data-open-rev'));
      return;
    }

    // === Tahap 5: Certificate, Public Portal, & 17 Scenarios ===
    if (t.closest('#demo-scenarios-btn')) {
      window.ICEApp.Store.toggleScenariosModal(true);
      return;
    }

    if (t.closest('#btn-close-scenarios')) {
      window.ICEApp.Store.toggleScenariosModal(false);
      return;
    }

    var jumpBtn = t.closest('[data-jump-scenario]');
    if (jumpBtn) {
      var parts = jumpBtn.getAttribute('data-jump-scenario').split('|');
      window.ICEApp.Store.toggleScenariosModal(false);
      window.ICEApp.Store.switchDemoRole(parts[0]);
      window.ICEApp.Store.navigate(parts[1]);
      return;
    }

    var openCertBtn = t.closest('[data-open-cert]');
    if (openCertBtn) {
      window.ICEApp.Store.openCertificatePreview(openCertBtn.getAttribute('data-open-cert'));
      return;
    }

    var recureBtn = t.closest('[data-recure-revoked]');
    if (recureBtn) {
      window.ICEApp.Store.startPaidRecurationAfterRevoke(recureBtn.getAttribute('data-recure-revoked'));
      return;
    }

    if (t.closest('#btn-print-cert')) {
      window.print();
      return;
    }

    var openPubBtn = t.closest('[data-open-pub-verify]');
    if (openPubBtn) {
      var cidPub = openPubBtn.getAttribute('data-open-pub-verify');
      window.ICEApp.Store.verifyCertificateByQuery(cidPub);
      window.ICEApp.Store.switchDemoRole('PUBLIK');
      return;
    }

    if (t.closest('#pub-sim-anon')) {
      window.ICEApp.Store.enterAnonymousPublic();
      return;
    }

    if (t.closest('#pub-quick-login') || t.closest('#pub-quick-login-2')) {
      window.ICEApp.Store.loginWithCredentials('fajar.publik@gmail.com', 'demo');
      return;
    }

    if (t.closest('#pub-go-register') || t.closest('#pub-go-register-2')) {
      window.ICEApp.Store.goAuth('reg-public');
      return;
    }

    if (t.closest('#pub-scan-qr-demo')) {
      window.ICEApp.Store.verifyCertificateByQuery('ICE-CUR-2026-000184');
      window.ICEApp.Store.toast('QR Code dipindai → Verifikasi ICE-CUR-2026-000184', 'info');
      return;
    }

    var prevDocBtn = t.closest('[data-pub-preview-doc]');
    if (prevDocBtn) {
      window.ICEApp.CertPublicCtrl.togglePreviewDoc(prevDocBtn.getAttribute('data-pub-preview-doc'));
      render();
      return;
    }
  });

  // Delegated change / input events
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'custType') {
      var instFields = document.getElementById('cust-inst-fields');
      if (instFields) {
        if (t.value === 'Perorangan') instFields.classList.add('hidden');
        else instFields.classList.remove('hidden');
      }
    }
    if (t.id === 'rx-dim') {
      window.ICEApp.RubricExplorerState.dimNo = t.value;
      render();
    }
    if (t.id === 'rx-mode') {
      window.ICEApp.RubricExplorerState.mode = t.value;
      render();
    }
    if (t.id === 'cd-service') {
      window.ICEApp.CustomerCtrl.dashFilter.service = t.value;
      render();
    }
    if (t.id === 'cd-status') {
      window.ICEApp.CustomerCtrl.dashFilter.status = t.value;
      render();
    }
    if (t.name === 'wiz-service') {
      window.ICEApp.CustomerCtrl.wizardState.serviceType = t.value;
      render();
    }
    if (t.name === 'wiz-mode') {
      window.ICEApp.CustomerCtrl.wizardState.learningMode = t.value;
      render();
    }
    if (t.id === 'wiz-bidang') {
      window.ICEApp.CustomerCtrl.wizardState.bidangIlmu = t.value;
    }
    if (t.id === 'wiz-consent') {
      window.ICEApp.CustomerCtrl.wizardState.publicConsent = t.checked;
    }
    if (t.id === 'cur-select-sub') {
      window.ICEApp.Store.openCuratorWorkspace(t.value, 'cur-workspace');
    }
    if (t.hasAttribute('data-cur-score')) {
      var critScoreId = t.getAttribute('data-cur-score');
      var stSc = window.ICEApp.Store.getState();
      var subScId = t.getAttribute('data-sub-id') || stSc.selectedCuratorSubId;
      var slotSc = window.ICEApp.Store.getCuratorSlot(subScId);
      var wcSc = window.ICEApp.CuratorCtrl.getWorkingCopy(stSc, subScId, slotSc);
      wcSc.scores[critScoreId] = Number(t.value);
      render();
    }
    if (t.hasAttribute('data-toggle-pubdoc')) {
      window.ICEApp.Store.togglePublicDoc(t.getAttribute('data-toggle-pubdoc'), t.getAttribute('data-doc-id'));
    }
    if (t.id === 'cert-select-id') {
      window.ICEApp.Store.verifyCertificateByQuery(t.value);
    }
  });

  root.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'rx-search') {
      window.ICEApp.RubricExplorerState.search = t.value;
      var pos = t.selectionStart;
      render();
      var el = document.getElementById('rx-search');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
      return;
    }
    if (t.id === 'cd-search') {
      window.ICEApp.CustomerCtrl.dashFilter.search = t.value;
      var posCd = t.selectionStart;
      render();
      var elCd = document.getElementById('cd-search');
      if (elCd) {
        elCd.focus();
        elCd.setSelectionRange(posCd, posCd);
      }
      return;
    }
    if (t.id === 'audit-search') {
      window.ICEApp.AdminCtrl.setAuditFilter(t.value);
      var posAu = t.selectionStart;
      render();
      var elAu = document.getElementById('audit-search');
      if (elAu) {
        elAu.focus();
        elAu.setSelectionRange(posAu, posAu);
      }
      return;
    }
    var ws = window.ICEApp.CustomerCtrl.wizardState;
    if (t.id === 'wiz-title') ws.title = t.value;
    else if (t.id === 'wiz-lms-url') ws.lmsUrl = t.value;
    else if (t.id === 'wiz-lms-user') ws.lmsUser = t.value;
    else if (t.id === 'wiz-lms-pass') ws.lmsPass = t.value;
    else if (t.id === 'mc-crs-title') {
      var crs = ws.coursesInside[ws.activeCourseTab];
      if (crs) crs.title = t.value;
    } else if (t.hasAttribute('data-cur-note')) {
      var critNoteId = t.getAttribute('data-cur-note');
      var stNt = window.ICEApp.Store.getState();
      var subNtId = t.getAttribute('data-sub-id') || stNt.selectedCuratorSubId;
      var slotNt = window.ICEApp.Store.getCuratorSlot(subNtId);
      var wcNt = window.ICEApp.CuratorCtrl.getWorkingCopy(stNt, subNtId, slotNt);
      wcNt.notes[critNoteId] = t.value;
    } else if (t.hasAttribute('data-rubric-input')) {
      var prefix = t.getAttribute('data-rubric-input');
      var critId = t.getAttribute('data-criteria-id');
      if (prefix === 'course') {
        ws.courseFields[critId] = t.value;
      } else if (prefix === 'micro') {
        ws.microFields[critId] = t.value;
      } else if (prefix.indexOf('mc-course-') === 0) {
        var cIdx = Number(prefix.replace('mc-course-', ''));
        if (ws.coursesInside[cIdx]) {
          ws.coursesInside[cIdx].fields = ws.coursesInside[cIdx].fields || {};
          ws.coursesInside[cIdx].fields[critId] = t.value;
        }
      }
    }
  });

  // Delegated form submissions
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = e.target.id;

    if (id === 'form-login') {
      window.ICEApp.Store.loginWithCredentials(
        document.getElementById('login-email').value,
        document.getElementById('login-password').value
      );
    } else if (id === 'form-reg-customer') {
      var cType = document.querySelector('input[name="custType"]:checked').value;
      window.ICEApp.Store.registerCustomer({
        customerType: cType,
        institution: cType === 'Institusi' ? document.getElementById('rc-inst').value : '',
        institutionType: cType === 'Institusi' ? document.getElementById('rc-inst-type').value : '',
        name: document.getElementById('rc-name').value,
        picPosition: document.getElementById('rc-pos').value,
        email: document.getElementById('rc-email').value,
        phone: document.getElementById('rc-phone').value,
        npwp: document.getElementById('rc-npwp').value,
        password: document.getElementById('rc-pass').value
      });
    } else if (id === 'form-reg-internal-self') {
      var ok = window.ICEApp.Store.registerInternalSelf({
        name: document.getElementById('ri-name').value,
        email: document.getElementById('ri-email').value,
        requestedRole: document.getElementById('ri-role').value,
        bidangIlmu: document.getElementById('ri-bidang').value,
        phone: document.getElementById('ri-phone').value,
        password: document.getElementById('ri-pass').value
      });
      if (ok) e.target.reset();
    } else if (id === 'form-reg-internal-invite') {
      window.ICEApp.Store.registerViaInvite({
        token: document.getElementById('iv-token').value,
        name: document.getElementById('iv-name').value,
        phone: document.getElementById('iv-phone').value,
        password: document.getElementById('iv-pass').value
      });
    } else if (id === 'form-reg-public') {
      window.ICEApp.Store.registerPublic({
        name: document.getElementById('rp-name').value,
        email: document.getElementById('rp-email').value,
        institution: document.getElementById('rp-inst').value,
        password: document.getElementById('rp-pass').value
      });
    } else if (id === 'form-create-invite') {
      window.ICEApp.Store.createInvite(
        document.getElementById('adm-inv-email').value,
        document.getElementById('adm-inv-role').value,
        document.getElementById('adm-inv-bidang').value
      );
      e.target.reset();
    } else if (id === 'form-confirm-revision') {
      var subId = e.target.getAttribute('data-sub-id');
      window.ICEApp.Store.confirmRevisionDone(
        subId,
        document.getElementById('rev-lms-url').value,
        document.getElementById('rev-summary').value
      );
    } else if (id === 'form-reconcile-chat') {
      var sidChat = e.target.getAttribute('data-sub-id');
      var inpChat = document.getElementById('rec-chat-input');
      if (inpChat) {
        window.ICEApp.Store.postReconcileMessage(sidChat, inpChat.value);
      }
    } else if (e.target.classList.contains('form-claim-sk')) {
      var skId = e.target.getAttribute('data-sk-id');
      var bankEl = e.target.querySelector('.sk-bank');
      var npwpEl = e.target.querySelector('.sk-npwp');
      window.ICEApp.Store.claimSkHonor(skId, bankEl ? bankEl.value : '', npwpEl ? npwpEl.value : '');
    } else if (id === 'form-publish-rubric-ver') {
      window.ICEApp.Store.publishRubricVersion(
        document.getElementById('adm-rub-ver').value,
        document.getElementById('adm-rub-note').value
      );
      e.target.reset();
    } else if (id === 'form-adm-quota') {
      window.ICEApp.Store.updateFreeRevisionQuota(document.getElementById('adm-free-quota').value);
    } else if (id === 'form-adm-add-flex') {
      window.ICEApp.Store.addFlexibleComponent(
        document.getElementById('adm-flex-name').value,
        document.getElementById('adm-flex-amt').value
      );
      e.target.reset();
    } else if (e.target.classList.contains('form-manual-assign')) {
      var sidMan = e.target.getAttribute('data-sub-id');
      window.ICEApp.Store.assignCuratorsManual(
        sidMan,
        e.target.querySelector('.man-cur1').value,
        e.target.querySelector('.man-cur2').value
      );
    } else if (e.target.classList.contains('form-replace-curator')) {
      var sidRep = e.target.getAttribute('data-sub-id');
      window.ICEApp.Store.replaceLateCurator(
        sidRep,
        Number(e.target.querySelector('.rep-slot').value),
        e.target.querySelector('.rep-new').value
      );
    } else if (e.target.classList.contains('form-assign-reviewer')) {
      var tktId = e.target.getAttribute('data-ticket-id');
      window.ICEApp.Store.assignTicketReviewer(tktId, e.target.querySelector('.adm-rev-select').value, true);
    } else if (e.target.classList.contains('form-decide-ticket')) {
      var tktDecId = e.target.getAttribute('data-ticket-id');
      var decType = e.submitter ? e.submitter.getAttribute('data-decision') : 'keep';
      var decNote = e.target.querySelector('.adm-tkt-note').value;
      window.ICEApp.Store.decideTicketFinal(tktDecId, decType, decNote);
    } else if (id === 'form-fin-tarif') {
      window.ICEApp.Store.updateFinanceTarif({
        courseBase: document.getElementById('ft-course').value,
        microBase: document.getElementById('ft-micro').value,
        perCourseInMicro: document.getElementById('ft-percourse').value,
        platformFee: document.getElementById('ft-platform').value,
        certificateFee: document.getElementById('ft-cert').value,
        ppnPercent: document.getElementById('ft-ppn').value,
        curatorFee: document.getElementById('ft-curfee').value
      });
    } else if (id === 'form-rev-submit') {
      var revTktId = e.target.getAttribute('data-ticket-id');
      window.ICEApp.Store.submitReviewerFindings(
        revTktId,
        document.getElementById('rev-findings').value,
        document.getElementById('rev-recommendation').value
      );
    } else if (id === 'form-pub-search') {
      window.ICEApp.Store.verifyCertificateByQuery(document.getElementById('pub-search-input').value);
    } else if (id === 'form-lp-hero-verify') {
      var heroQ = document.getElementById('lp-hero-cert-id').value;
      var foundCert = window.ICEApp.Store.verifyCertificateByQuery(heroQ);
      if (foundCert) {
        window.ICEApp.Store.enterAnonymousPublic();
      }
    } else if (id === 'form-pub-report') {
      var pubSubId = e.target.getAttribute('data-sub-id');
      var createdTkt = window.ICEApp.Store.submitPublicReportTicket(
        pubSubId,
        document.getElementById('pub-rep-cat').value,
        document.getElementById('pub-rep-desc').value,
        document.getElementById('pub-rep-ev').value
      );
      if (createdTkt) e.target.reset();
    }
  });

  window.ICEApp.Store.subscribe(render);
  render();
})();

