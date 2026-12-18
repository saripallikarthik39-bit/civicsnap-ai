import React, { useRef } from 'react';
import { Camera, MapPin, Sparkles, UploadCloud } from 'lucide-react';
import { IssueCategory, Language } from '../types';
import { SAMPLE_POTHOLE_URL } from '../data/mockData';

interface Props {
  imagePreview: string | null;
  location: string;
  description: string;
  language: Language;
  categoryHint: IssueCategory;
  loading: boolean;
  onImageSelect: (base64: string, previewUrl: string, isSample?: boolean) => void;
  onLocationChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onLanguageChange: (val: Language) => void;
  onCategoryHintChange: (val: IssueCategory) => void;
  onUseGPS: () => void;
  onAnalyze: () => void;
}

const CATEGORIES: IssueCategory[] = ['Pothole', 'Streetlight', 'Garbage', 'Water Leak'];
const LANGUAGES: Language[] = ['English', 'Telugu', 'Hindi'];

export const IssueUploader: React.FC<Props> = ({
  imagePreview,
  location,
  description,
  language,
  categoryHint,
  loading,
  onImageSelect,
  onLocationChange,
  onDescriptionChange,
  onLanguageChange,
  onCategoryHintChange,
  onUseGPS,
  onAnalyze,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      onImageSelect(result, result, false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Camera className="w-5 h-5 text-indigo-600" />
          1. Report a Civic Issue
        </h2>
        <button
          type="button"
          onClick={() => onImageSelect('', SAMPLE_POTHOLE_URL, true)}
          className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
        >
          Try Sample Pothole
        </button>
      </div>

      {/* Dropzone */}
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/40 transition bg-slate-50/50"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {imagePreview ? (
          <img
            src={imagePreview}
            alt="Civic issue preview"
            className="mx-auto max-h-56 rounded-lg object-cover shadow-sm"
          />
        ) : (
          <div className="space-y-2 text-slate-500">
            <UploadCloud className="w-10 h-10 mx-auto text-indigo-500" />
            <p className="text-sm font-medium text-slate-700">
              Click to upload or drop a photo
            </p>
            <p className="text-xs">Pothole, broken streetlight, garbage dump, or water leak</p>
          </div>
        )}
      </div>

      {/* Category Hint + Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Issue Category (Optional Hint)
          </label>
          <select
            value={categoryHint}
            onChange={(e) => onCategoryHintChange(e.target.value as IssueCategory)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Complaint Letter Language
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Location */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Location / Street Name
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder="e.g., MG Road, near Benz Circle"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={onUseGPS}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium flex items-center gap-1 cursor-pointer border border-slate-200"
          >
            <MapPin className="w-4 h-4 text-indigo-600" />
            GPS
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Short Description (Optional)
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Add any helpful detail (e.g., deep pothole near school gate)..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={loading || !imagePreview}
        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
      >
        <Sparkles className="w-4 h-4" />
        {loading ? 'Analyzing with AI...' : 'Analyze Issue & Draft Complaint'}
      </button>
    </div>
  );
};
