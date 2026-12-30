import React, { useState, useEffect } from 'react';
import type { EventItem, EventTicket, RouteKey, User } from '../types';
import { INITIATIVES_IN_ACTION } from '../data/seaContent';
import { saveEvent, saveFormSubmission, saveTicket } from '../services/storage';
import { createOrderAndLaunchRazorpay } from '../services/razorpayService';
import { TicketPassModal } from '../components/TicketPassModal';
import { MemberAuthGate } from '../components/MemberAuthGate';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  buildEventIcsContent,
  formatEventDateRange,
  formatRegistrationDeadline,
  getEventCategoryPricing,
  getEventPriceSummary,
  getEventScheduleStatus,
  isEventRegistrationClosed,
} from '../utils/eventUtils';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  X,
  List,
  CalendarDays,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

interface EventsPageProps {
  events: EventItem[];
  currentUser: User | null;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin: () => void;
  onRefreshEvents: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

const EVENT_TYPES = [
  'All',
  'Tech Talk',
  'Workshop',
  'Wellbeing session',
  'Health camp',
  'College career session',
  'Awareness drive',
  'Community service',
  'Sports',
  'Meet-up',
  'Cultural',
];

export const EventsPage: React.FC<EventsPageProps> = ({
  events,
  currentUser,
  onNavigate,
  onOpenLogin,
  onRefreshEvents,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState<'all' | 'online' | 'inperson'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [regMode, setRegMode] = useState<'member' | 'participant'>('participant');
  const [memberRole, setMemberRole] = useState<'Member' | 'Volunteer' | 'Mentor'>('Member');
  const [regName, setRegName] = useState(isMember ? currentUser?.name || '' : '');
  const [regEmail, setRegEmail] = useState(isMember ? currentUser?.email || '' : '');
  const [regMobile, setRegMobile] = useState(isMember ? currentUser?.phone || '' : '');
  const [regMemberId, setRegMemberId] = useState(isMember ? currentUser?.memberId || '' : '');
  const [participantOrg, setParticipantOrg] = useState('');
  const [registeredMsg, setRegisteredMsg] = useState(false);
  const [activeTicket, setActiveTicket] = useState<EventTicket | null>(null);

  const openEventModal = (evt: EventItem) => {
    setSelectedEvent(evt);
    setSelectedCategoryId(evt.pricingCategories?.[0]?.id || '');
    setIsProcessingPayment(false);
    setRegisteredMsg(false);
    const nextMode: 'member' | 'participant' = evt.membersOnly || isMember ? 'member' : 'participant';
    setRegMode(nextMode);
    if (nextMode === 'member' && isMember && currentUser) {
      setRegName(currentUser.name || '');
      setRegEmail(currentUser.email || '');
      setRegMobile(currentUser.phone || '');
      setRegMemberId(currentUser.memberId || '');
      setMemberRole(currentUser.involveRole || 'Member');
    } else {
      setRegName('');
      setRegEmail('');
      setRegMobile('');
      setRegMemberId('');
      setParticipantOrg('');
    }
  };

  const switchRegMode = (mode: 'member' | 'participant') => {
    setRegMode(mode);
    if (mode === 'member' && isMember && currentUser) {
      setRegName(currentUser.name || '');
      setRegEmail(currentUser.email || '');
      setRegMobile(currentUser.phone || '');
      setRegMemberId(currentUser.memberId || '');
      setMemberRole(currentUser.involveRole || 'Member');
    } else {
      setRegName('');
      setRegEmail('');
      setRegMobile('');
      setRegMemberId('');
      setParticipantOrg('');
    }
  };

  useEffect(() => {
    if (regMode === 'member' && isMember && currentUser) {
      setRegName(currentUser.name || '');
      setRegEmail(currentUser.email || '');
      setRegMobile(currentUser.phone || '');
      setRegMemberId(currentUser.memberId || '');
      setMemberRole(currentUser.involveRole || 'Member');
    } else if (regMode === 'participant' && !selectedEvent) {
      setRegName('');
      setRegEmail('');
      setRegMobile('');
      setRegMemberId('');
      setParticipantOrg('');
    }
  }, [isMember, currentUser, regMode, selectedEvent]);

  const [suggestModal, setSuggestModal] = useState(false);
  const [suggestTitle, setSuggestTitle] = useState('');
  const [suggestNotes, setSuggestNotes] = useState('');

  const visibleEvents = currentUser ? events : events.filter((e) => !e.membersOnly);
  const featuredEvent = visibleEvents.find((e) => e.featured) || visibleEvents[0];

  const filteredEvents = visibleEvents.filter((e) => {
    const matchesCity =
      cityFilter === 'All' || (e.city || e.location).toLowerCase().includes(cityFilter.toLowerCase());
    const matchesType = typeFilter === 'All' || e.category === typeFilter;
    const matchesMode =
      modeFilter === 'all' || (modeFilter === 'online' ? e.isOnline : !e.isOnline);
    return matchesCity && matchesType && matchesMode;
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;

    if (isEventRegistrationClosed(selectedEvent)) {
      const ended = getEventScheduleStatus(selectedEvent) === 'ended';
      onShowToast(
        ended ? 'Event Ended' : 'Registration Closed',
        ended
          ? `"${selectedEvent.title}" ended on ${formatEventDateRange(selectedEvent.startDate, selectedEvent.endDate, selectedEvent.date)}.`
          : `Registration for "${selectedEvent.title}" closed on ${formatRegistrationDeadline(selectedEvent.registrationDeadline)}.`,
        'error'
      );
      return;
    }

    if (regMode === 'member' && (!isMember || !currentUser)) {
      onShowToast(
        'Membership Required',
        'Please sign in or Join SEA to register under Member Registration.',
        'info'
      );
      onOpenLogin();
      return;
    }

    if (!regName.trim() || !regEmail.trim() || !regMobile.trim()) {
      onShowToast('Missing Details', 'Please fill in your name, email, and mobile number.', 'error');
      return;
    }

    const pricing = getEventCategoryPricing(selectedEvent, selectedCategoryId);
    const finalizeRegistration = (
      amountPaid: number,
      paymentId?: string,
      paymentGateway?: string
    ) => {
      const updatedEvent = { ...selectedEvent, rsvpCount: selectedEvent.rsvpCount + 1 };
      saveEvent(updatedEvent);

      const ticketId = `TKT-${Date.now().toString().slice(-6)}`;
      const isMemberReg = regMode === 'member' && isMember && currentUser;
      const memberIdVal = isMemberReg ? currentUser.memberId : 'EVENT-PARTICIPANT';
      const roleVal = isMemberReg
        ? memberRole
        : participantOrg.trim()
          ? `Participant (${participantOrg.trim()})`
          : 'Participant';

      const ticket: EventTicket = {
        ticketId,
        eventId: updatedEvent.id,
        eventTitle: updatedEvent.title,
        userId: isMemberReg ? currentUser.id : `participant-${Date.now()}`,
        userName: regName.trim(),
        userEmail: regEmail.trim(),
        userMemberId: memberIdVal,
        amountPaid,
        datePurchased: new Date().toISOString().split('T')[0],
        eventDate: updatedEvent.date,
        eventTime: updatedEvent.time,
        eventLocation: updatedEvent.location,
        qrData: `SEA-PASS:${ticketId}:${memberIdVal}:${updatedEvent.id}`,
        registrationType: isMemberReg ? 'member' : 'participant',
        participantRole: roleVal,
        participantPhone: regMobile.trim(),
        selectedCategory: pricing.categoryName,
        priceTier: pricing.activeTier,
        paymentId,
        paymentGateway,
      };
      saveTicket(ticket);
      setActiveTicket(ticket);
      setRegisteredMsg(true);
      setIsProcessingPayment(false);
      if (!isMemberReg) {
        setRegName('');
        setRegEmail('');
        setRegMobile('');
        setParticipantOrg('');
      }
      onRefreshEvents();
      onShowToast(
        'Registration Confirmed',
        `${isMemberReg ? 'Member' : 'Participant'} registration confirmed for "${selectedEvent.title}"${pricing.categoryName ? ` (${pricing.categoryName})` : ''}.`,
        'success'
      );
    };

    if (selectedEvent.type === 'paid' && pricing.activePrice > 0) {
      setIsProcessingPayment(true);
      const { launchedLive } = await createOrderAndLaunchRazorpay({
        amountInr: pricing.activePrice,
        donorName: regName.trim(),
        donorEmail: regEmail.trim(),
        donorPhone: regMobile.trim(),
        purpose: `${selectedEvent.title}${pricing.categoryName ? ` - ${pricing.categoryName}` : ''}`,
        description: `SEA Event Registration — ${selectedEvent.title}${pricing.categoryName ? ` (${pricing.categoryName})` : ''}`,
        notes: {
          eventId: selectedEvent.id,
          category: pricing.categoryName || 'Standard',
          tier: pricing.activeTier,
        },
        onSuccess: ({ paymentId, isLiveGateway }) => {
          finalizeRegistration(
            pricing.activePrice,
            paymentId,
            isLiveGateway ? 'Online Payment' : 'Online Payment (Test Preview)'
          );
        },
        onCancel: () => {
          setIsProcessingPayment(false);
          onShowToast('Payment Cancelled', 'Event payment was closed before completion.', 'info');
        },
        onError: (msg) => {
          setIsProcessingPayment(false);
          onShowToast('Payment Error', msg, 'error');
        },
      });

      if (!launchedLive) {
        finalizeRegistration(
          pricing.activePrice,
          `pay_evt_preview_${Date.now().toString().slice(-6)}`,
          'Online Payment (Test Preview)'
        );
      }
      return;
    }

    finalizeRegistration(0);
  };

  const handleDownloadIcs = (evt: EventItem) => {
    const ics = buildEventIcsContent(evt);
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${evt.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="11 • Events"
        title="What’s on at SEA"
        subtitle="Learn something new, meet great people and give back — there’s always something happening."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Featured Next Major Event */}
          {featuredEvent && (
            <div className="rounded-3xl border border-slate-200 bg-[#F7F9FC] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 h-64 lg:h-auto">
                <img
                  src={featuredEvent.imageUrl}
                  alt={featuredEvent.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FF6600] text-white">
                      Featured Event &bull; {featuredEvent.category}
                    </span>
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                        featuredEvent.type === 'paid'
                          ? 'bg-[#0063C6] text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {getEventPriceSummary(featuredEvent)}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E]">
                    {featuredEvent.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {featuredEvent.description}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#0A224E] pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#0063C6]" />{' '}
                      {formatEventDateRange(featuredEvent.startDate, featuredEvent.endDate, featuredEvent.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#FF6600]" /> {featuredEvent.time}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#0063C6]" /> {featuredEvent.location}
                    </span>
                    {featuredEvent.registrationDeadline && (
                      <span
                        className={`flex items-center gap-1.5 ${
                          isEventRegistrationClosed(featuredEvent)
                            ? 'text-rose-600'
                            : 'text-amber-700'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        {isEventRegistrationClosed(featuredEvent)
                          ? `Reg. closed (${formatRegistrationDeadline(featuredEvent.registrationDeadline)})`
                          : `Reg. closes: ${formatRegistrationDeadline(featuredEvent.registrationDeadline)}`}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => openEventModal(featuredEvent)}
                    className={`px-6 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                      isEventRegistrationClosed(featuredEvent)
                        ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        : 'bg-[#0063C6] hover:bg-[#0052A3] text-white'
                    }`}
                  >
                    {isEventRegistrationClosed(featuredEvent)
                      ? getEventScheduleStatus(featuredEvent) === 'ended'
                        ? 'Event Ended'
                        : 'Registration Closed'
                      : 'Register'}
                  </button>
                  <button
                    onClick={() => handleDownloadIcs(featuredEvent)}
                    className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                  >
                    Add to calendar
                  </button>
                  {featuredEvent.youtubeUrl ? (
                    <a
                      href={featuredEvent.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Watch on YouTube</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-4 py-2.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-500">
                      Event video not available
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Filters & View Switch */}
          <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2.5">
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
              >
                <option value="All">All Cities</option>
                <option value="Online">Online</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Pune">Pune</option>
                <option value="Chennai">Chennai</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Event Types' : t}
                  </option>
                ))}
              </select>

              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'all' | 'online' | 'inperson')}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
              >
                <option value="all">Online &amp; In person</option>
                <option value="online">Online only</option>
                <option value="inperson">In person only</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#0A224E] text-white'
                    : 'bg-white border border-slate-300 text-[#0A224E]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-[#0A224E] text-white'
                    : 'bg-white border border-slate-300 text-[#0A224E]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>
            </div>
          </div>

          {/* Events List or Calendar */}
          {filteredEvents.length === 0 ? (
            <div className="p-10 rounded-3xl border border-slate-200 bg-[#F7F9FC] text-center space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">
                No events scheduled right now.
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Events published by the SEA team will appear here. Have an idea for a Tech Talk or
                community session?
              </p>
              <button
                onClick={() => setSuggestModal(true)}
                className="px-6 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Suggest an event
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all"
                >
                  <div>
                    <div className="h-44 relative">
                      <img src={evt.imageUrl} alt={evt.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0A224E]/90 text-white text-[10px] font-bold">
                        {evt.category}
                      </span>
                      <span
                        className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-xs ${
                          evt.type === 'paid'
                            ? 'bg-[#0063C6] text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {getEventPriceSummary(evt)}
                      </span>
                      {evt.membersOnly && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FF6600] text-white text-[10px] font-bold">
                          Members Only
                        </span>
                      )}
                    </div>
                    <div className="p-5 space-y-2.5">
                      <h3 className="text-base font-extrabold text-[#0A224E]">{evt.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{evt.description}</p>
                      <div className="text-xs text-slate-600 space-y-1 pt-1">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#0063C6]" />{' '}
                          {formatEventDateRange(evt.startDate, evt.endDate, evt.date)}
                          {getEventScheduleStatus(evt) === 'ongoing' && (
                            <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                              Live Now
                            </span>
                          )}
                          {getEventScheduleStatus(evt) === 'ended' && (
                            <span className="ml-1 px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                              Ended
                            </span>
                          )}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#FF6600]" /> {evt.time}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0063C6]" /> {evt.location}
                        </p>
                        {evt.registrationDeadline && (
                          <p
                            className={`flex items-center gap-1.5 font-bold ${
                              isEventRegistrationClosed(evt) ? 'text-rose-600' : 'text-amber-700'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            {isEventRegistrationClosed(evt)
                              ? `Reg. closed: ${formatRegistrationDeadline(evt.registrationDeadline)}`
                              : `Reg. closes: ${formatRegistrationDeadline(evt.registrationDeadline)}`}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 pt-2 flex items-center gap-2">
                    <button
                      onClick={() => openEventModal(evt)}
                      className={`flex-1 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                        isEventRegistrationClosed(evt)
                          ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          : 'bg-[#0063C6] hover:bg-[#0052A3] text-white'
                      }`}
                    >
                      {isEventRegistrationClosed(evt)
                        ? getEventScheduleStatus(evt) === 'ended'
                          ? 'Event Ended'
                          : 'Registration Closed'
                        : 'Register'}
                    </button>
                    <button
                      onClick={() => onNavigate('volunteer')}
                      className="px-3.5 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                    >
                      Volunteer
                    </button>
                    {evt.youtubeUrl ? (
                      <a
                        href={evt.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Watch on YouTube"
                        className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>YouTube</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center px-3 py-2.5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold">
                        Event video not available
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Date &amp; Time</th>
                    <th className="py-3.5 px-5">Event &amp; Type</th>
                    <th className="py-3.5 px-5 hidden md:table-cell">Venue</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredEvents.map((evt) => (
                    <tr key={evt.id} className="hover:bg-[#F7F9FC]">
                      <td className="py-4 px-5 font-bold text-[#0A224E] whitespace-nowrap">
                        {formatEventDateRange(evt.startDate, evt.endDate, evt.date)}
                        <div className="text-[11px] font-normal text-slate-500">{evt.time}</div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="text-[10px] font-bold text-[#FF6600] uppercase">
                          {evt.category}
                        </span>
                        <div className="font-extrabold text-[#0A224E] text-sm">{evt.title}</div>
                        <div className="mt-1">
                          {evt.youtubeUrl ? (
                            <a
                              href={evt.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Watch on YouTube</span>
                            </a>
                          ) : (
                            <span className="text-[11px] font-semibold text-slate-500">
                              Event video not available
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 hidden md:table-cell">{evt.location}</td>
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => openEventModal(evt)}
                          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
                            isEventRegistrationClosed(evt)
                              ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              : 'bg-[#0063C6] text-white'
                          }`}
                        >
                          {isEventRegistrationClosed(evt)
                            ? getEventScheduleStatus(evt) === 'ended'
                              ? 'Ended'
                              : 'Closed'
                            : 'Register'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Past events gallery */}
          <div className="space-y-4 pt-4">
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Moments from our community</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {INITIATIVES_IN_ACTION.map((m) => (
                <div key={m.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-[#F7F9FC]">
                  <img src={m.imageUrl} alt={m.title} className="w-full h-40 object-cover" />
                  <div className="p-4 space-y-1">
                    <span className="text-[10px] font-bold text-[#FF6600]">{m.date}</span>
                    <h4 className="text-xs font-extrabold text-[#0A224E]">{m.title}</h4>
                    <p className="text-[11px] text-slate-600">{m.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Host or suggest an event */}
          <div className="p-8 rounded-2xl bg-[#0A224E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold">Host or suggest an event</h3>
              <p className="text-xs text-slate-300 max-w-xl">
                Have an idea for a talk, a workshop, a drive or a get-together? Members can propose
                events, and we&rsquo;ll help you plan and promote them.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setSuggestModal(true)}
                className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Suggest an event</span>
              </button>
              <button
                onClick={() => onNavigate('volunteer')}
                className="px-5 py-2.5 rounded-full bg-white text-[#0A224E] text-xs font-bold cursor-pointer"
              >
                Volunteer at events
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Event Detail & Registration Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/65 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 space-y-5">
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0A224E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              {selectedEvent.category} &bull;{' '}
              {formatEventDateRange(selectedEvent.startDate, selectedEvent.endDate, selectedEvent.date)} &bull;{' '}
              {selectedEvent.time}
            </span>
            <h3 className="text-2xl font-extrabold text-[#0A224E]">{selectedEvent.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {selectedEvent.description}
            </p>

            {selectedEvent.agenda && (
              <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-1.5">
                <p className="text-xs font-extrabold text-[#0A224E]">Agenda</p>
                {selectedEvent.agenda.map((a) => (
                  <p key={a} className="text-xs text-slate-600">
                    &bull; {a}
                  </p>
                ))}
              </div>
            )}

            {selectedEvent.speakers && (
              <div className="flex flex-wrap gap-2">
                {selectedEvent.speakers.map((sp) => (
                  <div
                    key={sp.name}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                  >
                    <strong className="text-[#0A224E]">{sp.name}</strong>
                    <span className="text-slate-500 block text-[11px]">{sp.role}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0063C6]" />
                <span>Venue: {selectedEvent.location}</span>
              </span>
              {selectedEvent.youtubeUrl ? (
                <a
                  href={selectedEvent.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold hover:bg-rose-100"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Watch on YouTube</span>
                </a>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold">
                  Event video not available
                </span>
              )}
              <span className="ml-auto flex items-center gap-1 text-[#0063C6] font-bold">
                <Users className="w-3.5 h-3.5" /> {selectedEvent.rsvpCount} registered
              </span>
            </p>

            {isEventRegistrationClosed(selectedEvent) ? (
              <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <p className="text-xs sm:text-sm font-extrabold text-rose-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-rose-600" />
                  <span>
                    {getEventScheduleStatus(selectedEvent) === 'ended'
                      ? 'Event Ended'
                      : 'Registrations Closed'}
                  </span>
                </p>
                <p className="text-xs text-rose-700 leading-relaxed">
                  {getEventScheduleStatus(selectedEvent) === 'ended' ? (
                    <>
                      <strong>{selectedEvent.title}</strong> ended on{' '}
                      <strong>
                        {formatEventDateRange(
                          selectedEvent.startDate,
                          selectedEvent.endDate,
                          selectedEvent.date
                        )}
                      </strong>
                      .
                    </>
                  ) : (
                    <>
                      Online registration for <strong>{selectedEvent.title}</strong> closed on{' '}
                      <strong>{formatRegistrationDeadline(selectedEvent.registrationDeadline)}</strong>.
                    </>
                  )}
                </p>
              </div>
            ) : registeredMsg ? (
              <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#0063C6] space-y-3">
                <p className="text-xs sm:text-sm font-bold text-[#0A224E] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#0063C6]" />
                  <span>Registration Confirmed</span>
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  &ldquo;You&rsquo;re registered! We&rsquo;ve sent the details to your email and
                  WhatsApp. Add the event to your calendar, and we&rsquo;ll remind you a day
                  before. See you there!&rdquo;
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleDownloadIcs(selectedEvent)}
                    className="px-4 py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                  >
                    Add to calendar (.ics)
                  </button>
                  {activeTicket && (
                    <button
                      onClick={() => setSelectedEvent(null)}
                      className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                    >
                      View QR Entry Pass
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-3 border-t border-slate-200">
                {/* Paid Event Category & Early Bird / Regular Pricing Breakdown */}
                {selectedEvent.type === 'paid' && (() => {
                  const pricing = getEventCategoryPricing(selectedEvent, selectedCategoryId);
                  const categories = selectedEvent.pricingCategories || [];
                  return (
                    <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-blue-200 space-y-3">
                      {categories.length > 0 && (
                        <div className="space-y-2">
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0A224E]">
                            Select {selectedEvent.pricingGroupLabel || 'Category'} *
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => {
                              const active = (selectedCategoryId || categories[0]?.id) === cat.id;
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => setSelectedCategoryId(cat.id)}
                                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#0063C6] border-[#0063C6] text-white shadow-xs'
                                      : 'bg-white border-slate-200 text-[#0A224E] hover:border-[#0063C6]'
                                  }`}
                                >
                                  {cat.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div
                          className={`p-3 rounded-xl border ${
                            pricing.earlyBirdIsOpen
                              ? 'bg-emerald-50 border-emerald-300'
                              : 'bg-white border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-extrabold uppercase text-emerald-700">
                              Early Bird Price
                            </span>
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                pricing.earlyBirdIsOpen
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {pricing.earlyBirdIsOpen ? 'Active Rate' : 'Closed / N/A'}
                            </span>
                          </div>
                          <p
                            className={`text-lg font-black mt-0.5 ${
                              pricing.earlyBirdIsOpen
                                ? 'text-emerald-800'
                                : 'text-slate-400 line-through'
                            }`}
                          >
                            {pricing.earlyBirdPrice > 0 ? `₹${pricing.earlyBirdPrice}` : '—'}
                          </p>
                        </div>

                        <div
                          className={`p-3 rounded-xl border ${
                            !pricing.earlyBirdIsOpen
                              ? 'bg-blue-50 border-[#0063C6]'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-extrabold uppercase text-[#0A224E]">
                              Regular Price
                            </span>
                            {!pricing.earlyBirdIsOpen && (
                              <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase bg-[#0063C6] text-white">
                                Active Rate
                              </span>
                            )}
                          </div>
                          <p className="text-lg font-black text-[#0A224E] mt-0.5">
                            {pricing.regularPrice > 0 ? `₹${pricing.regularPrice}` : '—'}
                          </p>
                        </div>
                      </div>

                      {selectedEvent.earlyBirdDeadline && pricing.earlyBirdIsOpen && (
                        <p className="text-[11px] font-semibold text-amber-700">
                          Early Bird valid until {formatRegistrationDeadline(selectedEvent.earlyBirdDeadline)}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Registration Type Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => switchRegMode('member')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      regMode === 'member'
                        ? 'bg-[#0063C6]/10 border-[#0063C6] text-[#0A224E]'
                        : 'bg-[#F7F9FC] border-slate-200 text-slate-600 hover:border-[#0063C6]'
                    }`}
                  >
                    <span className="text-xs font-extrabold block">Member Registration</span>
                    <span className="text-[11px] text-slate-600">
                      For SEA Members, Volunteers &amp; Mentors
                    </span>
                  </button>

                  {!selectedEvent.membersOnly && (
                    <button
                      type="button"
                      onClick={() => switchRegMode('participant')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        regMode === 'participant'
                          ? 'bg-[#FF6600]/10 border-[#FF6600] text-[#0A224E]'
                          : 'bg-[#F7F9FC] border-slate-200 text-slate-600 hover:border-[#FF6600]'
                      }`}
                    >
                      <span className="text-xs font-extrabold block">Participant Registration</span>
                      <span className="text-[11px] text-slate-600">
                        Event-only guest pass (no login/membership needed)
                      </span>
                    </button>
                  )}
                </div>

                {regMode === 'member' && !isMember ? (
                  <MemberAuthGate
                    actionLabel="register as a SEA Member, Volunteer, or Mentor"
                    onOpenLogin={onOpenLogin}
                    onJoin={onNavigate}
                    onAfterTrigger={() => setSelectedEvent(null)}
                  />
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3">
                    {regMode === 'member' ? (
                      <>
                        <div className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
                          <span>
                            Signed in as <strong className="text-[#0A224E]">{regName}</strong> ({regMemberId})
                          </span>
                          <select
                            value={memberRole}
                            onChange={(e) =>
                              setMemberRole(e.target.value as 'Member' | 'Volunteer' | 'Mentor')
                            }
                            className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#0A224E]"
                          >
                            <option value="Member">Attending as Member</option>
                            <option value="Volunteer">Serving as Volunteer</option>
                            <option value="Mentor">Joining as Mentor</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Full Name *"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                          <div>
                            <input
                              type="email"
                              required
                              placeholder="Email *"
                              value={regEmail}
                              onChange={(e) => setRegEmail(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                            />
                            <ActiveEmailNotice />
                          </div>
                          <input
                            type="tel"
                            required
                            placeholder="Mobile Number *"
                            value={regMobile}
                            onChange={(e) => setRegMobile(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                          <input
                            type="text"
                            readOnly
                            value={regMemberId}
                            className="px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs font-mono text-[#0063C6]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-[11px] text-slate-600">
                          Registering only for <strong>{selectedEvent.title}</strong> &mdash; no SEA
                          membership or account will be created.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Full Name *"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                          <div>
                            <input
                              type="email"
                              required
                              placeholder="Email *"
                              value={regEmail}
                              onChange={(e) => setRegEmail(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                            />
                            <ActiveEmailNotice />
                          </div>
                          <input
                            type="tel"
                            required
                            placeholder="Mobile Number *"
                            value={regMobile}
                            onChange={(e) => setRegMobile(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="College / Organisation (Optional)"
                            value={participantOrg}
                            onChange={(e) => setParticipantOrg(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {(() => {
                        const pricing = getEventCategoryPricing(selectedEvent, selectedCategoryId);
                        const isPaidFlow = selectedEvent.type === 'paid' && pricing.activePrice > 0;
                        const label = isPaidFlow
                          ? `Pay ₹${pricing.activePrice} & Confirm${pricing.categoryName ? ` (${pricing.categoryName})` : ''}`
                          : regMode === 'member'
                            ? `Confirm ${memberRole} Registration`
                            : 'Confirm Participant Registration';
                        return (
                          <button
                            type="submit"
                            disabled={isProcessingPayment}
                            className="flex-1 py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                          >
                            {isProcessingPayment ? 'Opening Payment Gateway...' : label}
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEvent(null);
                          onNavigate('volunteer');
                        }}
                        className="px-5 py-3 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                      >
                        Volunteer for this event
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Suggest Event Modal */}
      {suggestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          {!isMember ? (
            <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200 relative">
              <button
                type="button"
                onClick={() => setSuggestModal(false)}
                className="absolute top-4 right-4 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
              <MemberAuthGate
                actionLabel="suggest or host an event"
                onOpenLogin={onOpenLogin}
                onJoin={onNavigate}
                onAfterTrigger={() => setSuggestModal(false)}
              />
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveFormSubmission('suggest_event', {
                  memberId: currentUser?.memberId,
                  name: currentUser?.name,
                  suggestTitle,
                  suggestNotes,
                });
                setSuggestModal(false);
                setSuggestTitle('');
                setSuggestNotes('');
                onShowToast(
                  'Event Idea Received',
                  'Thank you! Our community events team will help you plan and promote it.',
                  'success'
                );
              }}
              className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#0A224E]">Suggest an Event</h3>
                <button type="button" onClick={() => setSuggestModal(false)} className="cursor-pointer">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Event Title / Topic *"
                value={suggestTitle}
                onChange={(e) => setSuggestTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <textarea
                rows={3}
                required
                placeholder="Format (Tech Talk, Coffee Meet-up, Health Camp), venue idea or speaker..."
                value={suggestNotes}
                onChange={(e) => setSuggestNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Submit Proposal
              </button>
            </form>
          )}
        </div>
      )}

      {!selectedEvent && activeTicket && (
        <TicketPassModal
          isOpen={Boolean(activeTicket)}
          ticket={activeTicket}
          onClose={() => setActiveTicket(null)}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
};
