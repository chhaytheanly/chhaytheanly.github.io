import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUp, Calendar, Check, Clock, Copy, Link2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAudio } from '../../hooks/useAudio';
import { useScreenShake } from '../../hooks/useScreenShake';
import type { BlogAccent, BlogBlock, BlogPost } from '../../types/blog';
import { estimateReadTime, formatBlogDate } from '../../utils/blogHelpers';
import { prefersReducedMotion } from '../../utils/gsapDefaults';

const ACCENT: Record<
  BlogAccent,
  { border: string; borderSoft: string; shadow: string; text: string; badge: string; tint: string }
> = {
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
};

const EASE = [0.16, 1, 0.3, 1] as const;

interface BlogReaderProps {
  post: BlogPost | null;
  posts?: BlogPost[];
  onSelect?: (post: BlogPost) => void;
  onClose: () => void;
}

function CodeBlock({
  code,
  language,
  caption,
}: {
  code: string;
  language?: string;
  caption?: string;
}) {
  const { play } = useAudio();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      play('click_light');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts.
    }
  };

  return (
    <figure className="border-2 border-electric-cyan/35 bg-dark-hour/40">
      <div className="flex items-center justify-between border-b border-stark-white/10 bg-midnight/85 px-4 py-2">
        <span className="font-mono text-[10px] tracking-[0.25em] text-electric-cyan">
          {(language ?? 'CODE').toUpperCase()}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          onPointerEnter={() => play('hover')}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-stark-white/70 transition-colors duration-150 hover:text-alert-yellow"
        >
          {copied ? <Check size={12} strokeWidth={2.5} className="text-alert-yellow" /> : <Copy size={12} strokeWidth={2.5} />}
          <span>{copied ? 'COPIED' : 'COPY'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-stark-white/90 sm:p-5">
        <code>{code}</code>
      </pre>
      {caption && (
        <figcaption className="border-t border-stark-white/10 px-4 py-2 font-mono text-[11px] text-stark-white/55">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function renderBlock(block: BlogBlock, index: number, accent: (typeof ACCENT)[BlogAccent]) {
  switch (block.type) {
    case 'heading':
      return (
        <h3
          key={index}
          className={`pt-4 font-display text-2xl italic tracking-wide sm:text-3xl ${accent.text}`}
        >
          {block.text}
        </h3>
      );
    case 'paragraph':
      return (
        <p key={index} className="font-mono text-sm leading-7 text-stark-white/85 sm:text-[15px]">
          {block.text}
        </p>
      );
    case 'quote':
      return (
        <blockquote
          key={index}
          className={`border-l-4 ${accent.border} bg-dark-hour/35 px-5 py-4`}
        >
          <p className="font-display text-xl italic leading-snug text-stark-white sm:text-2xl">
            “{block.text}”
          </p>
          {block.attribution && (
            <footer className={`mt-2 font-mono text-[11px] tracking-[0.25em] ${accent.text}`}>
              — {block.attribution.toUpperCase()}
            </footer>
          )}
        </blockquote>
      );
    case 'callout': {
      const tone = ACCENT[block.tone ?? 'cyan'];
      return (
        <div
          key={index}
          className={`clip-p3-sm border-2 ${tone.border} ${tone.tint} px-5 py-4`}
        >
          {block.title && (
            <p className={`font-mono text-[10px] tracking-[0.3em] ${tone.text}`}>
              // {block.title}
            </p>
          )}
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-stark-white/90 sm:text-sm">
            {block.text}
          </p>
        </div>
      );
    }
    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag key={index} className="space-y-2.5 border border-stark-white/10 bg-dark-hour/25 p-5">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 font-mono text-xs leading-relaxed text-stark-white/85 sm:text-sm">
              {block.ordered ? (
                <span className={`font-display text-sm italic ${accent.text}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              ) : (
                <span className={`mt-1.5 inline-block h-2 w-2 shrink-0 ${accent.shadow}`} />
              )}
              <span>{item}</span>
            </li>
          ))}
        </ListTag>
      );
    }
    case 'code':
      return (
        <CodeBlock
          key={index}
          code={block.code}
          language={block.language}
          caption={block.caption}
        />
      );
    case 'image':
      return (
        <figure key={index} className="border-2 border-stark-white/15 bg-dark-hour/30 p-3">
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            className="max-h-[28rem] w-full object-cover"
          />
          {block.caption && (
            <figcaption className="mt-2 font-mono text-[11px] text-stark-white/60">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
  }
}

/**
 * BLOG READER — Viewport-fixed P3R editorial reader overlay.
 *
 * Uses a portal onto `document.body` with a fixed full-height shell: the
 * command header stays pinned and only the article body scrolls, at any page
 * scroll offset.
 */
export function BlogReader({ post, posts = [], onSelect, onClose }: BlogReaderProps) {
  const { play, playVaried } = useAudio();
  const { shake } = useScreenShake();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const linkCopied = Boolean(post && copiedPostId === post.id);
  const isOpen = Boolean(post);
  const isPresent = useIsPresent();
  const reduced = prefersReducedMotion();

  const { currentIndex, prevPost, nextPost } = useMemo(() => {
    if (!post || posts.length === 0) {
      return { currentIndex: -1, prevPost: null, nextPost: null };
    }
    const idx = posts.findIndex((p) => p.id === post.id);
    if (idx === -1 || posts.length <= 1) {
      return { currentIndex: idx, prevPost: null, nextPost: null };
    }
    return {
      currentIndex: idx,
      prevPost: posts[(idx - 1 + posts.length) % posts.length],
      nextPost: posts[(idx + 1) % posts.length],
    };
  }, [post, posts]);

  const handleClose = useCallback(() => {
    play('menu_swoosh');
    onClose();
  }, [onClose, play]);

  const handleSwitch = useCallback(
    (target: BlogPost | null) => {
      if (!target || !onSelect) return;
      playVaried('click_heavy');
      onSelect(target);
    },
    [onSelect, playVaried],
  );

  const handleCopyLink = useCallback(async () => {
    if (!post) return;
    const url = `${window.location.origin}${window.location.pathname}#/blog/${post.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      play('click_light');
      const targetId = post.id;
      setCopiedPostId(targetId);
      window.setTimeout(() => {
        setCopiedPostId((curr) => (curr === targetId ? null : curr));
      }, 1800);
    } catch {
      // Clipboard unavailable.
    }
  }, [play, post]);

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

    (scrollRef.current ?? dialogRef.current)?.focus({ preventScroll: true });

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!post) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressRef.current) progressRef.current.style.transform = 'scaleX(0)';
  }, [post]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowLeft' && prevPost) {
        e.preventDefault();
        handleSwitch(prevPost);
      } else if (e.key === 'ArrowRight' && nextPost) {
        e.preventDefault();
        handleSwitch(nextPost);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClose, handleSwitch, isOpen, nextPost, prevPost]);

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

  if (!post || typeof document === 'undefined') return null;

  const a = ACCENT[post.accent];
  const totalCount = posts.length || 1;
  const displayIndex = currentIndex >= 0 ? currentIndex + 1 : 1;
  const dispatchCode = `${String(displayIndex).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
  const readTime = estimateReadTime(post);

  return createPortal(
    <motion.div
      data-blog-reader=""
      className={`fixed inset-0 z-[70] ${isPresent ? '' : 'pointer-events-none'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.01 : 0.2 }}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-midnight/85 backdrop-blur-sm" />
      <div aria-hidden className="bg-tartarus-grid pointer-events-none fixed inset-0 opacity-40" />

      {!reduced && (
        <motion.div
          aria-hidden
          className={`pointer-events-none fixed inset-x-0 top-0 z-30 h-1 ${a.shadow}`}
          initial={{ opacity: 0.95, scaleY: 4 }}
          animate={{ opacity: 0, scaleY: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          onAnimationComplete={() => shake(3)}
        />
      )}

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
            aria-labelledby="blog-reader-title"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: reduced ? 0.01 : 0.3, ease: EASE }}
            className="relative flex min-h-0 flex-1 flex-col outline-none"
          >
            {/* Hard P3R offset shadow */}
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-0 translate-x-2 translate-y-2 sm:translate-x-3 sm:translate-y-3 ${a.shadow}`}
            />

            <div className={`relative flex min-h-0 flex-1 flex-col border-2 bg-midnight ${a.border}`}>
              {/* Command header — pinned at the top of the frame */}
              <div className="shrink-0 border-b-2 border-stark-white/15 bg-midnight/95 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`clip-p3-slant-sm px-2.5 py-1 font-display text-xs italic ${a.badge}`}>
                      DISPATCH {dispatchCode}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-stark-white/65">
                      // {post.category} · {readTime}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      onPointerEnter={() => play('hover')}
                      className="flex items-center gap-1.5 border-2 border-stark-white/25 px-2.5 py-1.5 font-mono text-[11px] tracking-wider text-stark-white/80 transition-colors duration-150 hover:border-alert-yellow hover:text-alert-yellow"
                    >
                      {linkCopied ? <Check size={13} strokeWidth={2.5} className="text-alert-yellow" /> : <Link2 size={13} strokeWidth={2.5} />}
                      <span className="hidden sm:inline">{linkCopied ? 'LINK COPIED' : 'SHARE'}</span>
                    </button>

                    {prevPost && nextPost && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSwitch(prevPost)}
                          onPointerEnter={() => play('hover')}
                          aria-label={`Previous article: ${prevPost.title}`}
                          className="flex items-center gap-1 border-2 border-stark-white/25 px-2.5 py-1.5 font-mono text-[11px] tracking-wider text-stark-white/80 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <ArrowLeft size={14} strokeWidth={2.5} />
                          <span className="hidden sm:inline">PREV</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitch(nextPost)}
                          onPointerEnter={() => play('hover')}
                          aria-label={`Next article: ${nextPost.title}`}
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
                aria-label="Article content"
                className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain outline-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={post.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  transition={{ duration: reduced ? 0.01 : 0.2, ease: EASE }}
                  className="px-5 py-8 sm:px-10 sm:py-10"
                >
                  {/* Article Header */}
                  <header className="mx-auto max-w-3xl border-b-2 border-stark-white/15 pb-8">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-widest text-stark-white/60">
                      <span className={`border px-2.5 py-0.5 text-[10px] tracking-[0.25em] ${a.borderSoft} ${a.tint} ${a.text}`}>
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={12} strokeWidth={2.5} className={a.text} />
                        {formatBlogDate(post.publishedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} strokeWidth={2.5} className={a.text} />
                        {readTime}
                      </span>
                    </div>

                    <h2
                      id="blog-reader-title"
                      className={`mt-5 font-display text-4xl italic leading-[0.98] sm:text-6xl ${a.text}`}
                    >
                      {post.title}
                    </h2>

                    {post.subtitle && (
                      <p className="mt-4 font-mono text-sm leading-relaxed text-stark-white/80 sm:text-base">
                        {post.subtitle}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="clip-p3-slant-sm border border-stark-white/25 bg-dark-hour/35 px-2.5 py-1 font-mono text-[10px] tracking-widest text-stark-white/75"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </header>

                  {/* Article Body */}
                  <div className="mx-auto mt-8 max-w-3xl space-y-6">
                    {post.blocks.map((block, i) => renderBlock(block, i, a))}
                  </div>

                  {/* Bottom Reader Footer */}
                  <footer className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-between gap-3 border-t-2 border-stark-white/15 pt-6">
                    <div className="flex flex-wrap items-center gap-2">
                      {prevPost && (
                        <button
                          type="button"
                          onClick={() => handleSwitch(prevPost)}
                          onPointerEnter={() => play('hover')}
                          className="flex items-center gap-2 border border-stark-white/25 px-3 py-2 font-mono text-[11px] tracking-wider text-stark-white/75 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <ArrowLeft size={14} strokeWidth={2.5} />
                          <span>PREV</span>
                        </button>
                      )}
                      {nextPost && (
                        <button
                          type="button"
                          onClick={() => handleSwitch(nextPost)}
                          onPointerEnter={() => play('hover')}
                          className="flex items-center gap-2 border border-stark-white/25 px-3 py-2 font-mono text-[11px] tracking-wider text-stark-white/75 transition-colors duration-150 hover:border-electric-cyan hover:text-electric-cyan"
                        >
                          <span>NEXT</span>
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
                        BACK TO FEED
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

export default BlogReader;
