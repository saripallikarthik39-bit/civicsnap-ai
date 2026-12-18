export type IssueCategory = 'Pothole' | 'Streetlight' | 'Garbage' | 'Water Leak' | 'Other';
export type Severity = 'Low' | 'Medium' | 'Critical';
export type ReportStatus = 'Dispatched' | 'In Progress' | 'Completed';
export type Language =
  | 'English'
  | 'Telugu'
  | 'Hindi'
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Marathi'
  | 'Bengali'
  | 'Gujarati'
  | 'Spanish';

export interface AnalysisResult {
  category: IssueCategory;
  severity: Severity;
  confidence: number;
  labels: string[];
  explanation: string;
  complaintLetter: string;
  department: string;
  lowConfidenceWarning?: boolean;
}

export interface CivicReport {
  id: string;
  category: IssueCategory;
  severity: Severity;
  status: ReportStatus;
  location: string;
  lat?: number;
  lng?: number;
  description: string;
  complaintLetter: string;
  department: string;
  language: Language;
  reportedBy: string;
  upvotes: number;
  createdAt: string;
  imageUrl?: string;
}
