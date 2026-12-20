import React from 'react';
import { Info } from 'lucide-react';

export const ACTIVE_EMAIL_NOTICE_TEXT =
  'Please use your active email. If your email storage is full, use the currently active one.';

export const ActiveEmailNotice: React.FC<{ className?: string; dark?: boolean }> = ({
  className = '',
  dark = false,
}) => (
  <p
    className={`mt-1 text-[11px] flex items-start gap-1.5 leading-snug ${
      dark ? 'text-amber-200' : 'text-amber-700'
    } ${className}`}
  >
    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
    <span>{ACTIVE_EMAIL_NOTICE_TEXT}</span>
  </p>
);
