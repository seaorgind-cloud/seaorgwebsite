import React, { useEffect, useState } from 'react';
import type { DonationRecord, RouteKey, User } from '../types';
import { createOrderAndLaunchRazorpay, getRazorpayConfig } from '../services/razorpayService';
import {
  buildDonationMailtoUrl,
  dispatchDonationReceiptEmail,
  downloadDonationReceipt,
} from '../utils/donationReceiptService';
import { MemberAuthGate } from '../components/MemberAuthGate';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  HeartHandshake,
  ShieldCheck,
  Mail,
  Download,
  CheckCircle2,
  CreditCard,
  Send,
} from 'lucide-react';

interface DonatePageProps {
  currentUser: User | null;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin?: () => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

const DONATION_PURPOSES = [
  'General Community Fund',
  'College Career Sessions & Student Mentoring',
  'Health Camps & Blood Donation Drives',
  'Civic & Awareness Drives',
  'Tech Talks & Community Learning',
  'Others',
];

export const DonatePage: React.FC<DonatePageProps> = ({
  currentUser,
  onNavigate,
  onOpenLogin,
  onRefreshData,
  onShowToast,
}) => {
  const isRegisteredMember = Boolean(currentUser);
  const [amount, setAmount] = useState<number>(0);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [purpose, setPurpose] = useState<string>(DONATION_PURPOSES[0]);
  const [donorName, setDonorName] = useState<string>(currentUser?.name || '');
  const [donorEmail, setDonorEmail] = useState<string>(currentUser?.email || '');
  const [donorPhone, setDonorPhone] = useState<string>(currentUser?.phone || '');
  const [donorCity, setDonorCity] = useState<string>(currentUser?.city || '');
  const [memberId, setMemberId] = useState<string>(currentUser?.memberId || '');
  const [note, setNote] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [completedDonation, setCompletedDonation] = useState<DonationRecord | null>(null);
  const [emailStatusMsg, setEmailStatusMsg] = useState<string>('');

  useEffect(() => {
    if (currentUser) {
      setDonorName(currentUser.name || '');
      setDonorEmail(currentUser.email || '');
      setDonorPhone(currentUser.phone || '');
      setDonorCity(currentUser.city || '');
      setMemberId(currentUser.memberId || '');
    }
  }, [currentUser]);

  const handleCustomAmountChange = (val: string) => {
    setCustomAmount(val);
    const parsed = Number(val);
    if (!val.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setAmount(0);
    } else {
      setAmount(Math.floor(parsed));
    }
  };

  const finalizeDonation = async (
    paymentId: string,
    isLiveGateway: boolean,
    orderId?: string
  ) => {
    const nowIso = new Date().toISOString();
    const record: DonationRecord = {
      id: `don-${Date.now()}`,
      receiptId: `SEA-DON-${Date.now().toString().slice(-6)}`,
      donorName: donorName.trim(),
      donorEmail: donorEmail.trim(),
      donorPhone: donorPhone.trim() || undefined,
      donorCity: donorCity.trim() || undefined,
      memberId: memberId.trim() || undefined,
      donorType: memberId.trim() || currentUser?.role === 'member' ? 'Member' : 'Public Supporter',
      amount,
      currency: 'INR',
      purpose,
      note: note.trim() || undefined,
      paymentGateway: isLiveGateway ? 'Online Payment' : 'Online Payment (Test Preview)',
      razorpayPaymentId: paymentId,
      razorpayOrderId: orderId,
      status: isLiveGateway ? 'paid' : 'test_preview',
      emailStatus: 'queued_local',
      createdAt: nowIso,
    };

    const emailResult = await dispatchDonationReceiptEmail(record);
    setCompletedDonation(emailResult.updated);
    setEmailStatusMsg(emailResult.message);
    setIsProcessing(false);
    onRefreshData();

    onShowToast(
      'Thank You for Supporting SEA!',
      `Receipt ${record.receiptId} for ₹${amount.toLocaleString('en-IN')} recorded.`,
      'success'
    );
  };

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !donorEmail.trim()) {
      onShowToast('Missing Details', 'Please enter your name and email address for the receipt.', 'error');
      return;
    }
    if (!amount || amount < 1) {
      onShowToast('Invalid Amount', 'Please enter a valid donation amount in INR.', 'error');
      return;
    }
    if (purpose === 'Others' && !note.trim()) {
      onShowToast(
        'Message Required',
        'Please enter a message explaining the purpose of your donation.',
        'error'
      );
      return;
    }

