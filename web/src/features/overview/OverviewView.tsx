import { ArrowRight, ExternalLink, FileCheck2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { EvidenceTab } from '../../components/EvidenceDrawer';
import {
  MINI_MAP_GROUP1_PATH,
  MINI_MAP_GROUP2_PATH,
  MINI_MAP_VIEWBOX,
} from '../../data/indonesiaMiniPaths';
import { GITHUB_REPO_URL, useI18n } from '../../lib/i18n';
import { EASE_OUT } from '../../lib/motion';
import type { RevisionManifest, SectionId } from '../../types/research';

interface OverviewViewProps {
  manifest: RevisionManifest | null;
  onNavigate: (section: SectionId) => void;
  onOpenEvidence: (tab?: EvidenceTab) => void;
}

export function OverviewView({ manifest, onNavigate, onOpenEvidence }: OverviewViewProps) {
  const { lang, t } = useI18n();

  const extClass = manifest?.external.primary.classification;
  const extHaz = manifest?.external.primary.HAZ;
  const extWaz = manifest?.external.primary.WAZ;
  const hcMetric = manifest?.regional.algorithm_metrics.find((m) => m.Algorithm === 'Hierarchical');

  const classAccPct = extClass ? extClass.metrics.accuracy * 100 : 92.27;
  const classSpecPct = extClass ? extClass.metrics.specificity * 100 : 94.56;
  const classSensPct = extClass ? extClass.metrics.sensitivity * 100 : 85.43;
  const hazR2 = extHaz ? extHaz.metrics.r2 : 0.9814;
  const wazR2 = extWaz ? extWaz.metrics.r2 : 0.9997;

  const classBars = [
    { label: t.accuracyLabel, pct: classAccPct, color: 'var(--status-normal)' },
    { label: t.specificityLabel, pct: classSpecPct, color: 'var(--status-tall)' },
    { label: t.sensitivityLabel, pct: classSensPct, color: 'var(--status-stunted)' },
  ];

  const studyLedger =
    lang === 'id'
      ? [
          { value: '514', unit: 'Kab/Kota', sub: '34 provinsi historis (2018-2020)' },
          { value: '100,000', unit: 'Data Latih', sub: 'Kohort antropometri sintetis 0-24 bln' },
          { value: '10,426', unit: 'Eksternal', sub: 'Jeneponto 2024: 9.760 (0-23m) + 666 (24m)' },
          { value: '17', unit: 'Model Beku', sub: 'Inferensi lokal 100% di browser' },
        ]
      : [
          { value: '514', unit: 'Districts', sub: '34 historical provinces (2018-2020)' },
          { value: '100,000', unit: 'Training', sub: 'Synthetic anthropometric cohort, 0-24 mo' },
          { value: '10,426', unit: 'External', sub: 'Jeneponto 2024: 9,760 (0-23m) + 666 (24m)' },
          { value: '17', unit: 'Frozen Models', sub: '100% browser-only inference' },
        ];

  return (
    <section id="section-home" className="flex flex-col gap-9">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE_OUT }}
        className="pt-2 sm:pt-4 flex flex-col items-center text-center gap-4 max-w-2xl mx-auto"
      >
        <h1
          className="text-3xl sm:text-[44px] font-semibold leading-[1.08] tracking-[-0.035em]"
          style={{ color: 'var(--ink-primary)' }}
        >
          {t.overviewTitle}
        </h1>
        <p className="text-[15px] sm:text-base leading-relaxed prose-pretty max-w-xl" style={{ color: 'var(--ink-secondary)' }}>
          {t.overviewLead}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button type="button" onClick={() => onNavigate('clustering')} className="btn-primary">
            {t.overviewExploreRegional}
          </button>
          <button type="button" onClick={() => onNavigate('classification')} className="btn-secondary">
            {t.overviewLaunchClassifier}
          </button>
          <button
            type="button"
            onClick={() => onOpenEvidence('models')}
            className="btn-ghost min-h-[44px] px-4 border"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.overviewEvidenceTrigger}</span>
          </button>
        </div>
      </motion.div>

      {/* Instrument Showcase */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE_OUT, delay: 0.04 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        {/* Regional Clustering Card */}
        <button
          type="button"
          onClick={() => onNavigate('clustering')}
          className="card card-interactive p-5 sm:p-6 lg:col-span-7 text-left flex flex-col justify-between gap-5 cursor-pointer group"
        >
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {t.navClustering}
              </h2>
              <p className="text-xs sm:text-[13px] leading-relaxed prose-pretty max-w-lg" style={{ color: 'var(--ink-secondary)' }}>
                {t.pillarClusteringDesc}
              </p>
            </div>
            <span className="font-mono-num text-xs font-semibold whitespace-nowrap shrink-0" style={{ color: 'var(--accent)' }}>
              {hcMetric ? `Sil. ${hcMetric.Silhouette.toFixed(4)}` : 'Sil. 0.3852'}
            </span>
          </div>

          <div
            className="relative flex-1 min-h-[190px] sm:min-h-[220px] rounded-xl border px-4 py-3 flex flex-col justify-between overflow-hidden"
            style={{ background: 'var(--map-ocean-bg)', borderColor: 'var(--border-hairline)' }}
            aria-hidden="true"
          >
            <svg viewBox={MINI_MAP_VIEWBOX} className="w-full flex-1 block" fill="none">
              <line
                x1="4"
                y1="40"
                x2="316"
                y2="40"
                stroke="var(--ink-muted)"
                strokeOpacity="0.28"
                strokeWidth="0.6"
                strokeDasharray="3 3"
              />
              <path d={MINI_MAP_GROUP1_PATH} fill="var(--status-normal)" fillOpacity="0.88" />
              <path d={MINI_MAP_GROUP2_PATH} fill="var(--status-stunted)" fillOpacity="0.90" />
            </svg>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                {t.provincesCountLabel}
              </span>
              <div className="flex items-center gap-4 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--ink-secondary)' }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-normal)' }} />
                  <span>{t.group1Short}</span>
                  <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>28</span>
                </span>
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--ink-secondary)' }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-stunted)' }} />
                  <span>{t.group2Short}</span>
                  <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>6</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
            <span>{t.openClusteringBtn}</span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </button>

        {/* Clinical Prediction Cards */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <button
            type="button"
            onClick={() => onNavigate('classification')}
            className="card card-interactive p-5 text-left flex-1 flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {t.navClassification}
              </h2>
              <span className="font-mono-num text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--accent)' }}>
                {classAccPct.toFixed(2)}% Ext.
              </span>
            </div>

            <div
              className="rounded-xl border px-3.5 py-3 flex flex-col gap-2"
              style={{ backgroundColor: 'var(--well)', borderColor: 'var(--border-hairline)' }}
              aria-hidden="true"
            >
              {classBars.map((b, idx) => (
                <div key={b.label} className="flex items-center gap-3 text-[11px]">
                  <span className="w-20 truncate font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                    {b.label}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
                    <motion.div
                      className="h-full rounded-full origin-left"
                      style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.42, ease: EASE_OUT, delay: 0.08 + idx * 0.04 }}
                    />
                  </div>
                  <span className="w-11 text-right font-mono-num font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {b.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs leading-relaxed prose-pretty" style={{ color: 'var(--ink-secondary)' }}>
                {t.pillarClassDesc}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0" style={{ color: 'var(--ink-primary)' }}>
                <span>{t.openClassificationBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('regression')}
            className="card card-interactive p-5 text-left flex-1 flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {t.navRegression}
              </h2>
              <span className="font-mono-num text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--accent)' }}>
                R² {hazR2.toFixed(4)}
              </span>
            </div>

            <div
              className="rounded-xl border px-3.5 py-3 flex flex-col gap-2"
              style={{ backgroundColor: 'var(--well)', borderColor: 'var(--border-hairline)' }}
              aria-hidden="true"
            >
              <div className="flex justify-between text-[10px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                <span>-4 SD</span>
                <span>-3</span>
                <span>-2</span>
                <span>0</span>
                <span>+3</span>
                <span>+4 SD</span>
              </div>
              <div className="relative h-3 rounded-full overflow-hidden flex border" style={{ borderColor: 'var(--border-hairline)' }}>
                <div style={{ width: '12.5%', backgroundColor: 'var(--ruler-severe)' }} />
                <div style={{ width: '12.5%', backgroundColor: 'var(--ruler-moderate)' }} />
                <div style={{ width: '62.5%', backgroundColor: 'var(--ruler-normal)' }} />
                <div style={{ width: '12.5%', backgroundColor: 'var(--ruler-elevated)' }} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11px]">
                <span className="font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.jenepontoRfLabel}
                </span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  HAZ {hazR2.toFixed(4)} · WAZ {wazR2.toFixed(4)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs leading-relaxed prose-pretty" style={{ color: 'var(--ink-secondary)' }}>
                {t.pillarRegDesc}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0" style={{ color: 'var(--ink-primary)' }}>
                <span>{t.openRegressionBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>
      </motion.div>

      {/* Study Provenance Ledger */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE_OUT, delay: 0.08 }}
        className="border-y grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {studyLedger.map((item) => (
          <div key={item.unit} className="py-4 px-1 sm:px-5 first:sm:pl-1 last:sm:pr-1 flex flex-col gap-0.5" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-xl font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                {item.value}
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                {item.unit}
              </span>
            </div>
            <span className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
              {item.sub}
            </span>
          </div>
        ))}
      </motion.div>

      {/* Scope & Recognition Footer */}
      <footer
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        style={{ color: 'var(--ink-muted)' }}
      >
        <p className="leading-relaxed max-w-3xl prose-pretty">
          <strong style={{ color: 'var(--ink-secondary)' }}>{t.overviewScopeHeading}:</strong> {t.overviewScopeBody}
        </p>
        <div className="flex flex-wrap items-center gap-2 sm:whitespace-nowrap sm:shrink-0">
          <button
            type="button"
            onClick={() => onOpenEvidence('paper')}
            className="font-medium underline decoration-dotted hover:opacity-80 cursor-pointer text-left sm:text-right"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {t.footerAuthorTag}
          </button>
          <span aria-hidden="true">·</span>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium underline decoration-dotted hover:opacity-80"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <span>{t.githubShortLabel}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </section>
  );
}
