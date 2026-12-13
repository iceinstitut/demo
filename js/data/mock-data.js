window.ICEApp = window.ICEApp || {};

window.ICEApp.BIDANG_ILMU = [
  'Teknologi Informasi & Ilmu Komputer',
  'Bisnis, Manajemen, & Ekonomi',
  'Pendidikan & Keguruan',
  'Kesehatan & Kedokteran',
  'Teknik & Rekayasa',
  'Sains & Matematika',
  'Sosial, Hukum, & Humaniora',
  'Seni, Desain, & Komunikasi'
];

window.ICEApp.STATUS_META = {
  'Draft': { cls: 'badge-neutral', desc: 'Pengajuan masih dalam pengisian' },
  'Pemeriksaan Awal (AI)': { cls: 'badge-info', desc: 'Sistem dan AI sedang memeriksa kelengkapan' },
  'Perlu Pelengkapan': { cls: 'badge-warn', desc: 'Ada kekurangan hasil pemeriksaan awal' },
  'Menunggu Pembayaran': { cls: 'badge-warn', desc: 'Tagihan diterbitkan, batas 24 jam' },
  'Pembayaran Berhasil': { cls: 'badge-success', desc: 'Pembayaran dikonfirmasi otomatis' },
  'Menunggu Penugasan Kurator': { cls: 'badge-warn', desc: 'Menunggu penunjukan manual Super Admin' },
  'Sedang Dikurasi': { cls: 'badge-active', desc: 'Kurasi paralel oleh 2 kurator (SLA 3 hari)' },
  'Tahap Rekonsiliasi': { cls: 'badge-orange', desc: 'Perbedaan hasil, diskusi antar-kurator (SLA 2 hari)' },
  'Rekonsiliasi Melewati Batas': { cls: 'badge-danger', desc: 'Melewati 2 hari, menunggu aksi Super Admin' },
  'Belum Lulus - Revisi Diperlukan': { cls: 'badge-warn', desc: 'Pelanggan perlu merevisi sesuai catatan' },
  'Menunggu Kurasi Ulang': { cls: 'badge-info', desc: 'Revisi selesai, menunggu kurasi ulang' },
  'Lulus Kurasi': { cls: 'badge-success', desc: 'Memenuhi syarat kelulusan' },
  'Sertifikat Berlaku': { cls: 'badge-success', desc: 'Sertifikat sah dan dapat diverifikasi publik' },
  'Sertifikat Tidak Berlaku': { cls: 'badge-danger', desc: 'Sertifikat dicabut oleh Super Admin' }
};

