import React from 'react';
import { MapPin, ThumbsUp } from 'lucide-react';
import { CivicReport, IssueCategory } from '../types';
import { hasVoted } from '../services/api';

interface Props {
  reports: CivicReport[];
  filter: IssueCategory | 'All';
  onFilterChange: (cat: IssueCategory | 'All') => void;
  onUpvote: (id: string) => void;
}

const FILTERS: Array<IssueCategory | 'All'> = [
  'All',
  'Pothole',
  'Streetlight',
  'Garbage',
  'Water Leak',
];

const STATUS_BADGE = {
  Reported: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const ReportsFeed: React.FC<Props> = ({
  reports,
  filter,
  onFilterChange,
  onUpvote,
}) => {
  const filtered =
    filter === 'All' ? reports : reports.filter((r) => r.category === filter);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-semibold text-slate-900">
          Recent Community Reports
        </h2>
        <span className="text-xs text-slate-500">{filtered.length} reports</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onFilterChange(cat)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition cursor-pointer ${
              filter === cat
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((report) => {
          const voted = hasVoted(report.id);
          return (
            <div
              key={report.id}
              className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-slate-300 transition"
            >
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900">
                      {report.category}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                        STATUS_BADGE[report.status]
                      }`}
                    >
                      {report.status}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      • {report.sourceLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {report.location}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={voted}
                  onClick={() => onUpvote(report.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                    voted
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {voted ? 'Supported' : 'Me Too'} ({report.upvotes})
                </button>
              </div>
              <p className="text-xs text-slate-600">{report.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
