import { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Download, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { RollingMetric } from '../../components/ui/RollingMetric';
import { useI18n } from '../../lib/i18n';
import { SPRING_PILL, TWEEN_FAST } from '../../lib/motion';
import { useTheme } from '../../lib/theme';
import { loadRegionalBundle, type RegionalBundle } from '../../lib/regionalData';
import type { ClusterAlgorithmKey, MapMetricKey, ProvinceRecord, RevisionManifest } from '../../types/research';
import { ArchipelagoMap } from './ArchipelagoMap';

interface ClusteringViewProps {
  manifest: RevisionManifest | null;
  selectedProvince: string;
  onSelectProvince: (province: string) => void;
}

type SortKey = 'Provinsi' | 'Stunting_2019' | 'KEK_Ibu_Hamil' | 'Imunisasi_Dasar_Lengkap' | 'BBLR' | 'group';
type ViewMode = 'map' | 'charts' | 'table';

function medianOf(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return 0;
  return sorted.length % 2 === 0 ? ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2 : (sorted[mid] ?? 0);
}

interface DotMedianTrackProps {
  value: number;
  min: number;
  max: number;
  median: number;
  medianLabel: string;
  accentColor: string;
}

function DotMedianTrack({ value, min, max, median, medianLabel, accentColor }: DotMedianTrackProps) {
  const span = max - min || 1;
  const valPct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
  const medPct = Math.max(0, Math.min(100, ((median - min) / span) * 100));

  return (
    <div className="flex flex-col gap-1 mt-1">
      <div className="relative h-4 flex items-center">
        <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: 'var(--well-hover)' }} />
        {/* National median vertical tick */}
        <div
          className="absolute top-0.5 bottom-0.5 w-0.5 -translate-x-1/2 rounded-full"
          style={{
            left: `${medPct}%`,
            backgroundColor: 'var(--ink-tertiary)',
            transition: 'left 340ms var(--ease-out)',
          }}
          title={`${medianLabel}: ${median.toFixed(1)}%`}
        />
        {/* Province value dot */}
        <div
          className="absolute top-1/2 w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 border-2"
          style={{
            left: `${valPct}%`,
            backgroundColor: accentColor,
            borderColor: 'var(--surface)',
            transition: 'left 340ms var(--ease-out), background-color 220ms ease',
          }}
        />
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
        <span>{min.toFixed(1)}%</span>
        <span>
          {medianLabel} {median.toFixed(1)}%
        </span>
        <span>{max.toFixed(1)}%</span>
      </div>
    </div>
  );
}

