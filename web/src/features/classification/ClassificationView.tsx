import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Layers, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../../lib/i18n';
import { TWEEN_FAST, TWEEN_SMOOTH } from '../../lib/motion';
import { compareClassifiers, MODEL_DISPLAY_NAMES, runClassification } from '../../lib/predictor';
import type {
  ChildMeasurements,
  ClassificationCode,
  ClassificationPrediction,
  RevisionManifest,
} from '../../types/research';
import { ClinicalControls } from '../../components/ui/ClinicalControls';
import { RollingMetric } from '../../components/ui/RollingMetric';

interface ClassificationViewProps {
  manifest: RevisionManifest | null;
  modelCode: ClassificationCode;
  onChangeModel: (code: ClassificationCode) => void;
  inputs: ChildMeasurements;
  onChangeInputs: (next: ChildMeasurements) => void;
  onResetInputs: () => void;
}

const CLASS_ORDER = ['Normal', 'Stunted', 'Severely Stunted', 'Tall'] as const;

function getClassColorVars(className: string): { fg: string; bg: string; whoNote: string } {
  if (className === 'Severely Stunted')
    return { fg: 'var(--status-severe)', bg: 'var(--status-severe-bg)', whoNote: 'WHO HAZ < -3.0 SD' };
  if (className === 'Stunted')
    return { fg: 'var(--status-stunted)', bg: 'var(--status-stunted-bg)', whoNote: 'WHO -3.0 <= HAZ < -2.0 SD' };
  if (className === 'Tall')
    return { fg: 'var(--status-tall)', bg: 'var(--status-tall-bg)', whoNote: 'WHO HAZ > +3.0 SD' };
  return { fg: 'var(--status-normal)', bg: 'var(--status-normal-bg)', whoNote: 'WHO reference range (-2.0 to +3.0 SD)' };
}

