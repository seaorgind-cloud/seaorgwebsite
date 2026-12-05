import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface BannerSlide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryCtaText: string;
  primaryAction: () => void;
  secondaryCtaText: string;
  secondaryAction: () => void;
  badgeText: string;
}

interface AutoScrollBannerProps {
  onJoinClick: () => void;
  onExploreEvents: () => void;
  onExploreCampaigns: () => void;
  onExploreRights: () => void;
}

export const AutoScrollBanner: React.FC<AutoScrollBannerProps> = ({
  onJoinClick,
  onExploreEvents,
  onExploreCampaigns,
  onExploreRights,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);

  const slides: BannerSlide[] = [
    {
      id: 'slide-1',
      tag: 'Empowering IT Professionals Across India',
      tagColor: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
      title: 'Strengthening the IT Workforce Across India',
      subtitle: 'Advancing Careers • Protecting Rights • Building Community',
      description: 'Join over 10,000+ software engineers, QA specialists, and tech professionals across India building thriving careers with transparent workplace practices.',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Software engineers collaborating with code',
      primaryCtaText: 'Join SEA from ₹200/yr',
      primaryAction: onJoinClick,
      secondaryCtaText: 'Explore Upcoming Events',
      secondaryAction: onExploreEvents,
      badgeText: '10,000+ Verified Members',
    },
    {
      id: 'slide-2',
      tag: 'Legal Protection & Labor Safeguards',
      tagColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      title: 'Facing Sudden PIPs or Wrongful Termination?',
      subtitle: 'Confidential Legal Counsel from High Court Advocates',
      description: 'SEA Legal Aid Wing connects tech workers directly with specialized labor lawyers. Get confidential advice on contracts, non-competes, and statutory severance.',
      image: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Legal and labor advisory meeting',
      primaryCtaText: 'Get Legal Assistance',
      primaryAction: onExploreRights,
      secondaryCtaText: 'View Member Plans',
      secondaryAction: onJoinClick,
      badgeText: 'Free Advisory for Premium',
    },
    {
      id: 'slide-3',
      tag: 'AI Transition & Upskilling Masterclasses',
      tagColor: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
      title: 'Master the AI Shift with Executive Engineering Leaders',
      subtitle: 'Hands-on Workshops, Architect Panels & Peer Mentorship',
      description: 'Adapt to LLMs, autonomous agents, and cloud-native architecture. Attend curated technical masterclasses with free or discounted passes for members.',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Hands-on tech coding workshop',
      primaryCtaText: 'Explore Masterclasses',
      primaryAction: onExploreEvents,
      secondaryCtaText: 'Become a Member',
      secondaryAction: onJoinClick,
      badgeText: 'Hybrid & Offline Sessions',
    },
    {
      id: 'slide-4',
      tag: 'Community Solidarity & Collective Action',
      tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      title: 'A Unified Voice for Software Employee Rights',
      subtitle: 'Workplace Well-being • Right to Disconnect • Transparent Appraisals',
      description: 'Stand with thousands of peers demanding fair severance norms, reasonable working hours, and mental health protections across Indian IT companies.',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Diverse tech professionals collaborating',
      primaryCtaText: 'Sign Active Petitions',
      primaryAction: onExploreCampaigns,
      secondaryCtaText: 'View Our Mission',
      secondaryAction: onJoinClick,
      badgeText: 'Democratic Pan-India Association',
    },
  ];

  // Guaranteed unblocked auto-scroll every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const slide = slides[currentIdx];

  return (
    <section className="relative bg-[#0b0e14] text-white overflow-hidden border-b border-slate-800">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT COLUMN: BANNER TEXT & ACTIONS */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span className={slide.tagColor}>{slide.tag}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15] transition-all duration-300">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-base font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-sky-200 to-cyan-300">
              {slide.subtitle}
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl font-normal">
              {slide.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                onClick={slide.primaryAction}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-xs sm:text-sm"
              >
                <span>{slide.primaryCtaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={slide.secondaryAction}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 transition-all text-xs sm:text-sm backdrop-blur-sm"
              >
                <span>{slide.secondaryCtaText}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: PROMINENT IT IMAGE (FITTED & RESPONSIVE) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md h-64 sm:h-72 md:h-80 rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-700/60 bg-slate-900 group">
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.imageAlt}
                className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-all duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

              {/* Slide badge overlay on the image */}
              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700 flex items-center justify-between text-xs">
                <span className="font-bold text-white text-[11px] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {slide.badgeText}
                </span>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">
                  SEA VERIFIED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SLIDE CONTROLS (ARROWS & DOTS PROPERLY SEPARATED) */}
        <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between">
          {/* Indicators */}
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => {
              const isActive = idx === currentIdx;
              return (
                <button
                  key={s.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-2 rounded-full transition-all duration-500 ${isActive ? 'w-10 bg-blue-500 shadow-sm shadow-blue-500/50' : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                    }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              );
            })}
          </div>

          {/* ARROWS ON RIGHT OF BOTTOM BAR - NEVER OVERLAPS TEXT */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              title="Previous Slide"
              className="p-2 sm:p-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white border border-slate-700 hover:border-blue-500 transition-all active:scale-95 flex items-center justify-center shadow-md"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              title="Next Slide"
              className="p-2 sm:p-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white border border-slate-700 hover:border-blue-500 transition-all active:scale-95 flex items-center justify-center shadow-md"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
