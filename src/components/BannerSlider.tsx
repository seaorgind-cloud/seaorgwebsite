import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Shield, Sparkles, Users, Calendar, ArrowUpRight } from 'lucide-react';

interface BannerSlide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  subtitle: string;
  description: string;
  bgGradient: string;
  image: string;
  primaryCtaText: string;
  primaryAction: () => void;
  secondaryCtaText?: string;
  secondaryAction?: () => void;
  stats?: { label: string; value: string }[];
}

interface BannerSliderProps {
  onJoinClick: () => void;
  onExploreEvents: () => void;
  onExploreRights: () => void;
}

export const BannerSlider: React.FC<BannerSliderProps> = ({
  onJoinClick,
  onExploreEvents,
  onExploreRights,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: BannerSlide[] = [
    {
      id: 'slide-1',
      tag: 'SEA Annual Convention 2026',
      tagColor: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
      title: 'Your career. Your rights. Our collective voice.',
      subtitle: 'Advancing Careers, Protecting Rights, Building Community.',
      description: 'Join over 10,000+ software professionals across India uniting for transparent workplace standards, career growth, and fair contracts.',
      bgGradient: 'from-slate-950 via-slate-900 to-blue-950',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
      primaryCtaText: 'Join SEA from ₹200/yr',
      primaryAction: onJoinClick,
      secondaryCtaText: 'Explore Upcoming Events',
      secondaryAction: onExploreEvents,
      stats: [
        { label: 'Verified Members', value: '10,000+' },
        { label: 'Active Chapters', value: '4 Cities' },
        { label: 'Annual Membership', value: '₹200 / ₹1,000' },
      ],
    },
    {
      id: 'slide-2',
      tag: 'Legal Protection & Guidance',
      tagColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      title: 'Facing sudden PIPs or wrongful termination?',
      subtitle: 'Confidential Legal Counsel & Severance Assistance',
      description: 'SEA legal advisory wing connects tech workers with experienced High Court labor advocates. Know your legal protections under employment law.',
      bgGradient: 'from-slate-950 via-slate-900 to-amber-950',
      image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80',
      primaryCtaText: 'Get Legal Support',
      primaryAction: onExploreRights,
      secondaryCtaText: 'View Member Benefits',
      secondaryAction: onJoinClick,
      stats: [
        { label: 'Free Legal Advisory', value: 'Premium Members' },
        { label: 'Resolution Rate', value: '94%' },
        { label: 'Emergency Line', value: 'Active 24/7' },
      ],
    },
    {
      id: 'slide-3',
      tag: 'Skill Transition & Mentorship',
      tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      title: 'Master the AI Shift. Keep your edge sharp.',
      subtitle: 'Workshops, Tech Summits & Peer Mentorship',
      description: 'From LLM orchestration to cloud-native systems, attend curated masterclasses hosted by veteran engineering leaders with exclusive member passes.',
      bgGradient: 'from-slate-950 via-slate-900 to-emerald-950',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1400&q=80',
      primaryCtaText: 'Explore Masterclasses',
      primaryAction: onExploreEvents,
      secondaryCtaText: 'Become a Member',
      secondaryAction: onJoinClick,
      stats: [
        { label: 'Free Community RSVPs', value: 'All Members' },
        { label: 'Masterclass Discount', value: 'Up to 100%' },
        { label: 'Peer Network', value: 'Pan-India' },
      ],
    },
  ];

  // Auto slide every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide];

  return (
    <div className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
      {/* Background Image with animated transition */}
      <div className="absolute inset-0 z-0">
        <img
          key={slide.id}
          src={slide.image}
          alt={slide.title}
          className="w-full h-full object-cover opacity-25 scale-105 transition-all duration-1000 ease-out transform"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${slide.bgGradient} opacity-90 backdrop-blur-[2px]`} />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/60 to-slate-950" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main content col */}
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md transition-all duration-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span className={slide.tagColor}>{slide.tag}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] transition-all duration-300">
              {slide.title}
            </h1>

            <p className="text-base sm:text-xl font-medium text-slate-300 leading-relaxed max-w-2xl">
              {slide.subtitle}
            </p>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
              {slide.description}
            </p>

            {/* Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                onClick={slide.primaryAction}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
              >
                <span>{slide.primaryCtaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {slide.secondaryCtaText && (
                <button
                  onClick={slide.secondaryAction}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-medium text-slate-200 bg-white/10 hover:bg-white/15 border border-white/20 transition-all text-sm backdrop-blur-sm"
                >
                  <span>{slide.secondaryCtaText}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick stats ribbon */}
            {slide.stats && (
              <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 max-w-lg">
                {slide.stats.map((s, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <p className="text-base sm:text-lg font-black text-white">{s.value}</p>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Banner Feature Card */}
          <div className="lg:col-span-4 hidden lg:flex justify-end">
            <div className="w-full max-w-sm bg-white/95 text-slate-900 rounded-3xl p-7 shadow-2xl border border-white/40 backdrop-blur-md space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <img src="/sea-logo.png" alt="SEA" className="h-10 w-auto" />
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                    Official SEA Portal
                  </h4>
                  <p className="text-[11px] text-slate-500">Karnataka &bull; Telangana &bull; Maharashtra</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100">
                  <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Standard Membership</span>
                  <div className="flex justify-between items-baseline mt-0.5">
                    <span className="text-xl font-black text-slate-900">₹200</span>
                    <span className="text-[11px] text-slate-500">/ year renewal</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">Free community meetups &amp; verified digital ID.</p>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Premium Membership</span>
                    <span className="text-[9px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase">Top Choice</span>
                  </div>
                  <div className="flex justify-between items-baseline mt-0.5">
                    <span className="text-xl font-black text-slate-900">₹1,000</span>
                    <span className="text-[11px] text-slate-500">/ year renewal</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">1-on-1 legal &amp; PIP advisory + free/discounted event passes.</p>
                </div>
              </div>

              <button
                onClick={onJoinClick}
                className="w-full py-3 bg-slate-900 hover:bg-blue-600 text-white font-bold rounded-xl text-xs shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <span>Register &amp; Get Digital ID</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Controls */}
        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
          {/* Slide dots */}
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentSlide === i ? 'w-8 bg-blue-500' : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Prev / Next buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
              aria-label="Previous Banner"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
              aria-label="Next Banner"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
