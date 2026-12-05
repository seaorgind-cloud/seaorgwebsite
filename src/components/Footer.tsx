import React from 'react';
import type { RouteKey } from '../types';
import { APPROACH_SHORT, TELE_MANAS_HELPLINE } from '../data/seaContent';
import { Lock, Phone, Mail, MapPin, HeartHandshake } from 'lucide-react';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
  onNavigateAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onNavigateAdmin }) => {
  return (
    <footer className="bg-[#0A224E] text-slate-300 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-block bg-white px-3.5 py-2 rounded-xl">
              <img src="/sea-logo.png" alt="SEA - Software Employees Association" className="h-11 w-auto" />
            </div>

            <p className="text-xs text-slate-300 leading-relaxed max-w-md font-medium">
              {APPROACH_SHORT}
            </p>

            <div className="pt-1 text-xs text-slate-300 space-y-1.5">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                <span>Serving IT &amp; ITES Professionals Across India</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#0063C6] shrink-0" />
                <span>
                  Community Helpline / WhatsApp:{' '}
                  <a
                    href="https://wa.me/917989389999"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white font-semibold underline"
                  >
                    +91 79893 89999
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                <span>
                  Email:{' '}
                  <a href="mailto:seaorgind@gmail.com" className="hover:text-white font-semibold underline">
                    seaorgind@gmail.com
                  </a>
                </span>
              </p>
            </div>

            {/* Social Links */}
            <div className="pt-2 flex items-center gap-2.5">
              <a
                href="https://wa.me/917989389999"
                target="_blank"
                rel="noreferrer"
                title="WhatsApp (+91 79893 89999)"
                className="px-3 py-1.5 rounded-lg bg-[#0063C6] hover:bg-[#FF6600] text-white text-[11px] font-bold transition-colors"
              >
                WA
              </a>
              {[
                { label: 'LinkedIn', short: 'in' },
                { label: 'X', short: 'X' },
                { label: 'Instagram', short: 'IG' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onNavigate('contact')}
                  title={s.label}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#0063C6] text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>

          {/* Focus Areas */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Focus Areas
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { route: 'community' as RouteKey, label: 'Community & Circles' },
                { route: 'jobs' as RouteKey, label: 'Jobs & Referrals' },
                { route: 'learn' as RouteKey, label: 'Learn & Tech Talks' },
                { route: 'mentorship' as RouteKey, label: 'Mentorship' },
                { route: 'wellbeing' as RouteKey, label: 'Wellbeing' },
                { route: 'social-impact' as RouteKey, label: 'Social Impact' },
                { route: 'civic-connect' as RouteKey, label: 'Civic Connect' },
              ].map((item) => (
                <li key={item.route}>
                  <button
                    onClick={() => onNavigate(item.route)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer PDF Links: Contact · FAQ · Volunteer · Partner with us · Code of Conduct · Privacy · Terms */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Get Involved &amp; Policies
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {[
                { route: 'join' as RouteKey, label: 'Join SEA' },
                { route: 'events' as RouteKey, label: 'Events' },
                { route: 'donate' as RouteKey, label: 'Donate to SEA' },
                { route: 'volunteer' as RouteKey, label: 'Volunteer' },
                { route: 'partner' as RouteKey, label: 'Partner with us' },
                { route: 'contact' as RouteKey, label: 'Contact' },
                { route: 'faq' as RouteKey, label: 'FAQ' },
                { route: 'code-of-conduct' as RouteKey, label: 'Code of Conduct' },
                { route: 'privacy' as RouteKey, label: 'Privacy Policy' },
                { route: 'terms' as RouteKey, label: 'Terms of Use' },
              ].map((item) => (
                <button
                  key={item.route}
                  onClick={() => onNavigate(item.route)}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Wellbeing Helpline Strip */}
            <div className="mt-4 p-3.5 rounded-2xl bg-white/10 border border-white/15 text-xs space-y-1">
              <p className="font-bold text-white flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>Need to talk to someone? (24x7)</span>
              </p>
              <p className="text-[11px] text-slate-300">
                Tele-MANAS National Helpline: <strong className="text-white">{TELE_MANAS_HELPLINE.shortNumber}</strong> or{' '}
                <strong className="text-white">{TELE_MANAS_HELPLINE.tollFree}</strong> &bull; Emergency: <strong className="text-white">{TELE_MANAS_HELPLINE.emergency}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Software Employees Association (SEA). All rights reserved.
          </p>
          <button
            onClick={onNavigateAdmin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <Lock className="w-3 h-3 text-[#FF6600]" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
