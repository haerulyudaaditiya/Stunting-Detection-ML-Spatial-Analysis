import { useEffect, useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { MotionConfig, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { CommandPalette } from './components/CommandPalette';
import { EvidenceDrawer, type EvidenceTab } from './components/EvidenceDrawer';
import { AppShell } from './components/layout/AppShell';
import { ClassificationView } from './features/classification/ClassificationView';
import { ClusteringView } from './features/clustering/ClusteringView';
import { OverviewView } from './features/overview/OverviewView';
import { RegressionView } from './features/regression/RegressionView';
import { I18nProvider, useI18n } from './lib/i18n';
import { TWEEN_FAST } from './lib/motion';
import { fetchManifest } from './lib/predictor';
import { ThemeProvider, useTheme } from './lib/theme';
import type {
  ChildMeasurements,
  ClassificationCode,
  RegressionCode,
  RevisionManifest,
  SectionId,
} from './types/research';

const HASH_TO_SECTION: Record<string, SectionId> = {
  '#overview': 'home',
  '#home': 'home',
  '#clustering': 'clustering',
  '#classification': 'classification',
  '#regression': 'regression',
};

const SECTION_TO_HASH: Record<SectionId, string> = {
  home: '#overview',
  clustering: '#clustering',
  classification: '#classification',
  regression: '#regression',
};

function readSectionFromHash(): SectionId {
  if (typeof window === 'undefined') return 'home';
  return HASH_TO_SECTION[window.location.hash.toLowerCase()] ?? 'home';
}

export const DEFAULT_MEASUREMENTS: ChildMeasurements = {
  gender: 0,
  ageMonths: 12,
  heightCm: 74.0,
  weightKg: 9.0,
};

function DashboardApp() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState<SectionId>(readSectionFromHash);
  const [manifest, setManifest] = useState<RevisionManifest | null>(null);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab>('paper');
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [measurements, setMeasurements] = useState<ChildMeasurements>(DEFAULT_MEASUREMENTS);
  const [selectedProvince, setSelectedProvince] = useState<string>('Aceh');
  const [classModel, setClassModel] = useState<ClassificationCode>('rf');
  const [regModel, setRegModel] = useState<RegressionCode>('rf');

  useEffect(() => {
    fetchManifest()
      .then(setManifest)
      .catch(() => {
        // Handled per-view if offline
      });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(readSectionFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (section: SectionId) => {
    setActiveSection(section);
    const nextHash = SECTION_TO_HASH[section];
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const openEvidence = (tab: EvidenceTab = 'paper') => {
    setEvidenceTab(tab);
    setEvidenceOpen(true);
  };

  const handleResetInputs = () => {
    const previous = { ...measurements };
    setMeasurements(DEFAULT_MEASUREMENTS);
    toast(t.toastInputsReset, {
      action: {
        label: t.toastUndo,
        onClick: () => setMeasurements(previous),
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Tooltip.Provider delayDuration={220} skipDelayDuration={0}>
        <AppShell
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenEvidence={() => openEvidence('paper')}
          onOpenCommand={() => setCmdkOpen(true)}
        >
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TWEEN_FAST}
          >
            {activeSection === 'home' && (
              <OverviewView
                manifest={manifest}
                onNavigate={handleNavigate}
                onOpenEvidence={(tab = 'models') => openEvidence(tab)}
              />
            )}
            {activeSection === 'clustering' && (
              <ClusteringView
                manifest={manifest}
                selectedProvince={selectedProvince}
                onSelectProvince={setSelectedProvince}
              />
            )}
            {activeSection === 'classification' && (
              <ClassificationView
                manifest={manifest}
                modelCode={classModel}
                onChangeModel={setClassModel}
                inputs={measurements}
                onChangeInputs={setMeasurements}
                onResetInputs={handleResetInputs}
              />
            )}
            {activeSection === 'regression' && (
              <RegressionView
                manifest={manifest}
                modelCode={regModel}
                onChangeModel={setRegModel}
                inputs={measurements}
                onChangeInputs={setMeasurements}
                onResetInputs={handleResetInputs}
              />
            )}
          </motion.div>

          <EvidenceDrawer
            open={evidenceOpen}
            activeTab={evidenceTab}
            onTabChange={setEvidenceTab}
            onClose={() => setEvidenceOpen(false)}
            manifest={manifest}
          />

          <CommandPalette
            open={cmdkOpen}
            onClose={() => setCmdkOpen(false)}
            onNavigate={handleNavigate}
            onJumpProvince={(prov) => {
              setSelectedProvince(prov);
              handleNavigate('clustering');
            }}
            onSelectClassModel={(code) => {
              setClassModel(code);
              handleNavigate('classification');
            }}
            onSelectRegModel={(code) => {
              setRegModel(code);
              handleNavigate('regression');
            }}
            onApplyPreset={(vals, label) => {
              setMeasurements(vals);
              if (activeSection !== 'classification' && activeSection !== 'regression') {
                handleNavigate('classification');
              }
              toast.success(`${t.toastPresetApplied}: ${label}`);
            }}
            onOpenEvidence={(tab) => openEvidence(tab)}
          />
        </AppShell>

        <Toaster
          position="bottom-right"
          theme={theme}
          toastOptions={{
            style: {
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
            },
          }}
        />
      </Tooltip.Provider>
    </MotionConfig>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <DashboardApp />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