window.ICEApp.ROLE_CONFIG = {
  PUBLIK: {
    key: 'PUBLIK',
    label: 'Publik / Pengunjung',
    short: 'Publik',
    badgeCls: 'badge-neutral',
    homePage: 'pub-verify',
    menus: [
      { id: 'pub-verify', label: 'Verifikasi Sertifikat', icon: 'shield-check', stage: 5 },
      { id: 'pub-docs', label: 'Dokumen Publik & Laporan', icon: 'file-text', stage: 5 },
      { id: 'rubric-explorer', label: 'Master Rubrik (Info)', icon: 'book-open', stage: 1 }
    ]
  },
  PELANGGAN: {
    key: 'PELANGGAN',
    label: 'Pelanggan',
    short: 'Pelanggan',
    badgeCls: 'badge-info',
    homePage: 'cust-dashboard',
    menus: [
      { id: 'cust-dashboard', label: 'Dashboard Pengajuan', icon: 'layout-dashboard', stage: 2 },
      { id: 'cust-wizard', label: 'Ajukan Kurasi Baru', icon: 'plus-circle', stage: 2 },
      { id: 'cust-billing', label: 'Tagihan & Pembayaran', icon: 'credit-card', stage: 2 },
      { id: 'cust-certificates', label: 'Sertifikat Saya', icon: 'award', stage: 5 },
      { id: 'rubric-explorer', label: 'Acuan Rubrik Kurasi', icon: 'book-open', stage: 1 },
      { id: 'profile', label: 'Profil Akun', icon: 'user', stage: 1 }
    ]
  },
  TIM_KURASI: {
    key: 'TIM_KURASI',
    label: 'Tim Kurasi',
    short: 'Kurator',
    badgeCls: 'badge-active',
    homePage: 'cur-tasks',
    menus: [
      { id: 'cur-tasks', label: 'Daftar Tugas Kurasi', icon: 'clipboard-list', stage: 3 },
      { id: 'cur-workspace', label: 'Workspace Penilaian', icon: 'check-square', stage: 3 },
      { id: 'cur-reconcile', label: 'Ruang Rekonsiliasi', icon: 'messages-square', stage: 3 },
      { id: 'cur-honor', label: 'SK & Pengajuan Honor', icon: 'banknote', stage: 3 },
      { id: 'rubric-explorer', label: 'Master Rubrik', icon: 'book-open', stage: 1 },
      { id: 'profile', label: 'Profil & Bidang Ilmu', icon: 'user', stage: 1 }
    ]
  },
  SUPER_ADMIN: {
    key: 'SUPER_ADMIN',
    label: 'Super Admin',
    short: 'Super Admin',
    badgeCls: 'badge-danger',
    homePage: 'adm-dashboard',
    menus: [
      { id: 'adm-dashboard', label: 'Dashboard Operasional', icon: 'activity', stage: 4 },
      { id: 'adm-users', label: 'Manajemen Pengguna & Invite', icon: 'users', stage: 1 },
      { id: 'rubric-explorer', label: 'Master & Versi Rubrik', icon: 'layers', stage: 1 },
      { id: 'adm-tarif', label: 'Tarif & Kuota Revisi', icon: 'sliders', stage: 4 },
      { id: 'adm-assign', label: 'Penugasan & Eskalasi', icon: 'git-branch', stage: 4 },
      { id: 'adm-public-docs', label: 'SK & Dokumen Publik', icon: 'folder-check', stage: 4 },
      { id: 'adm-tickets', label: 'Tiket Laporan Publik', icon: 'flag', stage: 4 },
      { id: 'adm-audit', label: 'Audit Trail Menyeluruh', icon: 'history', stage: 4 }
    ]
  },
  TIM_KEUANGAN: {
    key: 'TIM_KEUANGAN',
    label: 'Tim Keuangan',
    short: 'Keuangan',
    badgeCls: 'badge-success',
    homePage: 'fin-dashboard',
    menus: [
      { id: 'fin-dashboard', label: 'Dashboard Keuangan', icon: 'pie-chart', stage: 4 },
      { id: 'fin-tarif', label: 'Nilai Tarif & Pajak', icon: 'percent', stage: 4 },
      { id: 'fin-transactions', label: 'Transaksi Pelanggan', icon: 'receipt', stage: 4 },
      { id: 'fin-honor', label: 'Persetujuan Honor Kurator', icon: 'wallet', stage: 4 },
      { id: 'fin-audit', label: 'Audit Trail Keuangan', icon: 'history', stage: 4 }
    ]
  },
  TIM_PENINJAU: {
    key: 'TIM_PENINJAU',
    label: 'Tim Peninjau',
    short: 'Peninjau',
    badgeCls: 'badge-orange',
    homePage: 'rev-tickets',
    menus: [
      { id: 'rev-tickets', label: 'Tiket Peninjauan Masuk', icon: 'inbox', stage: 4 },
      { id: 'rev-workspace', label: 'Pemeriksaan & Rekomendasi', icon: 'search-check', stage: 4 },
      { id: 'rubric-explorer', label: 'Acuan Rubrik', icon: 'book-open', stage: 1 }
    ]
  },
  PIMPINAN: {
    key: 'PIMPINAN',
    label: 'Pimpinan (Read-Only)',
    short: 'Pimpinan',
    badgeCls: 'badge-warn',
    homePage: 'ldr-dashboard',
    menus: [
      { id: 'ldr-dashboard', label: 'Dashboard Eksekutif', icon: 'bar-chart-3', stage: 4 },
      { id: 'ldr-monitor', label: 'Penelusuran Operasional', icon: 'eye', stage: 4 },
      { id: 'ldr-audit', label: 'Audit Trail Lengkap', icon: 'history', stage: 4 },
      { id: 'rubric-explorer', label: 'Master Rubrik (Lihat)', icon: 'book-open', stage: 1 }
    ]
  }
};

