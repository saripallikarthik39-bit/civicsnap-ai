import React from 'react';
import { AlertCircle, ThumbsUp, PlusCircle, X } from 'lucide-react';
import { CivicReport } from '../types';

interface Props {
  duplicate: CivicReport;
  onUpvoteExisting: () => void;
  onContinueNew: () => void;
  onClose: () => void;
}

export const DuplicateModal: React.FC<Props> = ({
  duplicate,
  onUpvoteExisting,
  onContinueNew,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <h3 className="font-semibold text-slate-900">Similar Nearby Report Found</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600">
          Someone already reported a <strong>{duplicate.category}</strong> nearby.
          Supporting it with <strong>“Me Too”</strong> boosts priority without creating a duplicate.
        </p>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-900">{duplicate.location}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
              {duplicate.status}
            </span>
          </div>
          <p className="text-xs text-slate-600">{duplicate.description}</p>
          <p className="text-xs font-medium text-slate-700 pt-1">
            {duplicate.upvotes} people already supported this report
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={onUpvoteExisting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ThumbsUp className="w-4 h-4" />
            Me Too (Support)
          </button>
          <button
            type="button"
            onClick={onContinueNew}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Post as New
          </button>
        </div>
      </div>
    </div>
  );
};
