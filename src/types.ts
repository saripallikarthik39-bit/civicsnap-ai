export type IssueCategory = 'Pothole' | 'Streetlight' | 'Garbage' | 'Water Leak';
export type Severity = 'Low' | 'Medium' | 'Critical';
export type ReportStatus = 'Reported' | 'In Progress' | 'Resolved';
export type Language = 'English' | 'Telugu' | 'Hindi';

export interface AnalysisResult {
  category: IssueCategory;
  severity: Severity;
  confidence: number;
  labels: string[];
  explanation: string;
  complaintLetter: string;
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
  upvotes: number;
  createdAt: string;
  imageUrl?: string;
  sourceLabel: 'AI-Assisted' | 'Community-Supported' | 'Resolved by Admin';
}
