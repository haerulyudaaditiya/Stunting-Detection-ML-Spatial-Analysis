import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Layers, RefreshCw, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../../lib/i18n';
import { TWEEN_SMOOTH } from '../../lib/motion';
import {
  classifyHazZone,
  classifyWazZone,
  compareRegressors,
  MODEL_DISPLAY_NAMES,
  runRegression,
  type WhoZone,
} from '../../lib/predictor';
import type {
  ChildMeasurements,
  RegressionCode,
  RegressionPrediction,
  RevisionManifest,
} from '../../types/research';
import { ClinicalControls } from '../../components/ui/ClinicalControls';
import { RollingMetric } from '../../components/ui/RollingMetric';
import { WhoZScoreRuler } from './WhoZScoreRuler';

interface RegressionViewProps {
  manifest: RevisionManifest | null;
  modelCode: RegressionCode;
  onChangeModel: (code: RegressionCode) => void;
  inputs: ChildMeasurements;
  onChangeInputs: (next: ChildMeasurements) => void;
  onResetInputs: () => void;
}

function getZoneStyle(zone: WhoZone): { fg: string; bg: string } {
  if (zone === 'severe') return { fg: 'var(--status-severe)', bg: 'var(--status-severe-bg)' };
  if (zone === 'moderate') return { fg: 'var(--status-stunted)', bg: 'var(--status-stunted-bg)' };
  if (zone === 'elevated') return { fg: 'var(--status-tall)', bg: 'var(--status-tall-bg)' };
  return { fg: 'var(--status-normal)', bg: 'var(--status-normal-bg)' };
}

