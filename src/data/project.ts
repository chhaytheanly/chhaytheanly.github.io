import type { Project } from "../types/project";

export const projects: Project[] = [
    {
        id: "netrasense",
        title: "NETRA SENSE",
        subtitle: "Real-time optical counting system for industrial conveyor belts",
        year: "2026",
        tags: ["COMPUTER VISION", "SYSTEM DESIGN", "PYTORCH"],
        accent: "cyan",
        blurb: "Custom high-density small-object vision architecture eliminating manual assembly-line bottlenecks.",
        body: [
            "Benchmarked standard YOLO and transformer variants before engineering a custom CNN architecture built specifically for high-density, overlapping fasteners—delivering superior frame rates with minimal hardware overhead.",
            "Integrated the Python/ONNX inference engine with an Express.js API layer and dedicated desktop operator client for live telemetry and batch tracking. Accepted and presented at an AI Conference in Malaysia.",
        ],
        stack: ["Python", "PyTorch", "ONNX", "Express.js", "Desktop UI"],
    },
    {
        id: "hydroguard",
        title: "HYDROGUARD IOT",
        subtitle: "Intelligent water-level monitoring and automated leak shutoff",
        year: "2026",
        tags: ["IOT", "MACHINE LEARNING", "EMBEDDED"],
        accent: "yellow",
        blurb: "Zero-budget edge-to-cloud sensor pipeline with real-time anomaly detection and valve control.",
        body: [
            "Engineered an end-to-end hardware and software pipeline pairing Arduino sensor telemetry with a Python/PHP backend and SQL persistence layer.",
            "Trained an anomaly detection model to trigger automated flow shutoffs during leak events, preventing water waste and infrastructure damage. Accepted and presented at an AI Conference in Malaysia.",
        ],
        stack: ["Python", "Arduino", "PHP", "SQL"],
        // link: 'https://your-paper-link.com',
    },
    {
        id: "khmer-tts-ocr",
        title: "KHMER VOICE & OCR",
        subtitle: "Low-resource Khmer document extraction and speech synthesis",
        year: "2026",
        tags: ["NLP & AUDIO", "COMPUTER VISION", "FASTAPI"],
        accent: "red",
        blurb: "End-to-end Khmer optical character recognition and neural text-to-speech pipeline.",
        body: [
            "Combined custom OpenCV preprocessing (denoising, binarization, geometric correction) with transfer-learned HuggingFace vision-language and speech models tailored for low-resource Khmer datasets.",
            "Accelerated training and inference via PyTorch with CUDA, serving the unified extraction-to-audio pipeline through scalable FastAPI REST endpoints.",
        ],
        stack: ["Python", "PyTorch (CUDA)", "HuggingFace", "FastAPI", "OpenCV"],
        // link: 'https://github.com/your-repo-link',
    },
    {
        id: "ams-portal",
        title: "AMS DEPARTMENT PORTAL",
        subtitle: "Full-stack web platform and RBAC admin suite for Applied Math & Stats",
        year: "2026",
        tags: ["FULL-STACK", "DEVOPS", "TYPESCRIPT"],
        accent: "cyan",
        blurb: "Containerized academic platform with real-time content management and automated CI/CD.",
        body: [
            "Architected the core backend REST services in NestJS alongside a dynamic React admin dashboard supporting real-time publishing and granular role-based access control.",
            "Streamlined releases using multi-stage Docker containers and automated GitLab CI/CD testing and deployment pipelines.",
        ],
        stack: ["NestJS", "TypeScript", "React", "Docker", "GitLab CI/CD"],
        // link: 'https://your-ams-demo-link.com',
    },
    {
        id: "course-recommender",
        title: "COURSE RECOMMENDER",
        subtitle: "Hybrid machine learning recommendation engine for online curricula",
        year: "2025",
        tags: ["MACHINE LEARNING", "FULL-STACK", "PYTHON"],
        accent: "yellow",
        blurb: "Personalized course discovery engine benchmarked across content and collaborative filtering models.",
        body: [
            "Evaluated and compared content-based and collaborative filtering pipelines on the Coursera dataset using Scikit-learn, Pandas, and NumPy.",
            "Deployed the production models behind Django REST endpoints with an interactive frontend. Selected as an outstanding project at the 14th Scientific Day Showcase.",
        ],
        stack: ["Python", "Django", "Scikit-learn", "Pandas", "PostgreSQL"],
    },
];

export const projectFilters = [
    "ALL",
    "COMPUTER VISION",
    "NLP & AUDIO",
    "IOT",
    "MACHINE LEARNING",
    "FULL-STACK",
] as const;
