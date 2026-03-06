export interface Experience {
    title: string;
    company: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
}

export interface Education {
    school: string;
    degree: string;
    field?: string;
    gradDate: string;
    gpa: string;
}

export interface PersonalInfo {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
}

export interface ResumeData {
    personal: PersonalInfo;
    summary: string;
    experiences: Experience[];
    educations: Education[];
    skills: string[];
}

export interface Resume {
    id: number | string;
    name: string;
    content: string; // The JSON stringified version of ResumeData from the backend
    created_at: string;
    updated_at?: string;
    ats_analysis_date?: string;
    ats_score?: number;
    job_match_date?: string;
    job_match_score?: number;
}