function downloadProvincesCsv(provinces: ProvinceRecord[], algorithm: ClusterAlgorithmKey) {
  const header = ['Province', 'Stunting_2019_Pct', 'KEK_Pct', 'Immunization_Pct', 'BBLR_Pct', 'Cluster_Group'];
  const rows = provinces.map((p) => [
    `"${p.Provinsi.replace(/"/g, '""')}"`,
    p.Stunting_2019.toFixed(2),
    (p.KEK_Ibu_Hamil * 100).toFixed(2),
    (p.Imunisasi_Dasar_Lengkap * 100).toFixed(2),
    (p.BBLR * 100).toFixed(2),
    String(p[algorithm] + 1),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `indonesia_34_provinces_${algorithm.toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ClusteringView({
  manifest,
  selectedProvince,
  onSelectProvince: setSelectedProvince,
}: ClusteringViewProps) {
  const { lang, t } = useI18n();
  const { theme } = useTheme();
  const [bundle, setBundle] = useState<RegionalBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [metric, setMetric] = useState<MapMetricKey>('cluster');
  const [algorithm, setAlgorithm] = useState<ClusterAlgorithmKey>('Klaster_HC');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | '1' | '2'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('Provinsi');
  const [sortAsc, setSortAsc] = useState(true);

  const loadData = () => {
    setLoadError(null);
    loadRegionalBundle()
      .then((data) => {
        setBundle(data);
        if (data.provinces.length > 0 && !data.provinces.some((p) => p.Provinsi === selectedProvince)) {
          setSelectedProvince(data.provinces[0]!.Provinsi);
        }
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : t.errorRegional);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentProvince = useMemo(() => {
    if (!bundle) return null;
    return bundle.provinces.find((p) => p.Provinsi === selectedProvince) ?? bundle.provinces[0] ?? null;
  }, [bundle, selectedProvince]);

  const nationalStats = useMemo(() => {
    if (!bundle || bundle.provinces.length === 0) return null;
    const calc = (arr: number[]) => ({
      min: Math.min(...arr),
      max: Math.max(...arr),
      median: medianOf(arr),
    });
    return {
      stunting: calc(bundle.provinces.map((p) => p.Stunting_2019)),
      kek: calc(bundle.provinces.map((p) => p.KEK_Ibu_Hamil * 100)),
      immunization: calc(bundle.provinces.map((p) => p.Imunisasi_Dasar_Lengkap * 100)),
      bblr: calc(bundle.provinces.map((p) => p.BBLR * 100)),
    };
  }, [bundle]);

  const filteredProvinces = useMemo(() => {
    if (!bundle) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = bundle.provinces.filter((p) => {
      const matchesName = !q || p.Provinsi.toLowerCase().includes(q);
      const groupNum = String(p[algorithm] + 1);
      const matchesGroup = groupFilter === 'all' || groupNum === groupFilter;
      return matchesName && matchesGroup;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'Provinsi') {
        cmp = a.Provinsi.localeCompare(b.Provinsi);
      } else if (sortKey === 'group') {
        cmp = a[algorithm] - b[algorithm];
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [bundle, searchQuery, groupFilter, algorithm, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'Provinsi');
    }
  };

  const activeProfiles = bundle?.clusterMetrics[algorithm] ?? [];
  const algorithmMetrics = manifest?.regional.algorithm_metrics ?? [];

  if (loadError) {
    return (
      <section id="section-clustering" className="card p-6 flex flex-col gap-3">
        <p className="text-sm font-medium" style={{ color: 'var(--status-severe)' }}>
          {t.errorRegional}: {loadError}
        </p>
        <button type="button" onClick={loadData} className="btn-primary self-start text-xs">
          {t.retry}
        </button>
      </section>
    );
  }

  if (!bundle || !currentProvince || !nationalStats) {
    return (
      <section id="section-clustering" className="flex flex-col gap-6">
        <div className="skeleton h-10 w-72" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="skeleton h-96 lg:col-span-8" />
          <div className="skeleton h-96 lg:col-span-4" />
        </div>
      </section>
    );
  }

  const silBarColor = theme === 'dark' ? '#2DD4BF' : '#0F766E';
  const dbiBarColor = theme === 'dark' ? '#FB923C' : '#C2410C';

  const layerOptions: Array<{ key: MapMetricKey; label: string }> = [
    { key: 'cluster', label: t.metricClusterShort },
    { key: 'Stunting_2019', label: t.metricStuntingShort },
    { key: 'KEK_Ibu_Hamil', label: t.metricKekShort },
    { key: 'Imunisasi_Dasar_Lengkap', label: t.metricImmunizationShort },
    { key: 'BBLR', label: t.metricBblrShort },
  ];

  const indicatorRows = [
    {
      id: 'prov-stunting-val',
      label: t.metricStunting,
      val: currentProvince.Stunting_2019,
      cov: currentProvince.coverage.Stunting_2019,
      stats: nationalStats.stunting,
      color: currentProvince.Stunting_2019 <= nationalStats.stunting.median ? 'var(--status-normal)' : 'var(--status-stunted)',
    },
    {
      id: 'prov-kek-val',
      label: t.metricKek,
      val: currentProvince.KEK_Ibu_Hamil * 100,
      cov: currentProvince.coverage.KEK,
      stats: nationalStats.kek,
      color: currentProvince.KEK_Ibu_Hamil * 100 <= nationalStats.kek.median ? 'var(--status-normal)' : 'var(--status-stunted)',
    },
    {
      id: 'prov-imunisasi-val',
      label: t.metricImmunization,
      val: currentProvince.Imunisasi_Dasar_Lengkap * 100,
      cov: currentProvince.coverage.Immunization,
      stats: nationalStats.immunization,
      color:
        currentProvince.Imunisasi_Dasar_Lengkap * 100 >= nationalStats.immunization.median
          ? 'var(--status-normal)'
          : 'var(--status-stunted)',
    },
    {
      id: 'prov-bblr-val',
      label: t.metricBblr,
      val: currentProvince.BBLR * 100,
      cov: currentProvince.coverage.BBLR,
      stats: nationalStats.bblr,
      color: currentProvince.BBLR * 100 <= nationalStats.bblr.median ? 'var(--status-normal)' : 'var(--status-stunted)',
    },
  ];

  const stuntingDelta = currentProvince.Stunting_2019 - nationalStats.stunting.median;
  const activeAlgName =
    algorithm === 'Klaster_HC' ? 'Hierarchical' : algorithm === 'Klaster_GMM' ? 'GMM' : 'K-Means';

  return (
    <section id="section-clustering" className="flex flex-col gap-6">
      {/* Header + Mode Switcher + Export CSV */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-[28px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {t.clusteringTitle}
          </h1>
          <p className="text-xs sm:text-sm max-w-2xl prose-pretty" style={{ color: 'var(--ink-secondary)' }}>
            {t.clusteringDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Regional view mode" className="segmented-rail">
            {(
              [
                { id: 'map' as ViewMode, label: t.viewModeMap },
                { id: 'charts' as ViewMode, label: t.viewModeCharts },
                { id: 'table' as ViewMode, label: t.viewModeTable },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`clustering-tab-${tab.id}`}
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className="seg-btn"
                >
                  {active && (
                    <motion.span
                      layoutId="clustering-view-pill"
                      className="spring-pill-bg"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              downloadProvincesCsv(bundle.provinces, algorithm);
              toast.success(t.toastCsvExported);
            }}
            className="btn-secondary min-h-[42px] px-3 text-xs"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.exportCsvBtn}</span>
          </button>
        </div>
      </header>

      {/* MODE 1: Interactive 34-Province Vector Map + Province Profile with Dot-vs-Median Tracks */}
      {viewMode === 'map' && (
        <motion.div
          key="mode-map"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TWEEN_FAST}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="card p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* 5-Layer Spring Pill Switcher */}
                <div role="group" aria-label={t.mapMetricLabel} className="segmented-rail flex-wrap">
                  {layerOptions.map((opt) => {
                    const active = metric === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMetric(opt.key)}
                        className="seg-btn min-h-[32px] px-2.5"
                      >
                        {active && (
                          <motion.span
                            layoutId="map-layer-pill"
                            className="spring-pill-bg"
                            transition={SPRING_PILL}
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="sm:w-[216px] shrink-0">
                  <label htmlFor="map-cluster-selector" className="sr-only">
                    {t.mapAlgorithmLabel}
                  </label>
                  <select
                    id="map-cluster-selector"
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value as ClusterAlgorithmKey)}
                    className="field-select text-xs"
                  >
                    <option value="Klaster_HC">{t.algHc}</option>
                    <option value="Klaster_GMM">{t.algGmm}</option>
                    <option value="Klaster_KMeans">{t.algKmeans}</option>
                  </select>
                </div>
              </div>

              <ArchipelagoMap
                geoJson={bundle.geoJson}
                provinces={bundle.provinces}
                activeProfiles={activeProfiles}
                selectedProvince={selectedProvince}
                metric={metric}
                algorithm={algorithm}
                onSelectProvince={setSelectedProvince}
              />
            </div>

            {/* Interactive 3-Algorithm Quality Strip */}
            {algorithmMetrics.length > 0 && (
              <div
                className="card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x overflow-hidden"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {(
                  [
                    { key: 'Klaster_HC' as ClusterAlgorithmKey, alg: 'Hierarchical' },
                    { key: 'Klaster_GMM' as ClusterAlgorithmKey, alg: 'GMM' },
                    { key: 'Klaster_KMeans' as ClusterAlgorithmKey, alg: 'K-Means' },
                  ] as const
                ).map(({ key, alg }) => {
                  const row = algorithmMetrics.find((m) => m.Algorithm === alg);
                  const active = algorithm === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAlgorithm(key)}
                      className="pressable p-4 text-left flex flex-col gap-1.5 cursor-pointer transition-colors duration-150"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        backgroundColor: active ? 'var(--well)' : 'transparent',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                          {alg}
                        </span>
                        {active && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                            {t.activeBadge}
                          </span>
                        )}
                      </div>
                      {row && (
                        <div className="flex items-center gap-3 text-[11px] font-mono-num" style={{ color: 'var(--ink-secondary)' }}>
                          <span>Sil. {row.Silhouette.toFixed(4)}</span>
                          <span style={{ color: 'var(--ink-muted)' }}>DBI {row.DBI.toFixed(4)}</span>
                          <span style={{ color: 'var(--ink-muted)' }}>CHI {row.CHI.toFixed(1)}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="card p-5 sm:p-6 lg:col-span-4 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="province-selector" className="text-xs font-semibold" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.inspectorTitle}
                </label>
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-mono-num font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {t.groupPrefix} {currentProvince[algorithm] + 1}
                </span>
              </div>
              <select
                id="province-selector"
                value={currentProvince.Provinsi}
                onChange={(e) => setSelectedProvince(e.target.value)}
                className="field-select font-semibold"
              >
                {bundle.provinces.map((p) => (
                  <option key={p.Provinsi} value={p.Provinsi}>
                    {p.Provinsi}
                  </option>
                ))}
              </select>
              <p className="text-xs leading-snug" style={{ color: 'var(--ink-tertiary)' }}>
                <RollingMetric
                  value={stuntingDelta}
                  decimals={1}
                  suffix="%"
                  showSign
                  className="font-mono-num font-semibold"
                  style={{
                    color: stuntingDelta > 0 ? 'var(--status-stunted)' : 'var(--status-normal)',
                    transition: 'color 220ms ease',
                  }}
                />{' '}
                {stuntingDelta >= 0 ? t.aboveMedianShort : t.belowMedianShort} · {t.groupPrefix}{' '}
                {currentProvince[algorithm] + 1} ({activeAlgName})
              </p>
            </div>

            {/* Dot-vs-National-Median Indicator Tracks */}
            <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {indicatorRows.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-0.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                      {item.label}
                    </span>
                    <RollingMetric
                      id={item.id}
                      value={item.val}
                      decimals={2}
                      suffix="%"
                      className="font-mono-num text-base font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    />
                  </div>
                  <DotMedianTrack
                    value={item.val}
                    min={item.stats.min}
                    max={item.stats.max}
                    median={item.stats.median}
                    medianLabel={t.nationalMedianLabel}
                    accentColor={item.color}
                  />
                  <span className="text-[10px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    {item.cov.observed_districts}/{item.cov.total_districts} {t.observedDistricts}
                  </span>
                </div>
              ))}
            </div>

            {/* Compact 3-Algorithm Cluster Strip */}
            <div className="pt-3 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border-hairline)' }}>
              <h2 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                {t.clusterAssignments}
              </h2>
              <div
                className="grid grid-cols-3 divide-x border rounded-xl overflow-hidden"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface)' }}
              >
                {[
                  { key: 'Klaster_HC' as ClusterAlgorithmKey, label: 'Hierarchical', numId: 'hc-cluster-num', val: currentProvince.Klaster_HC + 1 },
                  { key: 'Klaster_GMM' as ClusterAlgorithmKey, label: 'GMM', numId: 'gmm-cluster-num', val: currentProvince.Klaster_GMM + 1 },
                  { key: 'Klaster_KMeans' as ClusterAlgorithmKey, label: 'K-Means', numId: 'kmeans-cluster-num', val: currentProvince.Klaster_KMeans + 1 },
                ].map((c) => {
                  const isAct = algorithm === c.key;
                  return (
                    <button
                      key={c.numId}
                      type="button"
                      aria-pressed={isAct}
                      onClick={() => setAlgorithm(c.key)}
                      className="relative pressable p-2.5 text-center flex flex-col gap-0.5 cursor-pointer"
                      style={{
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      {isAct && (
                        <motion.span
                          layoutId="sidebar-alg-pill"
                          className="absolute inset-0 z-0"
                          style={{ backgroundColor: 'var(--well)' }}
                          transition={SPRING_PILL}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 text-[10px] font-medium" style={{ color: 'var(--ink-tertiary)' }}>
                        {c.label}
                      </span>
                      <span
                        className="relative z-10 text-xs font-semibold transition-colors duration-150"
                        style={{ color: isAct ? 'var(--accent)' : 'var(--ink-primary)' }}
                      >
                        {t.groupPrefix}{' '}
                        <span id={c.numId} className="font-mono-num">
                          {c.val}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </motion.div>
      )}

      {/* MODE 2: Clustering Quality Charts & Cluster Profiles */}
      {viewMode === 'charts' && (
        <motion.div
          key="mode-charts"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TWEEN_FAST}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="card p-5 sm:p-6 lg:col-span-6 flex flex-col gap-5">
            <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
              {t.algorithmQualityTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {t.silhouetteLabel}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--accent)' }}>
                    ↑ {t.higherBetter}
                  </span>
                </div>
                <div className="h-[175px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={algorithmMetrics} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
                      <XAxis dataKey="Algorithm" tick={{ fill: 'var(--ink-tertiary)', fontSize: 11 }} />
                      <YAxis domain={[0, 0.5]} tick={{ fill: 'var(--ink-tertiary)', fontSize: 11 }} />
                      <Tooltip
                        cursor={{ fill: 'var(--well)' }}
                        contentStyle={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: 8,
                          color: 'var(--ink-primary)',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="Silhouette" fill={silBarColor} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {t.dbiLabel}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--status-stunted)' }}>
                    ↓ {t.lowerBetter}
                  </span>
                </div>
                <div className="h-[175px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={algorithmMetrics} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
                      <XAxis dataKey="Algorithm" tick={{ fill: 'var(--ink-tertiary)', fontSize: 11 }} />
                      <YAxis domain={[0, 1.5]} tick={{ fill: 'var(--ink-tertiary)', fontSize: 11 }} />
                      <Tooltip
                        cursor={{ fill: 'var(--well)' }}
                        contentStyle={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: 8,
                          color: 'var(--ink-primary)',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="DBI" fill={dbiBarColor} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x border rounded-lg text-xs" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--well)' }}>
              {algorithmMetrics.map((m) => (
                <div key={m.Algorithm} className="p-3 flex flex-col gap-0.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {m.Algorithm}
                  </span>
                  <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    CHI {m.CHI.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 sm:p-6 lg:col-span-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {t.clusterProfilesTitle}
              </h2>
              <select
                aria-label={t.mapAlgorithmLabel}
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as ClusterAlgorithmKey)}
                className="field-select w-auto text-xs"
              >
                <option value="Klaster_HC">{t.algHc}</option>
                <option value="Klaster_GMM">{t.algGmm}</option>
                <option value="Klaster_KMeans">{t.algKmeans}</option>
              </select>
            </div>
            <div
              id="cluster-profile-grid"
              className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x border rounded-xl flex-1"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--well)' }}
            >
              {activeProfiles.map((prof) => (
                <div key={prof.id} className="p-4 flex flex-col justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                        {prof.title[lang]}
                      </span>
                      <span className="text-xs font-mono-num font-semibold" style={{ color: 'var(--accent)' }}>
                        <RollingMetric value={prof.province_count} decimals={0} /> prov.
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {prof.desc[lang]}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2.5 border-t text-xs font-mono-num" style={{ borderColor: 'var(--border-hairline)' }}>
                    <div>
                      <span style={{ color: 'var(--ink-muted)' }}>Stunting </span>
                      <RollingMetric value={prof.indicator_means_pct.Stunting_2019} decimals={2} suffix="%" className="font-semibold" />
                    </div>
                    <div>
                      <span style={{ color: 'var(--ink-muted)' }}>KEK </span>
                      <RollingMetric value={prof.indicator_means_pct.KEK} decimals={2} suffix="%" className="font-semibold" />
                    </div>
                    <div>
                      <span style={{ color: 'var(--ink-muted)' }}>Imun. </span>
                      <RollingMetric value={prof.indicator_means_pct.Immunization} decimals={2} suffix="%" className="font-semibold" />
                    </div>
                    <div>
                      <span style={{ color: 'var(--ink-muted)' }}>BBLR </span>
                      <RollingMetric value={prof.indicator_means_pct.BBLR} decimals={2} suffix="%" className="font-semibold" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* MODE 3: 34-Province Sortable & Filterable Dataset Table */}
      {viewMode === 'table' && (
        <motion.div
          key="mode-table"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TWEEN_FAST}
          className="card p-5 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
              {t.tableTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchProvincePlaceholder}
                  aria-label={t.searchProvincePlaceholder}
                  className="field-input min-h-[38px] pl-9 pr-3"
                />
              </div>
              <select
                aria-label={t.filterAllClusters}
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as 'all' | '1' | '2')}
                className="field-select w-auto min-h-[38px] text-xs"
              >
                <option value="all">{t.filterAllClusters}</option>
                <option value="1">{t.groupPrefix} 1</option>
                <option value="2">{t.groupPrefix} 2</option>
              </select>
            </div>
          </div>

          <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="province-table-caption">
            <table>
              <caption id="province-table-caption" className="sr-only">
                {t.tableCaption}
              </caption>
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                  {(
                    [
                      { key: 'Provinsi' as SortKey, label: t.colProvince },
                      { key: 'Stunting_2019' as SortKey, label: t.colStunting },
                      { key: 'KEK_Ibu_Hamil' as SortKey, label: t.colKek },
                      { key: 'Imunisasi_Dasar_Lengkap' as SortKey, label: t.colImmunization },
                      { key: 'BBLR' as SortKey, label: t.colBblr },
                      { key: 'group' as SortKey, label: t.colGroup },
                    ] as const
                  ).map((col) => {
                    const active = sortKey === col.key;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={active ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                        className="px-3.5 py-2.5 border-b"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className="inline-flex items-center gap-1 font-semibold hover:opacity-80 cursor-pointer"
                        >
                          <span>{col.label}</span>
                          {active && (
                            <ArrowUp
                              className={`w-3 h-3 transition-transform duration-150 ${sortAsc ? 'rotate-0' : 'rotate-180'}`}
                            />
                          )}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {filteredProvinces.length === 0 ? (
                  <tr className="empty-row">
                    <td colSpan={6} className="px-4 py-6 text-center text-xs" style={{ color: 'var(--ink-tertiary)' }}>
                      {t.noProvincesFound}
                    </td>
                  </tr>
                ) : (
                  filteredProvinces.map((p) => {
                    const isSel = p.Provinsi === selectedProvince;
                    return (
                      <tr
                        key={p.Provinsi}
                        onClick={() => {
                          setSelectedProvince(p.Provinsi);
                          setViewMode('map');
                        }}
                        className={`cursor-pointer ${isSel ? 'row-selected' : ''}`}
                      >
                        <th
                          scope="row"
                          className="px-3.5 py-2.5 text-xs font-semibold text-left border-b"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}
                        >
                          <button
                            type="button"
                            aria-pressed={isSel}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProvince(p.Provinsi);
                              setViewMode('map');
                            }}
                            className="text-left font-semibold cursor-pointer hover:underline"
                          >
                            {p.Provinsi}
                          </button>
                        </th>
                        <td
                          data-label={t.colStunting}
                          className="px-3.5 py-2.5 text-xs font-mono-num border-b whitespace-nowrap"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                        >
                          {p.Stunting_2019.toFixed(2)}%
                        </td>
                        <td
                          data-label={t.colKek}
                          className="px-3.5 py-2.5 text-xs font-mono-num border-b whitespace-nowrap"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                        >
                          {(p.KEK_Ibu_Hamil * 100).toFixed(2)}%
                        </td>
                        <td
                          data-label={t.colImmunization}
                          className="px-3.5 py-2.5 text-xs font-mono-num border-b whitespace-nowrap"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                        >
                          {(p.Imunisasi_Dasar_Lengkap * 100).toFixed(2)}%
                        </td>
                        <td
                          data-label={t.colBblr}
                          className="px-3.5 py-2.5 text-xs font-mono-num border-b whitespace-nowrap"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                        >
                          {(p.BBLR * 100).toFixed(2)}%
                        </td>
                        <td
                          data-label={t.colGroup}
                          className="px-3.5 py-2.5 text-xs font-mono-num font-semibold border-b whitespace-nowrap"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent)' }}
                        >
                          {t.groupPrefix} {p[algorithm] + 1}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </section>
  );
}
