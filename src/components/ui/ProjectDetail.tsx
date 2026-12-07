import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUp, Award, ExternalLink, Layers, Terminal, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAudio } from '../../hooks/useAudio';
import { useScreenShake } from '../../hooks/useScreenShake';
import type { Project } from '../../types/project';
import { prefersReducedMotion } from '../../utils/gsapDefaults';

const ACCENT = {
  cyan: {
    border: 'border-electric-cyan',
    borderSoft: 'border-electric-cyan/35',
    shadow: 'bg-electric-cyan',
    text: 'text-electric-cyan',
    badge: 'bg-electric-cyan text-midnight',
    tint: 'bg-electric-cyan/10',
  },
  yellow: {
    border: 'border-alert-yellow',
    borderSoft: 'border-alert-yellow/35',
    shadow: 'bg-alert-yellow',
    text: 'text-alert-yellow',
    badge: 'bg-alert-yellow text-midnight',
    tint: 'bg-alert-yellow/10',
  },
  red: {
    border: 'border-blood-red',
    borderSoft: 'border-blood-red/40',
    shadow: 'bg-blood-red',
    text: 'text-blood-red',
    badge: 'bg-blood-red text-stark-white',
    tint: 'bg-blood-red/10',
  },
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;

interface ProjectDetailProps {
  project: Project | null;
  projects?: Project[];
  onSelect?: (project: Project) => void;
  onClose: () => void;
}

/**
 * PROJECT DETAIL — P3R Tactical Dossier overlay.
 *
 * Rendered into `document.body` via `createPortal` so ancestor CSS transforms
 * (`ScreenShakeProvider` / `PageTransition`) can never break `position: fixed`
 * or trap the overlay underneath `Navigation` / `GameHUD`.
 *
 * Scrolling lives on the dossier body only: the overlay shell is fixed to the
 * viewport and the command header stays pinned, so the frame never drifts and
 * wheel, trackpad, touch, and keyboard scrolling always feel predictable.
 */
export function ProjectDetail({ project, projects = [], onSelect, onClose }: ProjectDetailProps) {
  const { play, playVaried } = useAudio();
  const { shake } = useScreenShake();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(project);
  const isPresent = useIsPresent();
  const reduced = prefersReducedMotion();

  const { currentIndex, prevProject, nextProject } = useMemo(() => {
    if (!project || projects.length === 0) {
      return { currentIndex: -1, prevProject: null, nextProject: null };
    }
    const idx = projects.findIndex((p) => p.id === project.id);
    if (idx === -1 || projects.length <= 1) {
      return { currentIndex: idx, prevProject: null, nextProject: null };
    }
    return {
      currentIndex: idx,
      prevProject: projects[(idx - 1 + projects.length) % projects.length],
      nextProject: projects[(idx + 1) % projects.length],
    };
  }, [project, projects]);

  const handleClose = useCallback(() => {
    play('menu_swoosh');
    onClose();
  }, [onClose, play]);

  const handleSwitch = useCallback(
    (target: Project | null) => {
      if (!target || !onSelect) return;
      playVaried('click_heavy');
      onSelect(target);
    },
    [onSelect, playVaried],
  );

  // Lock background scroll across both <html> and <body> with scrollbar-width
  // compensation so opening the dossier never causes horizontal layout shift.
  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - html.clientWidth;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // Focus the scroll region (without scrolling) so PageUp/PageDown, Home/End,
    // and the space bar scroll the dossier immediately.
    (scrollRef.current ?? dialogRef.current)?.focus({ preventScroll: true });

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [isOpen]);

  // Reset dossier scroll position & progress bar whenever opening or switching projects.
  useEffect(() => {
    if (!project) return;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, [project]);

  // Dossier keyboard shortcuts (ESC closes, ← / → cycles files).
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowLeft' && prevProject) {
        e.preventDefault();
        handleSwitch(prevProject);
      } else if (e.key === 'ArrowRight' && nextProject) {
        e.preventDefault();
        handleSwitch(nextProject);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClose, handleSwitch, isOpen, nextProject, prevProject]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;
    const max = el.scrollHeight - el.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  }, []);

  const scrollToTop = useCallback(() => {
    play('click_light');
    scrollRef.current?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, [play, reduced]);

  if (!project || typeof document === 'undefined') return null;

  const a = ACCENT[project.accent];
  const totalCount = projects.length || 1;
  const displayIndex = currentIndex >= 0 ? currentIndex + 1 : 1;
  const fileCode = `${String(displayIndex).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
  const sectorLabel = project.sector ?? project.tags[0] ?? 'DOSSIER';
  const statusLabel = project.status ?? 'SHIPPED';

  return createPortal(
    <motion.div
      data-project-detail=""
      className={`fixed inset-0 z-[70] ${isPresent ? '' : 'pointer-events-none'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.01 : 0.2 }}
    >
      {/* Dimmed Tartarus backdrop */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-midnight/85 backdrop-blur-sm"
      />
      <div
        aria-hidden
        className="bg-tartarus-grid pointer-events-none fixed inset-0 opacity-40"
      />

      {/* Top accent impact flash */}
      {!reduced && (
        <motion.div
          aria-hidden
          className={`pointer-events-none fixed inset-x-0 top-0 z-30 h-1 ${a.shadow}`}
          initial={{ opacity: 0.95, scaleY: 4 }}
          animate={{ opacity: 0, scaleY: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          onAnimationComplete={() => shake(4)}
        />
      )}

      {/* Viewport-locked shell — the command header stays pinned, only the body scrolls */}
      <div
        className="relative z-10 flex h-full w-full justify-center px-4 py-6 sm:px-8 sm:py-10"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          className="flex h-full min-h-0 w-full max-w-5xl flex-col"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.article
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: reduced ? 0.01 : 0.3, ease: EASE }}
            className="relative flex min-h-0 flex-1 flex-col outline-none"
          >
            {/* Hard P3R offset solid shadow behind the dossier */}
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-0 translate-x-2 translate-y-2 sm:translate-x-3 sm:translate-y-3 ${a.shadow}`}
            />

            {/* Main dossier frame */}
            <div className={`relative flex min-h-0 flex-1 flex-col border-2 bg-midnight ${a.border}`}>
              {/* Command header — pinned at the top of the frame */}
              <div className="shrink-0 border-b-2 border-stark-white/15 bg-midnight/95 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`clip-p3-slant-sm px-2.5 py-1 font-display text-xs italic ${a.badge}`}>
                      FILE {fileCode}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.25em] text-stark-white/60">
                      // {project.year} · {sectorLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {prevProject && nextProject && (
                      <div className="mr-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSwitch(prevProject)}
                          onPointerEnter={() => play('hover')}
                          aria-label={`Previous project: ${prevProject.title}`}
                          className="flex items-center gap-1 border-2 border-stark-white/25 px-2.5 py-1.5 font-mono text-[11px] tracking-wider text-stark-white/80 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <ArrowLeft size={14} strokeWidth={2.5} />
                          <span className="hidden sm:inline">PREV</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitch(nextProject)}
                          onPointerEnter={() => play('hover')}
                          aria-label={`Next project: ${nextProject.title}`}
                          className="flex items-center gap-1 border-2 border-stark-white/25 px-2.5 py-1.5 font-mono text-[11px] tracking-wider text-stark-white/80 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <span className="hidden sm:inline">NEXT</span>
                          <ArrowRight size={14} strokeWidth={2.5} />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      data-close-detail=""
                      onClick={handleClose}
                      onPointerEnter={() => play('hover')}
                      className="group flex items-center gap-2 border-2 border-electric-cyan bg-dark-hour/60 px-3.5 py-1.5 font-display text-xs uppercase italic tracking-wider text-electric-cyan transition-colors duration-150 hover:border-alert-yellow hover:text-alert-yellow"
                    >
                      <span>CLOSE</span>
                      <span className="hidden font-mono text-[10px] not-italic text-stark-white/45 sm:inline">[ESC]</span>
                      <X
                        size={16}
                        strokeWidth={3}
                        className="transition-transform duration-200 ease-out group-hover:rotate-90"
                      />
                    </button>
                  </div>
                </div>

                {/* Zero-layout scroll progress bar */}
                <div className="h-[3px] w-full bg-stark-white/10">
                  <div
                    ref={progressRef}
                    className={`h-full w-full origin-left ${a.shadow}`}
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
              </div>

              {/* Scrollable body — the only region that scrolls */}
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                tabIndex={0}
                aria-label="Project dossier content"
                className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain outline-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  transition={{ duration: reduced ? 0.01 : 0.2, ease: EASE }}
                  className="px-5 py-8 sm:px-10 sm:py-10"
                >
                  {/* Hero dossier banner */}
                  <header className="border-b-2 border-stark-white/15 pb-8">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.25em] ${a.borderSoft} ${a.tint} ${a.text}`}>
                        STATUS // {statusLabel}
                      </span>
                      {project.recognition && (
                        <span className="inline-flex items-center gap-1.5 border border-alert-yellow/50 bg-alert-yellow/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] text-alert-yellow">
                          <Award size={12} strokeWidth={2.5} />
                          {project.recognition.toUpperCase()}
                        </span>
                      )}
                    </div>

                    <h2
                      id="project-detail-title"
                      className={`mt-4 font-display text-5xl italic leading-[0.95] sm:text-7xl ${a.text}`}
                    >
                      {project.title}
                    </h2>
                    <p className="mt-3 max-w-3xl font-mono text-sm leading-relaxed text-stark-white/80 sm:text-base">
                      {project.subtitle}
                    </p>

                    {/* Mission brief callout */}
                    <div className={`mt-6 border-l-4 ${a.border} bg-dark-hour/45 px-5 py-4`}>
                      <p className="font-mono text-[10px] tracking-[0.3em] text-stark-white/45">// MISSION BRIEF</p>
                      <p className="mt-1.5 font-mono text-sm leading-relaxed text-stark-white/90">{project.blurb}</p>
                    </div>
                  </header>

                  {/* Two-column tactical dossier body */}
                  <div className="mt-8 grid gap-10 lg:grid-cols-[1.65fr_1fr]">
                    {/* Left: Overview, Highlights, Tags, CTA */}
                    <div className="space-y-8">
                      <section>
                        <h3 className="flex items-center gap-2 font-mono text-xs tracking-[0.3em] text-stark-white/55">
                          <Terminal size={14} strokeWidth={2.5} className={a.text} />
                          <span>// 01 — OVERVIEW & EXECUTION</span>
                        </h3>
                        <div className="mt-4 space-y-4">
                          {project.body.map((para, i) => (
                            <div
                              key={i}
                              className="border border-stark-white/10 bg-dark-hour/25 p-4 sm:p-5"
                            >
                              <p className="font-mono text-sm leading-relaxed text-stark-white/85">{para}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {project.highlights && project.highlights.length > 0 && (
                        <section>
                          <h3 className="flex items-center gap-2 font-mono text-xs tracking-[0.3em] text-stark-white/55">
                            <Layers size={14} strokeWidth={2.5} className={a.text} />
                            <span>// 02 — ENGINEERING HIGHLIGHTS</span>
                          </h3>
                          <ul className="mt-4 space-y-2.5">
                            {project.highlights.map((item, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-3 border border-stark-white/10 bg-midnight/80 px-4 py-3"
                              >
                                <span className={`mt-0.5 font-display text-sm italic ${a.text}`}>
                                  {String(i + 1).padStart(2, '0')}
                                </span>
                                <span className="font-mono text-xs leading-relaxed text-stark-white/80 sm:text-sm">
                                  {item}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      <section>
                        <p className="font-mono text-[10px] tracking-[0.3em] text-stark-white/45">
                          // SECTOR CLASSIFICATION
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="clip-p3-slant-sm border border-stark-white/25 bg-dark-hour/35 px-3 py-1 font-mono text-[10px] tracking-widest text-stark-white/80"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </section>

                      {project.link && (
                        <div className="pt-1">
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer noopener"
                            onClick={() => play('click_heavy')}
                            className={`clip-p3-slant-sm inline-flex items-center gap-2.5 border-2 ${a.border} ${a.tint} px-6 py-3 font-display text-sm uppercase italic tracking-wider ${a.text} transition-colors duration-150 hover:bg-alert-yellow hover:text-midnight hover:border-alert-yellow`}
                          >
                            <ExternalLink size={16} strokeWidth={2.5} />
                            VIEW LIVE PROJECT
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Right: System Specs + Indexed Tech Loadout */}
                    <aside className="space-y-6">
                      {/* System specs card */}
                      <div className={`clip-p3-sm border-2 ${a.border} bg-dark-hour/45 p-5`}>
                        <p className="font-mono text-[10px] tracking-[0.3em] text-stark-white/50">// SYSTEM SPECS</p>
                        <dl className="mt-4 space-y-3 font-mono text-xs">
                          <div className="flex items-baseline justify-between gap-4 border-b border-stark-white/10 pb-2">
                            <dt className="text-stark-white/50">STATUS</dt>
                            <dd className={`font-display text-lg italic ${a.text}`}>{statusLabel}</dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-4 border-b border-stark-white/10 pb-2">
                            <dt className="text-stark-white/50">YEAR</dt>
                            <dd className="text-stark-white">{project.year}</dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-4 border-b border-stark-white/10 pb-2">
                            <dt className="text-stark-white/50">SECTOR</dt>
                            <dd className="text-right text-stark-white/90">{sectorLabel}</dd>
                          </div>
                          {project.role && (
                            <div className="flex items-baseline justify-between gap-4 border-b border-stark-white/10 pb-2">
                              <dt className="text-stark-white/50">ROLE</dt>
                              <dd className="text-right text-stark-white/90">{project.role}</dd>
                            </div>
                          )}
                          {project.recognition && (
                            <div className="flex items-baseline justify-between gap-4">
                              <dt className="text-stark-white/50">HONOR</dt>
                              <dd className="text-right text-alert-yellow">{project.recognition}</dd>
                            </div>
                          )}
                        </dl>
                      </div>

                      {/* Indexed stack loadout */}
                      <div className="border-2 border-stark-white/15 bg-dark-hour/30 p-5">
                        <div className="flex items-center justify-between">
                          <h3 className={`font-display text-xl italic ${a.text}`}>TECH LOADOUT</h3>
                          <span className="font-mono text-[10px] tracking-widest text-stark-white/45">
                            {project.stack.length} MODULES
                          </span>
                        </div>
                        <ul className="mt-4 space-y-2">
                          {project.stack.map((tech, i) => (
                            <li
                              key={tech}
                              className="flex items-center justify-between border border-stark-white/10 bg-midnight/75 px-3 py-2 font-mono text-xs text-stark-white/85"
                            >
                              <span className="flex items-center gap-2.5">
                                <span className={`inline-block h-2 w-2 ${a.shadow}`} />
                                {tech}
                              </span>
                              <span className="text-[10px] text-stark-white/35">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Control legend */}
                      <div className="border border-stark-white/10 bg-midnight/60 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-wider text-stark-white/50">
                        <p>
                          <span className="text-alert-yellow">↑ / ↓</span> SCROLL ·{' '}
                          {prevProject ? (
                            <>
                              <span className="text-alert-yellow">← / →</span> SWITCH FILE ·{' '}
                            </>
                          ) : null}
                          <span className="text-alert-yellow">ESC</span> CLOSE
                        </p>
                      </div>
                    </aside>
                  </div>

                  {/* Bottom dossier footer — jump to prev/next or scroll cleanly back up */}
                  <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t-2 border-stark-white/15 pt-6">
                    <div className="flex flex-wrap items-center gap-2">
                      {prevProject && (
                        <button
                          type="button"
                          onClick={() => handleSwitch(prevProject)}
                          onPointerEnter={() => play('hover')}
                          className="flex items-center gap-2 border border-stark-white/25 px-3 py-2 font-mono text-[11px] tracking-wider text-stark-white/75 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <ArrowLeft size={14} strokeWidth={2.5} />
                          <span>PREV: {prevProject.title}</span>
                        </button>
                      )}
                      {nextProject && (
                        <button
                          type="button"
                          onClick={() => handleSwitch(nextProject)}
                          onPointerEnter={() => play('hover')}
                          className="flex items-center gap-2 border border-stark-white/25 px-3 py-2 font-mono text-[11px] tracking-wider text-stark-white/75 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <span>NEXT: {nextProject.title}</span>
                          <ArrowRight size={14} strokeWidth={2.5} />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={scrollToTop}
                        onPointerEnter={() => play('hover')}
                        className="flex items-center gap-1.5 border border-electric-cyan/40 px-3 py-2 font-mono text-[11px] tracking-wider text-electric-cyan transition-colors duration-150 hover:border-alert-yellow hover:text-alert-yellow"
                      >
                        <ArrowUp size={14} strokeWidth={2.5} />
                        <span>TOP</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClose}
                        onPointerEnter={() => play('hover')}
                        className="clip-p3-slant-sm border-2 border-electric-cyan bg-dark-hour/60 px-4 py-2 font-display text-xs uppercase italic tracking-wider text-electric-cyan transition-colors duration-150 hover:border-alert-yellow hover:text-alert-yellow"
                      >
                        RETURN TO GRID
                      </button>
                    </div>
                  </footer>
                </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}

export default ProjectDetail;
