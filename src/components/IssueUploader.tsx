import React, { useRef, useState } from 'react';
import { Bot, Camera, MapPin, Mic, MicOff, Sparkles, UploadCloud } from 'lucide-react';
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

const CATEGORIES: IssueCategory[] = [
  'Pothole',
  'Streetlight',
  'Garbage',
  'Water Leak',
  'Other',
];

const LANGUAGES: Language[] = [
  'English',
  'Telugu',
  'Hindi',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Spanish',
];

const SPEECH_LANG_MAP: Record<Language, string> = {
  English: 'en-IN',
  Telugu: 'te-IN',
  Hindi: 'hi-IN',
  Tamil: 'ta-IN',
  Kannada: 'kn-IN',
  Malayalam: 'ml-IN',
  Marathi: 'mr-IN',
  Bengali: 'bn-IN',
  Gujarati: 'gu-IN',
  Spanish: 'es-ES',
};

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
  const [customIssue, setCustomIssue] = useState('');
  const [listening, setListening] = useState(false);
  const [assistantStatus, setAssistantStatus] = useState(
    'Tap "Start Voice Assistant" and speak your problem. I will fill the form and prepare your letter.'
  );

  const handleFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      onImageSelect(result, result, false);
    };
    reader.readAsDataURL(file);
  };

  const detectCategoryFromSpeech = (text: string): IssueCategory => {
    const t = text.toLowerCase();
    if (t.includes('pothole') || t.includes('road') || t.includes('pit')) return 'Pothole';
    if (t.includes('light') || t.includes('lamp') || t.includes('dark')) return 'Streetlight';
    if (t.includes('garbage') || t.includes('trash') || t.includes('waste') || t.includes('bin'))
      return 'Garbage';
    if (t.includes('water') || t.includes('leak') || t.includes('pipe') || t.includes('drain'))
      return 'Water Leak';
    return 'Other';
  };

  const speak = (msg: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg);
    utter.lang = SPEECH_LANG_MAP[language] || 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const startVoiceCapture = (withAssistant = false) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAssistantStatus('Voice input is not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_MAP[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    if (withAssistant) {
      const prompt = 'Listening. Please tell me what civic problem you want to report.';
      setAssistantStatus(prompt);
      speak(prompt);
    }

    recognition.onresult = (event: any) => {
      const transcript: string = event.results[0][0].transcript;
      const detected = detectCategoryFromSpeech(transcript);
      onCategoryHintChange(detected);
      if (detected === 'Other') setCustomIssue(transcript);
      onDescriptionChange(description ? `${description} ${transcript}` : transcript);

      if (withAssistant) {
        const reply = `Got it! I detected ${detected} and added your complaint. Click Analyze Issue & Draft Complaint to send it.`;
        setAssistantStatus(reply);
        speak(reply);
      }
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
      setAssistantStatus('Could not hear clearly. Please tap the mic and try again.');
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-5 space-y-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-semibold text-stone-900 flex items-center gap-2">
          <Camera className="w-5 h-5 text-emerald-700" />
          1. Report a Civic Issue
        </h2>
        <button
          type="button"
          onClick={() => onImageSelect('', SAMPLE_POTHOLE_URL, true)}
          className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
        >
          Try Sample Pothole
        </button>
      </div>

      {/* AI Voice Assistant Banner */}
      <div className="rounded-xl bg-stone-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-400">AI Voice Complaint Assistant</p>
            <p className="text-[11px] text-stone-300 mt-0.5">{assistantStatus}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => startVoiceCapture(true)}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition ${
            listening
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          {listening ? 'Listening...' : 'Start Voice Assistant'}
        </button>
      </div>

      {/* Dropzone */}
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-stone-300 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-600 hover:bg-emerald-50/40 transition bg-stone-50"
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
          <div className="space-y-2 text-stone-500">
            <UploadCloud className="w-10 h-10 mx-auto text-emerald-600" />
            <p className="text-sm font-medium text-stone-700">
              Click to upload or drop a photo
            </p>
            <p className="text-xs">Pothole, streetlight, garbage, water leak, or other issue</p>
          </div>
        )}
      </div>

      {/* Category + Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Issue Category
          </label>
          <select
            value={categoryHint}
            onChange={(e) => onCategoryHintChange(e.target.value as IssueCategory)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Complaint Letter Language
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom "Other" Problem Input */}
      {categoryHint === 'Other' && (
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Type Your Problem (Other Issue)
          </label>
          <input
            type="text"
            value={customIssue}
            onChange={(e) => {
              setCustomIssue(e.target.value);
              onDescriptionChange(e.target.value);
            }}
            placeholder="e.g., Fallen tree blocking road, broken manhole cover..."
            className="w-full rounded-lg border border-amber-400 px-3 py-2 text-sm bg-amber-50 text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>
      )}

      {/* Location */}
      <div>
        <label className="block text-xs font-medium text-stone-700 mb-1">
          Location / Street Name
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder="e.g., MG Road, near Benz Circle"
            className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <button
            type="button"
            onClick={onUseGPS}
            className="px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium flex items-center gap-1 cursor-pointer border border-stone-200"
          >
            <MapPin className="w-4 h-4 text-emerald-700" />
            GPS
          </button>
        </div>
      </div>

      {/* Description with Mic Button */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-stone-700">
            Short Description (Type or Speak)
          </label>
          <button
            type="button"
            onClick={() => startVoiceCapture(false)}
            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1 cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5" />
            {listening ? 'Listening...' : 'Speak Problem'}
          </button>
        </div>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Type or click Speak Problem to dictate in your selected language..."
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
      >
        <Sparkles className="w-4 h-4" />
        {loading ? 'Analyzing & Drafting Letter...' : 'Analyze Issue & Draft Complaint'}
      </button>
    </div>
  );
};
