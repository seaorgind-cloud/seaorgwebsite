import React, { useState, useEffect } from 'react';
import type { CivicConcern, EventItem, EventTicket, JobListing, RouteKey, User } from '../types';
import {
  deleteUserAccount,
  getStoredTickets,
  getStoredUsers,
  saveEvent,
  saveTicket,
  saveUser,
  setCurrentUser,
} from '../services/storage';
import { TicketPassModal } from '../components/TicketPassModal';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  LayoutDashboard,
  User as UserIcon,
  IdCard,
  Users,
  MessageSquare,
  Award,
  Settings,
  Download,
  Search,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  CheckCircle2,
  Briefcase,
  Compass,
  HandHeart,
  Landmark,
  Trash2,
} from 'lucide-react';

interface ProfilePageProps {
  currentUser: User | null;
  events: EventItem[];
  jobs: JobListing[];
  concerns: CivicConcern[];
  initialTab?: PortalTab;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin: () => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

type PortalTab =
  | 'dashboard'
  | 'events'
  | 'profile'
  | 'idcard'
  | 'directory'
  | 'boards'
  | 'certificates'
  | 'settings';

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  events,
  jobs,
  concerns,
  initialTab = 'dashboard',
  onNavigate,
  onOpenLogin,
  onRefreshData,
  onShowToast,
}) => {
  const [tab, setTab] = useState<PortalTab>(initialTab);
  const [activeTicketModal, setActiveTicketModal] = useState<EventTicket | null>(null);
  const [eventFilter, setEventFilter] = useState<'all' | 'membersOnly'>('all');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [dirSearch, setDirSearch] = useState('');
  const [boardTopic, setBoardTopic] = useState('AI & Data');
  const [boardPost, setBoardPost] = useState('');
  const [boardPosts, setBoardPosts] = useState<
    Record<string, { author: string; text: string; time: string }[]>
  >({
    'AI & Data': [],
    'Cloud & DevOps': [],
    'Career & Learning': [],
  });

  // Editable Profile State
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editCity, setEditCity] = useState(currentUser?.city || 'Hyderabad');
  const [editArea, setEditArea] = useState(currentUser?.area || 'HITEC City');
  const [editDesignation, setEditDesignation] = useState(currentUser?.designation || '');
  const [editDirectoryOptIn, setEditDirectoryOptIn] = useState(Boolean(currentUser?.directoryOptIn));
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  if (!currentUser) {
    return (
      <div className="bg-white min-h-[65vh]">
        <EditorialPageBanner
          eyebrow="14 • Member Portal"
          title="Member Portal"
          subtitle="Sign in with a one-time code to access your digital member ID, saved jobs, mentoring, certificates, and community directory."
        />
        <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
          <button
            onClick={onOpenLogin}
            className="px-7 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
          >
            Member Login (One-Time Code)
          </button>
          <p className="text-xs text-slate-600">
            Not a member yet?{' '}
            <button
              onClick={() => onNavigate('join')}
              className="text-[#0063C6] font-bold hover:underline cursor-pointer"
            >
              Join SEA
            </button>
          </p>
        </div>
      </div>
    );
  }

  const myTickets = getStoredTickets().filter(
    (t) =>
      t.userId === currentUser.id ||
      t.userEmail.toLowerCase() === currentUser.email.toLowerCase() ||
      t.userMemberId === currentUser.memberId
  );
  const nextEvent = events[0];
  const filteredPortalEvents =
    eventFilter === 'membersOnly' ? events.filter((e) => e.membersOnly) : events;

  const handleOneClickRsvp = (evt: EventItem) => {
    const existing = myTickets.find((t) => t.eventId === evt.id);
    if (existing) {
      setActiveTicketModal(existing);
      return;
    }

    const updatedEvent = { ...evt, rsvpCount: evt.rsvpCount + 1 };
    saveEvent(updatedEvent);

    const ticketId = `TKT-${Date.now().toString().slice(-6)}`;
    const ticket: EventTicket = {
      ticketId,
      eventId: updatedEvent.id,
      eventTitle: updatedEvent.title,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userMemberId: currentUser.memberId,
      amountPaid: updatedEvent.type === 'paid' ? updatedEvent.price : 0,
      datePurchased: new Date().toISOString().split('T')[0],
      eventDate: updatedEvent.date,
      eventTime: updatedEvent.time,
      eventLocation: updatedEvent.location,
      qrData: `SEA-PASS:${ticketId}:${currentUser.memberId}:${updatedEvent.id}`,
      registrationType: 'member',
      participantRole: currentUser.involveRole || 'Member',
      participantPhone: currentUser.phone,
    };
    saveTicket(ticket);
    setActiveTicketModal(ticket);
    onRefreshData();
    onShowToast('RSVP Confirmed', `You are registered for "${updatedEvent.title}".`, 'success');
  };

  const handleDownloadIcs = (title: string, location: string, filePrefix: string) => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SEA//Events//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `LOCATION:${location}`,
      'DTSTART:20270110T053000Z',
      'DTEND:20270110T073000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filePrefix}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const directoryMembers = getStoredUsers().filter(
    (u) =>
      u.role === 'member' &&
      u.directoryOptIn &&
      (u.name.toLowerCase().includes(dirSearch.toLowerCase()) ||
        (u.city || '').toLowerCase().includes(dirSearch.toLowerCase()) ||
        (u.skills || []).some((s) => s.toLowerCase().includes(dirSearch.toLowerCase())))
  );

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    `${currentUser.memberId} | ${currentUser.name} | SEA Verified`
  )}`;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: User = {
      ...currentUser,
      name: editName.trim() || currentUser.name,
      city: editCity,
      area: editArea,
      designation: editDesignation,
      directoryOptIn: editDirectoryOptIn,
    };
    saveUser(updated);
    setCurrentUser(updated);
    onRefreshData();
    onShowToast('Profile Updated', 'Your member profile preferences are saved.', 'success');
  };

  const handleDownloadIdCard = () => {
    const html = `<!doctype html><html><body style="font-family:sans-serif;padding:32px;background:#F7F9FC"><div style="max-width:420px;margin:auto;background:#fff;border:2px solid #0063C6;border-radius:16px;padding:24px"><h2 style="color:#0A224E;margin:0">SEA Member ID Card</h2><p style="color:#FF6600;font-weight:bold;margin:4px 0 16px">${currentUser.memberId}</p><p><strong>Name:</strong> ${currentUser.name}</p><p><strong>Role:</strong> ${currentUser.involveRole || 'Member'}</p><p><strong>City:</strong> ${currentUser.city || 'Hyderabad'}</p><img src="${qrUrl}" width="140" /></div></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentUser.memberId}-ID.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCertificate = (title: string) => {
    const cert = `CERTIFICATE OF APPRECIATION & PARTICIPATION\nSoftware Employees Association (SEA)\n\nAwarded to: ${currentUser.name} (${currentUser.memberId})\nProgramme: ${title}\nCity: ${currentUser.city || 'Hyderabad'}\nDate: ${new Date().toLocaleDateString('en-US')}\n\nThank you for contributing to India's IT & ITES community.`;
    const blob = new Blob([cert], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SEA-Certificate-${currentUser.memberId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: PortalTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'events', label: `My Events (${myTickets.length})`, icon: Calendar },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
    { id: 'idcard', label: 'My Member ID', icon: IdCard },
    { id: 'directory', label: 'Member Directory', icon: Users },
    { id: 'boards', label: 'Discussion Boards', icon: MessageSquare },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="bg-white min-h-[75vh]">
      <EditorialPageBanner
        eyebrow={tab === 'events' ? 'My Events • Member Portal' : '14 • Member Portal'}
        title={
          tab === 'events'
            ? 'My Events & Member Passes'
            : `Hi ${currentUser.name.split(' ')[0]}, good to see you.`
        }
        subtitle={`Member ID: ${currentUser.memberId} • ${currentUser.city || 'Hyderabad'}, ${currentUser.state || 'Telangana'
          }`}
      />

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Tab Switcher */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${tab === t.id
                    ? 'bg-[#0063C6] text-white border-[#0063C6]'
                    : 'bg-[#F7F9FC] text-[#0A224E] border-slate-200 hover:border-[#0063C6]'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* 1. DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-[#FF6600] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Your events ({myTickets.length} registered)
                </span>
                <h3 className="text-sm font-extrabold text-[#0A224E]">
                  {myTickets[0]?.eventTitle || nextEvent?.title || 'No upcoming events yet'}
                </h3>
                <p className="text-xs text-slate-600">
                  {myTickets[0]?.eventDate || nextEvent?.date || 'View member and community events'}
                </p>
                <button
                  onClick={() => setTab('events')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Open My Events &rarr;
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-[#0063C6] flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> New for you
                </span>
                <h3 className="text-sm font-extrabold text-[#0A224E]">
                  {jobs.length === 0
                    ? 'No openings listed right now'
                    : `${jobs.length} member-shared openings`}
                </h3>
                <p className="text-xs text-slate-600">{jobs[0]?.title || 'Turn on job alerts in Jobs'}</p>
                <button
                  onClick={() => onNavigate('jobs')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Browse opportunities &rarr;
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-[#FF6600] flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" /> Your mentoring
                </span>
                <h3 className="text-sm font-extrabold text-[#0A224E]">
                  {currentUser.involveRole === 'Mentor' ? 'Active Mentor Profile' : 'Get 1-to-1 guidance'}
                </h3>
                <button
                  onClick={() => onNavigate('mentorship')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Find a mentor &rarr;
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-[#0063C6] flex items-center gap-1">
                  <HandHeart className="w-3.5 h-3.5" /> Volunteer hours
                </span>
                <h3 className="text-2xl font-black text-[#0A224E]">
                  {currentUser.volunteerHours ?? 0} hrs this year
                </h3>
                <button
                  onClick={() => onNavigate('volunteer')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Find an initiative &rarr;
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-[#FF6600] flex items-center gap-1">
                  <Landmark className="w-3.5 h-3.5" /> Concerns you&rsquo;ve shared
                </span>
                <h3 className="text-sm font-extrabold text-[#0A224E]">
                  {concerns[0]?.concernType || 'Civic Connect Updates'}
                </h3>
                <p className="text-xs text-slate-600">
                  Status: <strong>{concerns[0]?.status || 'Active'}</strong>
                </p>
                <button
                  onClick={() => onNavigate('civic-connect')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Open Civic Connect &rarr;
                </button>
              </div>
            </div>
          )}

          {/* 2. MY EVENTS (REGISTERED PASSES + MEMBER & COMMUNITY EVENTS) */}
          {tab === 'events' && (
            <div className="space-y-10">
              {/* Registered Events & QR Entry Passes */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0A224E]">
                      My Registered Events ({myTickets.length})
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Download your QR entry passes or add registered sessions to your calendar.
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('events')}
                    className="self-start px-4 py-2 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] hover:border-[#0063C6] cursor-pointer"
                  >
                    Open Public Events Page
                  </button>
                </div>

                {myTickets.length === 0 ? (
                  <div className="p-7 rounded-2xl border border-slate-200 bg-[#F7F9FC] text-center space-y-2">
                    <Ticket className="w-8 h-8 text-[#0063C6] mx-auto" />
                    <h3 className="text-sm font-extrabold text-[#0A224E]">
                      You haven&rsquo;t registered for any events yet.
                    </h3>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Pick an upcoming event below for instant 1-click member RSVP with your SEA
                      Member ID.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {myTickets.map((t) => (
                      <div
                        key={t.ticketId}
                        className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                              <CheckCircle2 className="w-3 h-3" /> Registered
                            </span>
                            <span className="text-[11px] font-mono font-bold text-[#0063C6]">
                              {t.ticketId}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-[#0A224E]">{t.eventTitle}</h3>
                          <div className="text-xs text-slate-600 space-y-1">
                            <p className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#0063C6]" /> {t.eventDate}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#FF6600]" /> {t.eventTime}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#0063C6]" /> {t.eventLocation}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                          <button
                            onClick={() => setActiveTicketModal(t)}
                            className="flex-1 py-2 px-4 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Ticket className="w-3.5 h-3.5" />
                            <span>View QR Pass</span>
                          </button>
                          <button
                            onClick={() =>
                              handleDownloadIcs(t.eventTitle, t.eventLocation, t.ticketId)
                            }
                            className="py-2 px-4 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                          >
                            Add to Calendar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Events Available to Logged-In Members */}
              <div className="space-y-4 pt-6 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0A224E]">
                      Upcoming Events for Members ({filteredPortalEvents.length})
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Includes all public SEA events and member-exclusive sessions.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEventFilter('all')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${eventFilter === 'all'
                        ? 'bg-[#0A224E] text-white border-[#0A224E]'
                        : 'bg-white text-[#0A224E] border-slate-300'
                        }`}
                    >
                      All Events
                    </button>
                    <button
                      onClick={() => setEventFilter('membersOnly')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${eventFilter === 'membersOnly'
                        ? 'bg-[#FF6600] text-white border-[#FF6600]'
                        : 'bg-white text-[#0A224E] border-slate-300'
                        }`}
                    >
                      Members-Only
                    </button>
                  </div>
                </div>

                {filteredPortalEvents.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center space-y-2">
                    <h3 className="text-base font-extrabold text-[#0A224E]">
                      {eventFilter === 'membersOnly'
                        ? 'No members-only events scheduled right now.'
                        : 'No upcoming events scheduled right now.'}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Events published by the SEA Secretariat will appear here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredPortalEvents.map((evt) => {
                      const existingTicket = myTickets.find((t) => t.eventId === evt.id);
                      return (
                        <div
                          key={evt.id}
                          className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
                        >
                          <div>
                            <div className="h-40 relative">
                              <img
                                src={evt.imageUrl}
                                alt={evt.title}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0A224E]/90 text-white text-[10px] font-bold">
                                {evt.category}
                              </span>
                              {evt.membersOnly && (
                                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FF6600] text-white text-[10px] font-bold">
                                  Members Only
                                </span>
                              )}
                            </div>
                            <div className="p-4 space-y-2">
                              <h3 className="text-sm font-extrabold text-[#0A224E]">{evt.title}</h3>
                              <p className="text-xs text-slate-600 line-clamp-2">
                                {evt.description}
                              </p>
                              <div className="text-xs text-slate-600 space-y-1 pt-1">
                                <p className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#0063C6]" /> {evt.date}
                                </p>
                                <p className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[#FF6600]" /> {evt.time}
                                </p>
                                <p className="flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#0063C6]" /> {evt.location}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 pt-2 border-t border-slate-100 flex items-center gap-2">
                            {existingTicket ? (
                              <button
                                onClick={() => setActiveTicketModal(existingTicket)}
                                className="flex-1 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Registered &bull; View Pass</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleOneClickRsvp(evt)}
                                className="flex-1 py-2 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
                              >
                                1-Click Member RSVP (Free)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. MY PROFILE */}
          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-2xl p-6 sm:p-8 rounded-3xl border border-slate-200 bg-[#F7F9FC] space-y-4"
            >
              <h3 className="text-lg font-extrabold text-[#0A224E]">My Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">Full name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">Designation</label>
                  <input
                    type="text"
                    value={editDesignation}
                    onChange={(e) => setEditDesignation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">City</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">Area</label>
                  <input
                    type="text"
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#0A224E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editDirectoryOptIn}
                    onChange={(e) => setEditDirectoryOptIn(e.target.checked)}
                  />
                  <span>Directory visibility: List me in the members-only directory</span>
                </label>
                <p className="text-[11px] text-slate-500">
                  When switched on, other members can find you by name, skills and city. Your
                  contact details are shared only if you accept a connection request.
                </p>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Save profile
              </button>
            </form>
          )}

          {/* 3. MY MEMBER ID */}
          {tab === 'idcard' && (
            <div className="max-w-md mx-auto p-7 rounded-3xl border-2 border-[#0063C6] bg-white shadow-lg space-y-5 text-center">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <img src="/sea-logo.png" alt="SEA" className="h-9 w-auto" />
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 text-[#0063C6]">
                  {currentUser.involveRole || 'Member'}
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-[#0A224E]">{currentUser.name}</h3>
                <p className="text-xs font-mono font-bold text-[#FF6600]">{currentUser.memberId}</p>
                <p className="text-xs text-slate-600">
                  {currentUser.designation || 'IT / ITES Professional'} &bull;{' '}
                  {currentUser.city || 'Hyderabad'}
                </p>
              </div>
              <img
                src={qrUrl}
                alt="Member QR Code"
                className="w-40 h-40 mx-auto rounded-2xl border border-slate-200 p-2"
              />
              <p className="text-xs text-slate-500">
                Your digital SEA member ID. Show the QR code at events for quick check-in.
              </p>
              <button
                onClick={handleDownloadIdCard}
                className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download ID card</span>
              </button>
            </div>
          )}

          {/* 4. MEMBER DIRECTORY */}
          {tab === 'directory' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#FFF7F0] border border-[#FF6600]/40 text-xs text-[#0A224E]">
                <strong>Rules note:</strong> Find fellow members by skill, company type or city.
                Only members who have chosen to be listed appear here. Please don&rsquo;t use the
                directory for sales, recruitment agencies&rsquo; bulk outreach or promotions.
              </div>
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by name, skill, or city..."
                  value={dirSearch}
                  onChange={(e) => setDirSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {directoryMembers.map((m) => (
                  <div key={m.id} className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#FF6600] uppercase">
                        {m.involveRole || 'Member'}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#0063C6]" />
                    </div>
                    <h4 className="text-sm font-extrabold text-[#0A224E]">{m.name}</h4>
                    <p className="text-xs text-slate-600">{m.designation}</p>
                    <p className="text-[11px] text-slate-500">
                      {m.city || 'Hyderabad'} {m.area ? `• ${m.area}` : ''}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {(m.skills || []).map((s) => (
                        <span
                          key={s}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. DISCUSSION BOARDS */}
          {tab === 'boards' && (
            <div className="space-y-5 max-w-4xl">
              <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 text-xs text-slate-700">
                <strong>Posting guidelines:</strong> Be respectful &bull; Stay on topic &bull; No
                campaigning, religious or commercial promotion &bull; Don&rsquo;t share confidential
                company information &bull; Verify before you forward.
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(boardPosts).map((b) => (
                  <button
                    key={b}
                    onClick={() => setBoardTopic(b)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${boardTopic === b
                      ? 'bg-[#0A224E] text-white border-[#0A224E]'
                      : 'bg-white text-[#0A224E] border-slate-300'
                      }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!boardPost.trim()) return;
                  setBoardPosts({
                    ...boardPosts,
                    [boardTopic]: [
                      {
                        author: `${currentUser.name} (${currentUser.city || 'Hyderabad'})`,
                        text: boardPost.trim(),
                        time: 'Just now',
                      },
                      ...(boardPosts[boardTopic] || []),
                    ],
                  });
                  setBoardPost('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder={`Ask a question or share knowledge in ${boardTopic}...`}
                  value={boardPost}
                  onChange={(e) => setBoardPost(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Post
                </button>
              </form>
              <div className="space-y-3">
                {(boardPosts[boardTopic] || []).map((p, i) => (
                  <div key={i} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                    <p className="text-xs font-bold text-[#0063C6]">
                      {p.author} <span className="text-slate-400 font-normal">&bull; {p.time}</span>
                    </p>
                    <p className="text-xs text-[#0A224E]">{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. CERTIFICATES */}
          {tab === 'certificates' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
              <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-extrabold text-[#0A224E]">
                    SEA Community Membership Certificate
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">Verified Member &bull; {currentUser.memberId}</p>
                </div>
                <button
                  onClick={() => handleDownloadCertificate('Community Membership')}
                  className="px-4 py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Download
                </button>
              </div>
              {myTickets.map((t) => (
                <div
                  key={t.ticketId}
                  className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="text-sm font-extrabold text-[#0A224E]">{t.eventTitle}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">Participation Certificate &bull; {t.eventDate}</p>
                  </div>
                  <button
                    onClick={() => handleDownloadCertificate(t.eventTitle)}
                    className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 7. SETTINGS */}
          {tab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <div className="p-6 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-3">
                <h3 className="text-base font-extrabold text-[#0A224E]">Notifications</h3>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={notifyWhatsapp}
                    onChange={(e) => setNotifyWhatsapp(e.target.checked)}
                  />
                  <span>Receive job alerts, events &amp; community updates on WhatsApp</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.checked)}
                  />
                  <span>Receive The SEA Monthly &amp; event confirmations by Email</span>
                </label>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
                <h3 className="text-base font-extrabold text-[#0A224E]">Privacy &amp; Your Data (DPDP Act)</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(currentUser, null, 2)], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `SEA-my-data-${currentUser.memberId}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                  >
                    Download my data
                  </button>

                  {!deleteConfirm ? (
                    <button
                      onClick={() => setDeleteConfirm(true)}
                      className="px-4 py-2 rounded-full border border-rose-300 text-xs font-bold text-rose-700 cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete my account</span>
                    </button>
                  ) : (
                    <div className="w-full p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
                      <p className="font-bold text-rose-900">
                        Are you sure? This removes your profile and membership permanently. You can
                        always join again later.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            deleteUserAccount(currentUser.id);
                            onRefreshData();
                            onNavigate('home');
                            onShowToast('Account Removed', 'Your profile and data were deleted.', 'info');
                          }}
                          className="px-4 py-2 rounded-full bg-rose-600 text-white font-bold cursor-pointer"
                        >
                          Delete my account
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(false)}
                          className="px-4 py-2 rounded-full bg-white border border-slate-300 font-bold text-[#0A224E] cursor-pointer"
                        >
                          Keep my membership
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <TicketPassModal
        isOpen={Boolean(activeTicketModal)}
        ticket={activeTicketModal}
        onClose={() => setActiveTicketModal(null)}
        onShowToast={onShowToast}
      />
    </div>
  );
};
