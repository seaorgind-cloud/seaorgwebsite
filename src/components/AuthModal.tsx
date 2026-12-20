import React, { useState } from 'react';
import type { MembershipTier, User } from '../types';
import { getStoredUsers, setCurrentUser } from '../services/storage';
import { ActiveEmailNotice } from './ActiveEmailNotice';
import { X, Mail, ArrowRight, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  initialTier?: MembershipTier;
  onClose: () => void;
  onSuccess: (user: User) => void;
  onGoToJoinForm?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onGoToJoinForm,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your registered mobile number or email.');
      return;
    }
    setOtpSent(true);
    setOtpInput('123456');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otpInput.trim().length < 4) {
      setError('Enter the 6-digit one-time code.');
      return;
    }

    const q = identifier.trim().toLowerCase();
    const users = getStoredUsers();
    const matched = users.find(
      (u) =>
        u.role === 'member' &&
        (u.email.toLowerCase() === q ||
          (u.phone && u.phone.replace(/\D/g, '').endsWith(q.replace(/\D/g, '') || '---')))
    );

    if (!matched) {
      setError('No enrolled member found with that email or mobile number. Please Join SEA first.');
      setOtpSent(false);
      return;
    }

    setCurrentUser(matched);
    onSuccess(matched);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/65 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0A224E] rounded-full cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-7 space-y-5">
          <div className="space-y-1.5">
            <img src="/sea-logo.png" alt="SEA" className="h-9 w-auto mb-2" />
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Welcome back</h2>
            <p className="text-xs text-slate-600">
              Sign in with a one-time code sent to your mobile or email &mdash; no passwords to
              remember.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FFF7F0] border border-[#FF6600]/40 text-xs text-[#0A224E] font-semibold">
              {error}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0A224E] mb-1.5">
                  Mobile number or email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Email address or 10-digit mobile number"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0063C6]"
                  />
                </div>
                <ActiveEmailNotice />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Send One-Time Code</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs text-slate-600">
                Enter the 6-digit one-time code for <strong className="text-[#0A224E]">{identifier}</strong>{' '}
                (demo code pre-filled: <strong>123456</strong>).
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#0063C6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-mono tracking-widest"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
              >
                Verify &amp; Open Member Portal
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-600">
              Not a member yet?{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onGoToJoinForm) onGoToJoinForm();
                }}
                className="text-[#0063C6] font-bold hover:underline cursor-pointer"
              >
                Join SEA
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
