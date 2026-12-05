import React, { useState, useRef, useEffect } from 'react';
import type { RouteKey, User } from '../types';
import { ChevronDown, Menu, X, LogOut, UserCircle2, ArrowRight, Calendar } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeNav: RouteKey;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

interface MenuGroup {
  id: string;
  label: string;
  items: { route: RouteKey; label: string; desc?: string }[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'who',
    label: 'Who we are',
    items: [
      { route: 'about', label: 'About Us', desc: 'Our vision, mission, values and neutral approach' },
      { route: 'what-we-do', label: 'What We Do', desc: 'Seven focus areas for IT & ITES professionals' },
      { route: 'news', label: 'News & Resources', desc: 'Community stories, guides and The SEA Monthly' },
    ],
  },
  {
    id: 'focus',
    label: 'Focus areas',
    items: [
      { route: 'community', label: 'Community', desc: 'Interest circles, meet-ups, sports and culture' },
      { route: 'jobs', label: 'Jobs & Referrals', desc: 'Member-shared openings and career clinics' },
      { route: 'learn', label: 'Learn', desc: 'Tech Talks, learning paths & hackathons for good' },
      { route: 'mentorship', label: 'Mentorship', desc: 'Structured 1-to-1 guidance and mentoring circles' },
      { route: 'wellbeing', label: 'Wellbeing', desc: 'Physical, mental and financial wellbeing' },
      { route: 'social-impact', label: 'Social Impact', desc: 'College career sessions and community drives' },
      { route: 'civic-connect', label: 'Civic Connect', desc: 'Constructive dialogue with local bodies' },
    ],
  },
  {
    id: 'involved',
    label: 'Get involved',
    items: [
      { route: 'events', label: 'Events', desc: 'Tech Talks, meet-ups, health camps & drives' },
      { route: 'volunteer', label: 'Volunteer', desc: 'Contribute time for students and civic initiatives' },
      { route: 'donate', label: 'Donate to SEA', desc: 'Support community initiatives (open to all)' },
      { route: 'partner', label: 'Partner with us', desc: 'For companies, CSR teams, colleges, hospitals & NGOs' },
      { route: 'contact', label: 'Contact', desc: 'Reach the SEA team' },
      { route: 'faq', label: 'FAQ', desc: 'Answers on membership, privacy and approach' },
    ],
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeNav,
  onNavigate,
  onOpenLogin,
  onLogout,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleGo = (route: RouteKey) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <button
            onClick={() => handleGo('home')}
            className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
          >
            <img
              src="/sea-logo.png"
              alt="SEA - Software Employees Association"
              className="h-12 sm:h-14 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </button>

          {/* Desktop Navigation: 4 Sitemap Menu Groups */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => handleGo('home')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeNav === 'home'
                  ? 'text-[#0063C6] bg-[#F7F9FC]'
                  : 'text-[#0A224E] hover:text-[#0063C6] hover:bg-[#F7F9FC]'
              }`}
            >
              Home
            </button>

            {MENU_GROUPS.map((group) => {
              const isGroupActive = group.items.some((i) => i.route === activeNav);
              const isOpen = openDropdown === group.id;
              return (
                <div key={group.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                    className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isGroupActive || isOpen
                        ? 'text-[#0063C6] bg-[#F7F9FC]'
                        : 'text-[#0A224E] hover:text-[#0063C6] hover:bg-[#F7F9FC]'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50">
                      {group.items.map((item) => (
                        <button
                          key={item.route}
                          type="button"
                          onClick={() => handleGo(item.route)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer block ${
                            activeNav === item.route
                              ? 'bg-[#F7F9FC] border border-[#0063C6]/20'
                              : 'hover:bg-[#F7F9FC]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#0A224E] flex items-center justify-between">
                            <span>{item.label}</span>
                            {activeNav === item.route && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6600]" />
                            )}
                          </div>
                          {item.desc && (
                            <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                              {item.desc}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              onClick={() => handleGo('events')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeNav === 'events'
                  ? 'text-[#0063C6] bg-[#F7F9FC]'
                  : 'text-[#0A224E] hover:text-[#0063C6] hover:bg-[#F7F9FC]'
              }`}
            >
              Events
            </button>

            <button
              onClick={() => handleGo('news')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeNav === 'news'
                  ? 'text-[#0063C6] bg-[#F7F9FC]'
                  : 'text-[#0A224E] hover:text-[#0063C6] hover:bg-[#F7F9FC]'
              }`}
            >
              News
            </button>

            <button
              onClick={() => handleGo('donate')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeNav === 'donate'
                  ? 'text-[#FF6600] bg-[#FFF7F0]'
                  : 'text-[#0A224E] hover:text-[#FF6600] hover:bg-[#FFF7F0]'
              }`}
            >
              Donate
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {currentUser && currentUser.role === 'member' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleGo('my-events')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    activeNav === 'my-events'
                      ? 'bg-[#FF6600] text-white border-[#FF6600]'
                      : 'bg-white text-[#0A224E] border-slate-300 hover:border-[#0063C6]'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>My Events</span>
                </button>
                <button
                  onClick={() => handleGo('portal')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    activeNav === 'portal' || activeNav === 'profile'
                      ? 'bg-[#0063C6] text-white border-[#0063C6]'
                      : 'bg-[#F7F9FC] text-[#0A224E] border-slate-300 hover:border-[#0063C6]'
                  }`}
                >
                  <UserCircle2 className="w-4 h-4" />
                  <span>Member Portal</span>
                </button>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-2 text-slate-500 hover:text-[#0A224E] hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={onOpenLogin}
                  className="px-4 py-2 rounded-full border border-[#0A224E]/25 text-xs font-bold text-[#0A224E] hover:border-[#0063C6] hover:text-[#0063C6] transition-all cursor-pointer"
                >
                  Member Login
                </button>
                <button
                  onClick={() => handleGo('join')}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#0063C6] hover:bg-[#0052A3] shadow-sm transition-all cursor-pointer"
                >
                  <span>Join SEA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-[#0A224E] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
          <div className="flex items-center gap-2.5">
            {currentUser && currentUser.role === 'member' ? (
              <>
                <button
                  onClick={() => handleGo('my-events')}
                  className="px-4 py-2.5 rounded-full bg-[#FF6600] text-white text-xs font-bold cursor-pointer"
                >
                  My Events
                </button>
                <button
                  onClick={() => handleGo('portal')}
                  className="flex-1 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Portal ({currentUser.name.split(' ')[0]})
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                  className="flex-1 py-2.5 rounded-full border border-[#0A224E]/30 text-xs font-bold text-[#0A224E] cursor-pointer"
                >
                  Member Login
                </button>
                <button
                  onClick={() => handleGo('join')}
                  className="flex-1 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Join SEA
                </button>
              </>
            )}
          </div>

          {MENU_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6600] px-1">
                {group.label}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {group.items.map((item) => (
                  <button
                    key={item.route}
                    onClick={() => handleGo(item.route)}
                    className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                      activeNav === item.route
                        ? 'bg-[#F7F9FC] border-[#0063C6] text-[#0063C6]'
                        : 'border-slate-200 text-[#0A224E]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
};
