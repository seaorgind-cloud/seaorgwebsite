import React from 'react';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

interface MembershipPlansProps {
  onSelectPlan: (tier: 'standard' | 'premium') => void;
}

export const MembershipPlans: React.FC<MembershipPlansProps> = ({ onSelectPlan }) => {
  return (
    <section id="membership" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              Become a SEA Member
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Two plans. One community.
            </h2>
          </div>
          <div className="text-right md:text-right">
            <p className="text-slate-600 text-sm font-medium">
              Choose your annual membership.
            </p>
            <p className="text-slate-400 text-xs mt-0.5">
              Register, verify your email, and pay to get your ID.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Standard Plan (₹200/year) */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Standard</h3>
                <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
                  Annual
                </span>
              </div>

              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">₹200</span>
                <span className="text-slate-500 text-sm font-medium">/ year</span>
              </div>

              <p className="text-xs text-slate-500 mb-8 pb-4 border-b border-slate-100">
                Standard membership plan renewed annually.
              </p>

              <ul className="space-y-3.5 mb-8 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Email registration and OTP verification</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Membership ID after successful payment</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Free RSVP access to community meetups &amp; discussions</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Participate in worker campaigns &amp; petitions</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectPlan('standard')}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm transition-all"
            >
              <span>Choose Standard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Premium Plan (₹1000/year) */}
          <div className="bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
            {/* Top gold badge */}
            <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-amber-600 text-slate-950 font-extrabold text-[11px] px-4 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> Recommended
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white">Premium</h3>
                  <p className="text-xs text-amber-300/90 font-medium">Full Legal &amp; Career Protection</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-slate-800 text-amber-400 rounded-full border border-amber-400/30">
                  Annual
                </span>
              </div>

              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl sm:text-5xl font-extrabold text-white">₹1,000</span>
                <span className="text-slate-400 text-sm font-medium">/ year</span>
              </div>

              <p className="text-xs text-slate-400 mb-8 pb-4 border-b border-slate-800">
                Premium membership plan renewed per year.
              </p>

              <ul className="space-y-3.5 mb-8 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Email registration and OTP verification</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Official Verified Gold Digital Member Card</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-amber-200 font-medium">100% Free or 50% off on all paid events &amp; masterclasses</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Direct 1-on-1 Legal counsel consultation for wrongful PIP/termination</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Voting rights in SEA National Council resolutions</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectPlan('premium')}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 active:scale-[0.99] shadow-lg shadow-amber-400/20 transition-all"
            >
              <span>Choose Premium</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-xs text-slate-400">
            Cancel any time from your account, continuous protection and empowerment.
          </p>
        </div>
      </div>
    </section>
  );
};
