import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { LangCode } from '../types/research';

export const GITHUB_REPO_URL =
  'https://github.com/haerulyudaaditiya/Stunting-Detection-ML-Spatial-Analysis';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  skipToContent: string;
  navOverview: string;
  navClustering: string;
  navClassification: string;
  navRegression: string;
  evidenceButton: string;
  openMenu: string;
  closeMenu: string;
  themeToDark: string;
  themeToLight: string;
  langLabel: string;
  paperTag: string;

  // Overview
  overviewTitle: string;
  overviewLead: string;
  overviewExploreRegional: string;
  overviewLaunchClassifier: string;
  overviewEvidenceTrigger: string;
  overviewEvidenceHeading: string;
  overviewPillarsHeading: string;
  overviewScopeHeading: string;
  overviewScopeBody: string;
  statClusteringTitle: string;
  statClusteringSub: string;
  statClassTitle: string;
  statClassSub: string;
  statRegTitle: string;
  statRegSub: string;
  statRuntimeTitle: string;
  statRuntimeSub: string;
  pillarClusteringDesc: string;
  pillarClassDesc: string;
  pillarRegDesc: string;
  openClusteringBtn: string;
  openClassificationBtn: string;
  openRegressionBtn: string;

  // Clustering
  clusteringTitle: string;
  clusteringDesc: string;
  viewModeMap: string;
  viewModeCharts: string;
  viewModeTable: string;
  mapTitle: string;
  mapMetricLabel: string;
  mapAlgorithmLabel: string;
  resetMap: string;
  zoomIn: string;
  zoomOut: string;
  metricCluster: string;
  metricClusterShort: string;
  metricStunting: string;
  metricStuntingShort: string;
  metricKek: string;
  metricKekShort: string;
  metricImmunization: string;
  metricImmunizationShort: string;
  metricBblr: string;
  metricBblrShort: string;
  algHc: string;
  algGmm: string;
  algKmeans: string;
  mapCoverageDisclosure: string;
  nationalMedianLabel: string;
  exportCsvBtn: string;
  inspectorTitle: string;
  provinceLabel: string;
  coverageLabel: string;
  observedDistricts: string;
  clusterAssignments: string;
  groupPrefix: string;
  algorithmQualityTitle: string;
  clusterProfilesTitle: string;
  tableTitle: string;
  tableCaption: string;
  searchProvincePlaceholder: string;
  filterAllClusters: string;
  colProvince: string;
  colStunting: string;
  colKek: string;
  colImmunization: string;
  colBblr: string;
  colGroup: string;
  noProvincesFound: string;
  loadingRegional: string;
  errorRegional: string;
  retry: string;

  // Classification
  classificationTitle: string;
  classificationDesc: string;
  classModelLabel: string;
  regModelLabel: string;
  paperSelectedBadge: string;
  benchmarkBadge: string;
  controlsTitle: string;
  presetsLabel: string;
  presetNormal: string;
  presetStunted: string;
  presetSevere: string;
  presetTall: string;
  resetInputs: string;
  cohortScopeLabel: string;
  cohortScopeValue: string;
  higherBetter: string;
  lowerBetter: string;
  silhouetteLabel: string;
  dbiLabel: string;
  chiLabel: string;
  lowerBurdenLabel: string;
  higherBurdenLabel: string;
  colProtocol: string;
  colMetrics: string;
  accShort: string;
  sensShort: string;
  specShort: string;
  balAccShort: string;
  zoneShortSevere: string;
  zoneShortModerate: string;
  zoneShortNormal: string;
  zoneShortHigh: string;
  liveResultLabel: string;
  sexLabel: string;
  femaleLabel: string;
  maleLabel: string;
  ageLabel: string;
  monthsUnit: string;
  heightLabel: string;
  weightLabel: string;
  predictionOutputTitle: string;
  uncalibratedNote: string;
  topProbabilityLabel: string;
  probDistributionTitle: string;
  compareAll5Btn: string;
  hideComparisonBtn: string;
  comparingModels: string;
  modelColumn: string;
  predictedClassColumn: string;
  topProbColumn: string;
  protocolValidationTitle: string;
  primaryCvLabel: string;
  groupedCvLabel: string;
  jenepontoPrimaryLabel: string;
  jenepontoAge24Label: string;
  nonRfScopeNotice: string;
  loadingModel: string;
  errorModelDownload: string;

  // Regression
  regressionTitle: string;
  regressionDesc: string;
  hazCardTitle: string;
  wazCardTitle: string;
  hazFeaturesNote: string;
  wazFeaturesNote: string;
  whoRulerCaption: string;
  compareAll6Btn: string;
  hazSpreadLabel: string;
  wazSpreadLabel: string;
  clinicalDisclaimer: string;
  zoneSevere: string;
  zoneModerate: string;
  zoneNormal: string;
  zoneTall: string;
  zoneOverweight: string;
  randomCvLabel: string;

  // Command Palette, Toasts & Extra Localization
  cmdTriggerLabel: string;
  cmdPlaceholder: string;
  cmdNoResults: string;
  cmdGroupModules: string;
  cmdGroupProvinces: string;
  cmdGroupModels: string;
  cmdGroupPresets: string;
  cmdGroupActions: string;
  toastCsvExported: string;
  toastBibtexCopied: string;
  toastCopyFailed: string;
  toastInputsReset: string;
  toastUndo: string;
  toastPresetApplied: string;
  activeBadge: string;
  provincesCountLabel: string;
  group1Short: string;
  group2Short: string;
  jenepontoRfLabel: string;
  accuracyLabel: string;
  specificityLabel: string;
  sensitivityLabel: string;
  aboveMedianShort: string;
  belowMedianShort: string;
  clickZoomHint: string;
  clickResetZoomHint: string;
  githubRepoLabel: string;
  githubShortLabel: string;
  paperRepoLabel: string;

  // Evidence Drawer
  evidenceTitle: string;
  evidenceClose: string;
  drawerTabPaper: string;
  drawerTabModels: string;
  bestPaperLabel: string;
  paperConferenceHeading: string;
  paperTitleLabel: string;
  paperVenueLabel: string;
  paperStatusLabel: string;
  paperStatusValue: string;
  paperAuthorsHeading: string;
  paperAckHeading: string;
  paperAckBody: string;
  paperCitationHeading: string;
  copyBibtex: string;
  copiedBibtex: string;
  footerAuthorTag: string;
  evidenceVersion: string;
  evidenceBasis: string;
  evidenceParityHash: string;
  evidenceArtifactsTitle: string;
  evidenceLimitationsTitle: string;
  limitationBullets: string[];
  colTask: string;
  colFeatures: string;
  colBrowserPath: string;
  colSha256: string;
}

