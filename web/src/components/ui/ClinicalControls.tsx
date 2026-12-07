import { useEffect, useState, type KeyboardEvent } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useI18n } from '../../lib/i18n';
import { SPRING_PILL } from '../../lib/motion';
import type { ChildMeasurements } from '../../types/research';

interface ClinicalControlsProps {
  prefix: 'class' | 'reg';
  value: ChildMeasurements;
  onChange: (next: ChildMeasurements) => void;
  onReset: () => void;
}

interface PresetItem {
  id: string;
  labelKey: 'presetNormal' | 'presetStunted' | 'presetSevere' | 'presetTall';
  values: ChildMeasurements;
}

const PRESETS: PresetItem[] = [
  { id: 'normal', labelKey: 'presetNormal', values: { gender: 0, ageMonths: 12, heightCm: 74.0, weightKg: 9.0 } },
  { id: 'stunted', labelKey: 'presetStunted', values: { gender: 1, ageMonths: 18, heightCm: 74.2, weightKg: 9.1 } },
  { id: 'severe', labelKey: 'presetSevere', values: { gender: 1, ageMonths: 20, heightCm: 72.0, weightKg: 8.1 } },
  { id: 'tall', labelKey: 'presetTall', values: { gender: 0, ageMonths: 10, heightCm: 82.0, weightKg: 11.2 } },
];

function isPresetMatch(a: ChildMeasurements, b: ChildMeasurements): boolean {
  return (
    a.gender === b.gender &&
    a.ageMonths === b.ageMonths &&
    Math.abs(a.heightCm - b.heightCm) < 0.05 &&
    Math.abs(a.weightKg - b.weightKg) < 0.05
  );
}

