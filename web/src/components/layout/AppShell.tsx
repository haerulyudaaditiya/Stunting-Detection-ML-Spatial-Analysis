import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ExternalLink, FileText, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GITHUB_REPO_URL, useI18n } from '../../lib/i18n';
import { SPRING_PILL, TWEEN_FAST } from '../../lib/motion';
import { useTheme } from '../../lib/theme';
import type { SectionId } from '../../types/research';

interface AppShellProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onOpenEvidence: () => void;
  onOpenCommand: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  onOpenEvidence,
  onOpenCommand,
  children,
}: AppShellProps) {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const navItems: Array<{ id: SectionId; target: string; label: string }> = [
    { id: 'home', target: 'section-home', label: t.navOverview },
    { id: 'clustering', target: 'section-clustering', label: t.navClustering },
    { id: 'classification', target: 'section-classification', label: t.navClassification },
    { id: 'regression', target: 'section-regression', label: t.navRegression },
  ];

  useEffect(() => {
    if (headerRef.current) headerRef.current.inert = mobileMenuOpen;
    if (mainRef.current) mainRef.current.inert = mobileMenuOpen;
    if (!mobileMenuOpen && wasOpenRef.current) {
      toggleBtnRef.current?.focus();
    }
    wasOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleSelectNav = (id: SectionId) => {
    onNavigate(id);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="app-shell-canvas min-h-[100dvh] flex flex-col">
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      {/* Sticky Top Bar */}
      <header ref={headerRef} className="app-topbar">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-3">
          {/* Mobile menu button + Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              ref={toggleBtnRef}
              id="mobile-menu-toggle"
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-drawer"
              aria-label={t.openMenu}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden icon-btn shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('home')}
              className="pressable inline-flex items-baseline gap-2.5 min-w-0 cursor-pointer text-left"
            >
              <span
                className="text-[15px] font-semibold tracking-[-0.025em] truncate"
                style={{ color: 'var(--ink-primary)' }}
              >
                {t.appTitle}
              </span>
              <span className="hidden xl:inline text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                {t.appSubtitle}
              </span>
            </button>
          </div>

          {/* Desktop Segmented Navigation */}
          <nav
            id="site-navigation"
            aria-label="Research Modules"
            className="hidden lg:inline-flex segmented-rail"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-target={item.target}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectNav(item.id)}
                  className="top-nav-pill nav-item-btn"
                >
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-active-pill"
                      className="spring-pill-bg"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Command Search + Paper & Evidence + Language + Theme */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="btn-open-command"
              onClick={onOpenCommand}
              title={t.cmdPlaceholder}
              className="hidden md:inline-flex btn-ghost min-h-[36px] px-2.5 text-xs border gap-2"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface)' }}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only xl:not-sr-only">{t.cmdTriggerLabel}</span>
              <kbd className="cmdk-kbd" aria-hidden="true">⌘K</kbd>
            </button>

            <button
              type="button"
              id="btn-open-evidence"
              onClick={onOpenEvidence}
              className="hidden sm:inline-flex btn-ghost min-h-[36px] px-2.5 text-xs border"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.evidenceButton}</span>
            </button>

            <div
              role="group"
              aria-label={t.langLabel}
              className="hidden sm:inline-flex p-0.5 rounded-lg border"
              style={{ backgroundColor: 'var(--well)', borderColor: 'var(--border-hairline)' }}
            >
              <button
                type="button"
                id="btn-lang-en"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={`relative pressable min-w-[34px] min-h-[32px] rounded-md text-[11px] font-semibold cursor-pointer transition-colors duration-150 ${
                  lang === 'en' ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-tertiary)]'
                }`}
              >
                {lang === 'en' && (
                  <motion.span
                    layoutId="lang-switch-pill"
                    className="spring-pill-bg"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">EN</span>
              </button>
              <button
                type="button"
                id="btn-lang-id"
                aria-pressed={lang === 'id'}
                onClick={() => setLang('id')}
                className={`relative pressable min-w-[34px] min-h-[32px] rounded-md text-[11px] font-semibold cursor-pointer transition-colors duration-150 ${
                  lang === 'id' ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-tertiary)]'
                }`}
              >
                {lang === 'id' && (
                  <motion.span
                    layoutId="lang-switch-pill"
                    className="spring-pill-bg"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">ID</span>
              </button>
            </div>

            <button
              id="btn-lang-mobile"
              type="button"
              onClick={() => setLang(lang === 'en' ? 'id' : 'en')}
              aria-label={`${t.langLabel}: ${lang.toUpperCase()}`}
              className="sm:hidden icon-btn px-2 text-xs font-semibold"
            >
              {lang.toUpperCase()}
            </button>

            <a
              id="link-github-repo"
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.githubRepoLabel}
              title={t.githubShortLabel}
              className="hidden sm:inline-flex icon-btn"
            >
              <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
            </a>

            <button
              type="button"
              id="btn-theme-toggle"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                toggleTheme({
                  x: rect.left + rect.width / 2,
                  y: rect.top + rect.height / 2,
                });
              }}
              aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
              className="icon-btn overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -28, opacity: 0, scale: 0.8 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 28, opacity: 0, scale: 0.8 }}
                  transition={TWEEN_FAST}
                  className="inline-flex items-center justify-center"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TWEEN_FAST}
            className="lg:hidden fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(9, 9, 11, 0.48)' }}
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        id="mobile-drawer"
        aria-label="Mobile Navigation"
        className={`lg:hidden fixed top-0 left-0 z-50 h-[100dvh] w-[280px] flex flex-col justify-between border-r transition-transform duration-250 ${
          mobileMenuOpen ? 'translate-x-0 visible' : '-translate-x-full invisible'
        }`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-hairline)',
          transitionTimingFunction: 'var(--ease-drawer)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold tracking-[-0.025em] truncate" style={{ color: 'var(--ink-primary)' }}>
                {t.appTitle}
              </div>
              <div className="text-[11px] font-medium truncate mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {t.paperTag}
              </div>
            </div>
            {mobileMenuOpen && (
              <button
                ref={closeBtnRef}
                id="mobile-menu-close"
                type="button"
                aria-label={t.closeMenu}
                onClick={() => setMobileMenuOpen(false)}
                className="icon-btn shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <nav aria-label="Mobile Research Modules" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-target={item.target}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectNav(item.id)}
                  className="mobile-nav-btn nav-item-btn"
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t flex flex-col gap-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenCommand();
            }}
            className="btn-ghost w-full justify-center text-xs border"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{t.cmdTriggerLabel} (⌘K)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenEvidence();
            }}
            className="btn-secondary w-full justify-center text-xs"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>{t.evidenceButton}</span>
          </button>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="btn-ghost w-full justify-center text-xs border"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>{t.githubRepoLabel}</span>
          </a>
        </div>
      </aside>

      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="flex-1 min-w-0 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-9"
      >
        {children}
      </main>
    </div>
  );
}