const EN: Translations = {
  appTitle: 'Child Stunting ML',
  appSubtitle: 'ICDEES 2026',
  skipToContent: 'Skip to main content',
  navOverview: 'Overview',
  navClustering: 'Regional Map',
  navClassification: 'Classification',
  navRegression: 'HAZ / WAZ',
  evidenceButton: 'Paper & Evidence',
  openMenu: 'Open navigation menu',
  closeMenu: 'Close navigation menu',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  langLabel: 'Language',
  paperTag: 'ICDEES 2026 · Best Paper Award',

  overviewTitle: 'Interpretable ML for Child Stunting Assessment',
  overviewLead:
    'Explore stunting patterns across 34 Indonesian provinces and run all 17 ICDEES 2026 Best Paper models directly in your browser.',
  overviewExploreRegional: 'Explore Indonesia Map',
  overviewLaunchClassifier: 'Run Live Classifier',
  overviewEvidenceTrigger: '17 Model Cards',
  overviewEvidenceHeading: 'Verified Paper Benchmarks',
  overviewPillarsHeading: 'Interactive Instruments',
  overviewScopeHeading: 'Research Scope',
  overviewScopeBody:
    'Trained on 100,000 synthetic records (0-24 mo). External Jeneponto 2024 validation (n = 9,755-9,760 for 0-23 mo; n = 666 at 24 mo) applies exclusively to the frozen Random Forest models. Research instrument only, not a clinical diagnosis.',
  statClusteringTitle: 'Hierarchical (k = 2)',
  statClusteringSub: '34 provinces · 514 districts · DBI 0.9358',
  statClassTitle: 'Random Forest Classifier',
  statClassSub: '99.98% CV · 92.27% Jeneponto (0–23m)',
  statRegTitle: 'Random Forest HAZ / WAZ',
  statRegSub: 'Jeneponto R² 0.9814 HAZ · 0.9997 WAZ',
  statRuntimeTitle: 'Browser-Native Runtime',
  statRuntimeSub: '17 frozen JSON models · 0 server calls',
  pillarClusteringDesc:
    'Interactive 34-province Indonesia choropleth with 5 nutritional layers and national-median comparisons.',
  pillarClassDesc:
    'Four-class anthropometric status across 5 tree & boosting models with live probability distributions.',
  pillarRegDesc:
    'Continuous WHO HAZ & WAZ estimation on a calibrated -4 to +4 SD ruler across 6 regressors.',
  openClusteringBtn: 'Open Map',
  openClassificationBtn: 'Open Classifier',
  openRegressionBtn: 'Open Regression',

  clusteringTitle: 'Indonesia Regional Clustering',
  clusteringDesc:
    '34 historical provinces aggregated from 514 districts (2018–2020 available-case unweighted means).',
  viewModeMap: 'Map',
  viewModeCharts: 'Charts',
  viewModeTable: 'Table',
  mapTitle: 'Interactive Indonesia Choropleth',
  mapMetricLabel: 'Layer',
  mapAlgorithmLabel: 'Algorithm',
  resetMap: 'Reset',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  metricCluster: 'Cluster Group',
  metricClusterShort: 'Cluster',
  metricStunting: 'Stunting 2019 (%)',
  metricStuntingShort: 'Stunting',
  metricKek: 'Maternal KEK (%)',
  metricKekShort: 'KEK',
  metricImmunization: 'Complete Immunization (%)',
  metricImmunizationShort: 'Immunization',
  metricBblr: 'Low Birth Weight / BBLR (%)',
  metricBblrShort: 'BBLR',
  algHc: 'Hierarchical (Sil. 0.3852)',
  algGmm: 'GMM (Sil. 0.3464)',
  algKmeans: 'K-Means (Sil. 0.2800)',
  mapCoverageDisclosure: '34 of 34 provinces mapped locally (zero external map tiles).',
  nationalMedianLabel: 'National median',
  exportCsvBtn: 'Export CSV',
  inspectorTitle: 'Province Profile',
  provinceLabel: 'Province',
  coverageLabel: 'District coverage',
  observedDistricts: 'districts',
  clusterAssignments: 'Cluster Assignments (k = 2)',
  groupPrefix: 'Group',
  algorithmQualityTitle: 'Clustering Quality Metrics',
  clusterProfilesTitle: 'Cluster Profiles',
  tableTitle: '34-Province Dataset',
  tableCaption: 'Provincial nutritional indicators and cluster assignments across 34 historical Indonesian provinces',
  searchProvincePlaceholder: 'Filter province...',
  filterAllClusters: 'All groups',
  colProvince: 'Province',
  colStunting: 'Stunting',
  colKek: 'KEK',
  colImmunization: 'Immunization',
  colBblr: 'BBLR',
  colGroup: 'Group',
  noProvincesFound: 'No provinces match the current filter.',
  loadingRegional: 'Loading 34-province geometry and profiles...',
  errorRegional: 'Could not load regional datasets.',
  retry: 'Retry',

  classificationTitle: 'Anthropometric Classification',
  classificationDesc:
    'Live browser inference across 5 classifiers trained on sex, age, height, and weight (0–24 months).',
  classModelLabel: 'Model',
  regModelLabel: 'Model',
  paperSelectedBadge: 'Paper Selected',
  benchmarkBadge: 'Benchmark',
  controlsTitle: 'Child Inputs',
  presetsLabel: 'Presets',
  presetNormal: 'Normal (12m)',
  presetStunted: 'Stunted (18m)',
  presetSevere: 'Severe (20m)',
  presetTall: 'Tall (10m)',
  resetInputs: 'Reset',
  cohortScopeLabel: 'Scope',
  cohortScopeValue: 'Synthetic 0–24 mo training · Jeneponto 2024 external (RF only)',
  higherBetter: 'Higher better',
  lowerBetter: 'Lower better',
  silhouetteLabel: 'Silhouette',
  dbiLabel: 'Davies-Bouldin (DBI)',
  chiLabel: 'Calinski-Harabasz (CHI)',
  lowerBurdenLabel: 'Lower burden',
  higherBurdenLabel: 'Higher burden',
  colProtocol: 'Protocol',
  colMetrics: 'Metrics',
  accShort: 'Acc',
  sensShort: 'Sens',
  specShort: 'Spec',
  balAccShort: 'Bal. Acc',
  zoneShortSevere: 'Severe',
  zoneShortModerate: 'Moderate',
  zoneShortNormal: 'Normal',
  zoneShortHigh: 'High',
  liveResultLabel: 'Live',
  sexLabel: 'Sex',
  femaleLabel: 'Female',
  maleLabel: 'Male',
  ageLabel: 'Age',
  monthsUnit: 'mo',
  heightLabel: 'Height / Length',
  weightLabel: 'Weight',
  predictionOutputTitle: 'Prediction Output',
  uncalibratedNote: 'Uncalibrated probabilities · research output only',
  topProbabilityLabel: 'Top probability',
  probDistributionTitle: 'Class Probabilities',
  compareAll5Btn: 'Compare 5 Models',
  hideComparisonBtn: 'Hide Comparison',
  comparingModels: 'Running models...',
  modelColumn: 'Model',
  predictedClassColumn: 'Predicted Class',
  topProbColumn: 'Top Prob.',
  protocolValidationTitle: 'Validation Protocol',
  primaryCvLabel: 'Primary 5-Fold CV (Synthetic)',
  groupedCvLabel: 'Grouped CV (Synthetic)',
  jenepontoPrimaryLabel: 'Jeneponto 2024 External (0–23 mo)',
  jenepontoAge24Label: 'Jeneponto 2024 External (Age 24 mo)',
  nonRfScopeNotice:
    'External Jeneponto 2024 validation applies exclusively to the frozen Random Forest model. Rows above reflect synthetic 5-fold CV only.',
  loadingModel: 'Loading model weights...',
  errorModelDownload: 'Failed to load model artifact. Stale outputs were cleared.',

  regressionTitle: 'HAZ & WAZ Estimation',
  regressionDesc:
    'Compare 6 regressors approximating WHO Height-for-Age (HAZ) and Weight-for-Age (WAZ) Z-scores.',
  hazCardTitle: 'Height-for-Age (HAZ)',
  wazCardTitle: 'Weight-for-Age (WAZ)',
  hazFeaturesNote: 'Sex, Age, Height',
  wazFeaturesNote: 'Sex, Age, Weight',
  whoRulerCaption: 'WHO Clinical Z-Score Scale (-4.0 to +4.0 SD)',
  compareAll6Btn: 'Compare 6 Models',
  hazSpreadLabel: '6-Model HAZ Spread',
  wazSpreadLabel: '6-Model WAZ Spread',
  clinicalDisclaimer:
    'Approximates WHO reference Z-scores from current anthropometric inputs; does not diagnose or forecast future growth.',
  zoneSevere: 'Severely below (< -3 SD)',
  zoneModerate: 'Moderate (-3 to -2 SD)',
  zoneNormal: 'Within reference range',
  zoneTall: 'Above +3 SD (Tall)',
  zoneOverweight: 'Above +1 SD (Elevated WAZ)',
  randomCvLabel: 'Random 5-Fold CV (Synthetic)',

  cmdTriggerLabel: 'Search',
  cmdPlaceholder: 'Jump to province, model, preset, or action...',
  cmdNoResults: 'No matching provinces, models, or actions.',
  cmdGroupModules: 'Modules',
  cmdGroupProvinces: '34 Indonesian Provinces',
  cmdGroupModels: 'ML Models',
  cmdGroupPresets: 'Child Presets',
  cmdGroupActions: 'Quick Actions',
  toastCsvExported: 'Exported 34 provinces to CSV',
  toastBibtexCopied: 'BibTeX citation copied',
  toastCopyFailed: 'Could not copy to clipboard',
  toastInputsReset: 'Inputs reset to default profile',
  toastUndo: 'Undo',
  toastPresetApplied: 'Preset applied',
  activeBadge: 'Active',
  provincesCountLabel: '34 Provinces',
  group1Short: 'Group 1',
  group2Short: 'Group 2',
  jenepontoRfLabel: 'Jeneponto RF',
  accuracyLabel: 'Accuracy',
  specificityLabel: 'Specificity',
  sensitivityLabel: 'Sensitivity',
  aboveMedianShort: 'above national median',
  belowMedianShort: 'below national median',
  clickZoomHint: 'Click to focus & zoom',
  clickResetZoomHint: 'Click again to reset view',
  githubRepoLabel: 'Open GitHub repository',
  githubShortLabel: 'GitHub',
  paperRepoLabel: 'Source Code & Data',

  evidenceTitle: 'Paper & Model Evidence',
  evidenceClose: 'Close',
  drawerTabPaper: 'Paper & Authors',
  drawerTabModels: 'Model Cards',
  bestPaperLabel: 'Best Paper Award',
  paperConferenceHeading: 'Conference Details',
  paperTitleLabel: 'Paper Title',
  paperVenueLabel: 'Conference',
  paperStatusLabel: 'Publication Status',
  paperStatusValue: 'In Press (IEEE Xplore)',
  paperAuthorsHeading: 'Authors',
  paperAckHeading: 'Acknowledgment',
  paperAckBody:
    'This work was supported by a grant from the Ministry of Higher Education, Science, and Technology of the Republic of Indonesia under the Applied Research program (Grant No. 283/C3/DT.05.00/PL-BARU/2026).',
  paperCitationHeading: 'Citation (BibTeX)',
  copyBibtex: 'Copy BibTeX',
  copiedBibtex: 'Copied',
  footerAuthorTag: 'Aditiya et al. · ICDEES 2026 Best Paper Award',
  evidenceVersion: 'Manifest Version',
  evidenceBasis: 'Selection Basis',
  evidenceParityHash: 'Parity Fixture SHA-256',
  evidenceArtifactsTitle: '17 Frozen Browser Model Artifacts',
  evidenceLimitationsTitle: 'Scope & Limitations',
  limitationBullets: [
    'Outputs are research approximations, not medical diagnoses or individualized clinical guidance.',
    'Supervised models were trained on 100,000 synthetic anthropometric records covering ages 0–24 months only.',
    'External Jeneponto 2024 validation (n = 9,755–9,760 for 0–23 mo; n = 666 at 24 mo) applies strictly to the frozen Random Forest models.',
    'Provincial clustering summarizes unweighted available-case district means (2018–2020) and reflects exploratory groupings rather than causal risk.',
  ],
  colTask: 'Task',
  colFeatures: 'Features',
  colBrowserPath: 'Browser Path',
  colSha256: 'Source SHA-256',
};

