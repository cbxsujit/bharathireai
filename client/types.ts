
export enum AppView {
  HR_DASHBOARD = 'HR_DASHBOARD',
  JOB_SETUP = 'JOB_SETUP',
  SETTINGS = 'SETTINGS',
  CANDIDATE_LANDING = 'CANDIDATE_LANDING',
  INTERVIEW_SESSION = 'INTERVIEW_SESSION',
  ANALYSIS_REPORT = 'ANALYSIS_REPORT',
  CANDIDATE_HISTORY = 'CANDIDATE_HISTORY'
}

export interface AppSettings {
  strictness: 'Low' | 'Medium' | 'High';
  defaultDuration: number; // in minutes
  enableVideoAnalysis: boolean;
  companyName: string;
  language: string;
}

export interface ResumeAnalysisResult {
  overallScore: number;
  skillsMatch: { score: number; analysis: string };
  experienceMatch: { score: number; analysis: string };
  educationMatch: { score: number; analysis: string };
  strengths: string[];
  gaps: string[];
  missingKeywords: string[];
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  resumeText: string;
  jobId: string;
  jobTitle?: string;
  matchScore?: number;
  matchReasoning?: string[]; // Kept for backward compatibility
  detailedAnalysis?: ResumeAnalysisResult; // New detailed field
  interviewStatus: 'PENDING' | 'SCHEDULED' | 'COMPLETED';
  interviewLanguage?: string;
  transcript?: string;
  snapshots?: string[]; // Base64 images captured during interview
  interviewDate?: string;
  finalAnalysis?: InterviewAnalysis;
}

export interface JobPosition {
  id: string;
  title: string;
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text?: string;
  timestamp: number;
}

export interface InterviewAnalysis {
  technicalScore: number;
  softSkillScore: number;
  bodyLanguageNotes: string;
  summary: string;
  recommendation: 'HIRE' | 'CONSIDER' | 'REJECT';
}

export enum InterviewState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
}
