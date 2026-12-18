import {
  AnalysisResult,
  CivicReport,
  IssueCategory,
  Language,
  ReportStatus,
  Severity,
} from '../types';
import { INITIAL_REPORTS, generateMockComplaint } from '../data/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const STORAGE_KEY = 'civicsnap_mock_reports';
const VOTES_KEY = 'civicsnap_voted_ids';

function loadMockReports(): CivicReport[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REPORTS));
  return INITIAL_REPORTS;
}

export async function analyzeIssue(params: {
  imageBase64?: string;
  isSamplePothole?: boolean;
  location: string;
  description: string;
  language: Language;
  categoryHint?: IssueCategory;
}): Promise<AnalysisResult> {
  if (!USE_MOCK && API_BASE) {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Failed to analyze image with AWS backend.');
    return res.json();
  }

  await new Promise((r) => setTimeout(r, 900));

  const category: IssueCategory = params.isSamplePothole
    ? 'Pothole'
    : params.categoryHint || 'Pothole';

  const severity: Severity =
    category === 'Pothole' || category === 'Water Leak' ? 'Critical' : 'Medium';

  const labels = params.isSamplePothole
    ? ['Asphalt (97%)', 'Road Damage (94%)', 'Pothole (91%)', 'Street (88%)']
    : [`${category} (82%)`, 'Outdoor (90%)', 'Urban Infrastructure (76%)'];

  const confidence = params.isSamplePothole ? 94 : 82;

  return {
    category,
    severity,
    confidence,
    labels,
    explanation: `AI visual clues suggest a ${category.toLowerCase()} issue with ${severity.toLowerCase()} urgency. Please review the suggested category and complaint letter before submitting.`,
    complaintLetter: generateMockComplaint(
      category,
      severity,
      params.location,
      params.description,
      params.language
    ),
    lowConfidenceWarning: confidence < 70,
  };
}

export async function fetchReports(): Promise<CivicReport[]> {
  if (!USE_MOCK && API_BASE) {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports.');
    return res.json();
  }
  return loadMockReports();
}

export async function findNearbyDuplicate(
  category: IssueCategory,
  location: string
): Promise<CivicReport | null> {
  const reports = await fetchReports();
  const normalized = location.toLowerCase().trim();
  const match = reports.find(
    (r) =>
      r.category === category &&
      r.status !== 'Resolved' &&
      (normalized
        ? r.location.toLowerCase().includes(normalized.split(',')[0])
        : true)
  );
  return match || null;
}

export async function createReport(
  report: Omit<CivicReport, 'id' | 'upvotes' | 'createdAt' | 'status' | 'sourceLabel'>
): Promise<CivicReport> {
  if (!USE_MOCK && API_BASE) {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    if (!res.ok) throw new Error('Failed to submit report.');
    return res.json();
  }

  const newReport: CivicReport = {
    ...report,
    id: `rep-${Date.now()}`,
    status: 'Reported',
    upvotes: 1,
    createdAt: 'Just now',
    sourceLabel: 'AI-Assisted',
  };
  const updated = [newReport, ...loadMockReports()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newReport;
}

export function hasVoted(reportId: string): boolean {
  const voted: string[] = JSON.parse(localStorage.getItem(VOTES_KEY) || '[]');
  return voted.includes(reportId);
}

export async function upvoteReport(reportId: string): Promise<CivicReport[]> {
  if (hasVoted(reportId)) return fetchReports();

  const voted: string[] = JSON.parse(localStorage.getItem(VOTES_KEY) || '[]');
  localStorage.setItem(VOTES_KEY, JSON.stringify([...voted, reportId]));

  if (!USE_MOCK && API_BASE) {
    const res = await fetch(`${API_BASE}/reports/${reportId}/upvote`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to upvote report.');
    return res.json();
  }

  const updated = loadMockReports().map((r) =>
    r.id === reportId
      ? { ...r, upvotes: r.upvotes + 1, sourceLabel: 'Community-Supported' as const }
      : r
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function updateReportStatus(
  reportId: string,
  status: ReportStatus
): Promise<CivicReport[]> {
  const updated = loadMockReports().map((r) =>
    r.id === reportId
      ? {
          ...r,
          status,
          sourceLabel:
            status === 'Resolved' ? ('Resolved by Admin' as const) : r.sourceLabel,
        }
      : r
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function deleteReport(reportId: string): Promise<CivicReport[]> {
  const updated = loadMockReports().filter((r) => r.id !== reportId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
