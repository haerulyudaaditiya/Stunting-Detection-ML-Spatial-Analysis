import { useEffect, useRef, useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { GITHUB_REPO_URL, useI18n } from '../lib/i18n';
import { SPRING_PILL, TWEEN_FAST } from '../lib/motion';
import type { RevisionManifest } from '../types/research';

export type EvidenceTab = 'paper' | 'models';

interface EvidenceDrawerProps {
  open: boolean;
  activeTab: EvidenceTab;
  onTabChange: (tab: EvidenceTab) => void;
  onClose: () => void;
  manifest: RevisionManifest | null;
}

interface AuthorEntry {
  name: string;
  affiliation: string;
}

const AUTHORS: AuthorEntry[] = [
  {
    name: 'Haerul Yuda Aditiya',
    affiliation: 'Faculty of Computer Science, Universitas Buana Perjuangan Karawang, Indonesia',
  },
  {
    name: 'Oman Komarudin',
    affiliation: 'Faculty of Computer Science, Universitas Singaperbangsa Karawang, Indonesia',
  },
  {
    name: 'Tatang Rohana',
    affiliation: 'Faculty of Computer Science, Universitas Buana Perjuangan Karawang, Indonesia',
  },
  {
    name: 'Sinta Maria Dewi',
    affiliation: 'Faculty of Education, Universitas Buana Perjuangan Karawang, Indonesia',
  },
  {
    name: 'Syntia Widyayuningtias Putri Listio',
    affiliation: 'Faculty of Science and Technology, Universitas Bhinneka Nusantara, Malang, Indonesia',
  },
  {
    name: 'Ahmad Khusaeri',
    affiliation: 'Faculty of Computer Science, Universitas Singaperbangsa Karawang, Indonesia',
  },
  {
    name: 'Candra Zonyfar',
    affiliation:
      'Department of Computer Science and Engineering, Sun Moon University, South Korea; Faculty of Computer Science, Universitas Buana Perjuangan Karawang, Indonesia',
  },
];

const BIBTEX_CITATION = `@inproceedings{aditiya2026interpretable,
  author    = {Aditiya, Haerul Yuda and Komarudin, Oman and Rohana, Tatang and Dewi, Sinta Maria and Listio, Syntia Widyayuningtias Putri and Khusaeri, Ahmad and Zonyfar, Candra},
  title     = {Interpretable Machine Learning for Child Stunting Assessment},
  booktitle = {Proceedings of the 2026 International Conference on Data Engineering and Enterprise System (ICDEES)},
  year      = {2026},
  note      = {Best Paper Award, In Press}
}`;

export function EvidenceDrawer({ open, activeTab, onTabChange, onClose, manifest }: EvidenceDrawerProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
      closeBtnRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [activeTab]);

  // Light-dismiss fallback when closedby="any" is unsupported (e.g. Safari)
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
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleCopyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX_CITATION);
      setCopied(true);
      toast.success(t.toastBibtexCopied);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(t.toastCopyFailed);
    }
  };

  const artifacts = manifest ? Object.values(manifest.artifacts) : [];

  return (
    <dialog
      ref={dialogRef}
      id="evidence-drawer"
      aria-labelledby="evidence-dialog-title"
      onClose={onClose}
      className="evidence-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header
        className="flex flex-col gap-3 px-6 py-4 border-b shrink-0"
        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface)' }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="evidence-dialog-title" className="text-base font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
              {t.evidenceTitle}
            </h2>
            <p className="text-xs font-mono-num mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {t.paperTag}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.evidenceClose}
            className="icon-btn"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div role="tablist" aria-label={t.evidenceTitle} className="segmented-rail self-start">
          <button
            type="button"
            role="tab"
            id="drawer-tab-paper"
            aria-selected={activeTab === 'paper'}
            onClick={() => onTabChange('paper')}
            className="seg-btn"
          >
            {activeTab === 'paper' && (
              <motion.span
                layoutId="drawer-tab-pill"
                className="spring-pill-bg"
                transition={SPRING_PILL}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{t.drawerTabPaper}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="drawer-tab-models"
            aria-selected={activeTab === 'models'}
            onClick={() => onTabChange('models')}
            className="seg-btn"
          >
            {activeTab === 'models' && (
              <motion.span
                layoutId="drawer-tab-pill"
                className="spring-pill-bg"
                transition={SPRING_PILL}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{t.drawerTabModels}</span>
          </button>
        </div>
      </header>

      <div ref={bodyRef} className="flex-1 overflow-y-auto p-6" style={{ overscrollBehavior: 'contain' }}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TWEEN_FAST}
          className="flex flex-col gap-6"
        >
        {activeTab === 'paper' ? (
          <>
            {/* Conference & Recognition */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.paperConferenceHeading}
                </h3>
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {t.bestPaperLabel}
                </span>
              </div>
              <div
                className="rounded-xl border divide-y text-xs"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--well)' }}
              >
                <div className="p-3.5 flex flex-col gap-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.paperTitleLabel}
                  </span>
                  <span className="text-sm font-semibold leading-snug" style={{ color: 'var(--ink-primary)' }}>
                    Interpretable Machine Learning for Child Stunting Assessment
                  </span>
                </div>
                <div className="p-3.5 flex flex-col gap-1" style={{ borderColor: 'var(--border-hairline)' }}>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.paperVenueLabel}
                  </span>
                  <span className="leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    The 2026 International Conference on Data Engineering and Enterprise System (ICDEES), IEEE Conference
                  </span>
                  <span className="text-[11px] font-mono-num" style={{ color: 'var(--ink-muted)' }}>
                    IEEE Computer Society · IEEE Indonesia Section · BINUS University · Oct 28-29, 2026
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.paperStatusLabel}
                  </span>
                  <span className="font-mono-num font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {t.paperStatusValue}
                  </span>
                </div>
                <div className="p-3.5 flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'var(--border-hairline)' }}>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.paperRepoLabel}
                  </span>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono-num font-medium hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>haerulyudaaditiya/Stunting-Detection-ML-Spatial-Analysis</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            {/* Authors (Name + Affiliation Only) */}
            <section className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                {t.paperAuthorsHeading} ({AUTHORS.length})
              </h3>
              <ol
                className="rounded-xl border divide-y"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--surface)' }}
              >
                {AUTHORS.map((author, idx) => (
                  <li
                    key={author.name}
                    className="px-4 py-3 flex items-baseline gap-3"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <span className="font-mono-num text-[11px] w-4 shrink-0" style={{ color: 'var(--ink-muted)' }}>
                      {idx + 1}.
                    </span>
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                        {author.name}
                      </span>
                      <span className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                        {author.affiliation}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Acknowledgment */}
            <section className="flex flex-col gap-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                {t.paperAckHeading}
              </h3>
              <p
                className="card-recessed p-4 text-xs leading-relaxed prose-pretty"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {t.paperAckBody}
              </p>
            </section>

            {/* BibTeX Citation */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                  {t.paperCitationHeading}
                </h3>
                <button
                  type="button"
                  onClick={() => void handleCopyBibtex()}
                  className="btn-secondary min-h-[34px] px-2.5 text-[11px]"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.copiedBibtex}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.copyBibtex}</span>
                    </>
                  )}
                </button>
              </div>
              <pre
                tabIndex={0}
                aria-label={t.paperCitationHeading}
                className="card-recessed p-3.5 text-[11px] font-mono-num overflow-x-auto leading-relaxed m-0"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <code>{BIBTEX_CITATION}</code>
              </pre>
            </section>
          </>
        ) : manifest ? (
          <>
            <div
              className="rounded-xl border divide-y"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--well)' }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="p-3.5">
                  <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.evidenceVersion}
                  </div>
                  <div className="text-sm font-mono-num font-semibold mt-1" style={{ color: 'var(--ink-primary)' }}>
                    {manifest.version} ({manifest.model_directory})
                  </div>
                </div>
                <div className="p-3.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {t.evidenceParityHash}
                  </div>
                  <div className="text-xs font-mono-num mt-1 break-all" style={{ color: 'var(--ink-secondary)' }}>
                    {manifest.parity_sha256.slice(0, 24)}...
                  </div>
                </div>
              </div>
              <div className="p-3.5" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {t.evidenceBasis}
                </div>
                <div className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {manifest.selection_basis}
                </div>
              </div>
            </div>

            <section className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                {t.evidenceLimitationsTitle}
              </h3>
              <ul className="card-recessed p-4 flex flex-col gap-2 text-xs leading-relaxed list-disc pl-8" style={{ color: 'var(--ink-secondary)' }}>
                {t.limitationBullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                {t.evidenceArtifactsTitle}
              </h3>
              <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="evidence-artifacts-caption">
                <table>
                  <caption id="evidence-artifacts-caption" className="sr-only">
                    {t.evidenceArtifactsTitle}
                  </caption>
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-tertiary)' }}>
                      <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                        {t.modelColumn}
                      </th>
                      <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                        {t.colTask}
                      </th>
                      <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                        {t.colBrowserPath}
                      </th>
                      <th scope="col" className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                        {t.colSha256}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {artifacts.map((art) => (
                      <tr key={`${art.task}-${art.code}`} className="text-xs">
                        <th
                          scope="row"
                          className="px-3 py-2.5 font-semibold border-b text-left"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-primary)' }}
                        >
                          {art.model}
                        </th>
                        <td
                          data-label={t.colTask}
                          className="px-3 py-2.5 border-b font-mono-num"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
                        >
                          {art.task}
                        </td>
                        <td
                          data-label={t.colBrowserPath}
                          className="px-3 py-2.5 border-b font-mono-num text-[11px]"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-tertiary)' }}
                        >
                          {art.browser_path}
                        </td>
                        <td
                          data-label={t.colSha256}
                          className="px-3 py-2.5 border-b font-mono-num text-[11px]"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}
                        >
                          <Tooltip.Root>
                            <Tooltip.Trigger asChild>
                              <button
                                type="button"
                                className="font-mono-num text-[11px] underline decoration-dotted cursor-help text-left"
                                style={{ color: 'var(--ink-muted)' }}
                              >
                                {art.source_sha256.slice(0, 12)}...
                              </button>
                            </Tooltip.Trigger>
                            <Tooltip.Portal>
                              <Tooltip.Content className="radix-tooltip-content font-mono-num" sideOffset={4}>
                                {art.source_sha256}
                              </Tooltip.Content>
                            </Tooltip.Portal>
                          </Tooltip.Root>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="skeleton h-20 w-full" />
            <div className="skeleton h-48 w-full" />
          </div>
        )}
        </motion.div>
      </div>
    </dialog>
  );
}
