import React, { useState, useEffect } from 'react';
import type {
  CivicConcern,
  EventItem,
  JobListing,
  NewsItem,
  RouteKey,
  User,
} from './types';
import {
  getCurrentUser,
  getStoredConcerns,
  getStoredEvents,
  getStoredJobs,
  getStoredNews,
  getStoredUsers,
  hydrateStorageFromServer,
  setCurrentUser,
} from './services/storage';
import { ToastContainer } from './components/Toast';
import type { ToastMessage } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';

import { HomePage } from './pages/HomePage';
import { AboutPage, WhatWeDoPage } from './pages/AboutAndWhatWeDoPages';
import {
  CommunityPage,
  JobsPage,
  LearnPage,
  MentorshipPage,
} from './pages/CareerAndGrowthPages';
import {
  CivicConnectPage,
  SocialImpactPage,
  WellbeingPage,
} from './pages/CommunityCareAndCivicPages';
import { JoinSeaPage } from './pages/JoinSeaPage';
import { EventsPage } from './pages/EventsPage';
import { NewsPage } from './pages/NewsPage';
import { DonatePage } from './pages/DonatePage';
import { ProfilePage } from './pages/ProfilePage';
import {
  CodeOfConductPage,
  ContactPage,
  FaqPage,
  PartnerPage,
  PrivacyPolicyPage,
  TermsOfUsePage,
  VolunteerPage,
} from './pages/SupportingPages';
import { AdminPage } from './pages/AdminPage';

const PATH_TO_ROUTE: Record<string, RouteKey> = {
  '/': 'home',
  '/about': 'about',
  '/what-we-do': 'what-we-do',
  '/community': 'community',
  '/jobs': 'jobs',
  '/learn': 'learn',
  '/mentorship': 'mentorship',
  '/wellbeing': 'wellbeing',
  '/social-impact': 'social-impact',
  '/civic-connect': 'civic-connect',
  '/events': 'events',
  '/news': 'news',
  '/join': 'join',
  '/portal': 'portal',
  '/profile': 'portal',
  '/my-events': 'my-events',
  '/donate': 'donate',
  '/volunteer': 'volunteer',
  '/partner': 'partner',
  '/contact': 'contact',
  '/faq': 'faq',
  '/code-of-conduct': 'code-of-conduct',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/admin': 'admin',
};

const ROUTE_TO_PATH: Record<RouteKey, string> = {
  home: '/',
  about: '/about',
  'what-we-do': '/what-we-do',
  community: '/community',
  jobs: '/jobs',
  learn: '/learn',
  mentorship: '/mentorship',
  wellbeing: '/wellbeing',
  'social-impact': '/social-impact',
  'civic-connect': '/civic-connect',
  events: '/events',
  news: '/news',
  join: '/join',
  portal: '/portal',
  profile: '/portal',
  'my-events': '/my-events',
  donate: '/donate',
  volunteer: '/volunteer',
  partner: '/partner',
  contact: '/contact',
  faq: '/faq',
  'code-of-conduct': '/code-of-conduct',
  privacy: '/privacy',
  terms: '/terms',
  admin: '/admin',
};