export function ClinicalControls({ prefix, value, onChange, onReset }: ClinicalControlsProps) {
  const { t } = useI18n();

  const [ageDraft, setAgeDraft] = useState(String(value.ageMonths));
  const [heightDraft, setHeightDraft] = useState(value.heightCm.toFixed(1));
  const [weightDraft, setWeightDraft] = useState(value.weightKg.toFixed(1));
  const [resetSpun, setResetSpun] = useState(false);

  useEffect(() => {
    setAgeDraft(String(value.ageMonths));
  }, [value.ageMonths]);

  useEffect(() => {
    setHeightDraft(value.heightCm.toFixed(1));
  }, [value.heightCm]);

  useEffect(() => {
    setWeightDraft(value.weightKg.toFixed(1));
  }, [value.weightKg]);

  const commitAge = () => {
    const parsed = Number(ageDraft);
    if (!Number.isFinite(parsed) || ageDraft.trim() === '') {
      setAgeDraft(String(value.ageMonths));
      return;
    }
    const clamped = Math.min(24, Math.max(0, Math.round(parsed)));
    setAgeDraft(String(clamped));
    if (clamped !== value.ageMonths) onChange({ ...value, ageMonths: clamped });
  };

  const commitHeight = () => {
    const parsed = Number(heightDraft);
    if (!Number.isFinite(parsed) || heightDraft.trim() === '') {
      setHeightDraft(value.heightCm.toFixed(1));
      return;
    }
    const clamped = Math.min(97.6, Math.max(42.6, Number(parsed.toFixed(1))));
    setHeightDraft(clamped.toFixed(1));
    if (clamped !== value.heightCm) onChange({ ...value, heightCm: clamped });
  };

  const commitWeight = () => {
    const parsed = Number(weightDraft);
    if (!Number.isFinite(parsed) || weightDraft.trim() === '') {
      setWeightDraft(value.weightKg.toFixed(1));
      return;
    }
    const clamped = Math.min(17.2, Math.max(1.0, Number(parsed.toFixed(1))));
    setWeightDraft(clamped.toFixed(1));
    if (clamped !== value.weightKg) onChange({ ...value, weightKg: clamped });
  };

  const handleGenderKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextGender: 0 | 1 = value.gender === 1 ? 0 : 1;
      onChange({ ...value, gender: nextGender });
      const targetId = nextGender === 1 ? `btn-gender-male-${prefix}` : `btn-gender-female-${prefix}`;
      document.getElementById(targetId)?.focus();
    }
  };

  return (
    <div className="card p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-20">
      <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
        <h2 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
          {t.controlsTitle}
        </h2>
        <button
          type="button"
          onClick={() => {
            setResetSpun((prev) => !prev);
            onReset();
          }}
          className="btn-ghost min-h-[34px] px-2.5 text-xs"
        >
          <RotateCcw
            className={`w-3.5 h-3.5 transition-transform duration-300 ${resetSpun ? '-rotate-180' : 'rotate-0'}`}
            aria-hidden="true"
          />
          <span>{t.resetInputs}</span>
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
          {t.presetsLabel}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map((preset) => {
            const active = isPresetMatch(value, preset.values);
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(preset.values)}
                className="preset-pill"
              >
                {active && (
                  <motion.span
                    layoutId={`preset-pill-${prefix}`}
                    className="spring-pill-bg"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{t[preset.labelKey]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span id={`sex-label-${prefix}`} className="text-xs font-medium" style={{ color: 'var(--ink-tertiary)' }}>
          {t.sexLabel}
        </span>
        <div
          role="radiogroup"
          aria-labelledby={`sex-label-${prefix}`}
          className="grid grid-cols-2 gap-1.5 p-1 rounded-lg border"
          style={{ backgroundColor: 'var(--well)', borderColor: 'var(--border-hairline)' }}
        >
          <button
            type="button"
            role="radio"
            id={`btn-gender-female-${prefix}`}
            aria-checked={value.gender === 0}
            tabIndex={value.gender === 0 ? 0 : -1}
            onClick={() => onChange({ ...value, gender: 0 })}
            onKeyDown={handleGenderKeyDown}
            className="seg-btn min-h-[38px]"
          >
            {value.gender === 0 && (
              <motion.span
                layoutId={`sex-pill-${prefix}`}
                className="spring-pill-bg"
                transition={SPRING_PILL}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{t.femaleLabel}</span>
          </button>
          <button
            type="button"
            role="radio"
            id={`btn-gender-male-${prefix}`}
            aria-checked={value.gender === 1}
            tabIndex={value.gender === 1 ? 0 : -1}
            onClick={() => onChange({ ...value, gender: 1 })}
            onKeyDown={handleGenderKeyDown}
            className="seg-btn min-h-[38px]"
          >
            {value.gender === 1 && (
              <motion.span
                layoutId={`sex-pill-${prefix}`}
                className="spring-pill-bg"
                transition={SPRING_PILL}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{t.maleLabel}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`input-age-${prefix}`} className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {t.ageLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={`input-age-${prefix}`}
              type="text"
              inputMode="numeric"
              value={ageDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setAgeDraft(raw);
                const parsed = Number(raw);
                if (raw.trim() !== '' && Number.isInteger(parsed) && parsed >= 0 && parsed <= 24) {
                  onChange({ ...value, ageMonths: parsed });
                }
              }}
              onBlur={commitAge}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitAge();
              }}
              className="field-input w-16 text-right font-mono-num font-semibold"
            />
            <span className="text-xs w-6" style={{ color: 'var(--ink-tertiary)' }}>
              {t.monthsUnit}
            </span>
          </div>
        </div>
        <Slider.Root
          className="radix-slider-root"
          min={0}
          max={24}
          step={1}
          value={[value.ageMonths]}
          onValueChange={([v]) => {
            if (v !== undefined) onChange({ ...value, ageMonths: v });
          }}
        >
          <Slider.Track className="radix-slider-track">
            <Slider.Range className="radix-slider-range" />
          </Slider.Track>
          <Slider.Thumb
            id={`slider-age-${prefix}`}
            className="radix-slider-thumb"
            aria-label={t.ageLabel}
            aria-valuetext={`${value.ageMonths} ${t.monthsUnit}`}
          />
        </Slider.Root>
        <div className="flex justify-between text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
          <span>0</span>
          <span>12</span>
          <span>24</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`input-height-${prefix}`} className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {t.heightLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={`input-height-${prefix}`}
              type="text"
              inputMode="decimal"
              value={heightDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setHeightDraft(raw);
                const parsed = Number(raw);
                if (raw.trim() !== '' && Number.isFinite(parsed) && parsed >= 42.6 && parsed <= 97.6) {
                  onChange({ ...value, heightCm: Number(parsed.toFixed(1)) });
                }
              }}
              onBlur={commitHeight}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitHeight();
              }}
              className="field-input w-20 text-right font-mono-num font-semibold"
            />
            <span className="text-xs w-6" style={{ color: 'var(--ink-tertiary)' }}>
              cm
            </span>
          </div>
        </div>
        <Slider.Root
          className="radix-slider-root"
          min={42.6}
          max={97.6}
          step={0.1}
          value={[value.heightCm]}
          onValueChange={([v]) => {
            if (v !== undefined) onChange({ ...value, heightCm: Number(v.toFixed(1)) });
          }}
        >
          <Slider.Track className="radix-slider-track">
            <Slider.Range className="radix-slider-range" />
          </Slider.Track>
          <Slider.Thumb
            id={`slider-height-${prefix}`}
            className="radix-slider-thumb"
            aria-label={t.heightLabel}
            aria-valuetext={`${value.heightCm.toFixed(1)} cm`}
          />
        </Slider.Root>
        <div className="flex justify-between text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
          <span>42.6</span>
          <span>70.0</span>
          <span>97.6</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`input-weight-${prefix}`} className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {t.weightLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={`input-weight-${prefix}`}
              type="text"
              inputMode="decimal"
              value={weightDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setWeightDraft(raw);
                const parsed = Number(raw);
                if (raw.trim() !== '' && Number.isFinite(parsed) && parsed >= 1.0 && parsed <= 17.2) {
                  onChange({ ...value, weightKg: Number(parsed.toFixed(1)) });
                }
              }}
              onBlur={commitWeight}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitWeight();
              }}
              className="field-input w-20 text-right font-mono-num font-semibold"
            />
            <span className="text-xs w-6" style={{ color: 'var(--ink-tertiary)' }}>
              kg
            </span>
          </div>
        </div>
        <Slider.Root
          className="radix-slider-root"
          min={1.0}
          max={17.2}
          step={0.1}
          value={[value.weightKg]}
          onValueChange={([v]) => {
            if (v !== undefined) onChange({ ...value, weightKg: Number(v.toFixed(1)) });
          }}
        >
          <Slider.Track className="radix-slider-track">
            <Slider.Range className="radix-slider-range" />
          </Slider.Track>
          <Slider.Thumb
            id={`slider-weight-${prefix}`}
            className="radix-slider-thumb"
            aria-label={t.weightLabel}
            aria-valuetext={`${value.weightKg.toFixed(1)} kg`}
          />
        </Slider.Root>
        <div className="flex justify-between text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
          <span>1.0</span>
          <span>9.0</span>
          <span>17.2</span>
        </div>
      </div>

      <div className="pt-3 border-t text-[11px] leading-relaxed" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}>
        <span className="font-semibold" style={{ color: 'var(--ink-tertiary)' }}>
          {t.cohortScopeLabel}:{' '}
        </span>
        {t.cohortScopeValue}
      </div>
    </div>
  );
}