export function RegressionView({
  manifest,
  modelCode,
  onChangeModel: setModelCode,
  inputs,
  onChangeInputs,
  onResetInputs,
}: RegressionViewProps) {
  const { t } = useI18n();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('loading');
  const [prediction, setPrediction] = useState<RegressionPrediction | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareResults, setCompareResults] = useState<
    Array<{ code: RegressionCode; name: string; result: RegressionPrediction }>
  >([]);

  const requestSeq = useRef(0);
  const compareSeq = useRef(0);
  const prevModelRef = useRef<RegressionCode>(modelCode);

  const executePrediction = useCallback(
    async (code: RegressionCode, measure: ChildMeasurements, clearPrevious: boolean) => {
      const seq = ++requestSeq.current;
      if (clearPrevious) setPrediction(null);
      setStatus('loading');
      setErrorMsg(null);
      try {
        const res = await runRegression(code, measure);
        if (seq !== requestSeq.current) return;
        setPrediction(res);
        setStatus('ready');
      } catch (err) {
        if (seq !== requestSeq.current) return;
        setPrediction(null);
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : t.errorModelDownload);
      }
    },
    [t.errorModelDownload]
  );

  useEffect(() => {
    const modelChanged = prevModelRef.current !== modelCode;
    prevModelRef.current = modelCode;
    void executePrediction(modelCode, inputs, modelChanged);
  }, [modelCode, inputs, executePrediction]);

  useEffect(() => {
    if (!compareOpen) return;
    const seq = ++compareSeq.current;
    const codes = manifest?.available.haz ?? ['linear', 'ridge', 'rf', 'xgb', 'lgbm', 'cb'];
    setCompareLoading(true);
    const timer = window.setTimeout(() => {
      compareRegressors(codes, inputs)
        .then((rows) => {
          if (seq === compareSeq.current) setCompareResults(rows);
        })
        .catch(() => {
          if (seq === compareSeq.current) setCompareResults([]);
        })
        .finally(() => {
          if (seq === compareSeq.current) setCompareLoading(false);
        });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [compareOpen, inputs, manifest]);

  const availableCodes: RegressionCode[] = manifest?.available.haz ?? ['rf', 'cb', 'lgbm', 'xgb', 'ridge', 'linear'];
  const activeModelName = MODEL_DISPLAY_NAMES[modelCode];

  const hazRandomCv = manifest?.regression_cv.rows.find(
    (r) => r.protocol === 'random' && r.task === 'HAZ' && r.model === activeModelName
  );
  const hazGroupedCv = manifest?.regression_cv.rows.find(
    (r) => r.protocol === 'grouped' && r.task === 'HAZ' && r.model === activeModelName
  );
  const wazRandomCv = manifest?.regression_cv.rows.find(
    (r) => r.protocol === 'random' && r.task === 'WAZ' && r.model === activeModelName
  );
  const wazGroupedCv = manifest?.regression_cv.rows.find(
    (r) => r.protocol === 'grouped' && r.task === 'WAZ' && r.model === activeModelName
  );

  const extHazPrimary = modelCode === 'rf' ? manifest?.external.primary.HAZ : null;
  const extWazPrimary = modelCode === 'rf' ? manifest?.external.primary.WAZ : null;
  const extHazAge24 = modelCode === 'rf' ? manifest?.external.age24.HAZ : null;
  const extWazAge24 = modelCode === 'rf' ? manifest?.external.age24.WAZ : null;

  const hazZone = prediction ? classifyHazZone(prediction.haz) : null;
  const wazZone = prediction ? classifyWazZone(prediction.waz) : null;

  const zoneLabel = (target: 'HAZ' | 'WAZ', zone: WhoZone) => {
    if (zone === 'severe') return t.zoneSevere;
    if (zone === 'moderate') return t.zoneModerate;
    if (zone === 'elevated') return target === 'HAZ' ? t.zoneTall : t.zoneOverweight;
    return t.zoneNormal;
  };

  return (
    <section
      id="section-regression"
      data-state={status}
      data-model={modelCode}
      className="flex flex-col gap-6"
    >
      {/* Sticky Mobile Live-Result Strip */}
      <div
        className="lg:hidden sticky top-[57px] z-20 -mx-4 px-4 py-2.5 border-b flex items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="text-[11px] truncate" style={{ color: 'var(--ink-tertiary)' }}>
          {activeModelName}
        </div>
        <div className="flex items-center gap-3 font-mono-num text-xs font-semibold whitespace-nowrap">
          <span style={{ color: 'var(--ink-primary)' }}>
            HAZ {status !== 'error' && prediction ? <RollingMetric value={prediction.haz} decimals={2} /> : '--'}
          </span>
          <span style={{ color: 'var(--accent)' }}>
            WAZ {status !== 'error' && prediction ? <RollingMetric value={prediction.waz} decimals={2} /> : '--'}
          </span>
        </div>
      </div>

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-[28px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {t.regressionTitle}
          </h1>
          <p className="text-xs sm:text-sm max-w-2xl prose-pretty" style={{ color: 'var(--ink-secondary)' }}>
            {t.regressionDesc}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[240px]">
          <label htmlFor="model-select-reg" className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
            {t.regModelLabel}
          </label>
          <select
            id="model-select-reg"
            value={modelCode}
            onChange={(e) => setModelCode(e.target.value as RegressionCode)}
            className="field-select"
          >
            {availableCodes.map((code) => (
              <option key={code} value={code}>
                {MODEL_DISPLAY_NAMES[code]} {code === 'rf' ? `(${t.paperSelectedBadge})` : ''}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <ClinicalControls
            prefix="reg"
            value={inputs}
            onChange={onChangeInputs}
            onReset={onResetInputs}
          />
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
          {status === 'error' && (
            <div
              role="alert"
              className="p-4 rounded-lg border flex flex-col gap-3"
              style={{
                backgroundColor: 'var(--status-severe-bg)',
                borderColor: 'var(--status-severe)',
                color: 'var(--ink-primary)',
              }}
            >
              <div className="flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--status-severe)' }} aria-hidden="true" />
                <div>
                  <div className="font-semibold">{t.errorModelDownload}</div>
                  {errorMsg && <div className="font-mono-num mt-1 opacity-85">{errorMsg}</div>}
                </div>
              </div>
              <button
                type="button"
                id="retry-regression"
                onClick={() => void executePrediction(modelCode, inputs, true)}
                className="btn-primary self-start min-h-[40px] px-3.5 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.retry}</span>
              </button>
            </div>
          )}

          {/* Unified HAZ & WAZ Results Card */}
          <div className="card p-5 flex flex-col gap-5" aria-live="polite">
            <div className="flex flex-col gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {t.hazCardTitle}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {activeModelName} · {t.hazFeaturesNote}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {status !== 'error' && hazZone && (
                    <span
                      className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors duration-200"
                      style={{ backgroundColor: getZoneStyle(hazZone).bg, color: getZoneStyle(hazZone).fg }}
                    >
                      {zoneLabel('HAZ', hazZone)}
                    </span>
                  )}
                  {status === 'loading' && !prediction ? (
                    <div className="skeleton h-8 w-24" />
                  ) : status !== 'error' && prediction ? (
                    <RollingMetric
                      id="val-z-haz"
                      value={prediction.haz}
                      decimals={2}
                      suffix=" SD"
                      className="font-mono-num text-2xl sm:text-[28px] font-semibold tracking-tight whitespace-nowrap"
                      style={{ color: 'var(--ink-primary)' }}
                    />
                  ) : (
                    <span id="val-z-haz" className="font-mono-num text-2xl sm:text-[28px] font-semibold tracking-tight whitespace-nowrap" style={{ color: 'var(--ink-primary)' }}>
                      --
                    </span>
                  )}
                </div>
              </div>

              {status === 'loading' && !prediction ? (
                <div className="skeleton h-16 w-full" />
              ) : (
                <WhoZScoreRuler
                  target="HAZ"
                  value={status !== 'error' && prediction ? prediction.haz : null}
                  spreadDots={
                    compareOpen
                      ? compareResults.map((r) => ({ code: r.code, name: r.name, value: r.result.haz }))
                      : []
                  }
                />
              )}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {t.wazCardTitle}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {activeModelName} · {t.wazFeaturesNote}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {status !== 'error' && wazZone && (
                    <span
                      className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors duration-200"
                      style={{ backgroundColor: getZoneStyle(wazZone).bg, color: getZoneStyle(wazZone).fg }}
                    >
                      {zoneLabel('WAZ', wazZone)}
                    </span>
                  )}
                  {status === 'loading' && !prediction ? (
                    <div className="skeleton h-8 w-24" />
                  ) : status !== 'error' && prediction ? (
                    <RollingMetric
                      id="val-z-waz"
                      value={prediction.waz}
                      decimals={2}
                      suffix=" SD"
                      className="font-mono-num text-2xl sm:text-[28px] font-semibold tracking-tight whitespace-nowrap"
                      style={{ color: 'var(--ink-primary)' }}
                    />
                  ) : (
                    <span id="val-z-waz" className="font-mono-num text-2xl sm:text-[28px] font-semibold tracking-tight whitespace-nowrap" style={{ color: 'var(--ink-primary)' }}>
                      --
                    </span>
                  )}
                </div>
              </div>

              {status === 'loading' && !prediction ? (
                <div className="skeleton h-16 w-full" />
              ) : (
                <WhoZScoreRuler
                  target="WAZ"
                  value={status !== 'error' && prediction ? prediction.waz : null}
                  spreadDots={
                    compareOpen
                      ? compareResults.map((r) => ({ code: r.code, name: r.name, value: r.result.waz }))
                      : []
                  }
                />
              )}
            </div>

            <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                id="btn-compare-regressors"
                onClick={() => setCompareOpen((prev) => !prev)}
                className="btn-secondary text-xs"
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>{compareOpen ? t.hideComparisonBtn : t.compareAll6Btn}</span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {compareOpen && (
                <motion.div
                  key="compare-reg-panel"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={TWEEN_SMOOTH}
                  className="overflow-hidden"
                >
                  <div className="table-wrapper" tabIndex={0} role="region" aria-label={t.compareAll6Btn}>
                    {compareLoading && compareResults.length === 0 ? (
                      <div className="p-4 flex flex-col gap-2">
                        <div className="skeleton h-6 w-full" />
                        <div className="skeleton h-6 w-full" />
                        <div className="skeleton h-6 w-full" />
                      </div>
                    ) : (
                      <table>
                        <thead>
                          <tr className="text-left text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                            <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                              {t.modelColumn}
                            </th>
                            <th scope="col" className="px-3 py-2.5 border-b text-right" style={{ borderColor: 'var(--border-hairline)' }}>
                              HAZ (SD)
                            </th>
                            <th scope="col" className="px-3 py-2.5 border-b text-right" style={{ borderColor: 'var(--border-hairline)' }}>
                              WAZ (SD)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {compareResults.map((row) => (
                            <tr
                              key={row.code}
                              onClick={() => setModelCode(row.code)}
                              className={`text-xs cursor-pointer ${row.code === modelCode ? 'row-selected' : ''}`}
                            >
                              <th scope="row" className="px-3 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                                {row.name}
                              </th>
                              <td data-label="HAZ (SD)" className="px-3 py-2.5 border-b text-right font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)' }}>
                                <RollingMetric value={row.result.haz} decimals={2} suffix=" SD" />
                              </td>
                              <td data-label="WAZ (SD)" className="px-3 py-2.5 border-b text-right font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)' }}>
                                <RollingMetric value={row.result.waz} decimals={2} suffix=" SD" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tabular Protocol & Validation Card */}
          <div className="card p-5 flex flex-col gap-3.5">
            <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
              {t.protocolValidationTitle} · {activeModelName}
            </h2>

            <div className="table-wrapper" tabIndex={0} role="region" aria-label={t.protocolValidationTitle}>
              <table>
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                    <th scope="col" className="px-3.5 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                      {t.colProtocol}
                    </th>
                    <th scope="col" className="px-3.5 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                      HAZ
                    </th>
                    <th scope="col" className="px-3.5 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                      WAZ
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {hazRandomCv && wazRandomCv && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                        {t.randomCvLabel}
                      </th>
                      <td data-label="HAZ" className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>R² <RollingMetric value={hazRandomCv.r2} decimals={4} /> · RMSE <RollingMetric value={hazRandomCv.rmse} decimals={4} /></span>
                      </td>
                      <td data-label="WAZ" className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>R² <RollingMetric value={wazRandomCv.r2} decimals={4} /> · RMSE <RollingMetric value={wazRandomCv.rmse} decimals={4} /></span>
                      </td>
                    </tr>
                  )}
                  {hazGroupedCv && wazGroupedCv && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                        {t.groupedCvLabel}
                      </th>
                      <td data-label="HAZ" className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>R² <RollingMetric value={hazGroupedCv.r2} decimals={4} /> · RMSE <RollingMetric value={hazGroupedCv.rmse} decimals={4} /></span>
                      </td>
                      <td data-label="WAZ" className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>R² <RollingMetric value={wazGroupedCv.r2} decimals={4} /> · RMSE <RollingMetric value={wazGroupedCv.rmse} decimals={4} /></span>
                      </td>
                    </tr>
                  )}
                  {extHazPrimary && extWazPrimary && (
                    <tr id="jeneponto-reg-metrics">
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent)' }}>
                        {t.jenepontoPrimaryLabel}
                      </th>
                      <td data-label="HAZ" className="px-3.5 py-2.5 border-b font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        R² {extHazPrimary.metrics.r2.toFixed(4)} · RMSE {extHazPrimary.metrics.rmse.toFixed(4)} (n={extHazPrimary.n.toLocaleString()})
                      </td>
                      <td data-label="WAZ" className="px-3.5 py-2.5 border-b font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        R² {extWazPrimary.metrics.r2.toFixed(4)} · RMSE {extWazPrimary.metrics.rmse.toFixed(4)} (n={extWazPrimary.n.toLocaleString()})
                      </td>
                    </tr>
                  )}
                  {extHazAge24 && extWazAge24 && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent)' }}>
                        {t.jenepontoAge24Label} (n={extHazAge24.n.toLocaleString()})
                      </th>
                      <td data-label="HAZ" className="px-3.5 py-2.5 border-b font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        R² {extHazAge24.metrics.r2.toFixed(4)} · RMSE {extHazAge24.metrics.rmse.toFixed(4)}
                      </td>
                      <td data-label="WAZ" className="px-3.5 py-2.5 border-b font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        R² {extWazAge24.metrics.r2.toFixed(4)} · RMSE {extWazAge24.metrics.rmse.toFixed(4)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {!extHazPrimary && (
              <div id="non-rf-reg-scope-notice" className="card-recessed p-3.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {t.nonRfScopeNotice}
              </div>
            )}

            <div className="card-recessed p-3.5 flex items-start gap-2.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <p className="leading-relaxed prose-pretty">{t.clinicalDisclaimer}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
