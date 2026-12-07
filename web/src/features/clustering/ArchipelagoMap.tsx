import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RollingMetric } from '../../components/ui/RollingMetric';
import { useI18n } from '../../lib/i18n';
import { TWEEN_FAST } from '../../lib/motion';
import { useTheme } from '../../lib/theme';
import { matchProvinceFromGeoJson } from '../../lib/regionalData';
import type {
  ClusterAlgorithmKey,
  ClusterProfile,
  IndonesiaGeoJson,
  MapMetricKey,
  ProvinceRecord,
} from '../../types/research';

interface ArchipelagoMapProps {
  geoJson: IndonesiaGeoJson;
  provinces: ProvinceRecord[];
  activeProfiles: ClusterProfile[];
  selectedProvince: string;
  metric: MapMetricKey;
  algorithm: ClusterAlgorithmKey;
  onSelectProvince: (provinceName: string) => void;
}

const VIEW_W = 1000;
const VIEW_H = 440;

// ColorBrewer 2.0 inspired cartographic palettes
const CLUSTER_LIGHT = ['#0F766E', '#C2410C'] as const;
const CLUSTER_DARK = ['#14B8A6', '#EA580C'] as const;
const BURDEN_LIGHT = ['#FEF0D9', '#FDCC8A', '#FC8D59', '#E34A33', '#B30000'] as const;
const BURDEN_DARK = ['#3B180B', '#6E260E', '#B43E14', '#E55B24', '#FB923C'] as const;
const IMMUN_LIGHT = ['#E6F5F3', '#A7DFD7', '#56BFB3', '#1D968A', '#0D5E57'] as const;
const IMMUN_DARK = ['#112529', '#13444A', '#136D6F', '#189B96', '#4FD1C5'] as const;

function getMetricPercentValue(p: ProvinceRecord, metric: MapMetricKey): number {
  if (metric === 'Stunting_2019') return p.Stunting_2019;
  if (metric === 'KEK_Ibu_Hamil') return p.KEK_Ibu_Hamil * 100;
  if (metric === 'Imunisasi_Dasar_Lengkap') return p.Imunisasi_Dasar_Lengkap * 100;
  if (metric === 'BBLR') return p.BBLR * 100;
  return 0;
}

