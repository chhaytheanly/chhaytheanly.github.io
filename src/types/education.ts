export type EducationEntry = {
    id: string;
    period: string;
    degree: string;
    field: string;
    institution: string;
    location?: string;
    status?: string;
    gpa?: string;
    grade?: string;
    accent: "cyan" | "yellow" | "red";
    summary: string;
    highlights?: string[];
    coursework?: string[];
};

export type CertificationEntry = {
    id: string;
    title: string;
    issuer: string;
    year: string;
    credentialId?: string;
    link?: string;
};

export type HonorEntry = {
    id: string;
    title: string;
    event: string;
    year: string;
    note: string;
};

export type EducationContent = {
    kicker: string;
    heading: [string, string];
    lede: string;
    entries: EducationEntry[];
    honors: HonorEntry[];
    certifications: CertificationEntry[];
};
