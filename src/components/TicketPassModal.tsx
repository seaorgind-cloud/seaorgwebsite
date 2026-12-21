import React, { useState } from 'react';
import type { EventTicket } from '../types';
import { downloadTicket, printTicket, sendTicketToEmail } from '../utils/ticketService';
import {
  Ticket,
  Download,
  Mail,
  Printer,
  X,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
  Send,
  Loader2,
} from 'lucide-react';

interface TicketPassModalProps {
  isOpen: boolean;
  ticket: EventTicket | null;
  onClose: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
  onTicketUpdated?: (updatedTicket: EventTicket) => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  isOpen,
  ticket,
  onClose,
  onShowToast,
  onTicketUpdated,
}) => {
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState(ticket?.emailSent || false);

  if (!isOpen || !ticket) return null;

  const isFree = ticket.amountPaid === 0;
  const qrDisplayData = encodeURIComponent(ticket.qrData || `SEA-PASS:${ticket.ticketId}:${ticket.userMemberId}`);
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${qrDisplayData}&color=0f172a&bgcolor=ffffff`;

  const handleDownload = () => {
    try {
      downloadTicket(ticket);
      onShowToast(
        'Pass Downloaded!',
        `Your official entry pass for "${ticket.eventTitle}" has been saved to your downloads.`,
        'success'
      );
    } catch {
      onShowToast('Download Failed', 'Could not generate download file. Please try printing.', 'error');
    }
  };

  const handlePrint = () => {
    printTicket(ticket);
  };

  const handleSendEmail = async () => {
    if (isSendingEmail) return;
    setIsSendingEmail(true);

    try {
      const res = await sendTicketToEmail(ticket);
      setEmailSentSuccess(true);
      const updated: EventTicket = {
        ...ticket,
        emailSent: true,
        lastEmailSentAt: res.timestamp,
      };
      if (onTicketUpdated) onTicketUpdated(updated);

      onShowToast(
        'Entry Pass Dispatched!',
        `Official pass and QR verification code sent to ${ticket.userEmail}`,
        'success'
      );
    } catch {
      onShowToast('Dispatch Failed', 'Could not send email pass. Please try again.', 'error');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Official SEA Digital Entry Pass</h3>
              <p className="text-[11px] text-slate-500">Ref: {ticket.ticketId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body with Pass */}
        <div className="p-6 space-y-6">
          
          {/* DIGITAL ENTRY PASS CARD */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white shadow-xl border border-slate-700/80 relative overflow-hidden p-6">
            
            {/* Holographic Watermark glow */}
            <div className="absolute -right-16 -top-16 w-48 h-48 bg-blue-600/20 rounded-full blur-2xl pointer-events-none" />

            {/* Top Brand & Pass Badge */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <img
                  src="/sea-logo.png"
                  alt="SEA"
                  className="h-8 w-auto bg-white/95 p-1 rounded-lg"
                />
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400 block">
                    Software Employees Association
                  </span>
                  <span className="text-[9px] text-slate-400 font-medium">
                    Advancing Careers &bull; Protecting Rights
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 text-white">
                {ticket.ticketId}
              </span>
            </div>

            {/* Event Name */}
            <div className="mb-4 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Official Convention / Workshop Access
              </span>
              <h4 className="text-lg font-bold text-white mt-0.5 leading-snug">
                {ticket.eventTitle}
              </h4>
              {(ticket.selectedCategory || !isFree) && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {ticket.selectedCategory && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 border border-white/10">
                      Category: {ticket.selectedCategory}
                    </span>
                  )}
                  {!isFree && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      Paid: ₹{ticket.amountPaid} ({ticket.priceTier === 'early_bird' ? 'Early Bird' : 'Regular'})
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Date, Time & Venue */}
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 mb-4 space-y-1.5 text-xs text-slate-300 relative z-10">
              <p className="flex items-center gap-2 font-medium">
                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                <span>{ticket.eventDate}</span>
                <span>&bull;</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{ticket.eventTime}</span>
              </p>
              <p className="flex items-center gap-2 text-[11px] text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate">{ticket.eventLocation}</span>
              </p>
            </div>

            {/* Attendee Details & QR Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 relative z-10 items-center">
              <div className="sm:col-span-2 space-y-2 text-xs">
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Attendee</p>
                  <p className="font-bold text-white text-sm">{ticket.userName}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Member ID</p>
                    <p className="font-mono font-bold text-sky-400 text-xs">{ticket.userMemberId}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Status</p>
                    <p className="font-bold text-emerald-400 text-xs flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> CONFIRMED
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Email</p>
                  <p className="text-slate-300 text-xs truncate">{ticket.userEmail}</p>
                </div>
              </div>

              {/* QR Code */}
              <div className="bg-white p-2.5 rounded-xl text-slate-900 flex flex-col items-center justify-center text-center shadow-md">
                <img
                  src={qrImageUrl}
                  alt="Pass QR Code"
                  className="w-24 h-24 object-contain rounded"
                />
                <span className="text-[8px] font-black uppercase text-slate-600 mt-1">
                  Entry QR Code
                </span>
              </div>
            </div>

            {/* Status Footer */}
            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified SEA Registration
              </span>
              <span className="font-bold text-white">
                Fee: {isFree ? 'FREE' : `₹${ticket.amountPaid}`}
              </span>
            </div>
          </div>

          {/* Email Notification status banner */}
          {emailSentSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Pass has been dispatched to <strong>{ticket.userEmail}</strong></span>
            </div>
          )}

          {/* PRIMARY ACTION BUTTONS: DOWNLOAD & EMAIL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            
            {/* 1. Download Pass */}
            <button
              onClick={handleDownload}
              className="py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Ticket Pass</span>
            </button>

            {/* 2. Send to Email */}
            <button
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="py-3 px-4 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  <span>Dispatching Email...</span>
                </>
              ) : emailSentSuccess ? (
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

          {/* Secondary Actions: Print and Close */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-semibold py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>

            <button
              onClick={onClose}
              className="py-2 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
            >
              Done &bull; Keep in My Dashboard
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
