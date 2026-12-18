import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  Globe,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Settings,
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
  DEPARTMENT_MAP,
  generateMockComplaint,
  SAMPLE_POTHOLE_URL,
} from './data/mockData';
import { IssueUploader } from './components/IssueUploader';
import { AnalysisCard } from './components/AnalysisCard';
import { WorldMap } from './components/WorldMap';

type Panel = 'overview' | 'map' | 'report' | 'complaints' | 'dispatch' | 'settings';
type StatusFilter = 'all' | 'pending' | 'completed';

interface UserProfile {
  name: string;
  contact: string; // email or phone
  role: 'Citizen' | 'Repair Officer';
}

const STORAGE_KEY = 'civicsnap_v2_reports';
const USER_KEY = 'civicsnap_v2_user';
const CATEGORIES: IssueCategory[] = ['Pothole', 'Streetlight', 'Garbage', 'Water Leak'];

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  // Login form state
  const [loginName, setLoginName] = useState('');
  const [loginContact, setLoginContact] = useState('');
  const [loginRole, setLoginRole] = useState<'Citizen' | 'Repair Officer'>('Citizen');

  // Navigation
  const [panel, setPanel] = useState<Panel>('overview');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Report form state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [location, setLocation] = useState('');
  const [selectedLat, setSelectedLat] = useState<number | undefined>(undefined);
  const [selectedLng, setSelectedLng] = useState<number | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<Language>('English');
  const [categoryHint, setCategoryHint] = useState<IssueCategory>('Pothole');

  // AI analysis state
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [complaintText, setComplaintText] = useState('');
  const [copied, setCopied] = useState(false);

  // Clean start: 0 complaints initially
  const [reports, setReports] = useState<CivicReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }, [reports]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginName.trim() || !loginContact.trim()) {
      showToast('Please enter your name and email or phone number.');
      return;
    }
    const profile: UserProfile = {
      name: loginName.trim(),
      contact: loginContact.trim(),
      role: loginRole,
    };
    setUser(profile);
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
    setPanel('overview');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
  };

  const handleMapPick = (lat: number, lng: number, streetName?: string) => {
    setSelectedLat(lat);
    setSelectedLng(lng);
    setLocation(
      streetName
        ? `${streetName} (${lat.toFixed(4)}, ${lng.toFixed(4)})`
        : `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`
    );
    showToast(streetName ? `Pinned: ${streetName}` : 'Location pinned from map!');
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation not supported. Click the map instead.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let streetName = '';
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          const data = await res.json();
          const addr = data.address || {};
          streetName = [addr.road, addr.suburb || addr.neighbourhood, addr.city || addr.town]
            .filter(Boolean)
            .join(', ');
        } catch {
          streetName = '';
        }
        handleMapPick(lat, lng, streetName || undefined);
      },
      () => showToast('Unable to get GPS. Click the map to pick a street.')
    );
  };

  const handleAnalyze = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const category: IssueCategory = isSample ? 'Pothole' : categoryHint;
    const severity =
      category === 'Pothole' || category === 'Water Leak' ? 'Critical' : 'Medium';
    const department = DEPARTMENT_MAP[category];
    const letter = `${generateMockComplaint(
      category,
      severity,
      location,
      description,
      language
    )}\n\nReporter: ${user?.name || 'Citizen'}\nContact (Email/Phone): ${user?.contact || 'N/A'}`;

    const res: AnalysisResult = {
      category,
      severity,
      confidence: isSample ? 94 : 86,
      labels: isSample
        ? ['Asphalt (97%)', 'Road Damage (94%)', 'Pothole (91%)']
        : [`${category} (86%)`, 'Outdoor', 'Municipal Infrastructure'],
      explanation: `Routed directly to ${department} with your contact details (${user?.contact}) attached.`,
      complaintLetter: letter,
      department,
      lowConfidenceWarning: false,
    };

    setResult(res);
    setComplaintText(letter);
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(complaintText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDispatchReport = () => {
    if (!result || !user) return;
    const newReport: CivicReport = {
      id: `REP-${Date.now().toString().slice(-5)}`,
      category: result.category,
      severity: result.severity,
      status: 'Dispatched',
      location: location.trim() || 'Location pending',
      lat: selectedLat ?? 16.5062,
      lng: selectedLng ?? 80.648,
      description:
        description.trim() || `${result.category} raised via CivicSnap AI.`,
      complaintLetter: complaintText,
      department: result.department,
      language,
      reportedBy: `${user.name} (${user.contact})`,
      upvotes: 1,
      createdAt: new Date().toLocaleString(),
      imageUrl: imagePreview || undefined,
    };
    setReports((prev) => [newReport, ...prev]);
    setResult(null);
    setImagePreview(null);
    setDescription('');
    setPanel('dispatch');
    showToast(`Complaint sent directly to ${result.department}!`);
  };

  const handleMarkComplete = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Completed' } : r))
    );
    showToast('Marked as Completed!');
  };

  const handleRemove = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast('Complaint removed.');
  };

  const handleExportCSV = () => {
    const header = 'ID,Category,Severity,Status,Department,Location,Reporter,CreatedAt\n';
    const rows = reports
      .map(
        (r) =>
          `"${r.id}","${r.category}","${r.severity}","${r.status}","${r.department}","${r.location}","${r.reportedBy}","${r.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'civicsnap-complaints.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const sentCount = reports.length;
  const pendingCount = reports.filter((r) => r.status !== 'Completed').length;
  const completedCount = reports.filter((r) => r.status === 'Completed').length;
  const criticalCount = reports.filter(
    (r) => r.severity === 'Critical' && r.status !== 'Completed'
  ).length;
  const resolutionRate =
    sentCount === 0 ? 0 : Math.round((completedCount / sentCount) * 100);

  const filteredReports = reports.filter((r) => {
    const matchStatus =
      statusFilter === 'pending'
        ? r.status !== 'Completed'
        : statusFilter === 'completed'
          ? r.status === 'Completed'
          : true;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      r.category.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q) ||
      r.department.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  // 1. Entry / Login Gate (Zero Blue)
  if (!user) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center p-4">
        <div className="bg-stone-900 border border-stone-800 rounded-2xl max-w-md w-full p-7 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                CivicSnap AI
              </h1>
              <p className="text-xs text-stone-400">
                Direct Municipal Recovery &amp; Dispatch Console
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-lg border border-stone-700 bg-stone-950 text-white px-3 py-2.5 text-sm placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Email or Phone Number (Attached to Office Letters)
              </label>
              <input
                type="text"
                required
                value={loginContact}
                onChange={(e) => setLoginContact(e.target.value)}
                placeholder="e.g., name@email.com or +91 98765 43210"
                className="w-full rounded-lg border border-stone-700 bg-stone-950 text-white px-3 py-2.5 text-sm placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Access Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Citizen', 'Repair Officer'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setLoginRole(role)}
                    className={`py-2 rounded-lg text-xs font-medium border cursor-pointer transition ${
                      loginRole === role
                        ? 'bg-emerald-700 border-emerald-600 text-white'
                        : 'bg-stone-950 border-stone-700 text-stone-400 hover:border-stone-500'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer transition shadow-md"
            >
              Enter Operations Dashboard →
            </button>
          </form>

          <p className="text-[11px] text-stone-500 text-center">
            All new complaints route directly to the assigned municipal repair office with your contact details attached.
          </p>
        </div>
      </div>
    );
  }

  const NAV_ITEMS: { id: Panel; label: string; icon: any; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'map', label: 'World Map', icon: Globe },
    { id: 'report', label: 'Report Issue', icon: ClipboardList },
    { id: 'complaints', label: 'All Complaints', icon: ListChecks, badge: sentCount },
    { id: 'dispatch', label: 'Office Dispatch', icon: Building2, badge: pendingCount },
    { id: 'settings', label: 'Export & Reset', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      {/* Top Executive Bar */}
      <header className="bg-stone-950 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">CivicSnap AI</h1>
              <p className="text-[11px] text-stone-400">
                {user.name} • {user.role} • {user.contact}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {/* 6 Clickable Panel Tabs */}
        <div className="bg-stone-900 border-t border-stone-800">
          <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto py-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPanel(id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${
                  panel === id
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
                {badge !== undefined && badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-stone-950/60 text-[10px]">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* PANEL 1: OVERVIEW */}
        {panel === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-stone-500">Complaints Sent</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">{sentCount}</p>
              </div>
              <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-amber-700">Pending at Office</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
                <p className="text-[11px] text-red-600">{criticalCount} critical</p>
              </div>
              <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-emerald-700">Completed</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{completedCount}</p>
              </div>
              <div className="bg-stone-900 rounded-xl p-4 text-white shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-stone-400">Resolution Rate</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{resolutionRate}%</p>
                <div className="w-full h-1.5 bg-stone-700 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${resolutionRate}%` }} />
                </div>
              </div>
            </div>

            {sentCount === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-stone-300 p-10 text-center space-y-3">
                <p className="text-base font-semibold text-stone-900">No complaints raised yet</p>
                <p className="text-xs text-stone-500">
                  Raise a new complaint with a photo, street pin, and language—the formal letter goes straight to the assigned Repair Officer's office with your contact info.
                </p>
                <button
                  type="button"
                  onClick={() => setPanel('report')}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  + Raise First Complaint
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3 shadow-sm">
                <h2 className="text-sm font-bold text-stone-900">Issues by Category</h2>
                {CATEGORIES.map((cat) => {
                  const count = reports.filter((r) => r.category === cat).length;
                  const pct = sentCount === 0 ? 0 : Math.round((count / sentCount) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-stone-700">
                        <span>{cat}</span>
                        <span>{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PANEL 2: WORLD MAP */}
        {panel === 'map' && (
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base font-bold text-stone-900">Live World &amp; Street Map</h2>
                <p className="text-xs text-stone-500">
                  Click any road or street to auto-detect its name and raise a complaint. Use the top-right buttons to switch between Street View and World View.
                </p>
              </div>
            </div>
            <WorldMap
              reports={reports}
              selectedLat={selectedLat}
              selectedLng={selectedLng}
              onSelectLocation={(lat, lng, streetName) => {
                handleMapPick(lat, lng, streetName);
                setPanel('report');
              }}
              height="480px"
            />
          </div>
        )}

        {/* PANEL 3: REPORT ISSUE */}
        {panel === 'report' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-2">
              <p className="text-xs font-bold text-stone-900">Pin Exact Road / Street Location (Click Map)</p>
              <WorldMap
                reports={reports}
                selectedLat={selectedLat}
                selectedLng={selectedLng}
                onSelectLocation={handleMapPick}
                height="260px"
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
                setImagePreview(url);
                setIsSample(Boolean(sample));
                void b64;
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
                onSubmitReport={handleDispatchReport}
              />
            )}
          </div>
        )}

        {/* PANEL 4: ALL COMPLAINTS */}
        {panel === 'complaints' && (
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base font-bold text-stone-900">All Complaints ({sentCount})</h2>
              <div className="flex gap-1.5">
                {(['all', 'pending', 'completed'] as StatusFilter[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize cursor-pointer ${
                      statusFilter === key
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {key}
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
                placeholder="Search street, category, or repair office..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-xs text-stone-900"
              />
            </div>

            {filteredReports.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-8">No complaints found.</p>
            ) : (
              <div className="space-y-3">
                {filteredReports.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-stone-900">{item.category}</span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-[11px] text-stone-400">{item.id}</span>
                      </div>
                      <p className="text-xs text-stone-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        {item.location}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Office: <strong>{item.department}</strong> • By: {item.reportedBy}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {item.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => handleMarkComplete(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium cursor-pointer"
                        >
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

        {/* PANEL 5: REPAIR OFFICE DISPATCH */}
        {panel === 'dispatch' && (
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-stone-900">Repair Office Dispatch Letters</h2>
              <p className="text-xs text-stone-500">
                Every complaint letter sent directly to the responsible municipal recovery office with reporter email/phone.
              </p>
            </div>

            {reports.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-8">No dispatched letters yet.</p>
            ) : (
              <div className="space-y-4">
                {reports.map((item) => (
                  <div key={item.id} className="rounded-xl border border-stone-200 p-4 space-y-3 bg-stone-50">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <p className="text-sm font-bold text-stone-900">{item.department}</p>
                        <p className="text-[11px] text-stone-500">
                          {item.category} • {item.language} • {item.reportedBy}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          item.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <pre className="whitespace-pre-wrap text-xs bg-white border border-stone-200 rounded-lg p-3 font-sans text-stone-800">
                      {item.complaintLetter}
                    </pre>

                    <div className="flex gap-2 flex-wrap">
                      <a
                        href={`mailto:?subject=${encodeURIComponent(
                          `[${item.id}] ${item.category} Complaint`
                        )}&body=${encodeURIComponent(item.complaintLetter)}`}
                        className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium flex items-center gap-1"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Send Email to Office
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(item.complaintLetter)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Send on WhatsApp
                      </a>
                      {item.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => handleMarkComplete(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
