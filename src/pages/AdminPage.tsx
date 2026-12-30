import React, { useState, useRef } from 'react';
import type {
  EventItem,
  EventPricingCategory,
  CampaignItem,
  NewsItem,
  User,
  FacebookConfig,
  FacebookPostRecord,
  MemberApplication,
  RazorpayConfig,
} from '../types';
import {
  saveEvent,
  deleteEvent,
  saveCampaign,
  deleteCampaign,
  saveNews,
  deleteNews,
  getStoredUsers,
  saveUser,
  getAdminUser,
  setAdminUser,
  getStoredEvents,
  getStoredCampaigns,
  getStoredNews,
  getStoredApplications,
  saveApplication,
  getStoredDonations,
  getStoredTickets,
} from '../services/storage';
import { AdminMemberDetailsView } from '../components/AdminMemberDetailsView';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
import {
  getRazorpayConfig,
  saveRazorpayConfig,
} from '../services/razorpayService';
import {
  dispatchDonationReceiptEmail,
  downloadDonationReceipt,
} from '../utils/donationReceiptService';
import {
  formatEventDateRange,
  formatRegistrationDeadline,
  getEventDateRange,
  getEventPriceSummary,
  getEventScheduleStatus,
  isEventRegistrationClosed,
  splitIsoDateTime,
} from '../utils/eventUtils';
import {
  getFacebookConfig,
  saveFacebookConfig,
  getFacebookPostLogs,
  postEventToFacebook,
} from '../services/facebookService';
import {
  Shield,
  Lock,
  Mail,
  Calendar,
  HeartHandshake,
  Newspaper,
  Share2,
  Users,
  Send,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  LogOut,
  Sparkles,
  LayoutDashboard,
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  Menu,
  X,
  Plus,
  ExternalLink,
  Search,
  Check,
  Clock,
  MapPin,
  CreditCard,
  Download,
  IdCard,
  Eye,
  Pencil,
} from 'lucide-react';

