import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Calendar, Clock, Newspaper, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { blogCategories, blogMeta, blogPosts } from "../../data/blog";
import { useAudio } from "../../hooks/useAudio";
import type { BlogAccent, BlogPost } from "../../types/blog";
import { estimateReadTime, formatBlogDate } from "../../utils/blogHelpers";
import { BlogReader } from "../ui/BlogReader";
import { GeometricShape } from "../ui/GeometricShape";
import { KineticText } from "../ui/KineticText";

const ACCENT: Record<BlogAccent, { border: string; shadow: string; text: string; badge: string }> = {
    cyan: {
        border: "border-electric-cyan",
        shadow: "bg-electric-cyan",
        text: "text-electric-cyan",
        badge: "bg-electric-cyan text-midnight",
    },
    yellow: {
        border: "border-alert-yellow",
        shadow: "bg-alert-yellow",
        text: "text-alert-yellow",
        badge: "bg-alert-yellow text-midnight",
    },
    red: {
        border: "border-blood-red",
        shadow: "bg-blood-red",
        text: "text-blood-red",
        badge: "bg-blood-red text-stark-white",
    },
};

const SLANT = "polygon(0 0, 100% 0, calc(100% - 1rem) 100%, 0 100%)";
const EASE = [0.16, 1, 0.3, 1] as const;

function readSlugFromHash(): string | null {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("/blog/")) return null;
    const slug = decodeURIComponent(hash.slice("/blog/".length)).trim();
    return slug || null;
}

