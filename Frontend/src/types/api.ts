export type Severity = 'low' | 'medium' | 'high';

export interface User {
  _id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token?: string;
}

export interface TechnicalQuestion {
  question: string;
  intention: string;
  answer: string;
}

export interface BehaviouralQuestion {
  question: string;
  intention: string;
  answer: string;
}

export interface SkillGap {
  skill: string;
  severity: Severity;
}

export interface PreparationDay {
  day: number;
  focus: Severity;
  tasks: string;
}

export interface InterviewReport {
  _id: string;
  jobDescription: string;
  resume?: string;
  selfDescription: string;
  matchScore: number;
  technicalQuestion: TechnicalQuestion[];
  behaviouralQuestion: BehaviouralQuestion[];
  skillGap: SkillGap[];
  preparationPlan: PreparationDay[];
  user?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportSummary {
  _id: string;
  jobDescription: string;
  selfDescription: string;
  matchScore: number;
  createdAt: string;
}

export interface TailoredExperience {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface TailoredEducation {
  institution: string;
  degree: string;
  year: string;
}

export interface TailoredProject {
  name: string;
  description: string;
  tech: string;
}

export interface TailoredResume {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  summary: string;
  skills: string[];
  experience: TailoredExperience[];
  education: TailoredEducation[];
  projects: TailoredProject[];
  certifications: string[];
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}
