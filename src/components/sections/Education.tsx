import { Award, BookOpen, ExternalLink, GraduationCap, MapPin, ShieldCheck } from "lucide-react";
import { education } from "../../data/education";
import { useAudio } from "../../hooks/useAudio";
import { GeometricShape } from "../ui/GeometricShape";
import { KineticText } from "../ui/KineticText";
import { P3Card } from "../ui/P3Card";

const ACCENT = {
    cyan: {
        border: "border-electric-cyan",
        text: "text-electric-cyan",
        badge: "bg-electric-cyan text-midnight",
        dot: "bg-electric-cyan",
    },
    yellow: {
        border: "border-alert-yellow",
        text: "text-alert-yellow",
        badge: "bg-alert-yellow text-midnight",
        dot: "bg-alert-yellow",
    },
    red: {
        border: "border-blood-red",
        text: "text-blood-red",
        badge: "bg-blood-red text-stark-white",
        dot: "bg-blood-red",
    },
} as const;

export function Education() {
    const { play } = useAudio();

    return (
        <section className="relative min-h-screen overflow-hidden px-6 pb-24 pt-32">
            {/* Ambient geometry */}
            <GeometricShape
                shape="hex"
                color="cyan"
                size="h-32 w-32"
                drift={24}
                spin={14}
                duration={8}
                opacity={0.12}
                style={{ top: "16%", right: "7%" }}
            />
            <GeometricShape
                shape="parallelogram"
                color="yellow"
                size="h-28 w-56"
                drift={20}
                sway={4}
                duration={7.5}
                delay={0.4}
                opacity={0.08}
                style={{ bottom: "14%", left: "4%" }}
            />

            <div className="relative z-10 mx-auto max-w-7xl">
                {/* Header */}
                <header className="border-b-2 border-electric-cyan/30 pb-8">
                    <p className="font-mono text-xs tracking-[0.4em] text-electric-cyan">{education.kicker}</p>

                    <h1 className="mt-3 font-display text-6xl italic leading-[1.02] text-stark-white md:text-8xl">
                        {education.heading.map((line, i) => (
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

                    <p className="mt-8 max-w-3xl font-display text-2xl italic leading-snug text-alert-yellow">
                        {education.lede}
                    </p>
                </header>

                {/* Formal Education Entries */}
                <div className="mt-14">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="flex items-center gap-2.5 font-mono text-xs tracking-[0.35em] text-electric-cyan">
                            <GraduationCap size={16} strokeWidth={2.5} />
                            <span>// 01 — FORMAL EDUCATION</span>
                        </h2>
                        <span className="font-mono text-[11px] tracking-widest text-stark-white/45">
                            {education.entries.length} RECORDS LOADED
                        </span>
                    </div>

                    <ol className="mt-6 space-y-8">
                        {education.entries.map((entry, idx) => {
                            const a = ACCENT[entry.accent];
                            return (
                                <li key={entry.id}>
                                    <P3Card accent={entry.accent} className="w-full">
                                        <div className="p-6 sm:p-8">
                                            {/* Top meta row */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stark-white/15 pb-4">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <span
                                                        className={`clip-p3-slant-sm px-2.5 py-1 font-display text-xs italic ${a.badge}`}
                                                    >
                                                        {String(idx + 1).padStart(2, "0")} // {entry.period}
                                                    </span>
                                                    {entry.status && (
                                                        <span
                                                            className={`border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.25em] ${a.border} ${a.text}`}
                                                        >
                                                            {entry.status}
                                                        </span>
                                                    )}
                                                    {entry.grade && (
                                                        <span className="border border-alert-yellow/50 bg-alert-yellow/10 px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-alert-yellow">
                                                            Grade {entry.grade}
                                                        </span>
                                                    )}
                                                </div>

                                                {entry.location && (
                                                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-stark-white/55">
                                                        <MapPin size={13} strokeWidth={2.5} className={a.text} />
                                                        {entry.location}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Degree + institution */}
                                            <div className="mt-5 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
                                                <div>
                                                    <h3
                                                        className={`font-display text-3xl italic sm:text-4xl ${a.text}`}
                                                    >
                                                        {entry.degree}
                                                    </h3>
                                                    <p className="mt-1.5 font-mono text-sm font-medium text-stark-white">
                                                        {entry.field}
                                                    </p>
                                                    <p className="mt-1 font-mono text-xs tracking-wider text-stark-white/60">
                                                        @ {entry.institution}
                                                    </p>

                                                    <p className="mt-5 font-mono text-xs leading-relaxed text-stark-white/80 sm:text-sm">
                                                        {entry.summary}
                                                    </p>

                                                    {entry.highlights && entry.highlights.length > 0 && (
                                                        <ul className="mt-5 space-y-2">
                                                            {entry.highlights.map((item, i) => (
                                                                <li
                                                                    key={i}
                                                                    className="flex items-start gap-2.5 font-mono text-xs leading-relaxed text-stark-white/75"
                                                                >
                                                                    <span
                                                                        className={`mt-1.5 inline-block h-2 w-2 shrink-0 ${a.dot}`}
                                                                    />
                                                                    <span>{item}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>

                                                {/* Coursework sidebar */}
                                                {entry.coursework && entry.coursework.length > 0 && (
                                                    <div className="border border-stark-white/15 bg-dark-hour/35 p-5">
                                                        <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-stark-white/55">
                                                            <BookOpen size={13} strokeWidth={2.5} className={a.text} />
                                                            <span>// CORE COURSEWORK</span>
                                                        </p>
                                                        <ul className="mt-4 flex flex-wrap gap-2">
                                                            {entry.coursework.map(course => (
                                                                <li
                                                                    key={course}
                                                                    className="clip-p3-slant-sm border border-stark-white/25 bg-midnight/75 px-3 py-1 font-mono text-[10px] tracking-wider text-stark-white/80"
                                                                >
                                                                    {course}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </P3Card>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                {/* Honors & Certifications */}
                {(education.honors.length > 0 || education.certifications.length > 0) && (
                    <div className="mt-16 grid gap-10 lg:grid-cols-2">
                        {education.honors.length > 0 && (
                            <section>
                                <h2 className="flex items-center gap-2.5 font-mono text-xs tracking-[0.35em] text-alert-yellow">
                                    <Award size={16} strokeWidth={2.5} />
                                    <span>// 02 — HONORS & CONFERENCES</span>
                                </h2>
                                <ul className="mt-5 space-y-4">
                                    {education.honors.map(honor => (
                                        <li
                                            key={honor.id}
                                            className="clip-p3-sm border-2 border-alert-yellow/50 bg-dark-hour/40 p-5"
                                        >
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <span className="font-mono text-[10px] tracking-[0.25em] text-alert-yellow">
                                                    {honor.event.toUpperCase()}
                                                </span>
                                                <span className="font-mono text-[10px] tracking-widest text-stark-white/50">
                                                    {honor.year}
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-display text-2xl italic text-stark-white">
                                                {honor.title}
                                            </h3>
                                            <p className="mt-2 font-mono text-xs leading-relaxed text-stark-white/70">
                                                {honor.note}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {education.certifications.length > 0 && (
                            <section>
                                <h2 className="flex items-center gap-2.5 font-mono text-xs tracking-[0.35em] text-electric-cyan">
                                    <ShieldCheck size={16} strokeWidth={2.5} />
                                    <span>// 03 — CERTIFICATIONS & CREDENTIALS</span>
                                </h2>
                                <ul className="mt-5 space-y-4">
                                    {education.certifications.map(cert => (
                                        <li
                                            key={cert.id}
                                            className="clip-p3-sm border-2 border-electric-cyan/40 bg-midnight/85 p-5 transition-colors duration-150 hover:border-electric-cyan"
                                        >
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <span className="font-mono text-[10px] tracking-[0.25em] text-electric-cyan">
                                                    {cert.issuer.toUpperCase()}
                                                </span>
                                                <span className="font-mono text-[10px] tracking-widest text-stark-white/50">
                                                    {cert.year}
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-display text-2xl italic text-stark-white">
                                                {cert.title}
                                            </h3>
                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                                {cert.credentialId ? (
                                                    <span className="font-mono text-[10px] tracking-widest text-stark-white/45">
                                                        ID // {cert.credentialId}
                                                    </span>
                                                ) : (
                                                    <span />
                                                )}
                                                {cert.link && (
                                                    <a
                                                        href={cert.link}
                                                        target="_blank"
                                                        rel="noreferrer noopener"
                                                        onClick={() => play("click_light")}
                                                        onPointerEnter={() => play("hover")}
                                                        className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-electric-cyan transition-colors duration-150 hover:text-alert-yellow"
                                                    >
                                                        <span>VERIFY</span>
                                                        <ExternalLink size={12} strokeWidth={2.5} />
                                                    </a>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default Education;