const ID: Translations = {
  appTitle: 'Child Stunting ML',
  appSubtitle: 'ICDEES 2026',
  skipToContent: 'Lewati ke konten utama',
  navOverview: 'Ringkasan',
  navClustering: 'Peta Regional',
  navClassification: 'Klasifikasi',
  navRegression: 'HAZ / WAZ',
  evidenceButton: 'Paper & Bukti',
  openMenu: 'Buka menu navigasi',
  closeMenu: 'Tutup menu navigasi',
  themeToDark: 'Ganti ke tema gelap',
  themeToLight: 'Ganti ke tema terang',
  langLabel: 'Bahasa',
  paperTag: 'ICDEES 2026 · Best Paper Award',

  overviewTitle: 'ML Terinterpretasi untuk Penilaian Stunting Anak',
  overviewLead:
    'Jelajahi pola stunting di 34 provinsi Indonesia dan jalankan 17 model Best Paper ICDEES 2026 langsung di browser Anda.',
  overviewExploreRegional: 'Buka Peta Indonesia',
  overviewLaunchClassifier: 'Jalankan Klasifikasi',
  overviewEvidenceTrigger: '17 Kartu Model',
  overviewEvidenceHeading: 'Benchmark Terverifikasi',
  overviewPillarsHeading: 'Instrumen Interaktif',
  overviewScopeHeading: 'Cakupan Riset',
  overviewScopeBody:
    'Dilatih pada 100.000 data sintetis (0-24 bln). Validasi eksternal Jeneponto 2024 (n = 9.755-9.760 untuk 0-23 bln; n = 666 usia 24 bln) berlaku khusus untuk model Random Forest yang dibekukan. Instrumen riset, bukan diagnosis klinis.',
  statClusteringTitle: 'Hierarkis (k = 2)',
  statClusteringSub: '34 provinsi · 514 kab/kota · DBI 0.9358',
  statClassTitle: 'Klasifikasi Random Forest',
  statClassSub: '99.98% CV · 92.27% Jeneponto (0–23 bln)',
  statRegTitle: 'Regresi Random Forest HAZ / WAZ',
  statRegSub: 'Jeneponto R² 0.9814 HAZ · 0.9997 WAZ',
  statRuntimeTitle: 'Eksekusi Lokal Browser',
  statRuntimeSub: '17 model JSON beku · 0 panggilan server',
  pillarClusteringDesc:
    'Peta vektor 34 provinsi Indonesia dengan 5 layer gizi dan perbandingan median nasional.',
  pillarClassDesc:
    'Klasifikasi status antropometri empat kelas pada 5 model dengan probabilitas langsung.',
  pillarRegDesc:
    'Estimasi Z-score HAZ & WAZ WHO pada skala terkalibrasi -4 hingga +4 SD dengan 6 model.',
  openClusteringBtn: 'Buka Peta',
  openClassificationBtn: 'Buka Klasifikasi',
  openRegressionBtn: 'Buka Regresi',

  clusteringTitle: 'Klasterisasi Regional Indonesia',
  clusteringDesc:
    '34 provinsi historis diagregasi dari 514 kab/kota (rerata tidak berbobot kasus tersedia, 2018–2020).',
  viewModeMap: 'Peta',
  viewModeCharts: 'Grafik',
  viewModeTable: 'Tabel',
  mapTitle: 'Peta Koroplet Interaktif Indonesia',
  mapMetricLabel: 'Layer',
  mapAlgorithmLabel: 'Algoritma',
  resetMap: 'Reset',
  zoomIn: 'Perbesar',
  zoomOut: 'Perkecil',
  metricCluster: 'Kelompok Klaster',
  metricClusterShort: 'Klaster',
  metricStunting: 'Stunting 2019 (%)',
  metricStuntingShort: 'Stunting',
  metricKek: 'KEK Ibu Hamil (%)',
  metricKekShort: 'KEK',
  metricImmunization: 'Imunisasi Dasar Lengkap (%)',
  metricImmunizationShort: 'Imunisasi',
  metricBblr: 'Berat Badan Lahir Rendah / BBLR (%)',
  metricBblrShort: 'BBLR',
  algHc: 'Hierarkis (Sil. 0.3852)',
  algGmm: 'GMM (Sil. 0.3464)',
  algKmeans: 'K-Means (Sil. 0.2800)',
  mapCoverageDisclosure: '34 dari 34 provinsi dipetakan lokal (tanpa tile peta eksternal).',
  nationalMedianLabel: 'Median nasional',
  exportCsvBtn: 'Ekspor CSV',
  inspectorTitle: 'Profil Provinsi',
  provinceLabel: 'Provinsi',
  coverageLabel: 'Cakupan kab/kota',
  observedDistricts: 'kab/kota',
  clusterAssignments: 'Penetapan Klaster (k = 2)',
  groupPrefix: 'Kelompok',
  algorithmQualityTitle: 'Metrik Kualitas Klasterisasi',
  clusterProfilesTitle: 'Profil Klaster',
  tableTitle: 'Dataset 34 Provinsi',
  tableCaption: 'Indikator gizi dan penetapan klaster pada 34 provinsi historis Indonesia',
  searchProvincePlaceholder: 'Cari provinsi...',
  filterAllClusters: 'Semua kelompok',
  colProvince: 'Provinsi',
  colStunting: 'Stunting',
  colKek: 'KEK',
  colImmunization: 'Imunisasi',
  colBblr: 'BBLR',
  colGroup: 'Kelompok',
  noProvincesFound: 'Tidak ada provinsi yang cocok.',
  loadingRegional: 'Memuat geometri 34 provinsi dan profil...',
  errorRegional: 'Gagal memuat data regional.',
  retry: 'Coba lagi',

  classificationTitle: 'Klasifikasi Antropometri',
  classificationDesc:
    'Inferensi browser langsung pada 5 model berdasarkan jenis kelamin, usia, tinggi, dan berat (0–24 bln).',
  classModelLabel: 'Model',
  regModelLabel: 'Model',
  paperSelectedBadge: 'Pilihan Paper',
  benchmarkBadge: 'Pembanding',
  controlsTitle: 'Input Anak',
  presetsLabel: 'Preset',
  presetNormal: 'Normal (12 bln)',
  presetStunted: 'Stunted (18 bln)',
  presetSevere: 'Berat (20 bln)',
  presetTall: 'Tinggi (10 bln)',
  resetInputs: 'Reset',
  cohortScopeLabel: 'Cakupan',
  cohortScopeValue: 'Latih sintetis 0–24 bln · Eksternal Jeneponto 2024 (RF saja)',
  higherBetter: 'Lebih tinggi lebih baik',
  lowerBetter: 'Lebih rendah lebih baik',
  silhouetteLabel: 'Silhouette',
  dbiLabel: 'Davies-Bouldin (DBI)',
  chiLabel: 'Calinski-Harabasz (CHI)',
  lowerBurdenLabel: 'Beban lebih rendah',
  higherBurdenLabel: 'Beban lebih tinggi',
  colProtocol: 'Protokol',
  colMetrics: 'Metrik',
  accShort: 'Akurasi',
  sensShort: 'Sens.',
  specShort: 'Spes.',
  balAccShort: 'Akurasi Seimbang',
  zoneShortSevere: 'Sangat rendah',
  zoneShortModerate: 'Sedang',
  zoneShortNormal: 'Normal',
  zoneShortHigh: 'Tinggi',
  liveResultLabel: 'Langsung',
  sexLabel: 'Jenis Kelamin',
  femaleLabel: 'Perempuan',
  maleLabel: 'Laki-laki',
  ageLabel: 'Usia',
  monthsUnit: 'bln',
  heightLabel: 'Tinggi / Panjang',
  weightLabel: 'Berat Badan',
  predictionOutputTitle: 'Hasil Prediksi',
  uncalibratedNote: 'Probabilitas tidak terkalibrasi · luaran riset saja',
  topProbabilityLabel: 'Probabilitas utama',
  probDistributionTitle: 'Probabilitas Kelas',
  compareAll5Btn: 'Bandingkan 5 Model',
  hideComparisonBtn: 'Tutup Perbandingan',
  comparingModels: 'Menjalankan model...',
  modelColumn: 'Model',
  predictedClassColumn: 'Kelas Prediksi',
  topProbColumn: 'Prob. Tertinggi',
  protocolValidationTitle: 'Protokol Validasi',
  primaryCvLabel: 'CV 5-Fold Primer (Sintetis)',
  groupedCvLabel: 'CV Terkelompok (Sintetis)',
  jenepontoPrimaryLabel: 'Eksternal Jeneponto 2024 (0–23 bln)',
  jenepontoAge24Label: 'Eksternal Jeneponto 2024 (Usia 24 bln)',
  nonRfScopeNotice:
    'Validasi eksternal Jeneponto 2024 berlaku khusus untuk model Random Forest yang dibekukan. Baris di atas hanya mencerminkan CV 5-fold sintetis.',
  loadingModel: 'Memuat bobot model...',
  errorModelDownload: 'Gagal memuat artefak model. Luaran sebelumnya dibersihkan.',

  regressionTitle: 'Estimasi HAZ & WAZ',
  regressionDesc:
    'Bandingkan 6 model regresi yang mengaproksimasi Z-score Tinggi/Usia (HAZ) dan Berat/Usia (WAZ) WHO.',
  hazCardTitle: 'Height-for-Age (HAZ)',
  wazCardTitle: 'Weight-for-Age (WAZ)',
  hazFeaturesNote: 'Kelamin, Usia, Tinggi',
  wazFeaturesNote: 'Kelamin, Usia, Berat',
  whoRulerCaption: 'Skala Klinis Z-Score WHO (-4.0 hingga +4.0 SD)',
  compareAll6Btn: 'Bandingkan 6 Model',
  hazSpreadLabel: 'Sebaran HAZ 6 Model',
  wazSpreadLabel: 'Sebaran WAZ 6 Model',
  clinicalDisclaimer:
    'Mengaproksimasi Z-score referensi WHO dari input antropometri saat ini; bukan diagnosis klinis atau proyeksi pertumbuhan.',
  zoneSevere: 'Sangat rendah (< -3 SD)',
  zoneModerate: 'Sedang (-3 s.d. -2 SD)',
  zoneNormal: 'Dalam rentang referensi',
  zoneTall: 'Di atas +3 SD (Tinggi)',
  zoneOverweight: 'Di atas +1 SD (WAZ tinggi)',
  randomCvLabel: 'CV Acak 5-Fold (Sintetis)',

  cmdTriggerLabel: 'Cari',
  cmdPlaceholder: 'Cari provinsi, model ML, preset, atau aksi...',
  cmdNoResults: 'Tidak ada provinsi, model, atau aksi yang cocok.',
  cmdGroupModules: 'Modul',
  cmdGroupProvinces: '34 Provinsi Indonesia',
  cmdGroupModels: 'Model ML',
  cmdGroupPresets: 'Preset Kasus Anak',
  cmdGroupActions: 'Aksi Cepat',
  toastCsvExported: '34 provinsi diekspor ke CSV',
  toastBibtexCopied: 'Sitasi BibTeX tersalin',
  toastCopyFailed: 'Gagal menyalin ke clipboard',
  toastInputsReset: 'Input dikembalikan ke profil awal',
  toastUndo: 'Urungkan',
  toastPresetApplied: 'Preset diterapkan',
  activeBadge: 'Aktif',
  provincesCountLabel: '34 Provinsi',
  group1Short: 'Kelompok 1',
  group2Short: 'Kelompok 2',
  jenepontoRfLabel: 'RF Jeneponto',
  accuracyLabel: 'Akurasi',
  specificityLabel: 'Spesifisitas',
  sensitivityLabel: 'Sensitivitas',
  aboveMedianShort: 'di atas median nasional',
  belowMedianShort: 'di bawah median nasional',
  clickZoomHint: 'Klik untuk fokus & perbesar',
  clickResetZoomHint: 'Klik lagi untuk reset peta',
  githubRepoLabel: 'Buka repositori GitHub',
  githubShortLabel: 'GitHub',
  paperRepoLabel: 'Kode Sumber & Data',

  evidenceTitle: 'Paper & Bukti Model',
  evidenceClose: 'Tutup',
  drawerTabPaper: 'Paper & Penulis',
  drawerTabModels: 'Kartu Model',
  bestPaperLabel: 'Best Paper Award',
  paperConferenceHeading: 'Identitas Konferensi',
  paperTitleLabel: 'Judul Paper',
  paperVenueLabel: 'Konferensi',
  paperStatusLabel: 'Status Publikasi',
  paperStatusValue: 'In Press (IEEE Xplore)',
  paperAuthorsHeading: 'Penulis',
  paperAckHeading: 'Ucapan Terima Kasih (Acknowledgment)',
  paperAckBody:
    'Penelitian ini didukung oleh hibah Kementerian Pendidikan Tinggi, Sains, dan Teknologi Republik Indonesia melalui program Penelitian Terapan (No. Hibah 283/C3/DT.05.00/PL-BARU/2026).',
  paperCitationHeading: 'Sitasi (BibTeX)',
  copyBibtex: 'Salin BibTeX',
  copiedBibtex: 'Tersalin',
  footerAuthorTag: 'Aditiya dkk. · Best Paper Award ICDEES 2026',
  evidenceVersion: 'Versi Manifes',
  evidenceBasis: 'Dasar Pemilihan',
  evidenceParityHash: 'SHA-256 Uji Paritas',
  evidenceArtifactsTitle: '17 Artefak Model Browser Beku',
  evidenceLimitationsTitle: 'Cakupan & Batasan',
  limitationBullets: [
    'Luaran berupa aproksimasi riset, bukan diagnosis medis atau rekomendasi klinis individual.',
    'Model tersupervisi dilatih pada 100.000 data antropometri sintetis khusus usia 0–24 bulan.',
    'Validasi eksternal Jeneponto 2024 (n = 9.755–9.760 untuk 0–23 bln; n = 666 usia 24 bln) berlaku khusus pada model Random Forest yang dibekukan.',
    'Klasterisasi provinsi merangkum rerata kab/kota tidak berbobot (2018–2020) sebagai pengelompokan eksploratif, bukan hubungan kausal.',
  ],
  colTask: 'Tugas',
  colFeatures: 'Fitur',
  colBrowserPath: 'Path Browser',
  colSha256: 'SHA-256 Sumber',
};

const DICTIONARY: Record<LangCode, Translations> = { en: EN, id: ID };

interface I18nContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);
const STORAGE_KEY = 'stunting-lang';

function readInitialLang(): LangCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(readInitialLang);

  const setLang = (next: LangCode) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t: DICTIONARY[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
