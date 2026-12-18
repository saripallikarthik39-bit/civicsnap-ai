import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Globe,
  LayoutDashboard,
  MapPin,
  Search,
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
import { WorldMap } from './components/WorldMap';

type ActiveTab = 'report' | 'dashboard';
type DashboardFilter = 'all' | 'pending' | 'resolved';
const CATEGORIES: IssueCategory[] = ['Pothole', 'Streetlight', 'Garbage', 'Water Leak'];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [dashFilter, setDashFilter] = useState<DashboardFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [imageBase64, setImageBase64] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSample, setIsSample] = useState(false);

  const [location, setLocation] = useState('');
  const [selectedLat, setSelectedLat] = useState<number | undefined>(undefined);
  const [selectedLng, setSelectedLng] = useState<number | undefined>(undefined);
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

  const handleMapPick = (lat: number, lng: number) => {
    setSelectedLat(lat);
    setSelectedLng(lng);
    setLocation(`Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`);
    showToast('Location pinned from map!');
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleMapPick(pos.coords.latitude, pos.coords.longitude);
      },
      () => showToast('Unable to get location. Click the map to pin it.')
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
      lat: selectedLat ?? 16.5062,
      lng: selectedLng ?? 80.648,
      description:
        description.trim() || `${result.category} reported via CivicSnap AI.`,
      imageUrl: imagePreview || undefined,
    });
    setReports((prev) => [newReport, ...prev]);
    setDuplicate(null);
    setActiveTab('dashboard');
    showToast('Complaint pinned to global map & added to Dashboard!');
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
  const criticalCount = reports.filter(
    (r) => r.severity === 'Critical' && r.status !== 'Resolved'
  ).length;
  const resolutionRate =
    sentCount === 0 ? 0 : Math.round((completedCount / sentCount) * 100);

  const dashboardReports = reports.filter((r) => {
    const matchesStatus =
      dashFilter === 'pending'
        ? r.status !== 'Resolved'
        : dashFilter === 'resolved'
          ? r.status === 'Resolved'
          : true;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      r.category.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      {/* Executive Dark Charcoal Header (Zero Blue) */}
      <header className="bg-stone-950 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight tracking-tight">
                CivicSnap AI
              </h1>
              <p className="text-[11px] text-stone-400">
                Global Civic Operations &amp; Complaint Command Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === 'dashboard'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard ({sentCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
                activeTab === 'report'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Report Issue
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Executive KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('all');
            }}
            className="bg-white rounded-xl border border-stone-200 p-4 text-left shadow-sm hover:border-stone-400 transition cursor-pointer"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Complaints Sent
            </p>
            <p className="text-2xl font-bold text-stone-900 mt-1">{sentCount}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">All tracked locations</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('pending');
            }}
            className="bg-white rounded-xl border border-amber-200 p-4 text-left shadow-sm hover:border-amber-400 transition cursor-pointer"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              Pending Action
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
            <p className="text-[11px] text-red-600 font-medium mt-0.5">
              {criticalCount} Critical priority
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setDashFilter('resolved');
            }}
            className="bg-white rounded-xl border border-emerald-200 p-4 text-left shadow-sm hover:border-emerald-400 transition cursor-pointer"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Completed
            </p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{completedCount}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Ready to archive/remove</p>
          </button>

          <div className="bg-stone-900 rounded-xl p-4 text-white shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Resolution Rate
            </p>
            <p className="text-2xl font-bold text-teal-400 mt-1">{resolutionRate}%</p>
            <div className="w-full h-1.5 bg-stone-700 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-teal-400 rounded-full transition-all"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>
          </div>
        </div>

        {activeTab === 'dashboard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Interactive World Map + Category Breakdown */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-teal-600" />
                    Global Complaints Map
                  </h2>
                  <span className="text-[11px] text-stone-500">Click pin for details</span>
                </div>
                <WorldMap
                  reports={reports}
                  selectedLat={selectedLat}
                  selectedLng={selectedLng}
                  onSelectLocation={(lat, lng) => {
                    handleMapPick(lat, lng);
                    setActiveTab('report');
                  }}
                  height="280px"
                />
                <p className="text-[11px] text-stone-500">
                  Tip: Click anywhere on the map to pin a new complaint and open the reporting form.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-stone-900">
                  Issues by Category
                </h3>
                <div className="space-y-2.5">
                  {CATEGORIES.map((cat) => {
                    const count = reports.filter((r) => r.category === cat).length;
                    const pct = sentCount === 0 ? 0 : Math.round((count / sentCount) * 100);
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-stone-700">
                          <span>{cat}</span>
                          <span>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-600 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Complaints & Issues Queue */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Complaints &amp; Issues Queue
                  </h2>
                  <p className="text-xs text-stone-500">
                    Filter, search, mark complete, or remove resolved entries.
                  </p>
                </div>

                <div className="flex gap-1.5">
                  {(['all', 'pending', 'resolved'] as DashboardFilter[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDashFilter(key)}
                      className={`text-xs px-3 py-1.5 rounded-full font-medium cursor-pointer transition ${
                        dashFilter === key
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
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

              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by location, category, or description..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {dashboardReports.length === 0 ? (
                <div className="text-center py-10 text-sm text-stone-500">
                  No matching issues found.
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardReports.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-stone-300 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-stone-900">
                            {item.category}
                          </span>
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                              item.status === 'Resolved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : item.severity === 'Critical'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {item.status === 'Resolved' ? 'Completed' : item.status}
                          </span>
                          <span className="text-[11px] text-stone-400">
                            • {item.upvotes} support
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-teal-600" />
                          {item.location}
                        </p>
                        <p className="text-xs text-stone-600">{item.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.status !== 'Resolved' && (
                          <button
                            type="button"
                            onClick={() => handleMarkComplete(item.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Complete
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
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-2">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-teal-600" />
                Pick Complaint Location on World Map
              </h2>
              <WorldMap
                reports={reports}
                selectedLat={selectedLat}
                selectedLng={selectedLng}
                onSelectLocation={handleMapPick}
                height="240px"
              />
            </div>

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
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
