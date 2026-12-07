import { createContext, useContext, useEffect, type ReactNode } from 'react';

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

interface I18nContextValue {
  lang: 'en';
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = 'en';
  }, []);

  return (
    <I18nContext.Provider value={{ lang: 'en', t: EN }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
