import React from 'react';
import { ArrowRight, Briefcase, Scale, Users, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  onJoinClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onJoinClick, onExploreClick }) => {
  return (
    <section className="relative hero-gradient text-white overflow-hidden py-16 md:py-24 border-b border-slate-800">
      {/* Background glow effects */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-950/80 border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              SEA brings software people together
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Your career.<br />
              Your rights.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300">
                Our collective voice.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-normal max-w-xl leading-relaxed">
              Advancing Careers, Protecting Rights, Building Community.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onJoinClick}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-base"
              >
                <span>Join the community</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/90 hover:border-slate-600 transition-all text-base"
              >
                Explore our mission
              </button>
            </div>

            <p className="text-xs text-slate-400 font-light pt-2">
              Community for people who work with digital tech.
            </p>
          </div>

          {/* Right Column: Hero Visual Card (matching wireframe) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl text-slate-900 border border-slate-100 relative group">
              <div className="space-y-6">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                    Official Digital Welcome Space
                  </span>
                  <h3 className="text-3xl font-extrabold text-slate-950 mt-2 tracking-tight">
                    Better.<br />
                    <span className="text-blue-600">Together.</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {/* Highlight 1 */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100 hover:bg-blue-100/80 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Grow your careers</p>
                      <p className="text-xs text-slate-600">Mentorship &amp; skills progression</p>
                    </div>
                  </div>

                  {/* Highlight 2 */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-100 hover:bg-amber-100/80 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                      <Scale className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Know your rights</p>
                      <p className="text-xs text-slate-600">Legal awareness &amp; fair contracts</p>
                    </div>
                  </div>

                  {/* Highlight 3 */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-100 hover:bg-emerald-100/80 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Find your people</p>
                      <p className="text-xs text-slate-600">Tech collective &amp; city chapters</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Over 10,000+ members
                  </span>
                  <span>Karnataka &bull; Telangana &bull; Maharashtra</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
