import React, { useState } from 'react';
import { Mail, Phone, ShieldAlert, UserCheck } from 'lucide-react';

export interface RegisteredUser {
  name: string;
  contact: string;
  contactType: 'email' | 'phone';
  role: 'Citizen' | 'Repair Officer';
}

interface Props {
  onLogin: (user: RegisteredUser) => void;
}

export const LoginPage: React.FC<Props> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [contactType, setContactType] = useState<'email' | 'phone'>('email');
  const [role, setRole] = useState<'Citizen' | 'Repair Officer'>('Citizen');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!contact.trim()) {
      setError(
        contactType === 'email'
          ? 'Please enter your registered email address.'
          : 'Please enter your registered phone number.'
      );
      return;
    }
    setError('');
    onLogin({
      name: name.trim(),
      contact: contact.trim(),
      contactType,
      role,
    });
  };

  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl max-w-md w-full p-7 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              CivicSnap AI
            </h1>
            <p className="text-xs text-stone-400">
              Register to raise &amp; dispatch complaints directly
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Karthik Saripalli"
              className="w-full rounded-lg border border-stone-700 bg-stone-950 text-white px-3 py-2.5 text-sm placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1.5">
              Register Using
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setContactType('email');
                  setContact('');
                }}
                className={`py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  contactType === 'email'
                    ? 'bg-emerald-700 border-emerald-600 text-white'
                    : 'bg-stone-950 border-stone-700 text-stone-400 hover:border-stone-500'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                Email Address
              </button>
              <button
                type="button"
                onClick={() => {
                  setContactType('phone');
                  setContact('');
                }}
                className={`py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  contactType === 'phone'
                    ? 'bg-emerald-700 border-emerald-600 text-white'
                    : 'bg-stone-950 border-stone-700 text-stone-400 hover:border-stone-500'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                Phone Number
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1">
              {contactType === 'email'
                ? 'Registered Email (used for sending complaints)'
                : 'Registered Phone Number (used for WhatsApp/SMS)'}
            </label>
            <input
              type={contactType === 'email' ? 'email' : 'tel'}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={
                contactType === 'email'
                  ? 'you@example.com'
                  : '+91 98765 43210'
              }
              className="w-full rounded-lg border border-stone-700 bg-stone-950 text-white px-3 py-2.5 text-sm placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1.5">
              Access Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Citizen', 'Repair Officer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    role === r
                      ? 'bg-amber-600 border-amber-500 text-white'
                      : 'bg-stone-950 border-stone-700 text-stone-400 hover:border-stone-500'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  {r}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-950/60 border border-red-900 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer transition shadow-md"
          >
            Continue to Dashboard →
          </button>
        </form>

        <p className="text-[11px] text-stone-500 text-center">
          Your registered email or phone number will automatically be attached to every complaint dispatched to the Repair Office.
        </p>
      </div>
    </div>
  );
};