window.ICEApp.DEFAULT_TARIF = {
  courseBase: 1500000,
  microBase: 2000000,
  perCourseInMicro: 1000000,
  platformFee: 250000,
  certificateFee: 150000,
  flexibleComponents: [
    { id: 'FLEX-1', name: 'Biaya Pemeriksaan AI & Infrastruktur', amount: 100000, active: true }
  ],
  ppnRate: 0.11,
  freeRevisionQuota: 1,
  curatorFeePerAssignment: 500000
};

window.ICEApp.SEED_USERS = [
  {
    id: 'USR-CUST-1',
    name: 'Dr. Rina Kusumawati',
    email: 'rina@univ-nusantara.ac.id',
    password: 'demo',
    role: 'PELANGGAN',
    customerType: 'Institusi',
    institution: 'Universitas Nusantara Digital',
    institutionType: 'Perguruan Tinggi',
    picPosition: 'Ketua Pusat Pembelajaran Daring',
    phone: '0812-3456-7890',
    npwp: '01.234.567.8-901.000',
    status: 'Aktif'
  },
  {
    id: 'USR-CUST-2',
    name: 'Budi Santoso, M.Kom.',
    email: 'budi.santoso@edutech.id',
    password: 'demo',
    role: 'PELANGGAN',
    customerType: 'Perorangan',
    institution: 'Praktisi Independen',
    phone: '0813-9988-7766',
    npwp: '31.740.123.4-567.000',
    status: 'Aktif'
  },
  {
    id: 'USR-CUR-1',
    name: 'Prof. Hendra Wijaya',
    email: 'hendra.kurator@ice.ac.id',
    password: 'demo',
    role: 'TIM_KURASI',
    bidangIlmu: ['Teknologi Informasi & Ilmu Komputer', 'Teknik & Rekayasa'],
    status: 'Aktif',
    missedCount: 0,
    bankAccount: 'BCA 1234567890 a.n. Hendra Wijaya',
    npwp: '09.111.222.3-444.000'
  },
  {
    id: 'USR-CUR-2',
    name: 'Dr. Siti Aminah',
    email: 'siti.kurator@ice.ac.id',
    password: 'demo',
    role: 'TIM_KURASI',
    bidangIlmu: ['Teknologi Informasi & Ilmu Komputer', 'Bisnis, Manajemen, & Ekonomi'],
    status: 'Aktif',
    missedCount: 0,
    bankAccount: 'Mandiri 0987654321 a.n. Siti Aminah',
    npwp: '08.555.666.7-888.000'
  },
  {
    id: 'USR-CUR-3',
    name: 'Ir. Bagus Pratama, M.T.',
    email: 'bagus.kurator@ice.ac.id',
    password: 'demo',
    role: 'TIM_KURASI',
    bidangIlmu: ['Teknologi Informasi & Ilmu Komputer', 'Pendidikan & Keguruan'],
    status: 'Aktif',
    missedCount: 2,
    bankAccount: 'BNI 5566778899 a.n. Bagus Pratama',
    npwp: '07.222.333.4-555.000'
  },
  {
    id: 'USR-ADM-1',
    name: 'Andi Pratama (Super Admin)',
    email: 'admin@ice.ac.id',
    password: 'demo',
    role: 'SUPER_ADMIN',
    status: 'Aktif'
  },
  {
    id: 'USR-FIN-1',
    name: 'Dewi Lestari (Keuangan)',
    email: 'keuangan@ice.ac.id',
    password: 'demo',
    role: 'TIM_KEUANGAN',
    status: 'Aktif'
  },
  {
    id: 'USR-REV-1',
    name: 'Dr. Agung Nugroho (Peninjau)',
    email: 'peninjau@ice.ac.id',
    password: 'demo',
    role: 'TIM_PENINJAU',
    bidangIlmu: ['Teknologi Informasi & Ilmu Komputer', 'Pendidikan & Keguruan'],
    status: 'Aktif'
  },
  {
    id: 'USR-LDR-1',
    name: 'Prof. Kartika Sari (Pimpinan)',
    email: 'pimpinan@ice.ac.id',
    password: 'demo',
    role: 'PIMPINAN',
    status: 'Aktif'
  },
  {
    id: 'USR-PUB-1',
    name: 'Fajar Ramadhan (Akun Publik)',
    email: 'fajar.publik@gmail.com',
    password: 'demo',
    role: 'PUBLIK',
    institution: 'PT Industri Kreatif Indonesia',
    status: 'Aktif'
  },
  {
    id: 'USR-PEND-1',
    name: 'Dr. Maya Putri',
    email: 'maya.putri@kampus.ac.id',
    password: 'demo',
    role: 'PENDING_INTERNAL',
    requestedRole: 'TIM_KURASI',
    bidangIlmu: ['Bisnis, Manajemen, & Ekonomi'],
    phone: '0811-2233-4455',
    status: 'Menunggu Persetujuan Super Admin'
  }
];

