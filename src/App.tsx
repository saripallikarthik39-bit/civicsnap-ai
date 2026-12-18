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
  DEMO_REPORTS,
  DEPARTMENT_MAP,
  generateMockComplaint,
} from './data/mockData';
import { IssueUploader } from './components/IssueUploader';
import { AnalysisCard } from './components/AnalysisCard';
import { WorldMap } from './components/WorldMap';
import { LoginPage, RegisteredUser } from './components/LoginPage';

type Panel = 'overview' | 'map' | 'report' | 'complaints' | 'dispatch' | 'settings';
type StatusFilter = 'all' | 'pending' | 'completed';

const STORAGE_KEY = 'civicsnap_v2_reports';
const USER_KEY = 'civicsnap_v2_user';
const CATEGORIES: IssueCategory[] = ['Pothole', 'Streetlight', 'Garbage', 'Water Leak', 'Other'];

export default function App() {
  const [user, setUser] = useState<RegisteredUser | null>(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const [panel, setPanel] = useState<Panel>('overview');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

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

  // Automatically loads the 6 demo complaints if nothing is saved yet
  const [reports, setReports] = useState<CivicReport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // Fallback to demo data
      }
    }
    return DEMO_REPORTS;
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }, [reports]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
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
    )}\n\nReporter: ${user?.name || 'Citizen'}\nContact (${user?.contactType === 'phone' ? 'Phone' : 'Email'}): ${user?.contact || 'N/A'}`;

    const res: AnalysisResult = {
      category,
      severity,
      confidence: isSample ? 94 : 86,
      labels: isSample
        ? ['Asphalt (97%)', 'Road Damage (94%)', 'Pothole (91%)']
        : [`${category} (86%)`, 'Outdoor', 'Municipal Infrastructure'],
      explanation: `Routed directly to ${department} with your registered contact (${user?.contact}) attached.`,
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

  // Show LoginPage before dashboard if not logged in
  if (!user) {
    return (
      <LoginPage
        onLogin={(profile) => {
          setUser(profile);
          localStorage.setItem(USER_KEY, JSON.stringify(profile));
          setPanel('overview');
        }}
      />
    );
  }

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

  const NAV_ITEMS: { id: Panel; label: string; icon: any; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'map', label: 'World Map', icon: Globe },
    { id: 'report', label: 'Report Issue', icon: ClipboardList },
    { id: 'complaints', label: 'All Complaints', icon: ListChecks, badge: sentCount },
    { id: 'dispatch', label: 'Office Dispatch', icon: Building2, badge: pendingCount },
    { id: 'settings', label: 'Export & Reset', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f5f3ef] text-stone-900 flex flex-col md:flex-row">
      {/* VERTICAL LEFT SIDEBAR */}
      <aside className="w-full md:w-64 bg-[#141210] text-stone-200 flex flex-col shrink-0 border-r border-stone-800 md:min-h-screen md:sticky md:top-0">
        <div className="p-5 flex items-center gap-3 border-b border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white leading-tight truncate">
              CivicSnap AI
            </h1>
            <p className="text-[11px] text-emerald-400 font-medium truncate">
              Operations Console
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => {
            const active = panel === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPanel(id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between gap-2 cursor-pointer transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-stone-400 hover:bg-stone-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-stone-500'}`} />
                  {label}
                </span>
                {badge !== undefined && badge > 0 && (