export function Blog() {
    const [category, setCategory] = useState<string>("ALL");
    const [query, setQuery] = useState("");
    const [active, setActive] = useState<BlogPost | null>(() => {
        const slug = typeof window !== "undefined" ? readSlugFromHash() : null;
        return slug ? (blogPosts.find(p => p.slug === slug) ?? null) : null;
    });
    const { play, playVaried } = useAudio();

    // Keep modal state synced with direct `#/blog/<slug>` links and browser back/forward.
    useEffect(() => {
        const onHash = () => {
            const slug = readSlugFromHash();
            setActive(slug ? (blogPosts.find(p => p.slug === slug) ?? null) : null);
        };
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);

    const openPost = useCallback((post: BlogPost) => {
        setActive(post);
        const target = `#/blog/${encodeURIComponent(post.slug)}`;
        if (window.location.hash !== target) {
            window.history.replaceState(null, "", target);
        }
    }, []);

    const closePost = useCallback(() => {
        setActive(null);
        if (window.location.hash.startsWith("#/blog/")) {
            window.history.replaceState(null, "", "#/blog");
        }
    }, []);

    const sortedPosts = useMemo(() => [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), []);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sortedPosts.filter(post => {
            const matchesCat = category === "ALL" || post.category.toUpperCase() === category;
            if (!matchesCat) return false;
            if (!q) return true;
            return (
                post.title.toLowerCase().includes(q) ||
                (post.subtitle?.toLowerCase().includes(q) ?? false) ||
                post.excerpt.toLowerCase().includes(q) ||
                post.category.toLowerCase().includes(q) ||
                post.tags.some(t => t.toLowerCase().includes(q))
            );
        });
    }, [category, query, sortedPosts]);

    const showLeadBanner = category === "ALL" && query.trim() === "";
    const leadPost = useMemo(
        () => (showLeadBanner ? (visible.find(p => p.featured) ?? visible[0] ?? null) : null),
        [showLeadBanner, visible],
    );
    const gridPosts = useMemo(
        () => (leadPost ? visible.filter(p => p.id !== leadPost.id) : visible),
        [leadPost, visible],
    );

    return (
        <section className="relative min-h-screen overflow-hidden px-6 pb-24 pt-32">
            <GeometricShape
                shape="bolt"
                color="cyan"
                size="h-32 w-32"
                drift={22}
                spin={14}
                duration={8.5}
                opacity={0.12}
                style={{ top: "16%", right: "6%" }}
            />
            <GeometricShape
                shape="triangle"
                color="yellow"
                size="h-24 w-24"
                drift={18}
                sway={-6}
                duration={7}
                delay={0.5}
                opacity={0.1}
                style={{ bottom: "12%", left: "4%" }}
            />

            <div className="relative z-10 mx-auto max-w-7xl">
                {/* Header */}
                <header className="border-b-2 border-electric-cyan/30 pb-8">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <p className="font-mono text-xs tracking-[0.4em] text-electric-cyan">{blogMeta.kicker}</p>
                            <h1 className="mt-3 font-display text-6xl italic leading-[1.02] text-stark-white md:text-8xl">
                                {blogMeta.heading.map((line, i) => (
                                    <KineticText
                                        key={line}
                                        as="span"
                                        text={line}
                                        per="char"
                                        delay={0.1 + i * 0.16}
                                        stagger={0.04}
                                        duration={0.45}
                                        className={`block italic ${i === 1 ? "text-stroke-cyan" : ""}`}
                                    />
                                ))}
                            </h1>
                        </div>

                        <p className="font-mono text-xs tracking-widest text-stark-white/55">
                            {visible.length} / {blogPosts.length} DISPATCHES LOADED
                        </p>
                    </div>

                    <p className="mt-8 max-w-3xl font-display text-2xl italic leading-snug text-alert-yellow">
                        {blogMeta.lede}
                    </p>
                </header>

                {/* Filters + Search */}
                <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-2">
                        {blogCategories.map(cat => {
                            const isActive = category === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => {
                                        play(isActive ? "click_light" : "click_heavy");
                                        setCategory(cat);
                                    }}
                                    onPointerEnter={() => !isActive && play("hover")}
                                    aria-pressed={isActive}
                                    className={`relative border-2 px-4 py-2 font-mono text-[11px] tracking-widest transition-colors duration-150 ${
                                        isActive
                                            ? "border-alert-yellow text-midnight"
                                            : "border-electric-cyan/40 text-stark-white/75 hover:border-electric-cyan hover:text-electric-cyan"
                                    }`}
                                    style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 0.6rem) 100%, 0 100%)" }}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="blog-filter-active"
                                            className="absolute inset-0 -z-10 bg-alert-yellow"
                                            transition={{ duration: 0.25, ease: EASE }}
                                        />
                                    )}
                                    {cat}
                                </button>
                            );
                        })}
                    </div>

                    {/* Search box */}
                    <label className="relative block w-full lg:w-80">
                        <span className="sr-only">Search articles</span>
                        <Search
                            size={15}
                            strokeWidth={2.5}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-electric-cyan/70"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="SEARCH TOPIC OR TAG…"
                            className="w-full border-2 border-electric-cyan/40 bg-midnight/85 py-2 pl-10 pr-9 font-mono text-xs tracking-wider text-stark-white outline-none transition-colors duration-150 placeholder:text-stark-white/30 focus:border-alert-yellow"
                        />
                        {query && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => {
                                    play("click_light");
                                    setQuery("");
                                }}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stark-white/50 hover:text-alert-yellow"
                            >
                                <X size={14} strokeWidth={2.5} />
                            </button>
                        )}
                    </label>
                </div>

                {/* Featured Lead Dispatch */}
                {leadPost && (
                    <div className="mt-10">
                        {(() => {
                            const a = ACCENT[leadPost.accent];
                            const readTime = estimateReadTime(leadPost);
                            return (
                                <div className="group relative">
                                    <span
                                        aria-hidden
                                        className={`absolute inset-0 translate-x-3 translate-y-3 transition-transform duration-200 ease-out group-hover:translate-x-2 group-hover:translate-y-2 ${a.shadow}`}
                                        style={{ clipPath: SLANT }}
                                    />
                                    <span
                                        aria-hidden
                                        className="absolute inset-0 translate-x-3 translate-y-3 bg-alert-yellow opacity-0 transition-all duration-200 ease-out group-hover:translate-x-2 group-hover:translate-y-2 group-hover:opacity-100"
                                        style={{ clipPath: SLANT }}
                                    />

                                    <article
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`Read featured article: ${leadPost.title}`}
                                        onClick={() => {
                                            playVaried("click_heavy");
                                            openPost(leadPost);
                                        }}
                                        onPointerEnter={() => play("hover")}
                                        onKeyDown={e => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                playVaried("click_heavy");
                                                openPost(leadPost);
                                            }
                                        }}
                                        className={`relative cursor-pointer border-2 bg-midnight p-6 transition-transform duration-200 ease-out group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 sm:p-8 ${a.border}`}
                                        style={{ clipPath: SLANT }}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span
                                                    className={`clip-p3-slant-sm inline-flex items-center gap-1.5 px-3 py-1 font-display text-xs italic ${a.badge}`}
                                                >
                                                    <Newspaper size={13} strokeWidth={2.5} />
                                                    FEATURED DISPATCH
                                                </span>
                                                <span className="border border-stark-white/20 px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-stark-white/75">
                                                    {leadPost.category}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-4 font-mono text-[11px] text-stark-white/55">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar size={12} strokeWidth={2.5} className={a.text} />
                                                    {formatBlogDate(leadPost.publishedAt)}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Clock size={12} strokeWidth={2.5} className={a.text} />
                                                    {readTime}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid gap-6 lg:grid-cols-[1.7fr_auto] lg:items-end">
                                            <div>
                                                <h2
                                                    className={`font-display text-4xl italic leading-[0.98] sm:text-5xl ${a.text}`}
                                                >
                                                    {leadPost.title}
                                                </h2>
                                                {leadPost.subtitle && (
                                                    <p className="mt-2.5 font-mono text-sm text-stark-white/75">
                                                        {leadPost.subtitle}
                                                    </p>
                                                )}
                                                <p className="mt-4 max-w-3xl font-mono text-xs leading-relaxed text-stark-white/75 sm:text-sm">
                                                    {leadPost.excerpt}
                                                </p>

                                                <ul className="mt-5 flex flex-wrap gap-2">
                                                    {leadPost.tags.map(tag => (
                                                        <li
                                                            key={tag}
                                                            className="clip-p3-slant-sm border border-stark-white/25 px-2.5 py-0.5 font-mono text-[9px] tracking-widest text-stark-white/70"
                                                        >
                                                            #{tag}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div className="flex items-center gap-2 self-start lg:self-end">
                                                <span
                                                    className={`clip-p3-slant-sm inline-flex items-center gap-2 border-2 ${a.border} px-4 py-2 font-display text-xs uppercase italic tracking-wider ${a.text} transition-colors duration-150 group-hover:border-alert-yellow group-hover:text-alert-yellow`}
                                                >
                                                    READ ARTICLE
                                                    <ArrowUpRight
                                                        size={16}
                                                        strokeWidth={2.5}
                                                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                                    />
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            );
                        })()}
                    </div>
                )}

                {/* Article Grid */}
                {gridPosts.length > 0 && (
                    <motion.div
                        layout
                        transition={{ layout: { duration: 0.35, ease: EASE } }}
                        className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                    >
                        <AnimatePresence mode="popLayout" initial={false}>
                            {gridPosts.map(post => {
                                const a = ACCENT[post.accent];
                                const readTime = estimateReadTime(post);
                                return (
                                    <motion.div
                                        key={post.id}
                                        layout
                                        transition={{ layout: { duration: 0.35, ease: EASE } }}
                                        className="group relative"
                                    >
                                        <motion.span
                                            aria-hidden
                                            className={`absolute inset-0 ${a.shadow}`}
                                            initial={false}
                                            animate={{ x: 12, y: 12, opacity: 1 }}
                                            whileHover={{ x: 6, y: 6 }}
                                            transition={{ duration: 0.2, ease: EASE }}
                                            style={{ clipPath: SLANT }}
                                        />
                                        <motion.span
                                            aria-hidden
                                            className="absolute inset-0 bg-alert-yellow"
                                            initial={false}
                                            animate={{ x: 12, y: 12, opacity: 0 }}
                                            whileHover={{ x: 6, y: 6, opacity: 1 }}
                                            transition={{ duration: 0.2, ease: EASE }}
                                            style={{ clipPath: SLANT }}
                                        />

                                        <motion.article
                                            initial={{ opacity: 0, scale: 0.94 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.94 }}
                                            transition={{ duration: 0.28, ease: EASE }}
                                            whileHover={{ scale: 1.015 }}
                                            whileTap={{ scale: 0.99 }}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`Read article: ${post.title}`}
                                            onClick={() => {
                                                playVaried("click_heavy");
                                                openPost(post);
                                            }}
                                            onPointerEnter={() => play("hover")}
                                            onKeyDown={e => {
                                                if (e.key === "Enter" || e.key === " ") {
                                                    e.preventDefault();
                                                    playVaried("click_heavy");
                                                    openPost(post);
                                                }
                                            }}
                                            className={`relative flex min-h-[18rem] cursor-pointer flex-col border-2 bg-midnight p-6 ${a.border}`}
                                            style={{ clipPath: SLANT }}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <span
                                                    className={`clip-p3-slant-sm px-2 py-0.5 font-mono text-[10px] tracking-[0.2em] ${a.badge}`}
                                                >
                                                    {post.category}
                                                </span>
                                                <ArrowUpRight
                                                    size={18}
                                                    strokeWidth={2.5}
                                                    className={`${a.text} opacity-70 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100`}
                                                />
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-widest text-stark-white/50">
                                                <span>{formatBlogDate(post.publishedAt)}</span>
                                                <span>·</span>
                                                <span>{readTime}</span>
                                            </div>

                                            <h3
                                                className={`mt-3 font-display text-2xl italic leading-[1.05] sm:text-3xl ${a.text}`}
                                            >
                                                {post.title}
                                            </h3>

                                            <p className="mt-3 flex-1 font-mono text-xs leading-relaxed text-stark-white/75">
                                                {post.excerpt}
                                            </p>

                                            <ul className="mt-5 flex flex-wrap gap-1.5">
                                                {post.tags.map(tag => (
                                                    <li
                                                        key={tag}
                                                        className="clip-p3-slant-sm border border-stark-white/25 px-2 py-0.5 font-mono text-[9px] tracking-widest text-stark-white/70"
                                                    >
                                                        #{tag}
                                                    </li>
                                                ))}
                                            </ul>
                                        </motion.article>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}

                {visible.length === 0 && (
                    <div className="mt-16 border-2 border-electric-cyan/25 bg-dark-hour/30 p-10 text-center">
                        <p className="font-mono text-sm text-stark-white/60">// NO DISPATCHES MATCH YOUR FILTER</p>
                        <button
                            type="button"
                            onClick={() => {
                                play("click_light");
                                setCategory("ALL");
                                setQuery("");
                            }}
                            className="mt-4 border-2 border-electric-cyan px-4 py-2 font-mono text-xs tracking-widest text-electric-cyan transition-colors duration-150 hover:border-alert-yellow hover:text-alert-yellow"
                        >
                            RESET FILTERS
                        </button>
                    </div>
                )}
            </div>

            {/* Article Reader Overlay */}
            <AnimatePresence>
                {active && (
                    <BlogReader
                        key="blog-reader"
                        post={active}
                        posts={visible.length > 0 ? visible : sortedPosts}
                        onSelect={openPost}
                        onClose={closePost}
                    />
                )}
            </AnimatePresence>
        </section>
    );
}

export default Blog;