window.ICEApp.SEED_INVITES = [
  {
    token: 'INV-ICE-2026',
    email: 'calon.kurator@ice.ac.id',
    targetRole: 'TIM_KURASI',
    bidangIlmu: 'Kesehatan & Kedokteran',
    createdBy: 'Andi Pratama (Super Admin)',
    createdAt: '2026-11-30 10:00',
    used: false
  }
];

window.ICEApp.SEED_SUBMISSIONS = [
  {
    id: 'SUB-2026-001',
    title: 'Dasar Analisis Data dengan Python',
    serviceType: 'Course',
    learningMode: 'Self-Paced',
    bidangIlmu: 'Teknologi Informasi & Ilmu Komputer',
    ownerId: 'USR-CUST-1',
    ownerName: 'Universitas Nusantara Digital',
    status: 'Sedang Dikurasi',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    createdAt: '2026-11-28 09:15',
    curators: ['USR-CUR-1', 'USR-CUR-2'],
    lmsUrl: 'https://lms.univ-nusantara.ac.id/course/python-data',
    lmsUser: 'kurator_ice_01',
    lmsPass: 'DemoLMS#2026',
    publicConsent: true,
    amountTotal: 2220000,
    versions: [
      { version: 'v1.0', date: '2026-11-28 09:15', note: 'Pengajuan awal lulus pemeriksaan AI' }
    ]
  },
  {
    id: 'SUB-2026-002',
    title: 'Program Mikrokredensial Manajemen Proyek Digital',
    serviceType: 'Program Mikrokredensial',
    learningMode: 'Instructor-paced',
    bidangIlmu: 'Bisnis, Manajemen, & Ekonomi',
    ownerId: 'USR-CUST-1',
    ownerName: 'Universitas Nusantara Digital',
    coursesInside: [
      { id: 'C-1', title: 'Fundamental Manajemen Proyek', bidangIlmu: 'Bisnis, Manajemen, & Ekonomi' },
      { id: 'C-2', title: 'Agile & Scrum Praktis', bidangIlmu: 'Bisnis, Manajemen, & Ekonomi' }
    ],
    status: 'Sertifikat Berlaku',
    certificateId: 'ICE-CUR-2026-000184',
    passedAt: '2026-11-25 15:10',
    validUntil: '2029-11-25',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    createdAt: '2026-11-20 14:30',
    curators: ['USR-CUR-1', 'USR-CUR-2'],
    lmsUrl: 'https://lms.univ-nusantara.ac.id/micro/pm-digital',
    lmsUser: 'kurator_pm',
    lmsPass: 'DemoPM#2026',
    publicConsent: true,
    amountTotal: 4995000,
    lastScoreSummary: {
      totalScore: 376.4,
      passingThreshold: 347.94,
      dimensionScores: [
        { dim: 'Micro • Dimensi 1 Informasi Kredensial Mikro', score: 96.0, min: null, pass: true },
        { dim: 'Micro • Dimensi 2 Informasi Pengajar', score: 92.0, min: null, pass: true },
        { dim: 'Micro • Dimensi 3 Teknologi & Alat Pembelajaran', score: 100.0, min: null, pass: true },
        { dim: 'Micro • Dimensi 4 Asesmen', score: 90.0, min: null, pass: true },
        { dim: 'Micro • Dimensi 5 Evaluasi', score: 100.0, min: null, pass: true },
        { dim: 'Course • Dimensi 1 Informasi Mata Kuliah', score: 94.0, min: 75, pass: true },
        { dim: 'Course • Dimensi 2 Informasi Pengajar', score: 90.0, min: null, pass: true },
        { dim: 'Course • Dimensi 3 Teknologi & Alat', score: 95.0, min: 75, pass: true },
        { dim: 'Course • Dimensi 4 Material Pembelajaran', score: 93.0, min: 75, pass: true },
        { dim: 'Course • Dimensi 5 Interaksi & Aktivitas', score: 92.0, min: null, pass: true },
        { dim: 'Course • Dimensi 6 Asesmen', score: 94.0, min: 75, pass: true },
        { dim: 'Course • Dimensi 7 Evaluasi', score: 96.0, min: null, pass: true }
      ]
    },
    versions: [
      { version: 'v1.0', date: '2026-11-20 14:30', note: 'Pengajuan awal Program Mikrokredensial (2 Course)' }
    ]
  },
  {
    id: 'SUB-2026-003',
    title: 'Desain Pembelajaran Inklusif untuk Perguruan Tinggi',
    serviceType: 'Course',
    learningMode: 'Instructor-paced',
    bidangIlmu: 'Pendidikan & Keguruan',
    ownerId: 'USR-CUST-1',
    ownerName: 'Universitas Nusantara Digital',
    status: 'Belum Lulus - Revisi Diperlukan',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    daysSinceRevisionNotice: 4,
    createdAt: '2026-11-24 11:00',
    curators: ['USR-CUR-1', 'USR-CUR-2'],
    lmsUrl: 'https://lms.univ-nusantara.ac.id/course/inklusif',
    lmsUser: 'kurator_inklusif',
    lmsPass: 'Inklusif#2026',
    publicConsent: true,
    amountTotal: 2220000,
    versions: [
      { version: 'v1.0', date: '2026-11-24 11:00', note: 'Pengajuan awal Instructor-paced' }
    ],
    lastScoreSummary: {
      totalScore: 312.5,
      passingThreshold: 347.94,
      dimensionScores: [
        { dim: 'Dimensi 1 Informasi Mata Kuliah', score: 82, min: 80, pass: true },
        { dim: 'Dimensi 2 Informasi Pengajar', score: 70, min: null, pass: true },
        { dim: 'Dimensi 3 Teknologi & Alat', score: 85, min: 75, pass: true },
        { dim: 'Dimensi 4 Material Pembelajaran', score: 68, min: 80, pass: false },
        { dim: 'Dimensi 5 Interaksi & Aktivitas', score: 75, min: null, pass: true },
        { dim: 'Dimensi 6 Asesmen', score: 65, min: 80, pass: false },
        { dim: 'Dimensi 7 Evaluasi', score: 90, min: null, pass: true }
      ],
      improvementNotes: [
        {
          criteriaId: 'CRS-069',
          dimensi: 'Dimensi 4 Material pembelajaran/ konten',
          komponen: 'Tambahan dukungan (mendukung inklusivitas)',
          kriteria: '(i) tersedia video subtitle atau CC (Close Captioning);',
          curator1Note: 'Video pengantar pada modul 2 dan 3 belum memiliki subtitle / Closed Caption.',
          curator2Note: 'Mohon tambahkan file SRT/CC pada seluruh video pembelajaran sesuai tema inklusivitas.',
          fixed: false
        },
        {
          criteriaId: 'CRS-098',
          dimensi: 'Dimensi 6 Asesmen',
          komponen: 'Grading guideline',
          kriteria: '(ii) rubrik dan kriteria penilaian asesmen (jika ada) misalnya untuk asesmen bentuk uraian, portofolio, atau observasi performance;',
          curator1Note: 'Tugas portofolio akhir belum disertai rubrik penilaian terukur di halaman LMS.',
          curator2Note: 'Tambahkan tabel rubrik penilaian portofolio di LMS agar peserta memahami kriteria nilai.',
          fixed: false
        },
        {
          criteriaId: 'CRS-091',
          dimensi: 'Dimensi 6 Asesmen',
          komponen: 'Pengawasan dan pelaksanaan',
          kriteria: '(iv) aturan keterlambatan dan kelalaian',
          curator1Note: 'Aturan keterlambatan pengumpulan tugas belum tercantum di RPS maupun LMS.',
          curator2Note: 'Perjelas sanksi atau toleransi keterlambatan pengumpulan asesmen.',
          fixed: false
        }
      ]
    }
  },
  {
    id: 'SUB-2026-004',
    title: 'Analisis Kebijakan Publik Berbasis Data',
    serviceType: 'Course',
    learningMode: 'Self-Paced',
    bidangIlmu: 'Teknologi Informasi & Ilmu Komputer',
    ownerId: 'USR-CUST-2',
    ownerName: 'Budi Santoso, M.Kom.',
    status: 'Tahap Rekonsiliasi',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    createdAt: '2026-11-27 10:00',
    curators: ['USR-CUR-1', 'USR-CUR-2'],
    lmsUrl: 'https://lms.edutech.id/course/kebijakan-publik',
    lmsUser: 'kurator_kp',
    lmsPass: 'Publik#2026',
    publicConsent: true,
    amountTotal: 2220000,
    versions: [
      { version: 'v1.0', date: '2026-11-27 10:00', note: 'Pengajuan awal Course Self-Paced' }
    ]
  },
  {
    id: 'SUB-2026-005',
    title: 'Keselamatan Pasien di Klinik Digital',
    serviceType: 'Course',
    learningMode: 'Self-Paced',
    bidangIlmu: 'Kesehatan & Kedokteran',
    ownerId: 'USR-CUST-2',
    ownerName: 'Budi Santoso, M.Kom.',
    status: 'Menunggu Penugasan Kurator',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    createdAt: '2026-11-30 11:20',
    curators: [],
    lmsUrl: 'https://lms.edutech.id/course/klinik-digital',
    lmsUser: 'kurator_med',
    lmsPass: 'Klinik#2026',
    publicConsent: true,
    amountTotal: 2220000,
    versions: [
      { version: 'v1.0', date: '2026-11-30 11:20', note: 'Pembayaran berhasil; bidang ilmu membutuhkan penunjukan manual' }
    ]
  },
  {
    id: 'SUB-2026-006',
    title: 'Kecerdasan Emosional & Kepemimpinan Daring',
    serviceType: 'Course',
    learningMode: 'Instructor-paced',
    bidangIlmu: 'Pendidikan & Keguruan',
    ownerId: 'USR-CUST-1',
    ownerName: 'Universitas Nusantara Digital',
    status: 'Rekonsiliasi Melewati Batas',
    rubricVersion: 'v1.0',
    courseVersion: 'v1.0',
    revisionUsed: 0,
    createdAt: '2026-11-22 09:00',
    curators: ['USR-CUR-1', 'USR-CUR-3'],
    lmsUrl: 'https://lms.univ-nusantara.ac.id/course/leadership',
    lmsUser: 'kurator_lead',
    lmsPass: 'Lead#2026',
    publicConsent: true,
    amountTotal: 2220000,
    versions: [
      { version: 'v1.0', date: '2026-11-22 09:00', note: 'Masuk eskalasi Super Admin karena rekonsiliasi > 2 hari' }
    ]
  }
];

