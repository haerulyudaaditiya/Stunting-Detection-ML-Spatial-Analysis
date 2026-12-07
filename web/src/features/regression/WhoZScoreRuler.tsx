import * as Tooltip from '@radix-ui/react-tooltip';
import { RollingMetric } from '../../components/ui/RollingMetric';
import { useI18n } from '../../lib/i18n';

interface SpreadDot {
  code: string;
  name: string;
  value: number;
}

interface WhoZScoreRulerProps {
  target: 'HAZ' | 'WAZ';
  value: number | null;
  zoneLabel?: string;
  spreadDots?: SpreadDot[];
}

const MIN_SD = -4.0;
const MAX_SD = 4.0;

function toPct(sd: number): number {
  const clamped = Math.max(MIN_SD, Math.min(MAX_SD, sd));
  return ((clamped - MIN_SD) / (MAX_SD - MIN_SD)) * 100;
}

export function WhoZScoreRuler({ target, value, zoneLabel, spreadDots = [] }: WhoZScoreRulerProps) {
  const { t } = useI18n();
  const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  const segments =
    target === 'HAZ'
      ? [
          { from: -4, to: -3, color: 'var(--ruler-severe)', label: t.zoneShortSevere },
          { from: -3, to: -2, color: 'var(--ruler-moderate)', label: t.zoneShortModerate },
          { from: -2, to: 3, color: 'var(--ruler-normal)', label: t.zoneShortNormal },
          { from: 3, to: 4, color: 'var(--ruler-elevated)', label: t.zoneShortHigh },
        ]
      : [
          { from: -4, to: -3, color: 'var(--ruler-severe)', label: t.zoneShortSevere },
          { from: -3, to: -2, color: 'var(--ruler-moderate)', label: t.zoneShortModerate },
          { from: -2, to: 1, color: 'var(--ruler-normal)', label: t.zoneShortNormal },
          { from: 1, to: 4, color: 'var(--ruler-elevated)', label: t.zoneShortHigh },
        ];

  const sortedDots = [...spreadDots].sort((a, b) => a.value - b.value);
  const dotOffsets = sortedDots.map((dot, idx) => {
    const prev = sortedDots[idx - 1];
    if (prev && Math.abs(dot.value - prev.value) < 0.16) {
      return idx % 2 === 0 ? -4 : 4;
    }
    return 0;
  });

  const needlePct = value !== null && Number.isFinite(value) ? toPct(value) : null;

  return (
    <div
      role="meter"
      aria-label={`${target} ${t.whoRulerCaption}`}
      aria-valuemin={MIN_SD}
      aria-valuemax={MAX_SD}
      aria-valuenow={value !== null && Number.isFinite(value) ? Number(value.toFixed(2)) : undefined}
      aria-valuetext={value !== null && Number.isFinite(value) ? `${value.toFixed(2)} SD` : undefined}
      className="flex flex-col gap-1.5"
    >
      {/* Inline Zone Labels */}
      <div className="flex w-full text-[10px] font-medium" style={{ color: 'var(--ink-muted)' }}>
        {segments.map((seg) => (
          <div
            key={`lbl-${seg.from}-${seg.to}`}
            style={{ width: `${((seg.to - seg.from) / (MAX_SD - MIN_SD)) * 100}%` }}
            className="truncate text-center px-0.5"
          >
            {seg.label}
          </div>
        ))}
      </div>

      {/* Floating Active Callout Pill */}
      <div className="relative h-5 mt-0.5">
        {needlePct !== null && value !== null && (
          <div
            className="absolute bottom-0 -translate-x-1/2 px-2 py-0.5 rounded-md text-[11px] font-mono-num font-semibold whitespace-nowrap border shadow-xs"
            style={{
              left: `clamp(10%, ${needlePct}%, 90%)`,
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
              transition: 'left 300ms var(--ease-out)',
            }}
          >
            <RollingMetric value={value} decimals={2} suffix=" SD" />
            {zoneLabel ? ` · ${zoneLabel}` : ''}
          </div>
        )}
      </div>

      {/* Segmented Track + Needle + Spread Dots */}
      <div className="relative h-6 flex items-center">
        <div
          className="relative w-full h-3 rounded-full overflow-hidden flex border"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--well)' }}
        >
          {segments.map((seg) => (
            <div
              key={`${seg.from}-${seg.to}`}
              style={{
                width: `${((seg.to - seg.from) / (MAX_SD - MIN_SD)) * 100}%`,
                backgroundColor: seg.color,
              }}
            />
          ))}
        </div>

        {sortedDots.map((dot, idx) => (
          <Tooltip.Root key={dot.code}>
            <Tooltip.Trigger asChild>
              <button
                type="button"
                aria-label={`${dot.name}: ${dot.value.toFixed(2)} SD`}
                className="absolute top-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border cursor-pointer"
                style={{
                  left: `${toPct(dot.value)}%`,
                  transform: `translate(-50%, calc(-50% + ${dotOffsets[idx] ?? 0}px))`,
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--ink-primary)',
                  zIndex: 2,
                  transition: 'left 300ms var(--ease-out), transform 220ms var(--ease-out)',
                }}
              />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="radix-tooltip-content font-mono-num" sideOffset={6}>
                {dot.name}: {dot.value.toFixed(2)} SD
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}

        {needlePct !== null && (
          <div
            className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-center pointer-events-none"
            style={{ left: `${needlePct}%`, zIndex: 3, transition: 'left 300ms var(--ease-out)' }}
          >
            <div className="w-0.5 h-5 rounded-full" style={{ backgroundColor: 'var(--accent-solid)' }} />
            <div
              className="w-3 h-3 rounded-full border-2 -mt-4 shadow-xs"
              style={{ backgroundColor: 'var(--accent-solid)', borderColor: 'var(--surface)' }}
            />
          </div>
        )}
      </div>

      {/* Tick Axis */}
      <div className="relative h-4 text-[10px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute -translate-x-1/2"
            style={{ left: `${toPct(tick)}%` }}
          >
            {tick > 0 ? `+${tick}` : tick}
          </span>
        ))}
      </div>
    </div>
  );
}