export function ClassificationView({
  manifest,
  modelCode,
  onChangeModel: setModelCode,
  inputs,
  onChangeInputs,
  onResetInputs,
}: ClassificationViewProps) {
  const { t } = useI18n();
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('loading');
  const [prediction, setPrediction] = useState<ClassificationPrediction | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareResults, setCompareResults] = useState<
    Array<{ code: ClassificationCode; name: string; result: ClassificationPrediction }>
  >([]);

  const requestSeq = useRef(0);
  const compareSeq = useRef(0);
  const prevModelRef = useRef<ClassificationCode>(modelCode);

  const executePrediction = useCallback(
    async (code: ClassificationCode, measure: ChildMeasurements, clearPrevious: boolean) => {
      const seq = ++requestSeq.current;
      if (clearPrevious) setPrediction(null);
      setStatus('loading');
      setErrorMsg(null);
      try {
        const res = await runClassification(code, measure);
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
    const codes = manifest?.available.classification ?? ['rf', 'et', 'xgb', 'lgbm', 'cb'];
    setCompareLoading(true);
    const timer = window.setTimeout(() => {
      compareClassifiers(codes, inputs)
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

  const availableCodes: ClassificationCode[] = manifest?.available.classification ?? ['rf', 'et', 'xgb', 'lgbm', 'cb'];
  const activeModelName = MODEL_DISPLAY_NAMES[modelCode];
  const primaryCv = manifest?.classification_cv.rows.find((r) => r.model === activeModelName);
  const groupedCv = manifest?.classification_grouped_cv.rows.find((r) => r.model === activeModelName);
  const extPrimary = modelCode === 'rf' ? manifest?.external.primary.classification : null;
  const extAge24 = modelCode === 'rf' ? manifest?.external.age24.classification : null;

  const classes = manifest?.classes ?? ['Normal', 'Severely Stunted', 'Stunted', 'Tall'];
  const topProb = prediction ? Math.max(...prediction.probabilities) * 100 : null;
  const badgeStyle = prediction ? getClassColorVars(prediction.className) : null;

  return (
    <section
      id="section-classification"
      data-state={status}
      data-model={modelCode}
      className="flex flex-col gap-6"
    >
      {/* Sticky Mobile Live-Result Strip */}
      <div
        className="lg:hidden sticky top-[57px] z-20 -mx-4 px-4 py-2.5 border-b flex items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="min-w-0">
          <div className="text-[11px] truncate" style={{ color: 'var(--ink-tertiary)' }}>
            {t.liveResultLabel} · {activeModelName}
          </div>
          <div className="text-xs font-semibold truncate" style={{ color: 'var(--ink-primary)' }}>
            {status !== 'error' && prediction ? prediction.className : '--'}
          </div>
        </div>
        <div className="font-mono-num text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--accent)' }}>
          {status !== 'error' && topProb !== null ? (
            <RollingMetric value={topProb} decimals={2} suffix="%" />
          ) : (
            '--'
          )}
        </div>
      </div>

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-[28px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {t.classificationTitle}
          </h1>
          <p className="text-xs sm:text-sm max-w-2xl prose-pretty" style={{ color: 'var(--ink-secondary)' }}>
            {t.classificationDesc}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[240px]">
          <label htmlFor="model-select-class" className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
            {t.classModelLabel}
          </label>
          <select
            id="model-select-class"
            value={modelCode}
            onChange={(e) => setModelCode(e.target.value as ClassificationCode)}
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
            prefix="class"
            value={inputs}
            onChange={onChangeInputs}
            onReset={onResetInputs}
          />
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="card p-5 sm:p-6 flex flex-col gap-5" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {t.predictionOutputTitle}
                </h2>
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium border"
                  style={{ backgroundColor: 'var(--well)', borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                >
                  {activeModelName}
                </span>
              </div>
              <span className="text-[11px] font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                {modelCode === 'rf' ? t.paperSelectedBadge : t.benchmarkBadge}
              </span>
            </div>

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
                  id="retry-classification"
                  onClick={() => void executePrediction(modelCode, inputs, true)}
                  className="btn-primary self-start min-h-[40px] px-3.5 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.retry}</span>
                </button>
              </div>
            )}

            {/* Clinical Verdict */}
            <div
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex flex-col gap-1.5 min-w-0">
                <span className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.predictedClassColumn}
                </span>
                <div className="min-h-[38px] flex items-center gap-2.5">
                  {status === 'loading' && !prediction ? (
                    <div className="skeleton h-8 w-44" aria-label={t.loadingModel} />
                  ) : status !== 'error' && prediction && badgeStyle ? (
                    <>
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: badgeStyle.fg, transition: 'background-color 240ms ease' }}
                        aria-hidden="true"
                      />
                      <motion.span
                        key={prediction.className}
                        id="diagnosis-result-badge"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={TWEEN_FAST}
                        className="text-2xl sm:text-[30px] font-semibold tracking-[-0.03em] leading-none"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {prediction.className}
                      </motion.span>
                    </>
                  ) : (
                    <span id="diagnosis-result-badge" className="font-mono-num text-2xl font-semibold" style={{ color: 'var(--ink-muted)' }}>
                      --
                    </span>
                  )}
                </div>
                {status !== 'error' && prediction && badgeStyle && (
                  <span className="text-xs font-medium" style={{ color: badgeStyle.fg }}>
                    {badgeStyle.whoNote}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:items-end gap-1 shrink-0">
                <span className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.topProbabilityLabel}
                </span>
                <div className="min-h-[32px] flex items-center">
                  {status === 'loading' && !prediction ? (
                    <div className="skeleton h-7 w-24" />
                  ) : status !== 'error' && topProb !== null ? (
                    <RollingMetric
                      id="confidence-val"
                      value={topProb}
                      decimals={2}
                      suffix="%"
                      className="font-mono-num text-2xl font-semibold tracking-tight"
                      style={{ color: 'var(--ink-primary)' }}
                    />
                  ) : (
                    <span id="confidence-val" className="font-mono-num text-2xl font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                      --
                    </span>
                  )}
                </div>
              </div>
            </div>

            {status !== 'error' && (
              <div id="diagnostic-action-box" className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {t.probDistributionTitle}
                  </h3>
                  <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {t.uncalibratedNote}
                  </span>
                </div>

                {status === 'loading' && !prediction ? (
                  <div className="flex flex-col gap-3">
                    {CLASS_ORDER.map((c) => (
                      <div key={c} className="skeleton h-7 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {CLASS_ORDER.map((label) => {
                      const idx = classes.indexOf(label);
                      const prob = prediction && idx >= 0 ? (prediction.probabilities[idx] ?? 0) * 100 : 0;
                      const colors = getClassColorVars(label);
                      return (
                        <div key={label} className="flex flex-col gap-1">
                          <div className="probability-heading flex items-center justify-between gap-3 text-xs">
                            <span className="font-medium" style={{ color: 'var(--ink-secondary)' }}>
                              {label}
                            </span>
                            <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>
                              {prediction ? <RollingMetric value={prob} decimals={2} suffix="%" /> : '--'}
                            </span>
                          </div>
                          <div
                            className="relative w-full h-2.5 rounded-full overflow-hidden"
                            style={{ backgroundColor: 'var(--well)' }}
                          >
                            {/* Calibrated 25% / 50% / 75% quartile ticks */}
                            <span className="absolute inset-y-0 left-1/4 w-px pointer-events-none" style={{ backgroundColor: 'var(--border-hairline)' }} aria-hidden="true" />
                            <span className="absolute inset-y-0 left-1/2 w-px pointer-events-none" style={{ backgroundColor: 'var(--border-hairline)' }} aria-hidden="true" />
                            <span className="absolute inset-y-0 left-3/4 w-px pointer-events-none" style={{ backgroundColor: 'var(--border-hairline)' }} aria-hidden="true" />
                            <div
                              className="relative z-10 h-full w-full rounded-full origin-left transition-transform duration-300"
                              style={{
                                transform: `scaleX(${prediction ? Math.max(0, Math.min(1, prob / 100)) : 0})`,
                                backgroundColor: colors.fg,
                                transitionTimingFunction: 'var(--ease-out)',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                id="btn-compare-classifiers"
                onClick={() => setCompareOpen((prev) => !prev)}
                className="btn-secondary text-xs"
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>{compareOpen ? t.hideComparisonBtn : t.compareAll5Btn}</span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {compareOpen && (
                <motion.div
                  key="compare-class-panel"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={TWEEN_SMOOTH}
                  className="overflow-hidden"
                >
                  <div className="table-wrapper" tabIndex={0} role="region" aria-label={t.compareAll5Btn}>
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
                            <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                              {t.predictedClassColumn}
                            </th>
                            <th scope="col" className="px-3 py-2.5 border-b text-right" style={{ borderColor: 'var(--border-hairline)' }}>
                              {t.topProbColumn}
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
                              <td data-label={t.predictedClassColumn} className="px-3 py-2.5 border-b font-medium" style={{ borderColor: 'var(--border-hairline)' }}>
                                {row.result.className}
                              </td>
                              <td data-label={t.topProbColumn} className="px-3 py-2.5 border-b text-right font-mono-num whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)' }}>
                                <RollingMetric value={Math.max(...row.result.probabilities) * 100} decimals={2} suffix="%" />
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
          <div className="card p-5 sm:p-6 flex flex-col gap-4">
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
                      {t.colMetrics}
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {primaryCv && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                        {t.primaryCvLabel}
                      </th>
                      <td data-label={t.colMetrics} className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>
                          {t.accShort} <RollingMetric value={primaryCv.accuracy * 100} decimals={2} suffix="%" /> · F1{' '}
                          <RollingMetric value={primaryCv.weighted_f1 * 100} decimals={2} suffix="%" /> · AUC{' '}
                          <RollingMetric value={primaryCv.weighted_auc} decimals={4} />
                        </span>
                      </td>
                    </tr>
                  )}
                  {groupedCv && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                        {t.groupedCvLabel}
                      </th>
                      <td data-label={t.colMetrics} className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        <span>
                          {t.accShort} <RollingMetric value={groupedCv.accuracy * 100} decimals={2} suffix="%" /> · Macro-F1{' '}
                          <RollingMetric value={groupedCv.macro_f1 * 100} decimals={2} suffix="%" /> · {t.balAccShort}{' '}
                          <RollingMetric value={groupedCv.balanced_accuracy * 100} decimals={2} suffix="%" />
                        </span>
                      </td>
                    </tr>
                  )}
                  {extPrimary && (
                    <tr id="jeneponto-class-metrics">
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent)' }}>
                        {t.jenepontoPrimaryLabel} (n={extPrimary.n.toLocaleString()})
                      </th>
                      <td data-label={t.colMetrics} className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        {t.accShort} {(extPrimary.metrics.accuracy * 100).toFixed(2)}% · AUC {extPrimary.metrics.auc.toFixed(4)} · {t.sensShort} {(extPrimary.metrics.sensitivity * 100).toFixed(2)}% · {t.specShort} {(extPrimary.metrics.specificity * 100).toFixed(2)}%
                      </td>
                    </tr>
                  )}
                  {extAge24 && (
                    <tr>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-left border-b" style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent)' }}>
                        {t.jenepontoAge24Label} (n={extAge24.n.toLocaleString()})
                      </th>
                      <td data-label={t.colMetrics} className="px-3.5 py-2.5 border-b font-mono-num sm:whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}>
                        {t.accShort} {(extAge24.metrics.accuracy * 100).toFixed(2)}% · AUC {extAge24.metrics.auc.toFixed(4)} · Macro-F1 {(extAge24.metrics.macro_f1 * 100).toFixed(2)}%
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {!extPrimary && (
              <div id="non-rf-class-scope-notice" className="card-recessed p-3.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {t.nonRfScopeNotice}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
