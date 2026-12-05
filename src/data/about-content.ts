import type { StackRow } from "../types/stack";

export const about = {
    heading: ["PROFILE", "DOSSIER"],
    kicker: "// FILE 03 — SUBJECT PROFILE",

    backdrop: ["/pf/persona3.png"],
    backdropHint: "DROP MORE ART INTO public/pf/ AND LIST IT HERE",

    lede: "I currently work on AI infrastructure and backend systems development, focusing my research on model architecture optimization. Driven by a deep passion for theoretical machine learning, mathematics, and data science, I also explore game development and WebGL in my spare time.",

    bio: [
        "I started out building backend services and tuning infrastructure, driven by a fascination with the mathematics behind theoretical machine learning. Over time, my focus narrowed to the seam between theory and execution: optimizing model architectures and building the systems required to run them reliably at scale.",
        "My rule is simple. If an optimization adds complexity without measurable gains in latency, throughput, or clarity, it does not ship. That single constraint has kept every pipeline and backend service I have built faster, lighter, and far easier to maintain.",
    ],

    stack: [
        {
            label: "Comfort Languages",
            reverse: true,
            items: [
                { icon: "typescript", name: "TYPESCRIPT" },
                { icon: "python", name: "PYTHON" },
                { icon: "c", name: "C" },
                { icon: "cpp", name: "C++" },
                { icon: "bash", name: "BASH" },
            ],
        },
        {
            label: "AI & Backend Development",
            items: [
                { icon: "pytorch", name: "PYTORCH" },
                { icon: "tensorflow", name: "TENSORFLOW" },
                { icon: "opencv", name: "OPENCV" },
                { icon: "sklearn", name: "SCIKIT-LEARN" },
                { icon: "nestjs", name: "NESTJS" },
                { icon: "node", name: "NODE.JS" },
                { icon: "fastapi", name: "FASTAPI" },
                { icon: "postgres", name: "POSTGRESQL" },
                { icon: "mongodb", name: "MONGODB" },
                { icon: "redis", name: "REDIS" },
                { icon: "docker", name: "DOCKER" },
                { icon: "ghactions", name: "GITHUB ACTIONS" },
                { icon: "kubernetes", name: "KUBERNETES" },
            ],
        },
        // {
        //     label: "Backend",
        //     reverse: true,
        //     items: [
        //         { icon: "react", name: "REACT" },
        //         { icon: "tailwind", name: "TAILWIND" },
        //         { icon: "gsap", name: "GSAP" },
        //         { icon: "nextjs", name: "NEXT.JS" },
        //     ],
        // },
    ] satisfies StackRow[],

    skills: [
        { name: "AI / Machine Learning Engineering", level: 92 },
        { name: "Backend Development & API Design", level: 91 },
        { name: "Infrastructure & Deployment", level: 90 },
        { name: "DevOps / MLOps Engineering", level: 90 },
        { name: "System Design & Architecture", level: 88 },
        { name: "UI / Frontend Development", level: 50 },
    ],

    timeline: [
        {
            year: "June 2026 — September 2026",
            role: "AI Engineer Intern",
            org: "AI Farm Robotics",
            note: "Deployed a real-time industrial vision counting pipeline with a custom lightweight detector and desktop app.",
        },
        {
            year: "June 2025 — Present",
            role: "ML Researcher & Secretary",
            org: "ReDA Laboratory, ITC",
            note: "Studied theoretical ML foundations and improved GRU sequence model accuracy by 15%.",
        },
        {
            year: "2025 — Present",
            role: "AI & Backend Developer",
            org: "FAKERS Organization",
            note: "Built RESTful APIs and production deployment infrastructure.",
        },
        {
            year: "2024 — 2025",
            role: "Mathematics & Programming Instructor",
            org: "Institute of Technology of Cambodia",
            note: "Lectured on Advanced Calculus I–III and R programming for engineering undergraduates.",
        },
    ],
};
