import type { EducationContent } from "../types/education";

export const education: EducationContent = {
    kicker: "// FILE 04 — ACADEMIC ARCHIVE",
    heading: ["ACADEMIC", "RECORD"],
    lede: "Formal training in mathematics, statistics, and computer engineering — the theoretical foundation behind every model and backend system I ship.",

    entries: [
        {
            id: "itc-ams",
            period: "2022 — PRESENT",
            degree: "Engineering's Degree in Data Science",
            field: "Applied Mathematics & Statistics",
            institution: "Institute of Technology of Cambodia (ITC)",
            location: "Phnom Penh, Cambodia",
            status: "IN PROGRESS",
            grade: "A",
            accent: "cyan",
            summary:
                "Core undergraduate engineering curriculum combining mathematical analysis, probability, statistical modeling, and software systems.",
            highlights: [
                "ML Researcher & Secretary at ReDA Laboratory, ITC",
                "I hold deep interests in theoretical Machine Learning and I hold research under the supervision of Dr. HAS Sothea, focusing on Natural Language Processing and Optimization.",
                "Mathematics & Programming Teaching Assistant (Advanced Calculus I–III and R)",
            ],
            coursework: [
                "Linear Algebra",
                "Advanced Calculus",
                "Probability & Statistics",
                "Numerical Methods",
                "Machine Learning",
                "Data Structures & Algorithms",
            ],
        },
        {
            id: "high-school",
            period: "2017 — 2022",
            degree: "BACCALAUREATE / HIGH SCHOOL DIPLOMA",
            field: "Science Track",
            institution: "Reaksmey Sophorn High School",
            location: "Cambodia",
            status: "COMPLETED",
            accent: "yellow",
            summary:
                "Replace this template entry with your secondary education, preparatory program, or an exchange/bootcamp record.",
            highlights: [
                "Mathematics & Science Olympiad Competitor",
                "Student Council Member",
                "Volunteer at Local STEM Outreach Programs",
            ],
            coursework: [
                "Mathematics",
                "Physics",
                "Khmer Literature",
                "English Literature",
                "Chemistry",
                "Biology",
                "History",
            ],
        },
    ],

    honors: [
        {
            id: "ai-conf-malaysia",
            title: "Conference Paper Presentations (Netra Sense & HydroGuard IoT)",
            event: "AI Conference in Malaysia",
            year: "2026",
            note: "Accepted and presented applied computer vision and IoT anomaly-detection research.",
        },
        {
            id: "scientific-day-14",
            title: "Outstanding Project Selection — Course Recommender",
            event: "14th Scientific Day Showcase",
            year: "2025",
            note: "Selected for hybrid content and collaborative filtering recommendation engine.",
        },
        {
            id: "MoEYS-scholarship",
            title: "Ministry of Education, Youth and Sport Scholarship",
            event: "MoEYS Scholarship Program",
            year: "2022",
            note: "Awarded full scholarship for undergraduate studies in ITE, RUPP",
        },
    ],

    certifications: [
        {
            id: "AI Engineer",
            title: "AI Engineer",
            issuer: "Issuing Organization AI Farm Robotics",
            year: "2026",
            // link: 'https://credential-url.com',
        },
        {
            id: "cert-template-2",
            title: "IEEE Certified AI Practitioner",
            issuer: "Issuing Organization ICAI",
            year: "2025",
        },
        {
            id: "cert-template-3",
            title: "14th Scientific Day Showcase - Outstanding Project Selection",
            issuer: "Issuing Organization RIC",
            year: "2024",
        },
    ],
};
