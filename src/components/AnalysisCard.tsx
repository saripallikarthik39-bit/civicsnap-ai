import React from 'react';
import { AlertTriangle, Check, Copy, Download, Mail, MessageCircle, Send } from 'lucide-react';
import { AnalysisResult } from '../types';

interface Props {
  result: AnalysisResult;
  complaintText: string;
  copied: boolean;
  onComplaintChange: (val: string) => void;
  onCopy: () => void;
  onSubmitReport: () => void;
}

const SEVERITY_STYLES = {
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Critical: 'bg-red-50 text-red-700 border-red-200',
};

export const AnalysisCard: React.FC<Props> = ({
  result,
  complaintText,
  copied,
  onComplaintChange,
  onCopy,
  onSubmitReport,
}) => {
  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `Civic Issue Report: ${result.category} (${result.severity})`
  )}&body=${encodeURIComponent(complaintText)}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(complaintText)}`;

  const handleDownload = () => {
    const blob = new Blob([complaintText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CivicSnap-${result.category}-Complaint.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
            AI-Assisted Suggestion
          </span>
          <h3 className="text-lg font-semibold text-slate-900">
            {result.category} Detected
          </h3>
        </div>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full border ${
            SEVERITY_STYLES[result.severity]
          }`}
        >
          {result.severity} Severity
        </span>
      </div>

      {result.lowConfidenceWarning && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>AI confidence is low. Please review and adjust the category and details before submitting.</p>
        </div>
      )}

      <p className="text-sm text-slate-600">{result.explanation}</p>

      <div className="flex flex-wrap gap-1.5">
        {result.labels.map((label) => (
          <span
            key={label}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium"
          >
            {label}
          </span>
        ))}
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Editable Formal Complaint Letter
        </label>
        <textarea
          rows={7}
          value={complaintText}
          onChange={(e) => onComplaintChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 p-3 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          Review before sending. Email and WhatsApp buttons open pre-filled drafts — nothing sends automatically.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
        <a
          href={mailtoHref}
          className="py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Mail className="w-4 h-4" />
          Email
        </a>
      </div>

      <button
        type="button"
        onClick={onSubmitReport}
        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer shadow-sm"
      >
        <Send className="w-4 h-4" />
        Check Duplicates & Post Report
      </button>
    </div>
  );
};