window.ICEApp.SEED_ASSESSMENTS = {
  'SUB-2026-001': {
    curator1Submitted: false,
    curator2Submitted: false,
    curator1: { scores: {}, notes: {} },
    curator2: { scores: {}, notes: {} },
    reconcileStartedAt: null,
    discussions: []
  },
  'SUB-2026-004': {
    curator1Submitted: true,
    curator2Submitted: true,
    curator1SubmittedAt: '2026-11-29 14:20',
    curator2SubmittedAt: '2026-11-29 16:05',
    reconcileStartedAt: '2026-11-29 16:05',
    reconcileReasons: [
      'Perbedaan Keputusan Dimensi pada Dimensi 4 (Kurator 1 = Lolos, Kurator 2 = Tidak Lolos)',
      'Perbedaan Skor Melebihi Ambang Standar Deviasi [Placeholder > 15 poin]'
    ],
    curator1: {
      scores: { 'CRS-051': 1, 'CRS-052': 1, 'CRS-069': 1, 'CRS-098': 1 },
      notes: { 'CRS-069': 'Video sudah ada caption otomatis yang cukup jelas.' }
    },
    curator2: {
      scores: { 'CRS-051': 1, 'CRS-052': 0, 'CRS-069': 0, 'CRS-098': 0 },
      notes: {
        'CRS-052': 'Penjelasan CPMK pada sesi awal belum ditemukan di halaman pembuka LMS.',
        'CRS-069': 'Subtitle pada video modul 2 tidak terbaca / belum tersedia.',
        'CRS-098': 'Rubrik asesmen belum dilampirkan.'
      }
    },
    discussions: [
      {
        id: 'MSG-1',
        authorId: 'USR-CUR-2',
        authorName: 'Dr. Siti Aminah (Kurator 2)',
        time: '2026-11-29 16:22',
        text: 'Prof. Hendra, pada Dimensi 4 kriteria CRS-069 saya belum melihat file subtitle pada video modul 2. Apakah di akun LMS Anda sudah muncul?'
      },
      {
        id: 'MSG-2',
        authorId: 'USR-CUR-1',
        authorName: 'Prof. Hendra Wijaya (Kurator 1)',
        time: '2026-11-29 17:05',
        text: 'Terima kasih Bu Siti. Saya cek ulang video modul 2 — benar ternyata hanya modul 1 yang ber-subtitle. Mari kita selaraskan nilainya agar pelanggan bisa melengkapi.'
      }
    ]
  }
};

