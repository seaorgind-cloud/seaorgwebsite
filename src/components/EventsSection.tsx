import React, { useState } from 'react';
import type { EventItem, EventTicket, User } from '../types';
import { getStoredTickets, saveTicket, saveEvent } from '../services/storage';
import { createOrderAndLaunchRazorpay } from '../services/razorpayService';
import { downloadTicket, printTicket, sendTicketToEmail } from '../utils/ticketService';
import {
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
  Video,
  Ticket,
  CheckCircle,
  ArrowRight,
  X,
  Sparkles,
  QrCode,
  Users,
  Download,
  Mail,
  Printer,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface EventsSectionProps {
  events: EventItem[];
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onRefreshEvents: () => void;
  onViewAll?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const EventsSection: React.FC<EventsSectionProps> = ({
  events,
  currentUser,
  onOpenAuth,
  onRefreshEvents,
  onViewAll,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState<EventTicket | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const tickets = getStoredTickets();

  const filteredEvents = events.filter((e) => {
    if (filter === 'free') return e.type === 'free';
    if (filter === 'paid') return e.type === 'paid';
    return true;
  });

  const hasUserBooked = (eventId: string) => {
    if (!currentUser) return false;
    return tickets.some((t) => t.eventId === eventId && t.userId === currentUser.id);
  };

  const handleOpenBooking = (event: EventItem) => {
    const existing = currentUser
      ? tickets.find((t) => t.eventId === event.id && t.userId === currentUser.id)
      : undefined;

    if (!existing && isEventRegistrationClosed(event)) {
      const ended = getEventScheduleStatus(event) === 'ended';
      onShowToast(
        ended ? 'Event Ended' : 'Registration Closed',
        ended
          ? `"${event.title}" ended on ${formatEventDateRange(event.startDate, event.endDate, event.date)}.`
          : `Registrations for "${event.title}" closed on ${formatRegistrationDeadline(event.registrationDeadline)}.`,
        'error'
      );
      return;
    }

    if (!currentUser) {
      onOpenAuth('register');
      onShowToast('Membership Required', 'Please register or sign in to RSVP and participate in events.', 'info');
      return;
    }

    if (existing) {
      setGeneratedTicket(existing);
      setEmailSent(existing.emailSent || false);
      setSelectedEvent(event);
      setIsBookingModalOpen(true);
      return;
    }

    setSelectedEvent(event);
    setSelectedCategoryId(event.pricingCategories?.[0]?.id || '');
    setIsProcessingPayment(false);
    setGeneratedTicket(null);
    setEmailSent(false);
    setIsBookingModalOpen(true);
  };

  const handleConfirmRSVP = async () => {
    if (!selectedEvent || !currentUser) return;
    if (isEventRegistrationClosed(selectedEvent)) {
      const ended = getEventScheduleStatus(selectedEvent) === 'ended';
      onShowToast(
        ended ? 'Event Ended' : 'Registration Closed',
        ended
          ? `"${selectedEvent.title}" ended on ${formatEventDateRange(selectedEvent.startDate, selectedEvent.endDate, selectedEvent.date)}.`
          : `Registrations closed on ${formatRegistrationDeadline(selectedEvent.registrationDeadline)}.`,
        'error'
      );
      return;
    }

    const pricing = getEventCategoryPricing(selectedEvent, selectedCategoryId);
    const finalizeTicket = (amountPaid: number, paymentId?: string, paymentGateway?: string) => {
      const ticket: EventTicket = {
        ticketId: `TKT-${Date.now().toString().slice(-6)}`,
        eventId: selectedEvent.id,
        eventTitle: selectedEvent.title,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        userMemberId: currentUser.memberId,
        amountPaid,
        datePurchased: new Date().toISOString(),
        eventDate: selectedEvent.date,
        eventTime: selectedEvent.time,
        eventLocation: selectedEvent.location,
        qrData: `SEA-EVENT-VERIFIED:${selectedEvent.id}:${currentUser.memberId}`,
        selectedCategory: pricing.categoryName,
        priceTier: pricing.activeTier,
        paymentId,
        paymentGateway,
      };

      saveTicket(ticket);

      selectedEvent.rsvpCount += 1;
      saveEvent(selectedEvent);
      onRefreshEvents();

      setGeneratedTicket(ticket);
      setIsProcessingPayment(false);
      onShowToast(
        'Registration Confirmed!',
        `You are officially booked for "${selectedEvent.title}"${pricing.categoryName ? ` (${pricing.categoryName})` : ''}.`,
        'success'
      );
    };

    if (selectedEvent.type === 'paid' && pricing.activePrice > 0) {
      setIsProcessingPayment(true);
      const { launchedLive } = await createOrderAndLaunchRazorpay({
        amountInr: pricing.activePrice,
        donorName: currentUser.name,
        donorEmail: currentUser.email,
        donorPhone: currentUser.phone,
        purpose: `${selectedEvent.title}${pricing.categoryName ? ` - ${pricing.categoryName}` : ''}`,
        description: `SEA Event Registration — ${selectedEvent.title}`,
        notes: {
          eventId: selectedEvent.id,
          category: pricing.categoryName || 'Standard',
          tier: pricing.activeTier,
        },
        onSuccess: ({ paymentId, isLiveGateway }) => {
          finalizeTicket(
            pricing.activePrice,
            paymentId,
            isLiveGateway ? 'Online Payment' : 'Online Payment (Test Preview)'
          );
        },
        onCancel: () => {
          setIsProcessingPayment(false);
          onShowToast('Payment Cancelled', 'Checkout was closed before completion.', 'info');
        },
        onError: (msg) => {
          setIsProcessingPayment(false);
          onShowToast('Payment Error', msg, 'error');
        },
      });
      if (!launchedLive) {
        finalizeTicket(
          pricing.activePrice,
          `pay_evt_preview_${Date.now().toString().slice(-6)}`,
          'Online Payment (Test Preview)'
        );
      }
      return;
    }

    finalizeTicket(0);
  };

  return (
    <section id="events" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              For Our Community
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Meet, learn, and take part.
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Upcoming conferences, legal labor seminars, and technical masterclasses.
            </p>
          </div>

          {/* Filter Pills and View All Button */}
          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({events.length})
              </button>
              <button
                onClick={() => setFilter('free')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filter === 'free'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Free
              </button>
              <button
                onClick={() => setFilter('paid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filter === 'paid'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paid
              </button>
            </div>

            {onViewAll && (
              <button
                onClick={onViewAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors shadow-xs"
              >
                <span>View All Events ({events.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 3 HORIZONTAL CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredEvents.map((event) => {
            const booked = hasUserBooked(event.id);
            const attendeePercent = Math.min(100, Math.round((event.rsvpCount / event.maxAttendees) * 100));

            return (
              <div
                key={event.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Event Image Banner with Date Tag Overlay */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                    <img
                      src={event.imageUrl}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                    {/* Top Badges: Category & Price (NO SYNCED TO FB BADGE) */}
                    <div className="absolute top-3.5 left-3.5 flex gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-slate-900 backdrop-blur-md shadow-sm">
                        {event.category}
                      </span>
                    </div>

                    <div className="absolute top-3.5 right-3.5">
                      {event.type === 'free' ? (
                        <span className="text-[11px] font-black px-3 py-1 rounded-full bg-emerald-500 text-white shadow-sm">
                          FREE EVENT
                        </span>
                      ) : (
                        <span className="text-[11px] font-black px-3 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                          {getEventPriceSummary(event)}
                        </span>
                      )}
                    </div>

                    {/* Bottom Date & Time on Image */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-sky-400" />
                        <span>{formatEventDateRange(event.startDate, event.endDate, event.date)}</span>
                        <span>&bull;</span>
                        <Clock className="w-3.5 h-3.5 text-slate-300" />
                        <span>{event.time}</span>
                      </p>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 sm:p-6 space-y-3">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                      {event.title}
                    </h3>

                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                      {event.description}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        {event.isOnline ? (
                          <Video className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        )}
                        <span className="font-medium text-slate-700 truncate">{event.location}</span>
                      </div>

                      {/* Attendee Progress Bar */}
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Users className="w-3 h-3 text-slate-400" /> Attendees
                          </span>
                          <span className="text-blue-600 font-bold">
                            {event.rsvpCount} / {event.maxAttendees}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full"
                            style={{ width: `${attendeePercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Premium benefit notice */}
                      {event.registrationDeadline && (
                        <div
                          className={`p-2 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 ${
                            isEventRegistrationClosed(event)
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-amber-50 border-amber-200/70 text-amber-800'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {isEventRegistrationClosed(event)
                              ? `Registration closed (${formatRegistrationDeadline(event.registrationDeadline)})`
                              : `Register by ${formatRegistrationDeadline(event.registrationDeadline)}`}
                          </span>
                        </div>
                      )}

                      {event.youtubeUrl ? (
                        <a
                          href={event.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold hover:bg-rose-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span>Watch Session on YouTube</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold">
                          Event video not available
                        </span>
                      )}

                      {event.type === 'paid' && event.premiumDiscountPercent && (
                        <div className="p-2 bg-amber-50 rounded-xl border border-amber-200/70 text-amber-900 text-[11px] font-medium flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            Premium Members: <strong>{event.premiumDiscountPercent}% Discount</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action Button */}
                <div className="p-5 sm:p-6 pt-0">
                  {booked ? (
                    <button
                      onClick={() => handleOpenBooking(event)}
                      className="w-full py-2.5 px-3 rounded-xl font-semibold text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 flex items-center justify-center gap-2 transition-all"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>Pass Booked &bull; View Ticket</span>
                    </button>
                  ) : isEventRegistrationClosed(event) ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-slate-600 bg-slate-200 cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      <span>
                        {getEventScheduleStatus(event) === 'ended'
                          ? 'Event Ended'
                          : 'Registration Closed'}
                      </span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenBooking(event)}
                      className="w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm flex items-center justify-center gap-2 transition-all"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>
                        {event.type === 'free'
                          ? 'RSVP for Free'
                          : `Register (${getEventPriceSummary(event)})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* TICKET / RSVP BOOKING MODAL */}
      {isBookingModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {generatedTicket ? 'Your Official Event Pass' : 'Confirm Event Registration'}
                </h3>
              </div>
              <button
                onClick={() => setIsBookingModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {generatedTicket ? (
                /* ISSUED DIGITAL EVENT PASS */
                <div className="space-y-5">
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl border border-slate-700 relative overflow-hidden">
                    <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                          SEA Official Event Pass
                        </span>
                        <h4 className="text-base font-bold text-white mt-0.5">{generatedTicket.eventTitle}</h4>
                      </div>
                      <span className="text-xs font-mono font-bold bg-white/10 px-2.5 py-1 rounded-lg">
                        {generatedTicket.ticketId}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs mb-4">
                      <div>
                        <p className="text-slate-400 text-[10px] uppercase font-bold">Attendee</p>
                        <p className="font-semibold text-white">{generatedTicket.userName}</p>
                        <p className="text-slate-400 font-mono text-[11px]">{generatedTicket.userMemberId}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-[10px] uppercase font-bold">Date &amp; Time</p>
                        <p className="font-semibold text-white">{generatedTicket.eventDate}</p>
                        <p className="text-slate-400 text-[11px]">{generatedTicket.eventTime}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-8 h-8 text-sky-400" />
                        <div>
                          <p className="text-[10px] text-slate-400">Entry Verification</p>
                          <p className="font-bold text-emerald-400">CONFIRMED ACCESS</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400">Fee Paid</p>
                        <p className="font-bold text-white">
                          {generatedTicket.amountPaid === 0 ? 'FREE' : `₹${generatedTicket.amountPaid}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Email dispatch notice */}
                  {emailSent && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Entry pass dispatched to <strong>{generatedTicket.userEmail}</strong></span>
                    </div>
                  )}

                  {/* Action buttons: Download & Send to Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={() => {
                        downloadTicket(generatedTicket);
                        onShowToast('Pass Downloaded', `Official entry pass for "${generatedTicket.eventTitle}" saved.`, 'success');
                      }}
                      className="py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Ticket Pass</span>
                    </button>
                    <button
                      onClick={async () => {
                        if (isSendingEmail) return;
                        setIsSendingEmail(true);
                        try {
                          await sendTicketToEmail(generatedTicket);
                          setEmailSent(true);
                          onShowToast('Pass Sent to Email!', `Official pass with QR code sent to ${generatedTicket.userEmail}`, 'success');
                        } catch {
                          onShowToast('Failed to Send', 'Could not deliver pass to email.', 'error');
                        } finally {
                          setIsSendingEmail(false);
                        }
                      }}
                      disabled={isSendingEmail}
                      className="py-3 px-4 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                    >
                      {isSendingEmail ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                          <span>Sending to Email...</span>
                        </>
                      ) : emailSent ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Resend to Email</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 text-sky-400" />
                          <span>Send to My Email</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Print and Close controls */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <button
                      onClick={() => printTicket(generatedTicket)}
                      className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-semibold py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print / PDF Pass</span>
                    </button>
                    <button
                      onClick={() => setIsBookingModalOpen(false)}
                      className="py-2 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                    >
                      Done &bull; Keep in My Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                /* REGISTRATION CHECKOUT */
                (() => {
                  const pricing = getEventCategoryPricing(selectedEvent, selectedCategoryId);
                  const categories = selectedEvent.pricingCategories || [];
                  return (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-base font-bold text-slate-900">{selectedEvent.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">{selectedEvent.description}</p>
                      </div>

                      {selectedEvent.type === 'paid' && categories.length > 0 && (
                        <div className="space-y-2">
                          <label className="block text-xs font-extrabold uppercase text-slate-700">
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
                                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                                    active
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-500'
                                  }`}
                                >
                                  {cat.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Member:</span>
                          <span className="font-bold text-slate-800">{currentUser?.name} ({currentUser?.memberId})</span>
                        </div>
                        {pricing.categoryName && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">Category:</span>
                            <span className="font-bold text-slate-800">{pricing.categoryName}</span>
                          </div>
                        )}
                        {selectedEvent.type === 'paid' && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Early Bird Price:</span>
                              <span
                                className={`font-bold ${
                                  pricing.earlyBirdIsOpen
                                    ? 'text-emerald-700'
                                    : 'text-slate-400 line-through'
                                }`}
                              >
                                {pricing.earlyBirdPrice > 0 ? `₹${pricing.earlyBirdPrice}` : '—'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Regular Price:</span>
                              <span className="font-bold text-slate-800">
                                {pricing.regularPrice > 0 ? `₹${pricing.regularPrice}` : '—'}
                              </span>
                            </div>
                          </>
                        )}
                        <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-2 border-t border-slate-200">
                          <span>Total Payable:</span>
                          <span className="text-blue-600">
                            {pricing.activePrice === 0
                              ? 'FREE'
                              : `₹${pricing.activePrice} (${pricing.activeTier === 'early_bird' ? 'Early Bird' : 'Regular'})`}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={handleConfirmRSVP}
                        disabled={isProcessingPayment}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        <span>
                          {isProcessingPayment
                            ? 'Opening Payment Gateway...'
                            : pricing.activePrice > 0
                              ? `Pay ₹${pricing.activePrice} & Issue Entry Pass`
                              : 'Confirm & Issue Entry Pass'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