    setIsProcessing(true);

    const { launchedLive } = await createOrderAndLaunchRazorpay({
      amountInr: amount,
      donorName: donorName.trim(),
      donorEmail: donorEmail.trim(),
      donorPhone: donorPhone.trim(),
      purpose,
      description: `SEA Foundation Contribution — ${purpose}`,
      onSuccess: ({ paymentId, orderId, isLiveGateway }) => {
        finalizeDonation(paymentId, isLiveGateway, orderId);
      },
      onCancel: () => {
        setIsProcessing(false);
        onShowToast('Payment Cancelled', 'Payment checkout was closed before completion.', 'info');
      },
      onError: (msg) => {
        setIsProcessing(false);
        onShowToast('Payment Error', msg, 'error');
      },
    });

    if (!launchedLive) {
      finalizeDonation(`pay_preview_${Date.now().toString().slice(-8)}`, false);
    }
  };

  const handleResendEmail = async () => {
    if (!completedDonation) return;
    const res = await dispatchDonationReceiptEmail(completedDonation);
    setCompletedDonation(res.updated);
    setEmailStatusMsg(res.message);
    onRefreshData();
    onShowToast(
      res.deliveredViaWebhook ? 'Receipt Emailed' : 'Receipt Ready',
      res.message,
      res.deliveredViaWebhook ? 'success' : 'info'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="Support Our Community • Registered SEA Members"
        title="Donate to SEA"
        subtitle="Member registration is required before contributing. Every rupee helps fund college career sessions, health camps, and community initiatives."
      />

      <section className="py-12 bg-[#F0F5FB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {!isRegisteredMember ? (
            <div className="max-w-xl mx-auto">
              <MemberAuthGate
                actionLabel="make a contribution through the SEA payment gateway"
                onOpenLogin={() => onOpenLogin && onOpenLogin()}
                onJoin={onNavigate}
              />
            </div>
          ) : completedDonation ? (
            <div className="bg-white rounded-3xl border-2 border-[#0063C6] p-8 sm:p-10 shadow-lg space-y-6">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-[#0063C6]">
                  {completedDonation.status === 'paid'
                    ? 'Contribution Payment Successful'
                    : 'Test Mode Preview Receipt'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E]">
                  Thank you, {completedDonation.donorName}!
                </h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">
                  Your contribution of{' '}
                  <strong className="text-[#0A224E]">
                    ₹{completedDonation.amount.toLocaleString('en-IN')} INR
                  </strong>{' '}
                  towards <strong>{completedDonation.purpose}</strong> has been recorded under
                  receipt <strong>{completedDonation.receiptId}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-[#F7F9FC] border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Donor Type
                  </span>
                  <strong className="text-[#0A224E]">{completedDonation.donorType}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Payment Reference
                  </span>
                  <strong className="font-mono text-[#0063C6]">
                    {completedDonation.razorpayPaymentId}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Receipt Email
                  </span>
                  <strong className="text-[#0A224E]">{completedDonation.donorEmail}</strong>
                </div>
              </div>

              {emailStatusMsg && (
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-[#0A224E] flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#0063C6] shrink-0 mt-0.5" />
                  <span>{emailStatusMsg}</span>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => downloadDonationReceipt(completedDonation)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Official Receipt</span>
                </button>
                <button
                  onClick={handleResendEmail}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] hover:border-[#0063C6] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Resend Receipt Email</span>
                </button>
                <a
                  href={buildDonationMailtoUrl(completedDonation)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FF6600] text-white text-xs font-bold"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Open in Email App</span>
                </a>
                <button
                  onClick={() => {
                    setCompletedDonation(null);
                    setAmount(0);
                    setCustomAmount('');
                    setNote('');
                  }}
                  className="px-5 py-3 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                >
                  Make Another Donation
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Form Card */}
              <form
                onSubmit={handleDonateSubmit}
                className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0A224E]">
                      Contribution Details
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Registered SEA Member contribution &mdash; instant receipt dispatched via email.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 text-[11px] font-bold text-[#0063C6]">
                    <CreditCard className="w-3.5 h-3.5" />
                    {getRazorpayConfig().keyId.trim()
                      ? 'Secure Razorpay Checkout'
                      : 'Gateway Preview Mode'}
                  </span>
                </div>

                {!getRazorpayConfig().keyId.trim() && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                    <strong>Payment Gateway Setup Pending:</strong> Configure your live Razorpay Key ID in{' '}
                    <strong>Admin &rarr; Donations &amp; Payments</strong> to accept real online payments.
                  </div>
                )}

                {/* Contribution Amount */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0A224E] mb-1.5">
                    Enter Amount (INR) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={customAmount}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      placeholder="Enter donation amount"
                      className="w-full pl-8 pr-4 py-3 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm font-bold text-[#0A224E]"
                    />
                  </div>
                </div>

                {/* Purpose */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0A224E] mb-1.5">
                    Purpose / Cause
                  </label>
                  <select
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs font-semibold text-[#0A224E]"
                  >
                    {DONATION_PURPOSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Donor Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      Email Address (for Receipt) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@domain.com"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                    <ActiveEmailNotice />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      Mobile / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      City (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Hyderabad, Bengaluru"
                      value={donorCity}
                      onChange={(e) => setDonorCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      SEA Member ID (Optional — leave blank if public supporter)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SEA-TS-HYD-000123 (optional)"
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0A224E] mb-1">
                      {purpose === 'Others'
                        ? 'Message / Specify Purpose *'
                        : 'Message / Dedication (Optional)'}
                    </label>
                    <textarea
                      rows={2}
                      required={purpose === 'Others'}
                      placeholder={
                        purpose === 'Others'
                          ? 'Please specify the purpose for your contribution *'
                          : 'Short note for the SEA Secretariat...'
                      }
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border text-xs text-[#0A224E] ${
                        purpose === 'Others' ? 'border-[#0063C6]' : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-full bg-[#FF6600] hover:bg-[#e85d00] text-white text-sm font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>
                    {isProcessing
                      ? 'Processing...'
                      : amount > 0
                        ? `Donate ₹${amount.toLocaleString('en-IN')}`
                        : 'Proceed to Donate'}
                  </span>
                </button>
              </form>

              {/* Right Trust & Info Column */}
              <div className="lg:col-span-4 space-y-5">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-[#0063C6] text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#0A224E]">
                    Where your support goes
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                    <li>&bull; Free college career guidance &amp; interview prep sessions</li>
                    <li>&bull; Preventive health camps &amp; blood donation drives</li>
                    <li>&bull; Community awareness workshops &amp; volunteer logistics</li>
                    <li>&bull; Online Tech Talks &amp; open learning initiatives</li>
                  </ul>
                </div>

                <div className="bg-[#0A224E] text-white rounded-3xl p-6 space-y-3">
                  <h3 className="text-base font-extrabold">Instant Email Receipt</h3>
                  <p className="text-xs text-blue-100 leading-relaxed">
                    Every donation generates a unique SEA Receipt ID recorded in our Secretariat
                    ledger and dispatches an email confirmation + downloadable HTML receipt.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="text-xs font-bold text-[#FF9E44] hover:underline cursor-pointer"
                  >
                    Questions? Contact SEA Secretariat &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