export function ArchipelagoMap({
  geoJson,
  provinces,
  activeProfiles,
  selectedProvince,
  metric,
  algorithm,
  onSelectProvince,
}: ArchipelagoMapProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoomedProvince, setZoomedProvince] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const prevSelectedRef = useRef<string | null>(null);

  const [hovered, setHovered] = useState<{
    province: ProvinceRecord;
    x: number;
    y: number;
  } | null>(null);

  const metricRange = useMemo(() => {
    if (metric === 'cluster') return { min: 0, max: 1 };
    const vals = provinces.map((p) => getMetricPercentValue(p, metric));
    return { min: Math.min(...vals), max: Math.max(...vals) };
  }, [provinces, metric]);

  const { projectedPaths, equatorY } = useMemo(() => {
    const projection = geoMercator().fitExtent(
      [
        [20, 24],
        [VIEW_W - 20, VIEW_H - 24],
      ],
      geoJson as unknown as GeoPermissibleObjects
    );
    const pathGen = geoPath(projection);
    const eqPt = projection([118, 0]);
    const paths = geoJson.features.map((feat, idx) => {
      const rawName = String(feat.properties.name ?? feat.properties.Propinsi ?? '');
      const prov = matchProvinceFromGeoJson(rawName, provinces);
      const d = pathGen(feat as unknown as GeoPermissibleObjects) ?? '';
      const bounds = pathGen.bounds(feat as unknown as GeoPermissibleObjects);
      const centroid = pathGen.centroid(feat as unknown as GeoPermissibleObjects);
      const x0 = bounds?.[0]?.[0];
      const y0 = bounds?.[0]?.[1];
      const x1 = bounds?.[1]?.[0];
      const y1 = bounds?.[1]?.[1];
      const validBounds =
        Number.isFinite(x0) && Number.isFinite(y0) && Number.isFinite(x1) && Number.isFinite(y1);
      const bw = validBounds ? Math.max(12, x1 - x0) : 120;
      const bh = validBounds ? Math.max(12, y1 - y0) : 80;
      const cx = validBounds
        ? (x0 + x1) / 2
        : Array.isArray(centroid) && Number.isFinite(centroid[0])
          ? centroid[0]
          : VIEW_W / 2;
      const cy = validBounds
        ? (y0 + y1) / 2
        : Array.isArray(centroid) && Number.isFinite(centroid[1])
          ? centroid[1]
          : VIEW_H / 2;
      const focusZoom = Math.max(
        1.85,
        Math.min(4.2, Number(Math.min((VIEW_W * 0.48) / bw, (VIEW_H * 0.56) / bh).toFixed(2)))
      );
      return {
        key: feat.properties.prov_id ?? `${rawName}-${idx}`,
        rawName,
        province: prov,
        d,
        focusCenter: [cx, cy] as [number, number],
        focusZoom,
      };
    });
    return { projectedPaths: paths, equatorY: eqPt ? eqPt[1] : VIEW_H * 0.36 };
  }, [geoJson, provinces]);

  const getFill = (prov: ProvinceRecord | undefined): string => {
    if (!prov) return theme === 'dark' ? '#1E242E' : '#E4E4E7';
    if (metric === 'cluster') {
      const idx = prov[algorithm] ?? 0;
      const ramp = theme === 'dark' ? CLUSTER_DARK : CLUSTER_LIGHT;
      return ramp[idx % ramp.length] ?? ramp[0];
    }
    const val = getMetricPercentValue(prov, metric);
    const span = metricRange.max - metricRange.min || 1;
    const norm = Math.max(0, Math.min(0.9999, (val - metricRange.min) / span));
    const bucket = Math.floor(norm * 5);
    const ramp =
      metric === 'Imunisasi_Dasar_Lengkap'
        ? theme === 'dark'
          ? IMMUN_DARK
          : IMMUN_LIGHT
        : theme === 'dark'
          ? BURDEN_DARK
          : BURDEN_LIGHT;
    return ramp[bucket] ?? ramp[0];
  };

  const clampPan = useCallback((x: number, y: number, z: number) => {
    if (z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * VIEW_W) / 2;
    const maxY = ((z - 1) * VIEW_H) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(4.5, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      if (next <= 1.01) setZoomedProvince(null);
      return next;
    });
  };

  const handleReset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setZoomedProvince(null);
  }, []);

  const focusOnItem = useCallback(
    (item: { province?: ProvinceRecord; focusCenter: [number, number]; focusZoom: number }) => {
      const targetZoom = item.focusZoom;
      const dx = (VIEW_W / 2 - item.focusCenter[0]) * targetZoom;
      const dy = (VIEW_H / 2 - item.focusCenter[1]) * targetZoom;
      setZoom(targetZoom);
      setPan(clampPan(dx, dy, targetZoom));
      setZoomedProvince(item.province?.Provinsi ?? null);
    },
    [clampPan]
  );

  // Sync external province selection (dropdown, table click, or Cmd+K) into smooth map auto-zoom
  useEffect(() => {
    if (prevSelectedRef.current === null) {
      prevSelectedRef.current = selectedProvince;
      return;
    }
    if (prevSelectedRef.current === selectedProvince) return;
    prevSelectedRef.current = selectedProvince;
    if (zoomedProvince === selectedProvince) return;
    const match = projectedPaths.find((item) => item.province?.Provinsi === selectedProvince);
    if (match) {
      focusOnItem(match);
    }
  }, [selectedProvince, zoomedProvince, projectedPaths, focusOnItem]);

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    dragOrigin.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y, moved: false };
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragOrigin.current) {
      const dx = e.clientX - dragOrigin.current.x;
      const dy = e.clientY - dragOrigin.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragOrigin.current.moved = true;
      }
      const rect = containerRef.current?.getBoundingClientRect();
      const scaleX = rect ? VIEW_W / rect.width : 1;
      const scaleY = rect ? VIEW_H / rect.height : 1;
      setPan(
        clampPan(
          dragOrigin.current.panX + dx * scaleX,
          dragOrigin.current.panY + dy * scaleY,
          zoom
        )
      );
    }
  };

  const handlePointerUp = () => {
    dragOrigin.current = null;
    setDragging(false);
  };

  const updateHoverPos = (prov: ProvinceRecord, e: PointerEvent<SVGPathElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHovered({ province: prov, x, y });
  };

  const handlePathKeyDown = (
    item: { province?: ProvinceRecord; focusCenter: [number, number]; focusZoom: number },
    e: KeyboardEvent<SVGPathElement>
  ) => {
    const prov = item.province;
    if (!prov) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (prov.Provinsi === selectedProvince && zoomedProvince === prov.Provinsi && zoom > 1.05) {
        handleReset();
      } else {
        prevSelectedRef.current = prov.Provinsi;
        onSelectProvince(prov.Provinsi);
        focusOnItem(item);
      }
    } else if (e.key === 'Escape' && zoom > 1.05) {
      e.preventDefault();
      handleReset();
    }
  };

  const clusterColors = theme === 'dark' ? CLUSTER_DARK : CLUSTER_LIGHT;
  const sortedByStunting = [...activeProfiles].sort(
    (a, b) => a.indicator_means_pct.Stunting_2019 - b.indicator_means_pct.Stunting_2019
  );
  const lowerId = sortedByStunting[0]?.id;

  const seqRamp =
    metric === 'Imunisasi_Dasar_Lengkap'
      ? theme === 'dark'
        ? IMMUN_DARK
        : IMMUN_LIGHT
      : theme === 'dark'
        ? BURDEN_DARK
        : BURDEN_LIGHT;

  // Render selected province last so its crisp highlight border sits on top of neighbors
  const orderedPaths = useMemo(() => {
    return [...projectedPaths].sort((a, b) => {
      const aSel = a.province?.Provinsi === selectedProvince ? 1 : 0;
      const bSel = b.province?.Provinsi === selectedProvince ? 1 : 0;
      return aSel - bSel;
    });
  }, [projectedPaths, selectedProvince]);

  const containerWidth = containerRef.current?.clientWidth ?? 700;
  const tooltipLeft = hovered ? Math.max(12, Math.min(containerWidth - 190, hovered.x + 14)) : 0;
  const tooltipTop = hovered ? Math.max(12, hovered.y - 54) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={containerRef}
        id="spatial-map"
        data-zoomed={zoom > 1.01 ? 'true' : 'false'}
        className="relative w-full aspect-[1000/460] min-h-[260px] sm:min-h-[360px] rounded-xl overflow-hidden border select-none"
        style={{
          background: 'var(--map-ocean-bg)',
          borderColor: 'var(--border-hairline)',
          cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default',
        }}
        onPointerLeave={() => {
          setHovered(null);
          handlePointerUp();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && zoom > 1.05) {
            e.preventDefault();
            handleReset();
          }
        }}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-full block"
          role="group"
          aria-label={t.mapTitle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onClick={(e) => {
            if (e.target === e.currentTarget && zoom > 1.05 && !dragOrigin.current?.moved) {
              handleReset();
            }
          }}
        >
          <defs>
            <filter id="selected-prov-lift" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="2.6"
                floodColor={theme === 'dark' ? '#000000' : '#0F172A'}
                floodOpacity={theme === 'dark' ? '0.65' : '0.28'}
              />
            </filter>
          </defs>
          <g
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: `${VIEW_W / 2}px ${VIEW_H / 2}px`,
              transition: dragging ? 'none' : 'transform 460ms var(--ease-out)',
            }}
          >
            {/* Subtle 0 deg Equator cartographic reference line */}
            <line
              x1={12}
              y1={equatorY}
              x2={VIEW_W - 12}
              y2={equatorY}
              stroke={theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}
              strokeWidth={0.85}
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={VIEW_W - 18}
              y={equatorY - 6}
              textAnchor="end"
              fontSize="10"
              fontWeight="500"
              fill={theme === 'dark' ? 'rgba(255,255,255,0.34)' : 'rgba(15,23,42,0.36)'}
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              0° EQ
            </text>

            {orderedPaths.map((item) => {
              const prov = item.province;
              const isSelected = prov?.Provinsi === selectedProvince;
              const isHovered = prov && hovered?.province.Provinsi === prov.Provinsi;
              const fill = getFill(prov);
              const stroke = isSelected
                ? '#FFFFFF'
                : isHovered
                  ? theme === 'dark'
                    ? '#E4E4E7'
                    : '#334155'
                  : theme === 'dark'
                    ? 'rgba(9, 9, 11, 0.72)'
                    : 'rgba(255, 255, 255, 0.92)';

              return (
                <path
                  key={item.key}
                  d={item.d}
                  data-province={prov?.Provinsi ?? item.rawName}
                  className="province-path"
                  fill={fill}
                  fillOpacity={isSelected ? 1 : isHovered ? 0.96 : 0.88}
                  stroke={stroke}
                  strokeWidth={isSelected ? 1.9 : isHovered ? 1.25 : 0.65}
                  strokeLinejoin="round"
                  filter={isSelected ? 'url(#selected-prov-lift)' : undefined}
                  tabIndex={prov ? 0 : -1}
                  role={prov ? 'button' : undefined}
                  aria-label={
                    prov
                      ? `${prov.Provinsi}: ${
                          metric === 'cluster'
                            ? `${t.groupPrefix} ${prov[algorithm] + 1}`
                            : `${getMetricPercentValue(prov, metric).toFixed(2)}%`
                        }`
                      : undefined
                  }
                  aria-pressed={prov ? isSelected : undefined}
                  onPointerEnter={(e) => prov && updateHoverPos(prov, e)}
                  onPointerMove={(e) => prov && updateHoverPos(prov, e)}
                  onPointerLeave={() => setHovered(null)}
                  onClick={() => {
                    if (dragOrigin.current?.moved || !prov) return;
                    if (prov.Provinsi === selectedProvince && zoomedProvince === prov.Provinsi && zoom > 1.05) {
                      handleReset();
                    } else {
                      prevSelectedRef.current = prov.Provinsi;
                      onSelectProvince(prov.Provinsi);
                      focusOnItem(item);
                    }
                  }}
                  onKeyDown={(e) => handlePathKeyDown(item, e)}
                />
              );
            })}
          </g>
        </svg>

        {/* Floating Zoom & Reset Controls */}
        <div className="map-float-chrome absolute top-3 right-3 z-10 rounded-lg p-1 flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => handleZoomStep(0.6)}
            disabled={zoom >= 4.5}
            aria-label={t.zoomIn}
            className="pressable w-8 h-8 inline-flex items-center justify-center rounded-md text-[var(--ink-primary)] hover:bg-[var(--well)] disabled:opacity-35 cursor-pointer transition-colors duration-150"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(-0.6)}
            disabled={zoom <= 1}
            aria-label={t.zoomOut}
            className="pressable w-8 h-8 inline-flex items-center justify-center rounded-md text-[var(--ink-primary)] hover:bg-[var(--well)] disabled:opacity-35 cursor-pointer transition-colors duration-150"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--border-hairline)' }} aria-hidden="true" />
          <button
            type="button"
            id="reset-map"
            onClick={handleReset}
            aria-label={t.resetMap}
            className="pressable h-8 px-2.5 inline-flex items-center gap-1 rounded-md text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--well)] cursor-pointer transition-colors duration-150"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">{t.resetMap}</span>
          </button>
        </div>

        {/* Floating Focused Province Badge (Bottom-Left) */}
        <AnimatePresence>
          {zoom > 1.05 && (
            <motion.div
              key="map-focus-badge"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={TWEEN_FAST}
              className="map-float-chrome absolute bottom-3 left-3 z-10 rounded-lg px-2.5 py-1.5 flex items-center gap-2 text-[11px]"
            >
              <span className="font-semibold truncate max-w-[160px]" style={{ color: 'var(--ink-primary)' }}>
                {zoomedProvince ?? selectedProvince}
              </span>
              <RollingMetric
                value={zoom}
                decimals={1}
                suffix="x"
                className="font-mono-num font-semibold"
                style={{ color: 'var(--accent)' }}
              />
              <button
                type="button"
                onClick={handleReset}
                aria-label={t.resetMap}
                className="pressable w-6 h-6 inline-flex items-center justify-center rounded text-[var(--ink-tertiary)] hover:bg-[var(--well)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors duration-150"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Pointer Tooltip */}
        {hovered && (
          <div
            className="map-float-chrome pointer-events-none absolute z-20 rounded-lg px-3 py-2 min-w-[168px]"
            style={{ left: tooltipLeft, top: tooltipTop }}
          >
            <div className="text-xs font-semibold leading-tight" style={{ color: 'var(--ink-primary)' }}>
              {hovered.province.Provinsi}
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 text-[11px] font-mono-num">
              <span style={{ color: 'var(--ink-tertiary)' }}>
                {metric === 'cluster'
                  ? `${t.groupPrefix} ${hovered.province[algorithm] + 1}`
                  : `${getMetricPercentValue(hovered.province, metric).toFixed(2)}%`}
              </span>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Stunting {hovered.province.Stunting_2019.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1 text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              {zoomedProvince === hovered.province.Provinsi && zoom > 1.05
                ? t.clickResetZoomHint
                : t.clickZoomHint}
            </div>
          </div>
        )}
      </div>

      {/* Non-overlapping Legend & 34/34 Local Geometry Disclosure */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-0.5">
        {metric === 'cluster' ? (
          <div className="flex flex-wrap items-center gap-4">
            {activeProfiles.map((prof, idx) => {
              const burdenText =
                lowerId !== undefined
                  ? prof.id === lowerId
                    ? t.lowerBurdenLabel
                    : t.higherBurdenLabel
                  : '';
              return (
                <span key={prof.id} className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--ink-secondary)' }}>
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block"
                    style={{ backgroundColor: clusterColors[idx % clusterColors.length] }}
                  />
                  <span>
                    {t.groupPrefix} {prof.id + 1}
                    {burdenText ? ` · ${burdenText}` : ''}{' '}
                    <span className="font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                      ({prof.province_count})
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <RollingMetric
              value={metricRange.min}
              decimals={1}
              suffix="%"
              className="font-mono-num text-[11px]"
              style={{ color: 'var(--ink-tertiary)' }}
            />
            <div className="flex items-center gap-0.5">
              {seqRamp.map((color) => (
                <span key={color} className="w-5 h-2.5 first:rounded-l last:rounded-r transition-colors duration-200" style={{ backgroundColor: color }} />
              ))}
            </div>
            <RollingMetric
              value={metricRange.max}
              decimals={1}
              suffix="%"
              className="font-mono-num text-[11px]"
              style={{ color: 'var(--ink-tertiary)' }}
            />
          </div>
        )}

        <span id="map-coverage-note" className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          {t.mapCoverageDisclosure}
        </span>
      </div>
    </div>
  );
}
