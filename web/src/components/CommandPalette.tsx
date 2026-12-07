import { useEffect, useRef } from 'react';
import { Command } from 'cmdk';
import {
  Activity,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { GITHUB_REPO_URL, useI18n } from '../lib/i18n';
import { MODEL_DISPLAY_NAMES } from '../lib/predictor';
import { useTheme } from '../lib/theme';
import type { ChildMeasurements, ClassificationCode, RegressionCode, SectionId } from '../types/research';
import type { EvidenceTab } from './EvidenceDrawer';

const ALL_34_PROVINCES = [
  'Aceh',
  'Bali',
  'Bangka Belitung',
  'Banten',
  'Bengkulu',
  'DI Yogyakarta',
  'DKI Jakarta',
  'Gorontalo',
  'Jambi',
  'Jawa Barat',
  'Jawa Tengah',
  'Jawa Timur',
  'Kalimantan Barat',
  'Kalimantan Selatan',
  'Kalimantan Tengah',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Kepulauan Riau',
  'Lampung',
  'Maluku',
  'Maluku Utara',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Papua',
  'Papua Barat',
  'Riau',
  'Sulawesi Barat',
  'Sulawesi Selatan',
  'Sulawesi Tengah',
  'Sulawesi Tenggara',
  'Sulawesi Utara',
  'Sumatera Barat',
  'Sumatera Selatan',
  'Sumatera Utara',
] as const;

const CLASS_MODELS: ClassificationCode[] = ['rf', 'et', 'xgb', 'lgbm', 'cb'];
const REG_MODELS: RegressionCode[] = ['rf', 'cb', 'lgbm', 'xgb', 'ridge', 'linear'];

const BIBTEX_CITATION = `@inproceedings{aditiya2026interpretable,
  author    = {Aditiya, Haerul Yuda and Komarudin, Oman and Rohana, Tatang and Dewi, Sinta Maria and Listio, Syntia Widyayuningtias Putri and Khusaeri, Ahmad and Zonyfar, Candra},
  title     = {Interpretable Machine Learning for Child Stunting Assessment},
  booktitle = {Proceedings of the 2026 International Conference on Data Engineering and Enterprise System (ICDEES)},
  year      = {2026},
  note      = {Best Paper Award, In Press}
}`;

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: SectionId) => void;
  onJumpProvince: (province: string) => void;
  onSelectClassModel: (code: ClassificationCode) => void;
  onSelectRegModel: (code: RegressionCode) => void;
  onApplyPreset: (values: ChildMeasurements, label: string) => void;
  onOpenEvidence: (tab: EvidenceTab) => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onJumpProvince,
  onSelectClassModel,
  onSelectRegModel,
  onApplyPreset,
  onOpenEvidence,
}: CommandPaletteProps) {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 10);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback when closedby="any" is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const runAndClose = (fn: () => void) => {
    dialogRef.current?.close();
    fn();
  };

  const handleCopyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX_CITATION);
      toast.success(t.toastBibtexCopied);
    } catch {
      toast.error(t.toastCopyFailed);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="command-palette-dialog"
      aria-label={t.cmdPlaceholder}
      onClose={onClose}
      className="cmdk-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <Command label={t.cmdPlaceholder} className="cmdk-root">
        <div className="cmdk-input-wrap">
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
          <Command.Input
            ref={inputRef}
            id="command-palette-input"
            placeholder={t.cmdPlaceholder}
            className="cmdk-input"
          />
          <kbd className="cmdk-kbd">ESC</kbd>
        </div>

        <Command.List className="cmdk-list">
          <Command.Empty className="cmdk-empty">{t.cmdNoResults}</Command.Empty>

          <Command.Group heading={t.cmdGroupModules} className="cmdk-group">
            <Command.Item className="cmdk-item" value={`overview ${t.navOverview}`} onSelect={() => runAndClose(() => onNavigate('home'))}>
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.navOverview}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value={`regional map clustering ${t.navClustering}`} onSelect={() => runAndClose(() => onNavigate('clustering'))}>
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.navClustering}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value={`classification ${t.navClassification}`} onSelect={() => runAndClose(() => onNavigate('classification'))}>
              <Activity className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.navClassification}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value={`regression haz waz ${t.navRegression}`} onSelect={() => runAndClose(() => onNavigate('regression'))}>
              <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.navRegression}</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading={t.cmdGroupProvinces} className="cmdk-group">
            {ALL_34_PROVINCES.map((prov) => (
              <Command.Item
                key={prov}
                className="cmdk-item"
                value={`province ${prov}`}
                onSelect={() => runAndClose(() => onJumpProvince(prov))}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>{prov}</span>
                <span className="ml-auto text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {t.navClustering}
                </span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading={t.cmdGroupModels} className="cmdk-group">
            {CLASS_MODELS.map((code) => (
              <Command.Item
                key={`class-${code}`}
                className="cmdk-item"
                value={`classifier ${MODEL_DISPLAY_NAMES[code]} ${code}`}
                onSelect={() => runAndClose(() => onSelectClassModel(code))}
              >
                <Activity className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{MODEL_DISPLAY_NAMES[code]}</span>
                <span className="ml-auto text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {t.navClassification}
                </span>
              </Command.Item>
            ))}
            {REG_MODELS.map((code) => (
              <Command.Item
                key={`reg-${code}`}
                className="cmdk-item"
                value={`regressor haz waz ${MODEL_DISPLAY_NAMES[code]} ${code}`}
                onSelect={() => runAndClose(() => onSelectRegModel(code))}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{MODEL_DISPLAY_NAMES[code]}</span>
                <span className="ml-auto text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {t.navRegression}
                </span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading={t.cmdGroupPresets} className="cmdk-group">
            {(
              [
                { label: t.presetNormal, values: { gender: 0 as const, ageMonths: 12, heightCm: 74.0, weightKg: 9.0 } },
                { label: t.presetStunted, values: { gender: 1 as const, ageMonths: 18, heightCm: 74.2, weightKg: 9.1 } },
                { label: t.presetSevere, values: { gender: 1 as const, ageMonths: 20, heightCm: 72.0, weightKg: 8.1 } },
                { label: t.presetTall, values: { gender: 0 as const, ageMonths: 10, heightCm: 82.0, weightKg: 11.2 } },
              ] as const
            ).map((preset) => (
              <Command.Item
                key={preset.label}
                className="cmdk-item"
                value={`preset ${preset.label}`}
                onSelect={() => runAndClose(() => onApplyPreset(preset.values, preset.label))}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{preset.label}</span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading={t.cmdGroupActions} className="cmdk-group">
            <Command.Item className="cmdk-item" value="paper authors conference acknowledgment" onSelect={() => runAndClose(() => onOpenEvidence('paper'))}>
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.drawerTabPaper}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value="model cards 17 artifacts sha256" onSelect={() => runAndClose(() => onOpenEvidence('models'))}>
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.drawerTabModels}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value="copy bibtex citation" onSelect={() => runAndClose(() => void handleCopyBibtex())}>
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.copyBibtex}</span>
            </Command.Item>
            <Command.Item
              className="cmdk-item"
              value="github repository source code open"
              onSelect={() => runAndClose(() => window.open(GITHUB_REPO_URL, '_blank', 'noopener,noreferrer'))}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.githubRepoLabel}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value="toggle theme light dark mode" onSelect={() => runAndClose(() => toggleTheme())}>
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              <span>{theme === 'dark' ? t.themeToLight : t.themeToDark}</span>
            </Command.Item>
            <Command.Item className="cmdk-item" value="switch language english indonesian bahasa" onSelect={() => runAndClose(() => setLang(lang === 'en' ? 'id' : 'en'))}>
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'en' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}</span>
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </dialog>
  );
}