export const App: React.FC = () => {
  const [currentUser, setUser] = useState<User | null>(getCurrentUser());
  const [events, setEvents] = useState<EventItem[]>(getStoredEvents());
  const [jobs, setJobs] = useState<JobListing[]>(getStoredJobs());
  const [news, setNews] = useState<NewsItem[]>(getStoredNews());
  const [concerns, setConcerns] = useState<CivicConcern[]>(getStoredConcerns());
  const [users, setUsers] = useState<User[]>(getStoredUsers());

  const getInitialRoute = (): RouteKey => {
    const clean = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
    return PATH_TO_ROUTE[clean] || 'home';
  };

  const [currentRoute, setCurrentRoute] = useState<RouteKey>(getInitialRoute());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const onPopState = () => {
      const clean = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
      setCurrentRoute(PATH_TO_ROUTE[clean] || 'home');
    };
    window.addEventListener('popstate', onPopState);
    hydrateStorageFromServer().then((synced) => {
      if (synced) {
        setEvents([...getStoredEvents()]);
        setJobs([...getStoredJobs()]);
        setNews([...getStoredNews()]);
        setConcerns([...getStoredConcerns()]);
        setUsers([...getStoredUsers()]);
        setUser(getCurrentUser());
      }
    });
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = (
    title: string,
    message: string,
    type: 'success' | 'info' | 'error' = 'info'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshAllData = () => {
    setEvents([...getStoredEvents()]);
    setJobs([...getStoredJobs()]);
    setNews([...getStoredNews()]);
    setConcerns([...getStoredConcerns()]);
    setUsers([...getStoredUsers()]);
    setUser(getCurrentUser());
  };

  const navigateTo = (route: RouteKey) => {
    const targetPath = ROUTE_TO_PATH[route] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(null);
    if (currentRoute === 'portal' || currentRoute === 'profile' || currentRoute === 'my-events') {
      navigateTo('home');
    }
    showToast('Signed Out', 'You have signed out of your SEA Member Portal.', 'info');
  };

  if (currentRoute === 'admin') {
    return (
      <div className="min-h-screen bg-[#F0F5FB]">
        <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
        <AdminPage
          onNavigateHome={() => navigateTo('home')}
          onRefreshData={refreshAllData}
          onShowToast={showToast}
        />
      </div>
    );
  }

  const memberUsers = users.filter((u) => u.role === 'member');
  const volunteerCount = memberUsers.filter(
    (u) => u.involveRole === 'Mentor' || u.involveRole === 'Volunteer'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A224E]">
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      <Navbar
        currentUser={currentUser}
        activeNav={currentRoute}
        onNavigate={navigateTo}
        onOpenLogin={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            events={currentUser ? events : events.filter((e) => !e.membersOnly)}
            news={news}
            memberCount={memberUsers.length}
            volunteerCount={volunteerCount}
            onNavigate={navigateTo}
            onRegisterEvent={() => navigateTo('events')}
          />
        )}

        {currentRoute === 'about' && <AboutPage onNavigate={navigateTo} />}
        {currentRoute === 'what-we-do' && <WhatWeDoPage onNavigate={navigateTo} />}

        {currentRoute === 'community' && (
          <CommunityPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'jobs' && (
          <JobsPage
            jobs={jobs}
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onRefreshData={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'learn' && (
          <LearnPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'mentorship' && (
          <MentorshipPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'wellbeing' && (
          <WellbeingPage
            events={events}
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onRegisterEvent={() => navigateTo('events')}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'social-impact' && (
          <SocialImpactPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'civic-connect' && (
          <CivicConnectPage
            concerns={concerns}
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onRefreshData={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'events' && (
          <EventsPage
            events={events}
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onRefreshEvents={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'news' && <NewsPage news={news} onShowToast={showToast} />}

        {currentRoute === 'donate' && (
          <DonatePage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onRefreshData={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'join' && (
          <JoinSeaPage
            onNavigate={navigateTo}
            onRefreshData={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {(currentRoute === 'portal' ||
          currentRoute === 'profile' ||
          currentRoute === 'my-events') && (
          <ProfilePage
            currentUser={currentUser}
            events={events}
            jobs={jobs}
            concerns={concerns}
            initialTab={currentRoute === 'my-events' ? 'events' : 'dashboard'}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onRefreshData={refreshAllData}
            onShowToast={showToast}
          />
        )}

        {currentRoute === 'volunteer' && (
          <VolunteerPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenLogin={() => setAuthModalOpen(true)}
            onShowToast={showToast}
          />
        )}
        {currentRoute === 'partner' && (
          <PartnerPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}
        {currentRoute === 'contact' && (
          <ContactPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}
        {currentRoute === 'faq' && <FaqPage onNavigate={navigateTo} />}
        {currentRoute === 'code-of-conduct' && <CodeOfConductPage />}
        {currentRoute === 'privacy' && <PrivacyPolicyPage />}
        {currentRoute === 'terms' && <TermsOfUsePage />}
      </main>

      <Footer onNavigate={navigateTo} onNavigateAdmin={() => navigateTo('admin')} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onGoToJoinForm={() => navigateTo('join')}
        onSuccess={(user) => {
          setUser(user);
          showToast('Signed In', `Welcome back, ${user.name}!`, 'success');
        }}
      />
    </div>
  );
};

export default App;
