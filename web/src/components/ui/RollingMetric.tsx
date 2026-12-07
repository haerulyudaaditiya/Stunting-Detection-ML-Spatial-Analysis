import NumberFlow from '@number-flow/react';

interface RollingMetricProps {
  id?: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  showSign?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const DIGIT_TIMING = {
  duration: 380,
  easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
};

const OPACITY_TIMING = {
  duration: 200,
  easing: 'ease-out',
};

export function RollingMetric({
  id,
  value,
  decimals = 2,
  prefix = '',
  suffix = '',
  showSign = false,
  className = '',
  style,
}: RollingMetricProps) {
  const signPrefix = showSign && value > 0 ? '+' : '';
  const formatted = `${signPrefix}${prefix}${value.toFixed(decimals)}${suffix}`;

  return (
    <span id={id} className={className} style={style}>
      <span className="sr-only">{formatted}</span>
      <NumberFlow
        value={value}
        locales="en-US"
        format={{
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: false,
          signDisplay: showSign ? 'exceptZero' : 'auto',
        }}
        prefix={prefix}
        suffix={suffix}
        transformTiming={DIGIT_TIMING}
        spinTiming={DIGIT_TIMING}
        opacityTiming={OPACITY_TIMING}
        aria-hidden="true"
      />
    </span>
  );
}
