import React from 'react';
import { ArrowRight, ArrowUpRight, ShieldCheck, Users, Scale, Sparkles } from 'lucide-react';

interface HeroBannerProps {
  onJoinClick: () => void;
  onExploreEvents: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onJoinClick, onExploreEvents }) => {
  return (
    <section className="relative bg-[#0d0f12] text-white overflow-hidden border-b border-slate-800">
      {/* Subtle radial glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-orange-400"></span>
              <span>Empowering IT Professionals</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              Strengthening the IT Workforce Across India
            </h1>

            <p className="text-base sm:text-lg text-slate-300 font-normal max-w-xl leading-relaxed">
              Join the Software Employees Association to build a thriving career, access resources, and advocate for fair workplace practices.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onJoinClick}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
              >
                <span>Join SEA from ₹200/yr</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreEvents}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-all text-sm"
              >
                <span>Explore Events &amp; Workshops</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 max-w-md text-xs">
              <div>
                <p className="font-extrabold text-base text-white">10,000+</p>
                <p className="text-slate-400 text-[11px]">Verified Members</p>
              </div>
              <div>
                <p className="font-extrabold text-base text-white">₹200 / ₹1,000</p>
                <p className="text-slate-400 text-[11px]">Annual Membership</p>
              </div>
              <div>
                <p className="font-extrabold text-base text-white">4 City Chapters</p>
                <p className="text-slate-400 text-[11px]">Pan-India Presence</p>
              </div>
            </div>
          </div>

          {/* Right Static Image (User Provided Banner) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900 group">
              <img
                src="/hero-banner.jpg"
                alt="Strengthening the IT Workforce Across India"
                className="w-full h-auto max-h-[460px] object-cover object-right sm:object-center transform group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f12]/80 via-transparent to-transparent pointer-events-none" />

              {/* Floating overlay pill */}
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/90 backdrop-blur-md p-3 rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-bold text-white text-[11px]">Software Employees Association</span>
                </div>
                <span className="text-blue-400 font-bold text-[10px] uppercase tracking-wider">
                  Official Portal
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
