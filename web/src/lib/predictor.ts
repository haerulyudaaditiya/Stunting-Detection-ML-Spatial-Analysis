import type {
  ChildMeasurements,
  ClassificationCode,
  ClassificationPrediction,
  RegressionCode,
  RegressionPrediction,
  RevisionManifest,
} from '../types/research';

interface RawStuntingPredictor {
  models: Record<string, unknown>;
  manifest: RevisionManifest | null;
  manifestUrl?: string;
  loadManifest(): Promise<RevisionManifest>;
  loadModel(task: 'classification' | 'haz' | 'waz', modelName: string): Promise<unknown>;
  predict(
    features: Record<string, number>,
    task: 'classification' | 'haz' | 'waz',
    modelName: string
  ): Promise<ClassificationPrediction | number>;
}

declare global {
  interface Window {
    StuntingPredictor?: new (options?: { manifestUrl?: string; manifest?: RevisionManifest }) => RawStuntingPredictor;
    stuntingPredictor?: RawStuntingPredictor;
  }
}

export const MODEL_DISPLAY_NAMES: Record<ClassificationCode | RegressionCode, string> = {
  rf: 'Random Forest',
  et: 'Extra Trees',
  xgb: 'XGBoost',
  lgbm: 'LightGBM',
  cb: 'CatBoost',
  linear: 'Linear Regression',
  ridge: 'Ridge Regression',
};

let enginePromise: Promise<RawStuntingPredictor> | null = null;

function resolveAsset(relPath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}${relPath.replace(/^\/+/, '')}`;
}

async function getPredictorEngine(): Promise<RawStuntingPredictor> {
  const manifestUrl = resolveAsset('revision_manifest.json');
  if (window.stuntingPredictor) {
    window.stuntingPredictor.manifestUrl = manifestUrl;
    return window.stuntingPredictor;
  }
  if (!enginePromise) {
    enginePromise = (async () => {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = resolveAsset('predictor.js');
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load predictor.js'));
        document.head.appendChild(script);
      });
      if (window.stuntingPredictor) {
        window.stuntingPredictor.manifestUrl = manifestUrl;
        return window.stuntingPredictor;
      }
      if (window.StuntingPredictor) {
        const engine = new window.StuntingPredictor({ manifestUrl });
        window.stuntingPredictor = engine;
        return engine;
      }
      throw new Error('StuntingPredictor engine missing after script load');
    })().catch((err) => {
      enginePromise = null;
      throw err;
    });
  }
  return enginePromise;
}

let manifestPromise: Promise<RevisionManifest> | null = null;

export async function fetchManifest(): Promise<RevisionManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch(resolveAsset('revision_manifest.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`Manifest HTTP ${res.status}`);
        return res.json() as Promise<RevisionManifest>;
      })
      .catch((err) => {
        manifestPromise = null;
        throw err;
      });
  }
  return manifestPromise;
}

export function toModelFeatures(input: ChildMeasurements): Record<string, number> {
  return {
    Gender_Encoded: input.gender,
    'Age (months)': input.ageMonths,
    'Height (cm)': input.heightCm,
    'Weight (kg)': input.weightKg,
  };
}

export async function runClassification(
  modelCode: ClassificationCode,
  input: ChildMeasurements
): Promise<ClassificationPrediction> {
  const engine = await getPredictorEngine();
  const result = await engine.predict(toModelFeatures(input), 'classification', modelCode);
  return result as ClassificationPrediction;
}

export async function runRegression(
  modelCode: RegressionCode,
  input: ChildMeasurements
): Promise<RegressionPrediction> {
  const engine = await getPredictorEngine();
  const features = toModelFeatures(input);
  const [haz, waz] = await Promise.all([
    engine.predict(features, 'haz', modelCode),
    engine.predict(features, 'waz', modelCode),
  ]);
  return { haz: haz as number, waz: waz as number };
}

export async function compareClassifiers(
  codes: ClassificationCode[],
  input: ChildMeasurements
): Promise<Array<{ code: ClassificationCode; name: string; result: ClassificationPrediction }>> {
  const entries = await Promise.all(
    codes.map(async (code) => ({
      code,
      name: MODEL_DISPLAY_NAMES[code],
      result: await runClassification(code, input),
    }))
  );
  return entries;
}

export async function compareRegressors(
  codes: RegressionCode[],
  input: ChildMeasurements
): Promise<Array<{ code: RegressionCode; name: string; result: RegressionPrediction }>> {
  const entries = await Promise.all(
    codes.map(async (code) => ({
      code,
      name: MODEL_DISPLAY_NAMES[code],
      result: await runRegression(code, input),
    }))
  );
  return entries;
}

export type WhoZone = 'severe' | 'moderate' | 'normal' | 'elevated';

export function classifyHazZone(z: number): WhoZone {
  if (z < -3) return 'severe';
  if (z < -2) return 'moderate';
  if (z <= 3) return 'normal';
  return 'elevated';
}

export function classifyWazZone(z: number): WhoZone {
  if (z < -3) return 'severe';
  if (z < -2) return 'moderate';
  if (z <= 1) return 'normal';
  return 'elevated';
}