window.ICEApp.SEED_SKS = [
  {
    id: 'SK-ICE-2026-001',
    submissionId: 'SUB-2026-002',
    submissionTitle: 'Program Mikrokredensial Manajemen Proyek Digital',
    curatorId: 'USR-CUR-1',
    curatorName: 'Prof. Hendra Wijaya',
    issuedAt: '2026-11-25 15:10',
    amount: 500000,
    status: 'SK Terbit',
    bankAccount: 'BCA 1234567890 a.n. Hendra Wijaya',
    npwp: '09.111.222.3-444.000',
    claimedAt: null,
    paidAt: null
  },
  {
    id: 'SK-ICE-2026-002',
    submissionId: 'SUB-2026-002',
    submissionTitle: 'Program Mikrokredensial Manajemen Proyek Digital',
    curatorId: 'USR-CUR-2',
    curatorName: 'Dr. Siti Aminah',
    issuedAt: '2026-11-25 15:10',
    amount: 500000,
    status: 'Diajukan Kurator',
    bankAccount: 'Mandiri 0987654321 a.n. Siti Aminah',
    npwp: '08.555.666.7-888.000',
    claimedAt: '2026-11-26 09:30',
    paidAt: null
  }
];

window.ICEApp.SEED_TICKETS = [
  {
    id: 'TKT-2026-001',
    submissionId: 'SUB-2026-002',
    certificateId: 'ICE-CUR-2026-000184',
    submissionTitle: 'Program Mikrokredensial Manajemen Proyek Digital',
    reporterId: 'USR-PUB-1',
    reporterName: 'Fajar Ramadhan (Akun Publik)',
    reporterEmail: 'fajar.publik@gmail.com',
    category: 'Ketidaksesuaian Konten LMS vs Sertifikat',
    description: 'Modul 3 pada Course Agile & Scrum Praktis di LMS saat ini tidak dapat diakses dan tautan asesmen proyek akhir mengarah ke halaman kosong.',
    evidenceName: 'screenshot_lms_modul3_error.png',
    createdAt: '2026-11-30 13:15',
    distributionMode: 'Otomatis oleh Sistem',
    reviewerId: 'USR-REV-1',
    reviewerName: 'Dr. Agung Nugroho (Peninjau)',
    status: 'Dalam Peninjauan',
    findings: '',
    recommendation: '',
    adminDecisionNote: ''
  }
];

