import React, { useState } from 'react';
import { User, EventTicket } from '../types';
import { getStoredTickets, getStoredCampaigns } from '../services/storage';
import { X, IdCard, Calendar, HeartHandshake, ShieldCheck, Printer, RotateCw, QrCode, CheckCircle2, Sparkles, Building, Briefcase, Mail, Phone } from 'lucide-react';

interface MemberDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const MemberDashboardModal: React.FC<MemberDashboardModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'idcard' | 'tickets' | 'campaigns'>('idcard');
  const [isFlipped, setIsFlipped] = useState(false);

  if (!isOpen || !currentUser) return null;

  const tickets = getStoredTickets().filter((t) => t.userId === currentUser.id);
  const campaigns = getStoredCampaigns().filter((c) => c.supporters.includes(currentUser.id));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              <IdCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Member Digital Portal
              </h3>
              <p className="text-xs text-slate-500">
                {currentUser.name} &bull; {currentUser.memberId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-white gap-6">
          <button
            onClick={() => setActiveTab('idcard')}
            className={`py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'idcard'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <IdCard className="w-4 h-4" />
            <span>Digital ID Card</span>
          </button>

          <button
            onClick={() => setActiveTab('tickets')}
            className={`py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'tickets'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>My Event Passes ({tickets.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'campaigns'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Supported Campaigns ({campaigns.length})</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 md:p-8">
          {activeTab === 'idcard' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Official SEA Membership Card
                  </h4>
                  <p className="text-xs text-slate-500">
                    Valid across all chapters and partner benefits.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Flip Card
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>

              {/* CARD CONTAINER (3D FLIP EFFECT) */}
              <div className="perspective-1000 max-w-md mx-auto">
                {!isFlipped ? (
                  /* FRONT OF CARD */
                  <div
                    className={`rounded-3xl p-6 shadow-2xl border text-white relative overflow-hidden transition-all duration-300 ${
                      currentUser.tier === 'premium'
                        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 border-amber-500/50'
                        : 'bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 border-blue-500/50'
                    }`}
                  >
                    {/* Background watermark */}
                    <div className="absolute -right-12 -bottom-12 w-48 h-48 opacity-10 rounded-full bg-white blur-xl pointer-events-none" />

                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <img
                          src="/sea-logo.png"
                          alt="SEA"
                          className="h-10 w-auto bg-white/95 p-1 rounded-xl shadow-xs"
                        />
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300 leading-tight">
                            Software Employees Association
                          </p>
                          <p className="text-[9px] text-slate-400 font-medium">
                            Advancing Careers &bull; Protecting Rights
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-sm flex items-center gap-1 ${
                          currentUser.tier === 'premium'
                            ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {currentUser.tier === 'premium' && <Sparkles className="w-3 h-3" />}
                        {currentUser.tier}
                      </span>
                    </div>

                    <div className="space-y-1 mb-6">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Member Name
                      </p>
                      <h3 className="text-xl font-black text-white tracking-tight">
                        {currentUser.name}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">
                        {currentUser.designation || 'Software Engineer'} &bull; {currentUser.company || 'IT Industry Member'}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-3 border-t border-white/10 text-xs">
                      <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400">Member ID</p>
                        <p className="font-mono font-bold text-sky-400 text-xs">{currentUser.memberId}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400">Joined Date</p>
                        <p className="font-semibold text-slate-200">{currentUser.joinedDate}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400">Valid Until</p>
                        <p className="font-semibold text-amber-300">{currentUser.validUntil}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[10px]">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-6 h-6 text-sky-400" />
                        <span className="font-mono text-slate-400">SEAVerified://{currentUser.memberId}</span>
                      </div>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> ACTIVE MEMBER
                      </span>
                    </div>
                  </div>
                ) : (
                  /* BACK OF CARD */
                  <div className="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-700 text-white space-y-4">
                    <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Association Directives &amp; Helplines
                      </h5>
                      <span className="text-[10px] text-slate-500 font-mono">BACK</span>
                    </div>

                    <div className="text-[11px] text-slate-300 space-y-2 leading-relaxed">
                      <p>
                        1. This card confirms active registered membership of the Software Employees Association (SEA).
                      </p>
                      <p>
                        2. Member is entitled to participation in open conventions, state chapter elections, and free community forums.
                      </p>
                      <p>
                        3. For emergency legal counsel (unfair PIP, wrongful termination, contractual non-compete notice disputes), contact the SEA Legal Cell.
                      </p>
                    </div>

                    <div className="p-3 bg-slate-800/80 rounded-xl space-y-1 text-xs">
                      <p className="font-bold text-sky-400">Emergency Legal / Grievance Helpline:</p>
                      <p className="text-slate-200">+91 79893 89999 &bull; seaorgind@gmail.com</p>
                    </div>

                    <div className="text-center text-[10px] text-slate-500 pt-1">
                      Software Employees Association &bull; Reg. No. SEA/BLR/2026/089
                    </div>
                  </div>
                )}
              </div>

              {/* Member Details Summary */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                  <p className="font-semibold text-slate-800">{currentUser.email}</p>
                </div>
                <div>
                  <span className="text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" /> Phone</span>
                  <p className="font-semibold text-slate-800">{currentUser.phone}</p>
                </div>
                <div>
                  <span className="text-slate-500 flex items-center gap-1"><Building className="w-3 h-3" /> Organization</span>
                  <p className="font-semibold text-slate-800">{currentUser.company}</p>
                </div>
                <div>
                  <span className="text-slate-500 flex items-center gap-1"><Briefcase className="w-3 h-3" /> Designation</span>
                  <p className="font-semibold text-slate-800">{currentUser.designation}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">
                My Booked Events &amp; Entry Passes
              </h4>
              {tickets.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-medium">No event passes booked yet.</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Check out upcoming events on the homepage to RSVP or book tickets!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t.ticketId}
                      className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                            {t.ticketId}
                          </span>
                          <span className="text-xs font-bold text-slate-900">{t.eventTitle}</span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {t.eventDate} &bull; {t.eventTime} &bull; {t.eventLocation}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-emerald-600 block">
                          {t.amountPaid === 0 ? 'FREE' : `₹${t.amountPaid}`}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          CONFIRMED
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">
                Campaigns &amp; Petitions You Supported
              </h4>
              {campaigns.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <HeartHandshake className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-medium">You haven&apos;t signed any active petitions yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {campaigns.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded mb-1 inline-block">
                          {c.category}
                        </span>
                        <h5 className="text-xs font-bold text-slate-900">{c.title}</h5>
                        <p className="text-[11px] text-slate-500 mt-0.5">{c.signaturesCount.toLocaleString()} signatures collected</p>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
