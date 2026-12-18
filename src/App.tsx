import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  AnalysisResult,
  CivicReport,
  IssueCategory,
  Language,
} from './types';
import {
  analyzeIssue,
  createReport,
  deleteReport,
  fetchReports,
  findNearbyDuplicate,
  updateReportStatus,
  upvoteReport,
} from './services/api';
import { IssueUploader } from './components/IssueUploader';
import { AnalysisCard } from './components/AnalysisCard';
import { DuplicateModal } from './components/DuplicateModal';
import { ReportsFeed } from './components/ReportsFeed';

type ActiveTab = 'report' | 'dashboard';
type DashboardFilter = 'all' | 'pending' | 'resolved';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('report');
  const [dashFilter, setDashFilter] = useState<DashboardFilter>('all');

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
    showToast('New complaint sent! View it in the Dashboard.');
  };

  const handleUpvote = async (id: string) => {
    const updated = await upvoteReport(id);
    setReports(updated);
    setDuplicate(null);
    showToast('Added your “Me Too” support!');
  };

  const handleMarkComplete = async (id: string) => {
    const updated = await updateReportStatus(id, 'Resolved');
    setReports(updated);
    showToast('Marked as Completed!');
  };

  const handleRemove = async (id: string) => {
    const updated = await deleteReport(id);
    setReports(updated);
    showToast('Issue removed from dashboard.');
  };

  const sentCount = reports.length;
  const pendingCount = reports.filter((r) => r.status !== 'Resolved').length;
  const completedCount = reports.filter((r) => r.status === 'Resolved').length;

  const dashboardReports = reports.filter((r) => {
    if (dashFilter === 'pending') return r.status !== 'Resolved';
    if (dashFilter === 'resolved') return r.status === 'Resolved';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-900">
                CivicSnap AI
              </h1>
              <p className="text-[11px] text-slate-500">
                Snap civic issues • Draft complaints • Stop duplicates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === 'report'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Report Issue
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard ({sentCount})
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Clickable Impact Stats Bar */}
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('all');
            }}
            className="bg-white rounded-xl border border-slate-200 p-3.5 text-center shadow-sm hover:border-indigo-400 transition cursor-pointer"
          >
            <p className="text-xl font-bold text-slate-900">{sentCount}</p>
            <p className="text-[11px] font-medium text-slate-500">Complaints Sent</p>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('pending');
            }}
            className="bg-white rounded-xl border border-amber-200 p-3.5 text-center shadow-sm hover:border-amber-400 transition cursor-pointer"
          >
            <p className="text-xl font-bold text-amber-600">{pendingCount}</p>
            <p className="text-[11px] font-medium text-slate-500">Pending</p>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('resolved');
            }}
            className="bg-white rounded-xl border border-emerald-200 p-3.5 text-center shadow-sm hover:border-emerald-400 transition cursor-pointer"
          >
            <p className="text-xl font-bold text-emerald-600">{completedCount}</p>
            <p className="text-[11px] font-medium text-slate-500">Completed</p>
          </button>
        </div>

        {activeTab === 'report' ? (
          <>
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
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Complaints & Issues Dashboard
                </h2>
                <p className="text-xs text-slate-500">
                  Track sent, pending, and completed complaints — remove resolved issues anytime.
                </p>
              </div>
              <div className="flex gap-1.5">
                {(['all', 'pending', 'resolved'] as DashboardFilter[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDashFilter(key)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize cursor-pointer transition ${
                      dashFilter === key
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {key === 'all'
                      ? `All (${sentCount})`
                      : key === 'pending'
                        ? `Pending (${pendingCount})`
                        : `Completed (${completedCount})`}
                  </button>
                ))}
              </div>
            </div>

            {dashboardReports.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">
                No issues in this view.
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardReports.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900">
                          {item.category}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            item.status === 'Resolved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {item.status === 'Resolved' ? 'Completed' : item.status}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          • {item.upvotes} support
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {item.location}
                      </p>
                      <p className="text-xs text-slate-600">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => handleMarkComplete(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Complete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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
