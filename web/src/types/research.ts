export type SectionId = 'home' | 'clustering' | 'classification' | 'regression';
export type LangCode = 'en' | 'id';
export type ThemeMode = 'light' | 'dark';

export type ClassificationCode = 'rf' | 'et' | 'xgb' | 'lgbm' | 'cb';
export type RegressionCode = 'rf' | 'cb' | 'lgbm' | 'xgb' | 'ridge' | 'linear';
export type ClusterAlgorithmKey = 'Klaster_HC' | 'Klaster_GMM' | 'Klaster_KMeans';
export type MapMetricKey =
  | 'cluster'
  | 'Stunting_2019'
  | 'KEK_Ibu_Hamil'
  | 'Imunisasi_Dasar_Lengkap'
  | 'BBLR';

export interface ManifestArtifact {
  task: 'classification' | 'HAZ' | 'WAZ';
  model: string;
  code: string;
  source: string;
  source_sha256: string;
  features: string[];
  browser_path: string;
  json_sha256: string;
  classes: string[] | null;
}

export interface ClassificationCvRow {
  model: string;
  accuracy: number;
  weighted_f1: number;
  weighted_auc: number;
}

export interface ClassificationGroupedCvRow {
  model: string;
  accuracy: number;
  macro_f1: number;
  balanced_accuracy: number;
}

export interface RegressionCvRow {
  protocol: 'random' | 'grouped';
  reference: string;
  task: 'HAZ' | 'WAZ';
  model: string;
  mae: number;
  rmse: number;
  r2: number;
  mae_sd: number;
  rmse_sd: number;
  r2_sd: number;
  training_seconds_5_folds: number;
}

export interface ExternalClassificationMetrics {
  model: string;
  code: string;
  n: number;
  metrics: {
    accuracy: number;
    sensitivity: number;
    specificity: number;
    auc: number;
    macro_f1: number;
    balanced_accuracy: number;
  };
}

export interface ExternalRegressionMetrics {
  model: string;
  code: string;
  n: number;
  metrics: {
    mae: number;
    rmse: number;
    r2: number;
  };
}

export interface AlgorithmQualityMetric {
  Algorithm: string;
  Silhouette: number;
  DBI: number;
  CHI: number;
}

export interface RevisionManifest {
  version: string;
  model_directory: string;
  classes: string[];
  gender_encoding: {
    Female: number;
    Male: number;
  };
  selection_basis: string;
  selected: {
    classification: { code: string; model: string; features: string[] };
    HAZ: { code: string; model: string; features: string[] };
    WAZ: { code: string; model: string; features: string[] };
  };
  available: {
    classification: ClassificationCode[];
    haz: RegressionCode[];
    waz: RegressionCode[];
  };
  artifacts: Record<string, ManifestArtifact>;
  classification_cv: {
    source: string;
    protocol: string;
    rows: ClassificationCvRow[];
  };
  classification_grouped_cv: {
    source: string;
    protocol: string;
    rows: ClassificationGroupedCvRow[];
  };
  regression_cv: {
    source: string;
    rows: RegressionCvRow[];
  };
  external: {
    source: string;
    primary: {
      classification: ExternalClassificationMetrics;
      HAZ: ExternalRegressionMetrics;
      WAZ: ExternalRegressionMetrics;
    };
    age24: {
      classification: ExternalClassificationMetrics;
      HAZ: ExternalRegressionMetrics;
      WAZ: ExternalRegressionMetrics;
    };
  };
  parity_sha256: string;
  regional: {
    selected_k: number;
    summary_method: string;
    historical_province_count: number;
    results_source: string;
    results_sha256: string;
    units: Record<string, string>;
    map_geometry: {
      status: string;
      matched_provinces: number;
      feature_count: number;
      missing_provinces: string[];
    };
    algorithm_metrics: AlgorithmQualityMetric[];
  };
}

export interface IndicatorCoverage {
  total_districts: number;
  observed_districts: number;
  coverage_pct: number;
}

export interface ProvinceRecord {
  Provinsi: string;
  Provinsi_Map: string;
  Stunting_2019: number;
  KEK_Ibu_Hamil: number;
  Imunisasi_Dasar_Lengkap: number;
  BBLR: number;
  summary_method: string;
  coverage: {
    Stunting_2019: IndicatorCoverage;
    KEK: IndicatorCoverage;
    Immunization: IndicatorCoverage;
    BBLR: IndicatorCoverage;
  };
  Klaster_KMeans: number;
  Klaster_GMM: number;
  Klaster_HC: number;
}

export interface ClusterProfile {
  id: number;
  title: { id: string; en: string };
  desc: { id: string; en: string };
  province_count: number;
  indicator_means_pct: {
    Stunting_2019: number;
    KEK: number;
    Immunization: number;
    BBLR: number;
  };
  provinces: string[];
}

export type ClusterMetricsMap = Record<ClusterAlgorithmKey, ClusterProfile[]>;

export interface GeoJsonFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: unknown;
  };
  properties: {
    name?: string;
    prov_id?: string;
    Propinsi?: string;
    [key: string]: unknown;
  };
}

export interface IndonesiaGeoJson {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface ChildMeasurements {
  gender: 0 | 1; // 0 = Female, 1 = Male
  ageMonths: number;
  heightCm: number;
  weightKg: number;
}

export interface ClassificationPrediction {
  classIndex: number;
  className: string;
  scores: number[];
  probabilities: number[];
}

export interface RegressionPrediction {
  haz: number;
  waz: number;
}