window.ICEApp.SEED_PUBLIC_DOCS = {
  'SUB-2026-002': [
    { id: 'DOC-1', name: 'RPS / Course Outline Program Mikrokredensial', type: 'PDF', isPublic: true },
    { id: 'DOC-2', name: 'Peta Unit Kredensial Mikro & Capaian SKKNI', type: 'PDF', isPublic: true },
    { id: 'DOC-3', name: 'Kredensial Akses Uji LMS Internal', type: 'Rahasia', isPublic: false },
    { id: 'DOC-4', name: 'Ringkasan Rubrik & Instrumen Penilaian', type: 'PDF', isPublic: true }
  ]
};

window.ICEApp.SEED_RUBRIC_VERSIONS = [
  { version: 'v1.0', releaseDate: '2026-08-08', status: 'Aktif', notes: 'Baseline Rubrik Course (7 Dimensi, 108 kriteria) & Micro-credential (5 Dimensi, 50 kriteria)' }
];

window.ICEApp.SEED_INVOICES = [
  {
    id: 'INV-2026-001',
    submissionId: 'SUB-2026-001',
    submissionTitle: 'Dasar Analisis Data dengan Python',
    serviceType: 'Course',
    ownerId: 'USR-CUST-1',
    items: [
      { label: 'Harga Pokok Course', amount: 1500000 },
      { label: 'Biaya Platform', amount: 250000 },
      { label: 'Biaya Sertifikat', amount: 150000 },
      { label: 'Biaya Pemeriksaan AI & Infrastruktur', amount: 100000 }
    ],
    subtotal: 2000000,
    ppn: 220000,
    total: 2220000,
    method: 'Virtual Account',
    vaNumber: '8808-0026-0001-9912',
    status: 'Lunas',
    paidAt: '2026-11-28 09:42',
    expiresAt: '2026-11-29 09:20'
  }
];