interface AdminPageProps {
  onNavigateHome: () => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

type AdminMenuKey =
  | 'overview'
  | 'applications'
  | 'donations'
  | 'events'
  | 'campaigns'
  | 'news'
  | 'member-details'
  | 'facebook'
  | 'members';

const PRESET_EVENT_IMAGES = [
  { label: 'Tech Summit', url: '/images/indian-community-event.jpg' },
  { label: 'Tech Workshop', url: '/images/indian-tech-talk.jpg' },
  { label: 'College Guidance', url: '/images/indian-college-guidance.jpg' },
  { label: 'Wellbeing Camp', url: '/images/indian-wellbeing-camp.jpg' },
];

const PRESET_CAMPAIGN_IMAGES = [
  { label: 'College Guidance', url: '/images/indian-college-guidance.jpg' },
  { label: 'Community Drive', url: '/images/indian-community-event.jpg' },
  { label: 'Team Volunteering', url: '/images/indian-team-collaboration.jpg' },
];

const PRESET_NEWS_IMAGES = [
  { label: 'Team Collaboration', url: '/images/indian-team-collaboration.jpg' },
  { label: 'Tech Talks', url: '/images/indian-tech-talk.jpg' },
  { label: 'Wellbeing Camp', url: '/images/indian-wellbeing-camp.jpg' },
];

interface ImageUploadFieldProps {
  label: string;
  sublabel?: string;
  recommendedSize?: string;
  value: string;
  onChange: (base64OrUrl: string) => void;
  presetImages?: { label: string; url: string }[];
}

const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  sublabel,
  recommendedSize = '1200 x 675 px (16:9 landscape)',
  value,
  onChange,
  presetImages = [],
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) onChange(e.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E]">
          {label}
        </label>
        <span className="text-[11px] font-semibold text-[#0063C6]">
          {sublabel ? `${sublabel} • ` : ''}Recommended: {recommendedSize}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) processFile(f);
        }}
        className="hidden"
      />

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
          <img src={value} alt="Upload Preview" className="w-full h-48 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A224E]/80 via-transparent to-transparent flex items-end justify-between p-4">
            <span className="text-xs font-bold text-white bg-[#0A224E]/90 px-3 py-1 rounded-full flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#FF6600]" /> Image Selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Change</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="p-1.5 rounded-full bg-white text-rose-600 cursor-pointer"
                title="Remove Image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) processFile(f);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${isDragging
            ? 'border-[#0063C6] bg-blue-50'
            : 'border-slate-300 bg-[#F7F9FC] hover:border-[#0063C6]'
            }`}
        >
          <div className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center mx-auto mb-2.5 text-[#0063C6]">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-[#0A224E] mb-0.5">
            Click to upload an image from your device
          </p>
          <p className="text-[11px] text-slate-600 font-semibold">
            Recommended size: {recommendedSize}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            or drag &amp; drop &bull; PNG, JPG, WebP up to 5MB
          </p>
        </div>
      )}

      {presetImages.length > 0 && (
        <div className="pt-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Or select from curated presets:
          </p>
          <div className="flex flex-wrap gap-2">
            {presetImages.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onChange(p.url)}
                className={`text-[11px] px-3 py-1 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${value === p.url
                  ? 'border-[#0063C6] bg-blue-50 text-[#0063C6] font-bold'
                  : 'border-slate-200 bg-white text-[#0A224E] hover:border-[#0063C6]'
                  }`}
              >
                <ImageIcon className="w-3 h-3" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminPage: React.FC<AdminPageProps> = ({
  onNavigateHome,
  onRefreshData,
  onShowToast,
}) => {
  const [currentUser, setUser] = useState<User | null>(getAdminUser());
  const [activeMenu, setActiveMenu] = useState<AdminMenuKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // LOGIN STATE
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const formatDateToReadable = (isoDate: string) => {
    if (!isoDate) return '';
    try {
      const parts = isoDate.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      return isoDate;
    } catch {
      return isoDate;
    }
  };

  const formatTimeRange = (start: string, end: string) => {
    const to12h = (timeStr: string) => {
      if (!timeStr) return '';
      const [h, m] = timeStr.split(':').map(Number);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
    };
    if (!start && !end) return '10:00 AM - 01:00 PM IST';
    if (start && !end) return `${to12h(start)} IST`;
    return `${to12h(start)} - ${to12h(end)} IST`;
  };

  const [createdSuccessItem, setCreatedSuccessItem] = useState<{
    type: 'Event' | 'Social Initiative' | 'News Article';
    title: string;
    details?: string;
  } | null>(null);

  // EVENT FORM STATE
  const eventFormRef = useRef<HTMLFormElement>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingEventRsvpCount, setEditingEventRsvpCount] = useState<number>(0);
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<EventItem['category']>('Tech Talk');
  const [eventStartDate, setEventStartDate] = useState('');
  const [eventEndDate, setEventEndDate] = useState('');
  const [eventStartTime, setEventStartTime] = useState('10:00');
  const [eventEndTime, setEventEndTime] = useState('13:00');
  const [eventRegDeadlineDate, setEventRegDeadlineDate] = useState('');
  const [eventRegDeadlineTime, setEventRegDeadlineTime] = useState('23:59');
  const [eventLocation, setEventLocation] = useState('');
  const [eventYoutubeUrl, setEventYoutubeUrl] = useState('');
  const [eventImageUrl, setEventImageUrl] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventType, setEventType] = useState<'free' | 'paid'>('free');
  const [eventEarlyBirdPrice, setEventEarlyBirdPrice] = useState('');
  const [eventRegularPrice, setEventRegularPrice] = useState('');
  const [eventEarlyBirdActive, setEventEarlyBirdActive] = useState(true);
  const [eventEarlyBirdDate, setEventEarlyBirdDate] = useState('');
  const [eventEarlyBirdTime, setEventEarlyBirdTime] = useState('23:59');
  const [eventPricingGroupLabel, setEventPricingGroupLabel] = useState('');
  const [eventPricingCategories, setEventPricingCategories] = useState<EventPricingCategory[]>([]);
  const [eventMembersOnly, setEventMembersOnly] = useState(false);
  const [autoPostToFacebook, setAutoPostToFacebook] = useState(false);
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);

  // INITIATIVE FORM STATE
  const [campTitle, setCampTitle] = useState('');
  const [campCategory, setCampCategory] = useState('Social Impact');
  const [campGoal, setCampGoal] = useState<number>(500);
  const [campDeadline, setCampDeadline] = useState('');
  const [campImageUrl, setCampImageUrl] = useState('');
  const [campSummary, setCampSummary] = useState('');
  const [campContent, setCampContent] = useState('');

  // NEWS FORM STATE
  const newsFormRef = useRef<HTMLFormElement>(null);
  const newsPhotoInputRef = useRef<HTMLInputElement>(null);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsItem['category']>('Community');
  const [newsDate, setNewsDate] = useState('');
  const [newsAuthor, setNewsAuthor] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrls, setNewsImageUrls] = useState<string[]>([]);

  // FACEBOOK & RAZORPAY CONFIG STATE
  const [fbConfig, setFbConfig] = useState<FacebookConfig>(getFacebookConfig());
  const [fbLogs, setFbLogs] = useState<FacebookPostRecord[]>(getFacebookPostLogs());
  const [rzpConfig, setRzpConfig] = useState<RazorpayConfig>(getRazorpayConfig());
  const [donationSearch, setDonationSearch] = useState('');

  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberKey, setSelectedMemberKey] = useState<string | null>(null);
  const [selectedEventAttendeesId, setSelectedEventAttendeesId] = useState<string | null>(null);
  const [appStatusFilter, setAppStatusFilter] = useState<'All' | MemberApplication['status']>(
    'All'
  );

  const members = getStoredUsers().filter((u) => u.role === 'member');
  const allEvents = getStoredEvents();
  const allCampaigns = getStoredCampaigns();
  const allNews = getStoredNews();
  const allApplications = getStoredApplications();
  const allDonations = getStoredDonations();
  const allTickets = getStoredTickets();
  const totalDonatedAmount = allDonations.reduce((acc, d) => acc + (d.amount || 0), 0);

  const handleUpdateApplicationStatus = (
    app: MemberApplication,
    status: MemberApplication['status']
  ) => {
    saveApplication({ ...app, status });
    const matchedUser =
      members.find(
        (u) => u.memberId === app.memberId && u.email.toLowerCase() === app.email.toLowerCase()
      ) || members.find((u) => u.email.toLowerCase() === app.email.toLowerCase());
    if (matchedUser) {
      saveUser({ ...matchedUser, applicationStatus: status });
    }
    onRefreshData();
    onShowToast(
      `Application ${status}`,
      `${app.fullName} marked as ${status}.`,
      status === 'Approved' ? 'success' : 'info'
    );
  };

  const handleExportApplicationsCsv = () => {
    const headers = [
      'Application No',
      'Member ID',
      'Full Name',
      'Email',
      'Mobile',
      'City',
      'Role',
      'Status',
      'Submitted',
    ];
    const rows = allApplications.map((a) => [
      a.applicationNumber,
      a.memberId,
      a.fullName,
      a.email,
      a.mobile,
      a.city,
      a.joinAs,
      a.status,
      a.submittedAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SEA-Member-Applications-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const emailNorm = adminEmail.trim().toLowerCase();
    const passNorm = adminPassword.trim();

    const isValidAdminEmail =
      emailNorm === 'seaorgind@gmail.com' ||
      emailNorm === 'seaorind@gmail.com' ||
      emailNorm === 'contactus@seaorg.in';

    const isValidAdminPassword =
      passNorm === 'Sea@2026' || passNorm === 'admin123' || passNorm === 'sea@2026';

    if (!isValidAdminEmail || !isValidAdminPassword) {
      setLoginError('Invalid Secretariat credentials.');
      return;
    }

    const adminUser: User = {
      id: 'admin-1',
      memberId: 'SEA-ADMIN-001',
      name: 'SEA Secretariat Admin',
      email: emailNorm,
      phone: '+91 79893 89999',
      company: 'Software Employees Association',
      designation: 'Community Coordinator',
      role: 'admin',
      tier: 'premium',
      joinedDate: '2025-01-01',
      validUntil: '2030-12-31',
      isVerified: true,
    };

    setAdminUser(adminUser);
    setUser(adminUser);
    onShowToast('Welcome, Secretariat Admin', 'Signed into SEA Management Console.', 'success');
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    setUser(null);
    onNavigateHome();
    onShowToast('Signed Out', 'You have exited the Administrator console.', 'info');
  };

  const handleSaveFacebookConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveFacebookConfig(fbConfig);
    onShowToast('Meta Config Updated', 'Facebook Page credentials updated.', 'success');
  };

  const handleSaveRazorpayConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveRazorpayConfig(rzpConfig);
    onShowToast(
      'Payment Config Updated',
      rzpConfig.keyId.trim()
        ? 'Online payment checkout & email receipt settings saved.'
        : 'Saved in Test Preview mode until Payment Key ID is entered.',
      'success'
    );
  };

  const handleExportDonationsCsv = () => {
    const headers = [
      'Receipt ID',
      'Date',
      'Donor Name',
      'Donor Type',
      'Member ID',
      'Email',
      'Phone',
      'City',
      'Amount (INR)',
      'Purpose',
      'Gateway',
      'Payment ID',
      'Email Status',
    ];
    const rows = allDonations.map((d) => [
      d.receiptId,
      d.createdAt,
      d.donorName,
      d.donorType,
      d.memberId || '',
      d.donorEmail,
      d.donorPhone || '',
      d.donorCity || '',
      d.amount,
      d.purpose,
      d.paymentGateway,
      d.razorpayPaymentId,
      d.emailStatus,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SEA_Donations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Donations CSV Exported', 'Donor ledger exported.', 'info');
  };

  const handleExportEventAttendeesCsv = (evt: EventItem, evtTickets: typeof allTickets) => {
    const headers = [
      'Ticket ID',
      'Event',
      'Registration Type',
      'Role',
      'Category',
      'Price Tier',
      'Member ID',
      'Name',
      'Email',
      'Phone',
      'Registered Date',
      'Amount',
      'Payment ID',
    ];
    const rows = evtTickets.map((t) => [
      t.ticketId,
      t.eventTitle,
      t.registrationType === 'participant' ? 'Participant (Event Only)' : 'Member',
      t.participantRole || (t.registrationType === 'participant' ? 'Participant' : 'Member'),
      t.selectedCategory || '-',
      t.priceTier === 'early_bird' ? 'Early Bird' : t.priceTier === 'regular' ? 'Regular' : 'Free',
      t.userMemberId,
      t.userName,
      t.userEmail,
      t.participantPhone || '',
      t.datePurchased,
      t.amountPaid === 0 ? 'FREE' : `INR ${t.amountPaid}`,
      t.paymentId || '-',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SEA_Event_Attendees_${evt.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Attendees CSV Exported', `${evtTickets.length} registration(s) exported.`, 'info');
  };

  const parseReadableDateToIso = (readableDate: string): string => {
    if (!readableDate) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(readableDate)) return readableDate;
    const parsed = new Date(readableDate);
    if (Number.isNaN(parsed.getTime())) return '';
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const parseTimeRangeTo24h = (timeStr: string): { start: string; end: string } => {
    const to24 = (part: string): string => {
      const m = part.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
      if (!m) return '';
      let h = Number(m[1]);
      const mins = m[2];
      const ap = m[3].toUpperCase();
      if (ap === 'PM' && h < 12) h += 12;
      if (ap === 'AM' && h === 12) h = 0;
      return `${String(h).padStart(2, '0')}:${mins}`;
    };
    const cleaned = timeStr.replace(/\s*IST$/i, '').trim();
    const parts = cleaned.split('-');
    const s = parts[0] ? to24(parts[0]) : '';
    const e = parts[1] ? to24(parts[1]) : '';
    return { start: s || '10:00', end: e || '13:00' };
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEditingEventRsvpCount(0);
    setEventTitle('');
    setEventCategory('Tech Talk');
    setEventStartDate('');
    setEventEndDate('');
    setEventStartTime('10:00');
    setEventEndTime('13:00');
    setEventRegDeadlineDate('');
    setEventRegDeadlineTime('23:59');
    setEventLocation('');
    setEventYoutubeUrl('');
    setEventImageUrl('');
    setEventDescription('');
    setEventType('free');
    setEventEarlyBirdPrice('');
    setEventRegularPrice('');
    setEventEarlyBirdActive(true);
    setEventEarlyBirdDate('');
    setEventEarlyBirdTime('23:59');
    setEventPricingGroupLabel('');
    setEventPricingCategories([]);
    setEventMembersOnly(false);
    setAutoPostToFacebook(false);
  };

  const handleStartEditEvent = (evt: EventItem) => {
    setEditingEventId(evt.id);
    setEditingEventRsvpCount(evt.rsvpCount || 0);
    setEventTitle(evt.title);
    setEventCategory(evt.category);
    const { startDate, endDate } = getEventDateRange(evt);
    setEventStartDate(startDate);
    setEventEndDate(endDate || startDate);
    const parsedTimes = parseTimeRangeTo24h(evt.time || '');
    setEventStartTime(parsedTimes.start);
    setEventEndTime(parsedTimes.end);
    const parsedDeadline = splitIsoDateTime(evt.registrationDeadline);
    setEventRegDeadlineDate(parsedDeadline.date);
    setEventRegDeadlineTime(parsedDeadline.time);
    setEventLocation(evt.location);
    setEventYoutubeUrl(evt.youtubeUrl || '');
    setEventImageUrl(evt.imageUrl);
    setEventDescription(evt.description);
    setEventType(evt.type === 'paid' ? 'paid' : 'free');
    setEventEarlyBirdPrice(evt.earlyBirdPrice !== undefined ? String(evt.earlyBirdPrice) : '');
    setEventRegularPrice(
      evt.regularPrice !== undefined
        ? String(evt.regularPrice)
        : evt.type === 'paid' && evt.price > 0
          ? String(evt.price)
          : ''
    );
    setEventEarlyBirdActive(evt.earlyBirdActive !== false);
    const parsedEb = splitIsoDateTime(evt.earlyBirdDeadline);
    setEventEarlyBirdDate(parsedEb.date);
    setEventEarlyBirdTime(parsedEb.time);
    setEventPricingGroupLabel(evt.pricingGroupLabel || '');
    setEventPricingCategories(
      evt.pricingCategories ? evt.pricingCategories.map((c) => ({ ...c })) : []
    );
    setEventMembersOnly(Boolean(evt.membersOnly));
    setAutoPostToFacebook(Boolean(evt.postedToFacebook));
    eventFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const addEventPricingCategory = (name = '', earlyBirdPrice = 0, regularPrice = 0) => {
    setEventPricingCategories((prev) => [
      ...prev,
      {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        earlyBirdPrice,
        regularPrice,
      },
    ]);
  };

  const applyCategoryPreset = (preset: 'runs' | 'badminton') => {
    if (preset === 'runs') {
      setEventPricingGroupLabel('Runs');
      setEventPricingCategories([
        { id: `cat-${Date.now()}-5k`, name: '5K Run', earlyBirdPrice: 0, regularPrice: 0 },
        { id: `cat-${Date.now()}-10k`, name: '10K Run', earlyBirdPrice: 0, regularPrice: 0 },
      ]);
    } else {
      setEventPricingGroupLabel('Badminton');
      setEventPricingCategories([
        { id: `cat-${Date.now()}-m`, name: 'Mens', earlyBirdPrice: 0, regularPrice: 0 },
        { id: `cat-${Date.now()}-w`, name: "Women's", earlyBirdPrice: 0, regularPrice: 0 },
        { id: `cat-${Date.now()}-x`, name: 'Mixed', earlyBirdPrice: 0, regularPrice: 0 },
      ]);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;

    if (eventEndDate && eventStartDate && eventEndDate < eventStartDate) {
      onShowToast(
        'Invalid Date Range',
        'Event End Date cannot be earlier than Event Start Date.',
        'error'
      );
      return;
    }

    const cleanCategories =
      eventType === 'paid'
        ? eventPricingCategories
            .filter((c) => c.name.trim().length > 0)
            .map((c) => ({
              ...c,
              name: c.name.trim(),
              earlyBirdPrice: Math.max(0, Number(c.earlyBirdPrice) || 0),
              regularPrice: Math.max(0, Number(c.regularPrice) || 0),
            }))
        : [];

    const parsedEb = Math.max(0, Number(eventEarlyBirdPrice) || 0);
    const parsedReg = Math.max(0, Number(eventRegularPrice) || 0);

    if (eventType === 'paid') {
      const hasValidBase = parsedEb > 0 || parsedReg > 0;
      const hasValidCat = cleanCategories.some((c) => c.earlyBirdPrice > 0 || c.regularPrice > 0);
      if (!hasValidBase && !hasValidCat) {
        onShowToast(
          'Price Required',
          'Please enter Early Bird / Regular price (or category prices) for a Paid Event.',
          'error'
        );
        return;
      }
    }

    setIsSubmittingEvent(true);
    const isEditing = Boolean(editingEventId);
    const eventId = editingEventId || `evt-${Date.now()}`;
    const resolvedEndDate =
      eventEndDate && (!eventStartDate || eventEndDate >= eventStartDate)
        ? eventEndDate
        : eventStartDate;
    const formattedDate = formatEventDateRange(eventStartDate, resolvedEndDate, 'Upcoming Date');
    const formattedTime = formatTimeRange(eventStartTime, eventEndTime);
    const registrationDeadline = eventRegDeadlineDate
      ? `${eventRegDeadlineDate}T${eventRegDeadlineTime || '23:59'}`
      : undefined;
    const earlyBirdDeadline =
      eventType === 'paid' && eventEarlyBirdDate
        ? `${eventEarlyBirdDate}T${eventEarlyBirdTime || '23:59'}`
        : undefined;
    const baseDisplayPrice =
      eventType === 'paid'
        ? parsedReg || parsedEb || cleanCategories[0]?.regularPrice || cleanCategories[0]?.earlyBirdPrice || 0
        : 0;

    const newEvent: EventItem = {
      id: eventId,
      title: eventTitle.trim(),
      description: eventDescription.trim() || 'Join SEA community members for this session.',
      category: eventCategory,
      date: formattedDate,
      startDate: eventStartDate || undefined,
      endDate: resolvedEndDate || undefined,
      time: formattedTime,
      registrationDeadline,
      youtubeUrl: eventYoutubeUrl.trim() || undefined,
      location: eventLocation.trim() || 'Online Live Stream',
      isOnline:
        eventLocation.toLowerCase().includes('online') ||
        eventLocation.toLowerCase().includes('virtual'),
      type: eventType,
      price: baseDisplayPrice,
      earlyBirdPrice: eventType === 'paid' ? parsedEb || undefined : undefined,
      regularPrice: eventType === 'paid' ? parsedReg || undefined : undefined,
      earlyBirdActive: eventType === 'paid' ? eventEarlyBirdActive : undefined,
      earlyBirdDeadline,
      pricingGroupLabel: eventType === 'paid' ? eventPricingGroupLabel.trim() || undefined : undefined,
      pricingCategories: eventType === 'paid' && cleanCategories.length > 0 ? cleanCategories : undefined,
      imageUrl: eventImageUrl.trim() || PRESET_EVENT_IMAGES[0].url,
      organizer: 'SEA Community Team',
      maxAttendees: 500,
      rsvpCount: isEditing ? editingEventRsvpCount : 0,
      postedToFacebook: autoPostToFacebook,
      featured: true,
      membersOnly: eventMembersOnly,
    };

    saveEvent(newEvent);

    if (autoPostToFacebook && !isEditing) {
      try {
        await postEventToFacebook(newEvent);
        setFbLogs(getFacebookPostLogs());
      } catch (err) {
        console.error('FB post simulation error:', err);
      }
    }

    setIsSubmittingEvent(false);
    onRefreshData();
    resetEventForm();

    setCreatedSuccessItem({
      type: 'Event',
      title: newEvent.title,
      details: `${isEditing ? 'Updated • ' : ''}${formattedDate} • ${formattedTime}`,
    });

    onShowToast(
      isEditing ? 'Event Updated' : 'Event Created',
      `"${newEvent.title}" has been ${isEditing ? 'updated' : 'published'}!`,
      'success'
    );
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campSummary.trim()) return;

    const formattedDeadline = campDeadline ? formatDateToReadable(campDeadline) : undefined;
    const newCampaign: CampaignItem = {
      id: `camp-${Date.now()}`,
      title: campTitle.trim(),
      category: campCategory,
      summary: campSummary.trim(),
      content: campContent.trim() || campSummary.trim(),
      deadline: formattedDeadline,
      imageUrl: campImageUrl.trim() || PRESET_CAMPAIGN_IMAGES[0].url,
      signaturesCount: 1,
      goalCount: Number(campGoal) || 500,
      status: 'active',
      supporters: ['admin-1'],
    };

    saveCampaign(newCampaign);
    onRefreshData();

    setCampTitle('');
    setCampCategory('Social Impact');
    setCampGoal(500);
    setCampDeadline('');
    setCampImageUrl('');
    setCampSummary('');
    setCampContent('');

    setCreatedSuccessItem({
      type: 'Social Initiative',
      title: newCampaign.title,
      details: formattedDeadline
        ? `Target Volunteers: ${newCampaign.goalCount} • Target Date: ${formattedDeadline}`
        : `Target Volunteers: ${newCampaign.goalCount}`,
    });

    onShowToast('Initiative Launched', `"${newCampaign.title}" is live!`, 'success');
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsTitle('');
    setNewsCategory('Community');
    setNewsDate('');
    setNewsAuthor('');
    setNewsSummary('');
    setNewsContent('');
    setNewsImageUrls([]);
  };

  const handleStartEditNews = (n: NewsItem) => {
    setEditingNewsId(n.id);
    setNewsTitle(n.title);
    setNewsCategory(n.category);
    setNewsDate(parseReadableDateToIso(n.date));
    setNewsAuthor(n.author || '');
    setNewsSummary(n.summary);
    setNewsContent(n.content);
    const imgs =
      n.imageUrls && n.imageUrls.length > 0
        ? n.imageUrls
        : n.imageUrl
          ? [n.imageUrl]
          : [];
    setNewsImageUrls(imgs);
    newsFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNewsMultiPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      if (file.size > 5 * 1024 * 1024) {
        onShowToast('File Skipped', `${file.name} exceeds 5MB limit.`, 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (result) {
          setNewsImageUrls((prev) => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim()) return;

    const isEditing = Boolean(editingNewsId);
    const formattedNewsDate = newsDate
      ? formatDateToReadable(newsDate)
      : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const finalImages =
      newsImageUrls.length > 0 ? newsImageUrls : [PRESET_NEWS_IMAGES[0].url];

    const newNews: NewsItem = {
      id: editingNewsId || `news-${Date.now()}`,
      title: newsTitle.trim(),
      category: newsCategory,
      summary: newsSummary.trim(),
      content: newsContent.trim() || newsSummary.trim(),
      imageUrl: finalImages[0],
      imageUrls: finalImages,
      date: formattedNewsDate,
      readTime: '3 min read',
      author: newsAuthor.trim() || 'SEA Editorial Desk',
      featured: true,
    };

    saveNews(newNews);
    onRefreshData();
    resetNewsForm();

    setCreatedSuccessItem({
      type: 'News Article',
      title: newNews.title,
      details: `${formattedNewsDate} • By ${newNews.author}`,
    });

    onShowToast(
      isEditing ? 'Article Updated' : 'Article Published',
      `"${newNews.title}" ${isEditing ? 'has been updated!' : 'is published on the portal!'}`,
      'success'
    );
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.memberId.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const isAdminLoggedIn = currentUser && currentUser.role === 'admin';

  const MENU_ITEMS = [
    { key: 'overview', label: 'Overview & KPIs', icon: LayoutDashboard, badge: null },
    { key: 'applications', label: 'Enrollments', icon: Users, badge: allApplications.length },
    { key: 'donations', label: 'Donations & Payments', icon: CreditCard, badge: allDonations.length },
    { key: 'events', label: 'Events Hub', icon: Calendar, badge: allEvents.length },
    { key: 'campaigns', label: 'Social Initiatives', icon: HeartHandshake, badge: allCampaigns.length },
    { key: 'news', label: 'News & Resources', icon: Newspaper, badge: allNews.length },
    { key: 'members', label: 'Members Directory', icon: Users, badge: members.length },
    { key: 'member-details', label: 'Member Details', icon: IdCard, badge: Math.max(members.length, allApplications.length) },
    { key: 'facebook', label: 'Facebook Sync & Meta', icon: Share2, badge: 'Active' },
  ];

  return (
    <div className="min-h-screen bg-[#F0F5FB] text-[#0A224E] flex flex-col font-sans">
      {/* TOP NAVIGATION HEADER — Matches Member Website */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isAdminLoggedIn && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-[#0A224E]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          <div className="flex items-center gap-3">
            <img src="/sea-logo.png" alt="SEA" className="h-10 w-auto" />
            <div className="border-l border-slate-200 pl-3">
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0A224E] block">
                SEA Secretariat Console
              </span>
              <span className="text-[10px] text-[#FF6600] font-bold">
                Community Operations &bull; Member Theme
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 text-xs font-bold text-[#0A224E] hover:text-[#0063C6] px-4 py-2 rounded-full border border-slate-200 bg-[#F7F9FC] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Member Website</span>
            <span className="sm:hidden">Website</span>
          </button>

          {isAdminLoggedIn && (
            <button
              onClick={handleAdminLogout}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#0A224E] text-white hover:bg-[#0063C6] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </header>

      {!isAdminLoggedIn ? (
        /* ADMIN LOGIN SCREEN — Clean Member Brand Card */
        <div className="flex-1 flex items-center justify-center p-4 py-12">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#0063C6] text-white flex items-center justify-center mx-auto shadow-md">
                <Shield className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-[#0A224E] tracking-tight">
                Secretariat Login
              </h1>
              <p className="text-xs text-slate-600">
                Sign in to manage enrollments, events and news.
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-[#FFF7F0] border border-[#FF6600]/40 text-xs text-[#0A224E] font-semibold">
                {loginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                  Secretariat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E] focus:outline-none focus:ring-2 focus:ring-[#0063C6]"
                  />
                </div>
                <ActiveEmailNotice />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E] focus:outline-none focus:ring-2 focus:ring-[#0063C6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#0063C6] hover:bg-[#0052A3] text-white font-bold rounded-full shadow-md text-sm cursor-pointer"
              >
                Sign In to Console
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* SIDEBAR NAVIGATION — Deep Navy Member Theme */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0A224E] text-white flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
              }`}
          >
            <div className="p-4 sm:p-5 space-y-5">
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FF6600] flex items-center justify-center font-black text-white">
                  SA
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#FF9E44] uppercase block">
                    Online &bull; Secretariat
                  </span>
                  <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
                  <p className="text-[10px] text-blue-200 truncate">{currentUser.email}</p>
                </div>
              </div>

              <nav className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300 px-3 mb-2">
                  Management Menu
                </p>
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setActiveMenu(item.key as AdminMenuKey);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${isActive
                        ? 'bg-[#0063C6] text-white shadow-md'
                        : 'text-blue-100 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== null && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${isActive ? 'bg-white text-[#0063C6]' : 'bg-white/15 text-white'
                            }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 border-t border-white/15 space-y-2">
              <button
                onClick={onNavigateHome}
                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Member Website</span>
              </button>
              <button
                onClick={handleAdminLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FF9E44] hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {mobileMenuOpen && (
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-30 bg-[#0A224E]/50 backdrop-blur-xs lg:hidden"
            />
          )}

          {/* MAIN WORKSPACE */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
            {/* OVERVIEW */}
            {activeMenu === 'overview' && (
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
                    Dashboard
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#0A224E] tracking-tight">
                    Secretariat Dashboard Overview
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Real-time summary for Software Employees Association community operations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-blue-200 shadow-xs space-y-1.5">
                    <div className="flex justify-between items-center text-slate-500">
                      <span className="text-xs font-bold uppercase">Registered Members</span>
                      <Users className="w-5 h-5 text-[#0063C6]" />
                    </div>
                    <div className="text-3xl font-black text-[#0A224E]">{members.length}</div>
                    <button
                      onClick={() => setActiveMenu('members')}
                      className="text-[11px] text-[#0063C6] font-bold hover:underline cursor-pointer"
                    >
                      View all {members.length} member(s) &rarr;
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-orange-200 shadow-xs space-y-1.5">
                    <div className="flex justify-between items-center text-slate-500">
                      <span className="text-xs font-bold uppercase">Pending Enrollments</span>
                      <CheckCircle2 className="w-5 h-5 text-[#FF6600]" />
                    </div>
                    <div className="text-3xl font-black text-[#0A224E]">
                      {allApplications.filter((a) => a.status === 'Pending').length}
                    </div>
                    <button
                      onClick={() => setActiveMenu('applications')}
                      className="text-[11px] text-[#FF6600] font-bold hover:underline cursor-pointer"
                    >
                      {allApplications.length} total application(s) &rarr;
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-xs space-y-1.5">
                    <div className="flex justify-between items-center text-slate-500">
                      <span className="text-xs font-bold uppercase">Events &amp; RSVPs</span>
                      <Calendar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="text-3xl font-black text-[#0A224E]">
                      {allEvents.length}{' '}
                      <span className="text-sm font-bold text-emerald-700">
                        ({allTickets.length} registered)
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveMenu('events')}
                      className="text-[11px] text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      View event attendees &rarr;
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-purple-200 shadow-xs space-y-1.5">
                    <div className="flex justify-between items-center text-slate-500">
                      <span className="text-xs font-bold uppercase">Donations Raised</span>
                      <CreditCard className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="text-3xl font-black text-[#0A224E]">
                      ₹{totalDonatedAmount.toLocaleString('en-IN')}
                    </div>
                    <button
                      onClick={() => setActiveMenu('donations')}
                      className="text-[11px] text-purple-700 font-bold hover:underline cursor-pointer"
                    >
                      {allDonations.length} donor(s) &rarr;
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0A224E] to-[#0063C6] text-white space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF9E44]" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider">
                      Quick Secretariat Actions
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => setActiveMenu('events')}
                      className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-left cursor-pointer"
                    >
                      <Calendar className="w-5 h-5 text-[#FF9E44] mb-2" />
                      <h4 className="text-xs font-bold text-white">Create New Event</h4>
                      <p className="text-[11px] text-blue-100 mt-0.5">
                        Tech Talks, Wellbeing sessions, Meet-ups &amp; Drives
                      </p>
                    </button>

                    <button
                      onClick={() => setActiveMenu('applications')}
                      className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-left cursor-pointer"
                    >
                      <Users className="w-5 h-5 text-emerald-300 mb-2" />
                      <h4 className="text-xs font-bold text-white">Review Enrollments</h4>
                      <p className="text-[11px] text-blue-100 mt-0.5">
                        Approve applications &amp; export CSV for volunteers
                      </p>
                    </button>

                    <button
                      onClick={() => setActiveMenu('news')}
                      className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-left cursor-pointer"
                    >
                      <Newspaper className="w-5 h-5 text-white mb-2" />
                      <h4 className="text-xs font-bold text-white">Publish News Article</h4>
                      <p className="text-[11px] text-blue-100 mt-0.5">
                        Share member stories, tech guides &amp; updates
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ENROLLMENTS */}
            {activeMenu === 'applications' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0A224E]">
                      Member Enrollment Applications
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Review Pending / Approved / Rejected applications and export CSV.
                    </p>
                  </div>
                  <button
                    onClick={handleExportApplicationsCsv}
                    className="px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer self-start"
                  >
                    Export CSV / Excel
                  </button>
                </div>

                <div className="flex gap-2">
                  {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setAppStatusFilter(st)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${appStatusFilter === st
                        ? 'bg-[#0A224E] text-white border-[#0A224E]'
                        : 'bg-white text-[#0A224E] border-slate-200'
                        }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {allApplications
                    .filter((a) => appStatusFilter === 'All' || a.status === appStatusFilter)
                    .map((app) => (
                      <div
                        key={app.id}
                        className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-2xs"
                      >
                        <div className="flex items-center gap-3.5">
                          {app.profilePhoto ? (
                            <img
                              src={app.profilePhoto}
                              alt={app.fullName}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-[#0063C6]/10 text-[#0063C6] font-extrabold flex items-center justify-center shrink-0">
                              {app.fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="space-y-1">
                            <span className="font-mono text-[#0063C6] font-bold">
                              {app.applicationNumber} &bull; {app.memberId}
                            </span>
                            <h4 className="text-sm font-extrabold text-[#0A224E]">
                              {app.fullName} ({app.joinAs})
                            </h4>
                            <p className="text-slate-600">
                              {app.city}, {app.state} &bull; {app.functionalArea} &bull; {app.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full border font-bold ${
                              app.status === 'Approved'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : app.status === 'Rejected'
                                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                                  : 'bg-amber-50 border-amber-200 text-amber-700'
                            }`}
                          >
                            {app.status}
                          </span>
                          <button
                            onClick={() => {
                              setSelectedMemberKey(app.id);
                              setActiveMenu('member-details');
                            }}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#0063C6] text-[#0063C6] font-bold cursor-pointer hover:bg-blue-50"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Details</span>
                          </button>
                          {app.status !== 'Approved' && (
                            <button
                              onClick={() => handleUpdateApplicationStatus(app, 'Approved')}
                              className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {app.status === 'Pending' && (
                            <button
                              onClick={() => handleUpdateApplicationStatus(app, 'Rejected')}
                              className="px-3.5 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* DONATIONS & RAZORPAY */}
            {activeMenu === 'donations' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0A224E]">
                      Donations &amp; Payments Ledger
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Track every contribution from SEA members and public supporters, download
                      receipts, and configure Payment Gateway &amp; Email Webhook credentials.
                    </p>
                  </div>
                  <button
                    onClick={handleExportDonationsCsv}
                    className="self-start inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV ({allDonations.length})</span>
                  </button>
                </div>

                {/* Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-blue-200">
                    <span className="text-[11px] font-bold uppercase text-slate-500 block">
                      Total Contributions
                    </span>
                    <div className="text-2xl font-black text-[#0063C6] mt-1">
                      ₹{totalDonatedAmount.toLocaleString('en-IN')} INR
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-orange-200">
                    <span className="text-[11px] font-bold uppercase text-slate-500 block">
                      Total Donors
                    </span>
                    <div className="text-2xl font-black text-[#0A224E] mt-1">
                      {allDonations.length}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-emerald-200">
                    <span className="text-[11px] font-bold uppercase text-slate-500 block">
                      Public vs Member Split
                    </span>
                    <div className="text-sm font-extrabold text-[#0A224E] mt-2">
                      {allDonations.filter((d) => d.donorType === 'Member').length} Members &bull;{' '}
                      {allDonations.filter((d) => d.donorType === 'Public Supporter').length} Public
                    </div>
                  </div>
                </div>

                {/* Search & Donor Table */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-base font-extrabold text-[#0A224E]">
                      Donors List ({allDonations.length})
                    </h3>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search donor name, email, receipt..."
                        value={donationSearch}
                        onChange={(e) => setDonationSearch(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  {allDonations.length === 0 ? (
                    <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
                      <p className="text-sm font-bold text-[#0A224E]">No donations recorded yet.</p>
                      <p className="text-xs text-slate-500">
                        Contributions made on the public Donate page will appear here with donor
                        contact details, amount, payment reference, and email status.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#0A224E] text-white uppercase tracking-wider text-[11px]">
                            <th className="p-3.5">Receipt &amp; Date</th>
                            <th className="p-3.5">Donor</th>
                            <th className="p-3.5">Contact &amp; City</th>
                            <th className="p-3.5">Purpose</th>
                            <th className="p-3.5">Amount</th>
                            <th className="p-3.5">Payment &amp; Email</th>
                            <th className="p-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {allDonations
                            .filter((d) => {
                              const q = donationSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                d.donorName.toLowerCase().includes(q) ||
                                d.donorEmail.toLowerCase().includes(q) ||
                                d.receiptId.toLowerCase().includes(q) ||
                                d.purpose.toLowerCase().includes(q)
                              );
                            })
                            .map((d) => (
                              <tr key={d.id} className="hover:bg-[#F7F9FC]">
                                <td className="p-3.5 whitespace-nowrap">
                                  <span className="font-mono font-bold text-[#0063C6] block">
                                    {d.receiptId}
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {new Date(d.createdAt).toLocaleDateString('en-IN')}
                                  </span>
                                </td>
                                <td className="p-3.5">
                                  <div className="font-extrabold text-[#0A224E]">{d.donorName}</div>
                                  <span
                                    className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${d.donorType === 'Member'
                                        ? 'bg-blue-50 text-[#0063C6]'
                                        : 'bg-orange-50 text-[#FF6600]'
                                      }`}
                                  >
                                    {d.donorType}
                                    {d.memberId ? ` • ${d.memberId}` : ''}
                                  </span>
                                </td>
                                <td className="p-3.5 text-slate-600">
                                  <div>{d.donorEmail}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {[d.donorPhone, d.donorCity].filter(Boolean).join(' • ') || '—'}
                                  </div>
                                </td>
                                <td className="p-3.5 text-[#0A224E] max-w-xs">
                                  <div className="font-semibold">{d.purpose}</div>
                                  {d.note && (
                                    <div className="text-[11px] text-slate-500 truncate">{d.note}</div>
                                  )}
                                </td>
                                <td className="p-3.5 font-black text-[#0A224E] whitespace-nowrap">
                                  ₹{d.amount.toLocaleString('en-IN')}
                                </td>
                                <td className="p-3.5">
                                  <div className="font-mono text-[11px] text-slate-700">
                                    {d.razorpayPaymentId}
                                  </div>
                                  <span
                                    className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${d.emailStatus === 'sent'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-600'
                                      }`}
                                  >
                                    Email: {d.emailStatus === 'sent' ? 'Sent' : 'Receipt Queued'}
                                  </span>
                                </td>
                                <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                                  <button
                                    onClick={() => downloadDonationReceipt(d)}
                                    className="px-3 py-1 rounded-full border border-slate-300 text-[11px] font-bold text-[#0A224E] hover:border-[#0063C6] cursor-pointer"
                                  >
                                    Receipt
                                  </button>
                                  <button
                                    onClick={async () => {
                                      const res = await dispatchDonationReceiptEmail(d);
                                      onRefreshData();
                                      onShowToast(
                                        res.deliveredViaWebhook ? 'Email Sent' : 'Receipt Updated',
                                        res.message,
                                        res.deliveredViaWebhook ? 'success' : 'info'
                                      );
                                    }}
                                    className="px-3 py-1 rounded-full bg-[#0063C6] text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    Resend
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Razorpay & Email Webhook Config */}
                <form
                  onSubmit={handleSaveRazorpayConfig}
                  className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4 max-w-3xl"
                >
                  <div>
                    <h3 className="text-base font-extrabold text-[#0A224E]">
                      Payment Gateway &amp; Receipt Email Settings
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Enter your Payment Gateway Key ID and optional Email Receipt Webhook URL when
                      ready.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-1">
                        Payment Key ID
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Payment Key ID"
                        value={rzpConfig.keyId}
                        onChange={(e) => setRzpConfig({ ...rzpConfig, keyId: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-1">
                        Checkout Display Name
                      </label>
                      <input
                        type="text"
                        value={rzpConfig.organizationName}
                        onChange={(e) =>
                          setRzpConfig({ ...rzpConfig, organizationName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0A224E] mb-1">
                        Automated Email Receipt Webhook URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://your-backend-or-email-webhook.example/send-receipt"
                        value={rzpConfig.emailWebhookUrl}
                        onChange={(e) =>
                          setRzpConfig({ ...rzpConfig, emailWebhookUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#0063C6] hover:bg-[#0052A3] text-white rounded-full text-xs font-bold cursor-pointer"
                  >
                    Save Payment &amp; Email Config
                  </button>
                </form>
              </div>
            )}

            {/* EVENTS HUB */}
            {activeMenu === 'events' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0A224E]">Events Management Hub</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Create Tech Talks, Workshops, Wellbeing sessions and Community drives.
                  </p>
                </div>

                <form
                  ref={eventFormRef}
                  onSubmit={handleCreateEvent}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0A224E] flex items-center gap-2">
                      {editingEventId ? (
                        <Pencil className="w-4 h-4 text-[#FF6600]" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#0063C6]" />
                      )}
                      <span>
                        {editingEventId ? 'Edit Published Event' : 'Create & Publish New Event'}
                      </span>
                    </h3>
                    {editingEventId && (
                      <button
                        type="button"
                        onClick={resetEventForm}
                        className="px-3.5 py-1.5 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Event Title *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tech Talk: Getting Started with GenAI at Work"
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Event Type
                      </label>
                      <select
                        value={eventCategory}
                        onChange={(e) => setEventCategory(e.target.value as EventItem['category'])}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      >
                        <option value="Tech Talk">Tech Talk</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Wellbeing session">Wellbeing session</option>
                        <option value="Health camp">Health camp</option>
                        <option value="College career session">College career session</option>
                        <option value="Awareness drive">Awareness drive</option>
                        <option value="Community service">Community service</option>
                        <option value="Sports">Sports</option>
                        <option value="Meet-up">Meet-up</option>
                        <option value="Cultural">Cultural</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0063C6]" />
                        <span>Event Date Range (Select Dates) *</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Start Date *</span>
                          <input
                            type="date"
                            required
                            value={eventStartDate}
                            onChange={(e) => {
                              const nextStart = e.target.value;
                              setEventStartDate(nextStart);
                              if (!eventEndDate || (nextStart && eventEndDate < nextStart)) {
                                setEventEndDate(nextStart);
                              }
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">End Date</span>
                          <input
                            type="date"
                            min={eventStartDate || undefined}
                            value={eventEndDate}
                            onChange={(e) => setEventEndDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FF6600]" />
                        <span>Time Range (Select Time)</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Start Time</span>
                          <input
                            type="time"
                            value={eventStartTime}
                            onChange={(e) => setEventStartTime(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">End Time</span>
                          <input
                            type="time"
                            value={eventEndTime}
                            onChange={(e) => setEventEndTime(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Location / Venue
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Online Live Stream or City Hub"
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>

                    <div className="md:col-span-2 p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="text-xs font-bold uppercase tracking-wider text-[#0A224E] flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#FF6600]" />
                            <span>Registration Cutoff Date &amp; Time (Optional)</span>
                          </label>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            If set, public registration closes automatically after this date &amp; time. Leave blank to keep open.
                          </p>
                        </div>
                        {eventRegDeadlineDate && (
                          <button
                            type="button"
                            onClick={() => {
                              setEventRegDeadlineDate('');
                              setEventRegDeadlineTime('23:59');
                            }}
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Clear Cutoff
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">
                            Last Registration Date
                          </span>
                          <input
                            type="date"
                            value={eventRegDeadlineDate}
                            onChange={(e) => setEventRegDeadlineDate(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#0A224E]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">
                            Cutoff Time
                          </span>
                          <input
                            type="time"
                            value={eventRegDeadlineTime}
                            disabled={!eventRegDeadlineDate}
                            onChange={(e) => setEventRegDeadlineTime(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#0A224E] disabled:opacity-50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Free / Paid Event + Early Bird & Category Pricing Configuration */}
                    <div className="md:col-span-2 p-5 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <label className="text-xs font-extrabold uppercase tracking-wider text-[#0A224E] flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4 text-[#0063C6]" />
                            <span>Event Pricing Mode *</span>
                          </label>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Configure as a Free Event or Paid Event with Early Bird, Regular &amp; Category pricing.
                          </p>
                        </div>
                        <div className="inline-flex rounded-full bg-white p-1 border border-slate-300">
                          <button
                            type="button"
                            onClick={() => setEventType('free')}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              eventType === 'free'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-[#0A224E] hover:bg-slate-100'
                            }`}
                          >
                            Free Event
                          </button>
                          <button
                            type="button"
                            onClick={() => setEventType('paid')}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              eventType === 'paid'
                                ? 'bg-[#0063C6] text-white shadow-xs'
                                : 'text-[#0A224E] hover:bg-slate-100'
                            }`}
                          >
                            Paid Event (Payment Gateway)
                          </button>
                        </div>
                      </div>

                      {eventType === 'paid' && (
                        <div className="space-y-4 pt-3 border-t border-slate-200">
                          {/* Default / Base Early Bird & Regular Pricing */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-[#0A224E] mb-1">
                                Early Bird Price (₹)
                              </label>
                              <input
                                type="number"
                                min={0}
                                placeholder="e.g. 399"
                                value={eventEarlyBirdPrice}
                                onChange={(e) => setEventEarlyBirdPrice(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#0A224E]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#0A224E] mb-1">
                                Regular Price (₹)
                              </label>
                              <input
                                type="number"
                                min={0}
                                placeholder="e.g. 599"
                                value={eventRegularPrice}
                                onChange={(e) => setEventRegularPrice(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#0A224E]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#0A224E] mb-1">
                                Early Bird Ends Date (Optional)
                              </label>
                              <input
                                type="date"
                                value={eventEarlyBirdDate}
                                onChange={(e) => setEventEarlyBirdDate(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#0A224E]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#0A224E] mb-1">
                                Early Bird Ends Time
                              </label>
                              <input
                                type="time"
                                value={eventEarlyBirdTime}
                                disabled={!eventEarlyBirdDate}
                                onChange={(e) => setEventEarlyBirdTime(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#0A224E] disabled:opacity-50"
                              />
                            </div>
                          </div>

                          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A224E] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={eventEarlyBirdActive}
                              onChange={(e) => setEventEarlyBirdActive(e.target.checked)}
                            />
                            <span>
                              Early Bird Offer Active (uncheck to charge Regular Price immediately)
                            </span>
                          </label>

                          {/* Configurable Event Categories (e.g. Runs: 5K/10K or Badminton: Mens/Women's/Mixed) */}
                          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-extrabold text-[#0A224E]">
                                  Event Registration Categories (Optional)
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  Configure categories (e.g. Runs: 5K Run, 10K Run or Badminton: Mens, Women&rsquo;s, Mixed) with their own Early Bird &amp; Regular prices.
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => applyCategoryPreset('runs')}
                                  className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-[#0063C6] hover:bg-blue-100 cursor-pointer"
                                >
                                  Preset: Runs (5K / 10K)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => applyCategoryPreset('badminton')}
                                  className="px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[10px] font-bold text-[#FF6600] hover:bg-orange-100 cursor-pointer"
                                >
                                  Preset: Badminton (Mens / Women&rsquo;s / Mixed)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => addEventPricingCategory()}
                                  className="px-3 py-1 rounded-full bg-[#0A224E] text-white text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" /> Add Category
                                </button>
                              </div>
                            </div>

                            {eventPricingCategories.length > 0 && (
                              <div className="space-y-2.5">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                                    Category Group Heading (e.g. Runs, Badminton, Pass Type)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Runs or Badminton"
                                    value={eventPricingGroupLabel}
                                    onChange={(e) => setEventPricingGroupLabel(e.target.value)}
                                    className="w-full sm:w-72 px-3 py-1.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                                  />
                                </div>

                                <div className="space-y-2">
                                  {eventPricingCategories.map((cat, idx) => (
                                    <div
                                      key={cat.id}
                                      className="grid grid-cols-12 gap-2 items-end p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200"
                                    >
                                      <div className="col-span-12 sm:col-span-5">
                                        <span className="text-[10px] text-slate-500 block mb-0.5">
                                          Category Name *
                                        </span>
                                        <input
                                          type="text"
                                          placeholder="e.g. 5K Run, Mens, Mixed"
                                          value={cat.name}
                                          onChange={(e) =>
                                            setEventPricingCategories((prev) =>
                                              prev.map((row, rIdx) =>
                                                rIdx === idx ? { ...row, name: e.target.value } : row
                                              )
                                            )
                                          }
                                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#0A224E]"
                                        />
                                      </div>
                                      <div className="col-span-5 sm:col-span-3">
                                        <span className="text-[10px] text-slate-500 block mb-0.5">
                                          Early Bird (₹)
                                        </span>
                                        <input
                                          type="number"
                                          min={0}
                                          value={cat.earlyBirdPrice || ''}
                                          placeholder="0"
                                          onChange={(e) =>
                                            setEventPricingCategories((prev) =>
                                              prev.map((row, rIdx) =>
                                                rIdx === idx
                                                  ? { ...row, earlyBirdPrice: Number(e.target.value) || 0 }
                                                  : row
                                              )
                                            )
                                          }
                                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-emerald-700"
                                        />
                                      </div>
                                      <div className="col-span-5 sm:col-span-3">
                                        <span className="text-[10px] text-slate-500 block mb-0.5">
                                          Regular (₹)
                                        </span>
                                        <input
                                          type="number"
                                          min={0}
                                          value={cat.regularPrice || ''}
                                          placeholder="0"
                                          onChange={(e) =>
                                            setEventPricingCategories((prev) =>
                                              prev.map((row, rIdx) =>
                                                rIdx === idx
                                                  ? { ...row, regularPrice: Number(e.target.value) || 0 }
                                                  : row
                                              )
                                            )
                                          }
                                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#0A224E]"
                                        />
                                      </div>
                                      <div className="col-span-2 sm:col-span-1 flex justify-end">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setEventPricingCategories((prev) =>
                                              prev.filter((_, rIdx) => rIdx !== idx)
                                            )
                                          }
                                          title="Remove Category"
                                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        YouTube Video / Stream Link (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        value={eventYoutubeUrl}
                        onChange={(e) => setEventYoutubeUrl(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <ImageUploadField
                        label="Event Banner Image *"
                        sublabel="Upload photo from device"
                        recommendedSize="1200 x 675 px (16:9 landscape)"
                        value={eventImageUrl}
                        onChange={setEventImageUrl}
                        presetImages={PRESET_EVENT_IMAGES}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Event Description
                      </label>
                      <textarea
                        rows={3}
                        value={eventDescription}
                        onChange={(e) => setEventDescription(e.target.value)}
                        className="w-full p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Shield className="w-5 h-5 text-[#FF6600]" />
                      <div>
                        <span className="text-xs font-bold text-[#0A224E] block">
                          Members-Only Event (Visible after Member Login)
                        </span>
                        <span className="text-[11px] text-slate-500">
                          When checked, only signed-in SEA members can view and RSVP in My Events
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={eventMembersOnly}
                      onChange={(e) => setEventMembersOnly(e.target.checked)}
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-blue-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Share2 className="w-5 h-5 text-[#0063C6]" />
                      <div>
                        <span className="text-xs font-bold text-[#0A224E] block">
                          Auto-Broadcast to Facebook Page
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Shares announcement to SEA social page simultaneously
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoPostToFacebook}
                      onChange={(e) => setAutoPostToFacebook(e.target.checked)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingEvent}
                    className="w-full py-3.5 bg-[#0063C6] hover:bg-[#0052A3] text-white font-bold rounded-full text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isSubmittingEvent
                        ? 'Saving...'
                        : editingEventId
                          ? 'Save Event Changes'
                          : 'Publish Event to Member Website'}
                    </span>
                  </button>
                </form>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#0A224E] uppercase tracking-wider">
                      Published Events ({allEvents.length}) &bull; Total Registrations: {allTickets.length}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allEvents.map((evt) => {
                      const evtTickets = allTickets.filter((t) => t.eventId === evt.id);
                      const isExpanded = selectedEventAttendeesId === evt.id;
                      return (
                        <div
                          key={evt.id}
                          className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3"
                        >
                          <div className="flex gap-3.5 items-center">
                            <img
                              src={evt.imageUrl}
                              alt={evt.title}
                              className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-bold text-[#FF6600] uppercase">
                                {evt.category} &bull; {formatEventDateRange(evt.startDate, evt.endDate, evt.date)} &bull; {getEventPriceSummary(evt)}
                                {evt.pricingCategories && evt.pricingCategories.length > 0
                                  ? ` (${evt.pricingCategories.length} categories)`
                                  : ''}
                                {evt.membersOnly ? ' • Members Only' : ''}
                                {getEventScheduleStatus(evt) === 'ongoing' ? ' • Live Now' : ''}
                                {getEventScheduleStatus(evt) === 'ended' ? ' • Ended' : ''}
                              </span>
                              <h4 className="text-xs font-extrabold text-[#0A224E] truncate mt-0.5">
                                {evt.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 truncate">{evt.location}</p>
                              {evt.registrationDeadline && (
                                <p
                                  className={`text-[10px] font-bold mt-0.5 ${
                                    isEventRegistrationClosed(evt)
                                      ? 'text-rose-600'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  {isEventRegistrationClosed(evt)
                                    ? `Registration Closed (${formatRegistrationDeadline(evt.registrationDeadline)})`
                                    : `Reg. closes: ${formatRegistrationDeadline(evt.registrationDeadline)}`}
                                </p>
                              )}
                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-extrabold text-[#0063C6]">
                                  <Users className="w-3 h-3" />
                                  <span>
                                    {evtTickets.filter((t) => t.registrationType !== 'participant').length} Member &bull;{' '}
                                    {evtTickets.filter((t) => t.registrationType === 'participant').length} Participant
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedEventAttendeesId(isExpanded ? null : evt.id)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0A224E] text-white text-[10px] font-bold cursor-pointer hover:bg-[#0063C6]"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>{isExpanded ? 'Hide Attendees' : 'View Registered'}</span>
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1.5 self-start">
                              <button
                                type="button"
                                onClick={() => handleStartEditEvent(evt)}
                                title="Edit Event"
                                className="p-2 text-[#0063C6] hover:bg-blue-50 rounded-xl cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (editingEventId === evt.id) resetEventForm();
                                  deleteEvent(evt.id);
                                  onRefreshData();
                                  onShowToast('Event Deleted', `"${evt.title}" removed.`, 'info');
                                }}
                                title="Delete Event"
                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="pt-3 border-t border-slate-200 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold text-[#0A224E]">
                                  Total Registered: {evtTickets.length} (
                                  {evtTickets.filter((t) => t.registrationType !== 'participant').length} Member /{' '}
                                  {evtTickets.filter((t) => t.registrationType === 'participant').length} Participant)
                                </span>
                                {evtTickets.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleExportEventAttendeesCsv(evt, evtTickets)}
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-slate-300 text-[10px] font-bold text-[#0A224E] hover:border-[#0063C6] cursor-pointer"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>Export CSV</span>
                                  </button>
                                )}
                              </div>

                              {evtTickets.length === 0 ? (
                                <p className="text-xs text-slate-500 bg-[#F7F9FC] p-3 rounded-xl">
                                  No registrations for this event yet.
                                </p>
                              ) : (
                                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                                  {evtTickets.map((t) => {
                                    const isParticipant = t.registrationType === 'participant';
                                    return (
                                      <div
                                        key={t.ticketId}
                                        className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200 flex items-center justify-between gap-2 text-xs"
                                      >
                                        <div className="min-w-0">
                                          <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="font-bold text-[#0A224E] truncate">
                                              {t.userName}
                                            </span>
                                            <span
                                              className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${isParticipant
                                                  ? 'bg-orange-50 text-[#FF6600] border border-orange-200'
                                                  : 'bg-blue-50 text-[#0063C6] border border-blue-200'
                                                }`}
                                            >
                                              {t.participantRole ||
                                                (isParticipant ? 'Participant' : 'Member')}
                                            </span>
                                          </div>
                                          <div className="text-[11px] text-slate-500 truncate">
                                            {t.userEmail}
                                            {t.participantPhone ? ` • ${t.participantPhone}` : ''}
                                            {t.selectedCategory ? ` • ${t.selectedCategory}` : ''} &bull;{' '}
                                            {t.amountPaid > 0
                                              ? `₹${t.amountPaid}${t.priceTier === 'early_bird' ? ' (Early Bird)' : ' (Regular)'}`
                                              : 'FREE'}{' '}
                                            &bull; {t.ticketId}
                                          </div>
                                        </div>
                                        {!isParticipant && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSelectedMemberKey(t.userMemberId || t.userEmail);
                                              setActiveMenu('member-details');
                                            }}
                                            className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-slate-300 text-[10px] font-bold text-[#0063C6] hover:border-[#0063C6] cursor-pointer"
                                          >
                                            Profile
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SOCIAL INITIATIVES */}
            {activeMenu === 'campaigns' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0A224E]">
                    Social Impact Initiatives
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Publish awareness campaigns, college career programmes, and volunteer drives.
                  </p>
                </div>

                <form
                  onSubmit={handleCreateCampaign}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5"
                >
                  <h3 className="text-base font-extrabold text-[#0A224E] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#FF6600]" />
                    <span>Launch New Initiative</span>
                  </h3>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Initiative Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={campTitle}
                      onChange={(e) => setCampTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Category
                      </label>
                      <input
                        type="text"
                        value={campCategory}
                        onChange={(e) => setCampCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Volunteer Goal
                      </label>
                      <input
                        type="number"
                        value={campGoal}
                        onChange={(e) => setCampGoal(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Target Date (Select Date)
                      </label>
                      <input
                        type="date"
                        value={campDeadline}
                        onChange={(e) => setCampDeadline(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Initiative Photo *"
                    sublabel="Upload photo from device"
                    value={campImageUrl}
                    onChange={setCampImageUrl}
                    presetImages={PRESET_CAMPAIGN_IMAGES}
                  />

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Brief Summary *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={campSummary}
                      onChange={(e) => setCampSummary(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Full Details
                    </label>
                    <textarea
                      rows={3}
                      value={campContent}
                      onChange={(e) => setCampContent(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0063C6] hover:bg-[#0052A3] text-white font-bold rounded-full text-sm cursor-pointer"
                  >
                    Publish Initiative
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allCampaigns.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 flex gap-3.5 items-center"
                    >
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-[#FF6600] uppercase">
                          {c.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-[#0A224E] truncate mt-0.5">
                          {c.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">{c.summary}</p>
                      </div>
                      <button
                        onClick={() => {
                          deleteCampaign(c.id);
                          onRefreshData();
                        }}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NEWS & RESOURCES */}
            {activeMenu === 'news' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0A224E]">News &amp; Resources</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Publish member stories, career guides, wellbeing tips and community updates.
                  </p>
                </div>

                <form
                  ref={newsFormRef}
                  onSubmit={handleCreateNews}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0A224E] flex items-center gap-2">
                      {editingNewsId ? (
                        <Pencil className="w-4 h-4 text-[#FF6600]" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#0063C6]" />
                      )}
                      <span>{editingNewsId ? 'Edit Published News Article' : 'Publish News Article'}</span>
                    </h3>
                    {editingNewsId && (
                      <button
                        type="button"
                        onClick={resetNewsForm}
                        className="px-3.5 py-1.5 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Article Headline *
                    </label>
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Category
                      </label>
                      <select
                        value={newsCategory}
                        onChange={(e) => setNewsCategory(e.target.value as NewsItem['category'])}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      >
                        <option value="Community">Community</option>
                        <option value="Careers">Careers</option>
                        <option value="Technology">Technology</option>
                        <option value="Wellbeing">Wellbeing</option>
                        <option value="Social Impact">Social Impact</option>
                        <option value="Announcements">Announcements</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Publish Date (Select Date)
                      </label>
                      <input
                        type="date"
                        value={newsDate}
                        onChange={(e) => setNewsDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                        Author / Byline
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. SEA Editorial Desk"
                        value={newsAuthor}
                        onChange={(e) => setNewsAuthor(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-sm text-[#0A224E]"
                      />
                    </div>
                  </div>

                  {/* Multi-Photo Regular Uploader (SEA-016) */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E]">
                        Article Photos ({newsImageUrls.length} selected)
                      </label>
                      <span className="text-[11px] font-semibold text-[#0063C6]">
                        Regular photos (any orientation &bull; upload multiple photos per article)
                      </span>
                    </div>

                    <input
                      ref={newsPhotoInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleNewsMultiPhotoUpload}
                      className="hidden"
                    />

                    <div
                      onClick={() => newsPhotoInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-[#0063C6] bg-[#F7F9FC] rounded-2xl p-5 text-center cursor-pointer transition-all"
                    >
                      <UploadCloud className="w-6 h-6 text-[#0063C6] mx-auto mb-1.5" />
                      <p className="text-xs font-bold text-[#0A224E]">
                        Click to upload one or more regular photos
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Supports portrait, square or landscape photos &bull; PNG, JPG, WebP up to 5MB each
                      </p>
                    </div>

                    {newsImageUrls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                        {newsImageUrls.map((imgUrl, idx) => (
                          <div
                            key={`${idx}-${imgUrl.slice(0, 24)}`}
                            className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 p-1"
                          >
                            <img
                              src={imgUrl}
                              alt={`News photo ${idx + 1}`}
                              className="w-full h-28 object-contain rounded-lg bg-white"
                            />
                            <div className="flex items-center justify-between pt-1 px-1">
                              <span className="text-[10px] font-bold text-[#0063C6]">
                                {idx === 0 ? 'Primary' : `Photo ${idx + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setNewsImageUrls((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                title="Remove Photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase self-center mr-1">
                        Or add preset:
                      </span>
                      {PRESET_NEWS_IMAGES.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            setNewsImageUrls((prev) =>
                              prev.includes(p.url) ? prev : [...prev, p.url]
                            )
                          }
                          className="text-[11px] px-3 py-1 rounded-full border border-slate-200 bg-white text-[#0A224E] hover:border-[#0063C6] cursor-pointer flex items-center gap-1"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Brief Summary *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={newsSummary}
                      onChange={(e) => setNewsSummary(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0A224E] mb-1.5">
                      Full Story Text
                    </label>
                    <textarea
                      rows={4}
                      value={newsContent}
                      onChange={(e) => setNewsContent(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-300 text-xs text-[#0A224E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0063C6] hover:bg-[#0052A3] text-white font-bold rounded-full text-sm cursor-pointer"
                  >
                    {editingNewsId ? 'Save Updated Article' : 'Publish News Article'}
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allNews.map((n) => (
                    <div
                      key={n.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 flex gap-3.5 items-center"
                    >
                      <img
                        src={n.imageUrl}
                        alt={n.title}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-[#FF6600] uppercase">
                          {n.category} &bull; {n.date}
                          {n.imageUrls && n.imageUrls.length > 1
                            ? ` • ${n.imageUrls.length} photos`
                            : ''}
                        </span>
                        <h4 className="text-xs font-extrabold text-[#0A224E] truncate mt-0.5">
                          {n.title}
                        </h4>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEditNews(n)}
                          title="Edit Article"
                          className="p-2 text-[#0063C6] hover:bg-blue-50 rounded-xl cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingNewsId === n.id) resetNewsForm();
                            deleteNews(n.id);
                            onRefreshData();
                          }}
                          title="Delete Article"
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MEMBERS DIRECTORY */}
            {activeMenu === 'members' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-2xl font-extrabold text-[#0A224E]">
                    Registered Members ({members.length})
                  </h2>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search name, email or ID..."
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0A224E] text-white font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3.5">Member</th>
                        <th className="p-3.5">Member ID</th>
                        <th className="p-3.5">Contact</th>
                        <th className="p-3.5">Role</th>
                        <th className="p-3.5">City</th>
                        <th className="p-3.5 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredMembers.map((m) => {
                        const matchedApp = allApplications.find(
                          (a) =>
                            a.memberId === m.memberId ||
                            a.email.toLowerCase() === m.email.toLowerCase()
                        );
                        const photo = m.avatar || matchedApp?.profilePhoto;
                        return (
                          <tr key={m.id} className="hover:bg-[#F7F9FC]">
                            <td className="p-3.5">
                              <div className="flex items-center gap-2.5">
                                {photo ? (
                                  <img
                                    src={photo}
                                    alt={m.name}
                                    className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-[#0063C6]/10 text-[#0063C6] font-extrabold flex items-center justify-center shrink-0">
                                    {m.name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold text-[#0A224E]">{m.name}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {m.designation || m.sector || 'IT Professional'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-3.5 font-mono font-bold text-[#0063C6]">
                              {m.memberId}
                            </td>
                            <td className="p-3.5 text-slate-600">
                              <div>{m.email}</div>
                              {m.phone && <div className="text-[11px] text-slate-500">{m.phone}</div>}
                            </td>
                            <td className="p-3.5 text-[#FF6600] font-bold">
                              {m.involveRole || m.role}
                            </td>
                            <td className="p-3.5 text-slate-600">{m.city || 'India'}</td>
                            <td className="p-3.5 text-right">
                              <button
                                onClick={() => {
                                  setSelectedMemberKey(m.id);
                                  setActiveMenu('member-details');
                                }}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#0063C6] text-white font-bold cursor-pointer hover:bg-[#0052A3]"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Details</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MEMBER DETAILS FULL PAGE */}
            {activeMenu === 'member-details' && (
              <AdminMemberDetailsView
                members={members}
                applications={allApplications}
                tickets={allTickets}
                donations={allDonations}
                selectedMemberKey={selectedMemberKey}
                onSelectMemberKey={setSelectedMemberKey}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
                onBackToMembersTable={() => setActiveMenu('members')}
              />
            )}

            {/* FACEBOOK SYNC */}
            {activeMenu === 'facebook' && (
              <div className="space-y-6 max-w-4xl">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0A224E]">
                    Meta Facebook Social Sync
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Manage Facebook Graph API credentials and broadcast logs.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF7F0] border border-[#FF6600]/40 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#FF6600] shrink-0 mt-0.5" />
                  <p className="text-slate-700 leading-relaxed">
                    When your Page Access Token is active, paste it below to publish event
                    announcements directly to your SEA Facebook Page.
                  </p>
                </div>

                <form
                  onSubmit={handleSaveFacebookConfig}
                  className="p-6 rounded-3xl border border-slate-200 bg-white space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Facebook Page ID"
                      value={fbConfig.pageId}
                      onChange={(e) => setFbConfig({ ...fbConfig, pageId: e.target.value })}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300"
                    />
                    <input
                      type="text"
                      placeholder="Meta App ID"
                      value={fbConfig.appId}
                      onChange={(e) => setFbConfig({ ...fbConfig, appId: e.target.value })}
                      className="px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300"
                    />
                  </div>
                  <input
                    type="password"
                    placeholder="Permanent Page Access Token"
                    value={fbConfig.accessToken}
                    onChange={(e) => setFbConfig({ ...fbConfig, accessToken: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#F7F9FC] border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#0063C6] text-white rounded-full text-xs font-bold cursor-pointer"
                  >
                    Save Configuration
                  </button>
                </form>

                <div className="space-y-3">
                  {fbLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[#0A224E]">{log.eventTitle}</span>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0063C6] uppercase">
                          {log.status}
                        </span>
                      </div>
                      <p className="text-slate-600 font-mono text-[11px] bg-[#F7F9FC] p-3 rounded-xl whitespace-pre-wrap">
                        {log.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* SUCCESS DIALOG MODAL */}
      {createdSuccessItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-3xl p-6 shadow-2xl relative text-center space-y-4">
            <button
              onClick={() => setCreatedSuccessItem(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0A224E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-2">
                {createdSuccessItem.type} Published
              </span>
              <h3 className="text-xl font-extrabold text-[#0A224E]">Created Successfully!</h3>
              <p className="text-sm font-bold text-[#0063C6] mt-1">
                &ldquo;{createdSuccessItem.title}&rdquo;
              </p>
              {createdSuccessItem.details && (
                <p className="text-xs text-slate-500 mt-1">{createdSuccessItem.details}</p>
              )}
            </div>
            <p className="text-xs text-slate-600 bg-[#F7F9FC] p-3 rounded-2xl border border-slate-200">
              Saved and published live. Existing form fields have been cleared.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCreatedSuccessItem(null)}
                className="flex-1 py-2.5 bg-[#F7F9FC] border border-slate-300 text-[#0A224E] font-bold rounded-full text-xs cursor-pointer"
              >
                Close Dialog
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedSuccessItem(null);
                  onNavigateHome();
                }}
                className="flex-1 py-2.5 bg-[#0063C6] text-white font-bold rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>View on Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
