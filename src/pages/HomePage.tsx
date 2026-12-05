import React, { useState } from 'react';
import type { EventItem, NewsItem, RouteKey } from '../types';
import {
  APPROACH_STATEMENT,
  FOCUS_AREAS,
  INITIATIVES_IN_ACTION,
  VOLUNTEER_ROLES,
} from '../data/seaContent';
import {
  ArrowRight,
  Users,
  Briefcase,
  BookOpen,
  Compass,
  HeartPulse,
  HandHeart,
  Landmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface HomePageProps {
  events: EventItem[];
  news: NewsItem[];
  memberCount: number;
  volunteerCount: number;
  onNavigate: (route: RouteKey) => void;
  onRegisterEvent: (evt: EventItem) => void;
}

const FOCUS_ICONS = {
  community: Users,
  jobs: Briefcase,
  learn: BookOpen,
  mentorship: Compass,
  wellbeing: HeartPulse,
  'social-impact': HandHeart,
  'civic-connect': Landmark,
};

const FOCUS_CARD_STYLES: Record<
  string,
  { card: string; iconBg: string; badge: string; borderHover: string }
> = {
  community: {
    card: 'bg-blue-50/90 border-blue-200',
    iconBg: 'bg-[#0063C6] text-white',
    badge: 'text-[#0063C6]',
    borderHover: 'hover:border-[#0063C6] hover:bg-blue-50',
  },
  jobs: {
    card: 'bg-orange-50/90 border-orange-200',
    iconBg: 'bg-[#FF6600] text-white',
    badge: 'text-[#FF6600]',
    borderHover: 'hover:border-[#FF6600] hover:bg-orange-50',
  },
  learn: {
    card: 'bg-purple-50/90 border-purple-200',
    iconBg: 'bg-purple-600 text-white',
    badge: 'text-purple-700',
    borderHover: 'hover:border-purple-600 hover:bg-purple-50',
  },
  mentorship: {
    card: 'bg-emerald-50/90 border-emerald-200',
    iconBg: 'bg-emerald-600 text-white',
    badge: 'text-emerald-700',
    borderHover: 'hover:border-emerald-600 hover:bg-emerald-50',
  },
  wellbeing: {
    card: 'bg-pink-50/90 border-pink-200',
    iconBg: 'bg-pink-600 text-white',
    badge: 'text-pink-700',
    borderHover: 'hover:border-pink-600 hover:bg-pink-50',
  },
  'social-impact': {
    card: 'bg-rose-50/90 border-rose-200',
    iconBg: 'bg-rose-600 text-white',
    badge: 'text-rose-700',
    borderHover: 'hover:border-rose-600 hover:bg-rose-50',
  },
  'civic-connect': {
    card: 'bg-sky-50/90 border-sky-200',
    iconBg: 'bg-[#0A224E] text-white',
    badge: 'text-[#0A224E]',
    borderHover: 'hover:border-[#0A224E] hover:bg-sky-50',
  },
};

export const HomePage: React.FC<HomePageProps> = ({
  events,
  news,
  memberCount,
  volunteerCount,
  onNavigate,
  onRegisterEvent,
}) => {
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const latestNews = news.slice(0, 3);
  const activeSpotlight = events[spotlightIdx % Math.max(events.length, 1)];

  const cycleSpotlight = (dir: number) => {
    if (events.length === 0) return;
    setSpotlightIdx((prev) => (prev + dir + events.length) % events.length);
  };

  return (
    <div className="bg-[#F0F5FB] text-[#0A224E]">
      {/* 1. HERO BANNER — Exact PDF Hero Content + Expanded Colorful Community Photography */}
      <section className="relative bg-gradient-to-br from-[#0A224E] via-[#0B3574] to-[#0063C6] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Copy Column — Exact PDF Page 1 & 17 Copy */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-5 py-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs text-[11px] font-bold uppercase tracking-wider text-white self-start">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6600]" />
                <span>Connect &bull; Grow &bull; Give Back</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
                India&rsquo;s community of{' '}
                <span className="text-[#FF9E44]">IT &amp; ITES professionals.</span>
              </h1>

              <div className="w-20 h-1 bg-[#FF6600] rounded-full" />

              <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
                Network with peers, keep learning, look after your wellbeing and give back to
                society &mdash; together.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('join')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FF6600] hover:bg-[#e85d00] text-white text-sm font-bold shadow-lg shadow-black/25 transition-all cursor-pointer"
                >
                  <span>Join SEA</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#0A224E] hover:bg-blue-50 text-sm font-bold transition-all cursor-pointer"
                >
                  <span>See what we do</span>
                </button>
              </div>
            </div>

            {/* Right Expanded Photography Showcase (per PDF Page 17 warm community/college photos) */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="relative rounded-3xl overflow-hidden border-2 border-white/25 shadow-2xl min-h-[320px] sm:min-h-[380px] lg:h-[420px] flex-1">
                <img
                  src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=85"
                  alt="SEA community members at a community event"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A224E]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0A224E]/85 backdrop-blur-md text-white px-4 py-3 rounded-2xl border border-white/20">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF9E44] block">
                      Community &bull; Growth &bull; Service
                    </span>
                    <span className="text-xs sm:text-sm font-bold">
                      A community that grows together and gives back.
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('events')}
                    className="shrink-0 px-4 py-2 rounded-full bg-[#0063C6] hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    See all events
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 h-28 sm:h-32">
                <div
                  onClick={() => onNavigate('learn')}
                  className="relative rounded-2xl overflow-hidden border border-white/25 cursor-pointer group"
                >
                  <img
                    src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80"
                    alt="SEA Tech Talks & Learning Paths"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A224E]/90 via-[#0A224E]/30 to-transparent flex items-end p-3">
                    <span className="text-xs font-extrabold text-white">
                      Tech Talks &amp; Learning Paths &rarr;
                    </span>
                  </div>
                </div>
                <div
                  onClick={() => onNavigate('social-impact')}
                  className="relative rounded-2xl overflow-hidden border border-white/25 cursor-pointer group"
                >
                  <img
                    src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
                    alt="SEA college career guidance sessions"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A224E]/90 via-[#0A224E]/30 to-transparent flex items-end p-3">
                    <span className="text-xs font-extrabold text-white">
                      Career Guidance &amp; Social Impact &rarr;
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. UPCOMING EVENTS SPOTLIGHT BAR */}
      {activeSpotlight && (
        <section className="bg-[#0063C6] text-white py-6 border-y border-blue-400/30 shadow-inner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => cycleSpotlight(-1)}
                  aria-label="Previous Event"
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF9E44] block">
                    Upcoming Events &bull; {activeSpotlight.category}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    {activeSpotlight.title}
                  </h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    {activeSpotlight.date} &bull; {activeSpotlight.time} &bull;{' '}
                    {activeSpotlight.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => onRegisterEvent(activeSpotlight)}
                  className="px-6 py-2.5 rounded-full bg-white hover:bg-blue-50 text-[#0063C6] text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  Register
                </button>
                <button
                  onClick={() => onNavigate('events')}
                  className="px-5 py-2.5 rounded-full bg-[#0A224E] hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  See all events
                </button>
                <button
                  onClick={() => cycleSpotlight(1)}
                  aria-label="Next Event"
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. WELCOME + WHAT WE DO (Exact PDF Page 17–18 Copy) */}
      <section className="py-10 bg-gradient-to-b from-[#F0F5FB] to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Welcome Card with Large Photo */}
          <div className="rounded-3xl overflow-hidden border border-blue-200 bg-white shadow-md grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[240px]">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80"
                alt="IT and ITES professionals together"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FF6600] text-white text-[10px] font-extrabold uppercase tracking-wider">
                Welcome
              </div>
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3 bg-gradient-to-br from-white to-blue-50/70">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                India&rsquo;s IT and ITES professionals build the systems the world runs on. Yet
                most of us spend our working lives inside our own teams and companies, with few
                chances to meet peers, share what we know or contribute to the community around us.
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The <strong className="text-[#0063C6]">Software Employees Association (SEA)</strong>{' '}
                changes that. We are a community of professionals from every kind of technology and
                services company who come together to help one another grow, stay healthy and make a
                difference. Whether you want to find your next role, learn a new skill, guide
                someone younger, or spend a Saturday teaching students in a rural college, SEA gives
                you the people and the platform to do it.
              </p>
            </div>
          </div>

          {/* What we do (7 PDF Focus Cards + Join Card) */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E] tracking-tight">
                What we do
              </h2>
              <button
                onClick={() => onNavigate('what-we-do')}
                className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold hover:bg-[#0063C6] transition-colors flex items-center gap-1.5 cursor-pointer self-start"
              >
                <span>See what we do</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FOCUS_AREAS.map((area) => {
                const Icon = FOCUS_ICONS[area.id];
                const style = FOCUS_CARD_STYLES[area.id];
                return (
                  <button
                    key={area.id}
                    onClick={() => onNavigate(area.id)}
                    className={`text-left rounded-2xl p-5 border transition-all flex flex-col justify-between group cursor-pointer shadow-xs hover:shadow-md ${style.card} ${style.borderHover}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-black ${style.badge}`}>{area.num}</span>
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform ${style.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <h3 className="text-base font-extrabold text-[#0A224E]">{area.title}</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{area.shortDesc}</p>
                    </div>
                    <div className={`pt-3 mt-3 border-t border-black/5 text-xs font-bold flex items-center gap-1 ${style.badge}`}>
                      <span>Learn more</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}

              {/* 8th Join Tile (from PDF Join SEA copy) */}
              <button
                onClick={() => onNavigate('join')}
                className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#0063C6] to-[#0A224E] text-white shadow-md hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FF6600] text-white">
                    It takes about three minutes
                  </span>
                  <h3 className="text-lg font-extrabold leading-snug">Join SEA</h3>
                  <p className="text-xs text-blue-100 leading-relaxed">
                    Choose Member, Mentor or Volunteer &mdash; network, learn, stay well and give
                    back.
                  </p>
                </div>
                <div className="pt-3 mt-3 border-t border-white/20 text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Join SEA</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Counters Strip — Shown only if real members/volunteers exist (per PDF Page 3 & 18) */}
      {memberCount > 0 && volunteerCount > 0 && (
        <section className="py-6 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-black text-[#0063C6]">{memberCount}</p>
              <p className="text-xs font-bold text-[#0A224E]">Members</p>
            </div>
            <div>
              <p className="text-2xl font-black text-[#FF6600]">{volunteerCount}</p>
              <p className="text-xs font-bold text-[#0A224E]">Volunteers</p>
            </div>
            <div>
              <p className="text-2xl font-black text-[#0063C6]">{events.length}</p>
              <p className="text-xs font-bold text-[#0A224E]">Events</p>
            </div>
            <div>
              <p className="text-2xl font-black text-[#0A224E]">
                {INITIATIVES_IN_ACTION.length}
              </p>
              <p className="text-xs font-bold text-[#0A224E]">Initiatives</p>
            </div>
          </div>
        </section>
      )}

      {/* 4. VOLUNTEER WITH SEA (PDF Page 55 — Replaces "Come and join us" & "Opportunities") */}
      <section className="py-10 bg-gradient-to-br from-[#EDF4FC] via-white to-orange-50/40 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
                Volunteer with SEA
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E] tracking-tight mt-0.5">
                Give a few hours. Make a real difference.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                SEA runs on volunteers. Whether you have a spare Saturday a month or a skill to
                share, there is a way for you to help.
              </p>
            </div>
            <button
              onClick={() => onNavigate('volunteer')}
              className="px-6 py-2.5 rounded-full bg-[#FF6600] hover:bg-[#e85d00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start shadow-sm"
            >
              <span>Sign up to volunteer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VOLUNTEER_ROLES.map((vr, idx) => {
              const accents = [
                'border-blue-200 bg-blue-50/70 text-[#0063C6]',
                'border-orange-200 bg-orange-50/70 text-[#FF6600]',
                'border-emerald-200 bg-emerald-50/70 text-emerald-700',
                'border-purple-200 bg-purple-50/70 text-purple-700',
                'border-pink-200 bg-pink-50/70 text-pink-700',
                'border-sky-200 bg-sky-50/70 text-[#0A224E]',
              ];
              const accent = accents[idx % accents.length];
              return (
                <div
                  key={vr.role}
                  onClick={() => onNavigate('volunteer')}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md flex flex-col justify-between gap-3 ${accent}`}
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider">
                      {vr.time}
                    </span>
                    <h3 className="text-base font-extrabold text-[#0A224E]">{vr.role}</h3>
                    <p className="text-xs text-slate-700 leading-relaxed">{vr.whatYouDo}</p>
                  </div>
                  <div className="text-xs font-bold flex items-center gap-1 pt-2 border-t border-black/5">
                    <span>Sign up to volunteer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. INITIATIVES IN ACTION — LARGE PHOTO CARDS (PDF Page 18–19) */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E] tracking-tight">
                Giving back, together
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Every month our members step out to guide students, spread awareness and serve the
                community. Here are some recent moments.
              </p>
            </div>
            <button
              onClick={() => onNavigate('social-impact')}
              className="text-xs font-bold text-[#0063C6] hover:underline flex items-center gap-1.5 cursor-pointer self-start"
            >
              <span>See our social initiatives</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INITIATIVES_IN_ACTION.map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate('social-impact')}
                className="relative rounded-2xl overflow-hidden h-72 border border-slate-200 shadow-sm cursor-pointer group"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A224E] via-[#0A224E]/45 to-transparent flex flex-col justify-end p-5 text-white space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF6600] text-white self-start">
                    {item.date}
                  </span>
                  <h3 className="text-sm font-extrabold leading-snug">{item.title}</h3>
                  <p className="text-[11px] text-blue-100 line-clamp-2">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. NEWS & RESOURCES ARTICLES ON MAIN PAGE (PDF Page 12 / 47) */}
      <section className="py-10 bg-gradient-to-br from-[#F7F9FC] to-blue-50/70 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0063C6]">
                News &amp; Resources
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E] tracking-tight mt-0.5">
                Latest from SEA
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Stories from our community, practical guides and the latest from SEA.
              </p>
            </div>
            <button
              onClick={() => onNavigate('news')}
              className="px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <span>See all news &amp; resources</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {latestNews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-[#0A224E]">
                  No news articles published yet.
                </p>
                <p className="text-xs text-slate-600">
                  Articles published from the Admin Console will appear here automatically.
                </p>
              </div>
              <button
                onClick={() => onNavigate('news')}
                className="shrink-0 px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Explore Guides &amp; Newsletter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {latestNews.map((item) => (
                <article
                  key={item.id}
                  onClick={() => onNavigate('news')}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div>
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0A224E]/90 text-white text-[10px] font-bold">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-bold text-[#FF6600] block">
                        {item.date} &bull; {item.readTime}
                      </span>
                      <h3 className="text-base font-extrabold text-[#0A224E] leading-snug group-hover:text-[#0063C6] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 text-xs font-bold text-[#0063C6] flex items-center gap-1">
                    <span>Read article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. OUR APPROACH + CLOSING CTA (PDF Page 19) */}
      <section className="py-12 bg-gradient-to-r from-[#0A224E] via-[#07306B] to-[#0063C6] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Building bridges, not barriers
            </h2>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed border-l-4 border-[#FF6600] pl-4">
              {APPROACH_STATEMENT}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-white">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF9E44]" /> We build bridges, not barriers.
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Awareness, collaboration and
                dialogue.
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/10 border border-white/20 backdrop-blur-sm rounded-3xl p-6 sm:p-7 space-y-4">
            <h2 className="text-2xl font-extrabold text-white">Be part of something bigger</h2>
            <p className="text-xs text-blue-100 leading-relaxed">
              Join fellow professionals who believe a strong community makes stronger careers and a
              better society. It takes just three minutes.
            </p>
            <button
              onClick={() => onNavigate('join')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FF6600] hover:bg-[#e85d00] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              <span>Join SEA</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