window.ICEApp.SEED_NOTIFICATIONS = [
  {
    id: 'NTF-1',
    targetRole: 'PELANGGAN',
    title: 'Kurasi Sedang Berlangsung',
    message: 'Pengajuan "Dasar Analisis Data dengan Python" telah ditugaskan ke 2 kurator (SLA 3 hari).',
    time: '2026-11-29 08:15',
    read: false
  },
  {
    id: 'NTF-1B',
    targetRole: 'PELANGGAN',
    title: 'Pengingat Harian Revisi (>3 Hari)',
    message: 'Pengajuan "Desain Pembelajaran Inklusif untuk Perguruan Tinggi" belum dikonfirmasi revisinya selama 4 hari. Sisa kuota revisi gratis: 1x.',
    time: '2026-11-30 08:00',
    read: false
  },
  {
    id: 'NTF-2',
    targetRole: 'SUPER_ADMIN',
    title: 'Permintaan Aktivasi Role Internal',
    message: 'Dr. Maya Putri mendaftar mandiri dan mengajukan akses sebagai Tim Kurasi.',
    time: '2026-11-30 14:10',
    read: false
  },
  {
    id: 'NTF-3',
    targetRole: 'TIM_KURASI',
    title: 'Penugasan Kurasi Baru',
    message: 'Anda ditugaskan mengkurasi "Dasar Analisis Data dengan Python" (batas waktu 3 hari).',
    time: '2026-11-29 08:15',
    read: false
  }
];

window.ICEApp.SEED_AUDIT = [
  {
    id: 'AUD-1',
    actor: 'Dr. Rina Kusumawati (Pelanggan)',
    action: 'Mengirim pengajuan & lulus pemeriksaan awal AI',
    target: 'SUB-2026-001 (Dasar Analisis Data dengan Python)',
    timestamp: '2026-11-28 09:20',
    detail: 'Checklist AI: 100% item wajib Self-Paced lengkap'
  },
  {
    id: 'AUD-2',
    actor: 'Sistem Pembayaran',
    action: 'Mengonfirmasi pembayaran otomatis',
    target: 'SUB-2026-001',
    timestamp: '2026-11-28 09:42',
    detail: 'Metode: Virtual Account — Total Rp 2.220.000 (termasuk PPN 11%)'
  },
  {
    id: 'AUD-3',
    actor: 'Sistem Penugasan',
    action: 'Menetapkan 2 kurator paralel otomatis',
    target: 'SUB-2026-001',
    timestamp: '2026-11-29 08:15',
    detail: 'Kurator 1: Prof. Hendra Wijaya | Kurator 2: Dr. Siti Aminah'
  }
];

