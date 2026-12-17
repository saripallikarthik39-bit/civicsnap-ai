import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  AnalysisResult,
  CivicReport,
  IssueCategory,
  Language,
} from './types';
import {
  analyzeIssue,
  createReport,
  fetchReports,
  findNearbyDuplicate,
  upvoteReport,
} from './services/api';
import { IssueUploader } from './components/IssueUploader';
import { AnalysisCard } from './components/AnalysisCard';
import { DuplicateModal } from './components/DuplicateModal';
import { ReportsFeed } from './components/ReportsFeed';

export default function App() {
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSample, setIsSample] = useState(false);

  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<Language>('English');
  const [categoryHint, setCategoryHint] = useState<IssueCategory>('Pothole');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [complaintText, setComplaintText] = useState('');
  const [copied, setCopied] = useState(false);

  const [reports, setReports] = useState<CivicReport[]>([]);
  const [filter, setFilter] = useState<IssueCategory | 'All'>('All');
  const [duplicate, setDuplicate] = useState<CivicReport | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchReports().then(setReports);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(
          `Lat ${pos.coords.latitude.toFixed(4)}, Lng ${pos.coords.longitude.toFixed(4)}`
        );
        showToast('GPS coordinates captured!');
      },
      () => showToast('Unable to get location. Please type it manually.')
    );
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await analyzeIssue({
        imageBase64,
        isSamplePothole: isSample,
        location,
        description,
        language,
        categoryHint,
      });
      setResult(res);
      setComplaintText(res.complaintLetter);
    } catch {
      showToast('Could not analyze image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(complaintText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckAndSubmit = async () => {
    if (!result) return;
    const match = await findNearbyDuplicate(result.category, location);
    if (match) {
      setDuplicate(match);
    } else {
      await submitNewReport();
    }
  };

  const submitNewReport = async () => {
    if (!result) return;
    const newReport = await createReport({
      category: result.category,
      severity: result.severity,
      location: location.trim() || 'Location pending',
      description:
        description.trim() || `${result.category} reported via CivicSnap AI.`,
      imageUrl: imagePreview || undefined,
    });
    setReports((prev) => [newReport, ...prev]);
    setDuplicate(null);
    showToast('New report posted to the community feed!');
  };

  const handleUpvote = async (id: string) => {
    const updated = await upvoteReport(id);
    setReports(updated);
    setDuplicate(null);
    showToast('Added your “Me Too” support!');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">CivicSnap AI</h1>
              <p className="text-[11px] text-slate-500">
                Snap civic issues • Draft complaints • Stop duplicates
              </p>
            </div>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            Mock Mode Ready
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <IssueUploader
          imagePreview={imagePreview}
          location={location}
          description={description}
          language={language}
          categoryHint={categoryHint}
          loading={loading}
          onImageSelect={(b64, url, sample) => {
            setImageBase64(b64);
            setImagePreview(url);
            setIsSample(Boolean(sample));
          }}
          onLocationChange={setLocation}
          onDescriptionChange={setDescription}
          onLanguageChange={setLanguage}
          onCategoryHintChange={setCategoryHint}
          onUseGPS={handleUseGPS}
          onAnalyze={handleAnalyze}
        />

        {result && (
          <AnalysisCard
            result={result}
            complaintText={complaintText}
            copied={copied}
            onComplaintChange={setComplaintText}
            onCopy={handleCopy}
            onSubmitReport={handleCheckAndSubmit}
          />
        )}

        <ReportsFeed
          reports={reports}
          filter={filter}
          onFilterChange={setFilter}
          onUpvote={handleUpvote}
        />
      </main>

      {duplicate && (
        <DuplicateModal
          duplicate={duplicate}
          onUpvoteExisting={() => handleUpvote(duplicate.id)}
          onContinueNew={submitNewReport}
          onClose={() => setDuplicate(null)}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
