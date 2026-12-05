import React from 'react';
import type { RouteKey } from '../types';
import { Lock, LogIn, UserPlus } from 'lucide-react';

interface MemberAuthGateProps {
  actionLabel?: string;
  onOpenLogin: () => void;
  onJoin: (route: RouteKey) => void;
  onAfterTrigger?: () => void;
  compact?: boolean;
}

export const MemberAuthGate: React.FC<MemberAuthGateProps> = ({
  actionLabel = 'continue with this action',
  onOpenLogin,
  onJoin,
  onAfterTrigger,
  compact = false,
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#F7F9FC] border border-[#0063C6]/25 text-center space-y-4 ${
        compact ? 'p-5' : 'p-6 sm:p-7'
      }`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#0063C6]/10 text-[#0063C6] flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>
      <div className="space-y-1.5">
        <h4 className="text-base font-extrabold text-[#0A224E]">SEA Member Login Required</h4>
        <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
          Please sign in with your SEA Member account or Join SEA (100% free) to {actionLabel}.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => {
            if (onAfterTrigger) onAfterTrigger();
            onOpenLogin();
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Member Login</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (onAfterTrigger) onAfterTrigger();
            onJoin('join');
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FF6600] hover:bg-[#e85d00] text-white text-xs font-bold cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Join SEA (Free)</span>
        </button>
      </div>
    </div>
  );
};
