import React, { useState } from 'react';
import { EventItem, CampaignItem, NewsItem, User, FacebookConfig, FacebookPostRecord } from '../types';
import {
  getStoredEvents,
  saveEvent,
  getStoredCampaigns,
  saveCampaign,
  getStoredNews,
  saveNews,
  getStoredUsers,
} from '../services/storage';
import {
  getFacebookConfig,
  saveFacebookConfig,
  getFacebookPostLogs,
  postEventToFacebook,
} from '../services/facebookService';
import { formatEventDateRange } from '../utils/eventUtils';
import {
  X,
  PlusCircle,
  Share2,
  Calendar,
  HeartHandshake,
  Newspaper,
  Users,
  Settings,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Send,
  Eye,
  Clock,
} from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'events' | 'campaigns' | 'news' | 'facebook' | 'members'>('events');

  // DATE & TIME HELPERS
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

  // SUCCESS DIALOG STATE
  const [createdSuccessItem, setCreatedSuccessItem] = useState<{
    type: 'Event' | 'Campaign' | 'News Article';
    title: string;
    details?: string;
  } | null>(null);

  // EVENT FORM STATE
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<EventItem['category']>('Tech Talk');
  const [eventStartDate, setEventStartDate] = useState(''); // YYYY-MM-DD
  const [eventEndDate, setEventEndDate] = useState(''); // YYYY-MM-DD
  const [eventStartTime, setEventStartTime] = useState('10:00'); // HH:MM
  const [eventEndTime, setEventEndTime] = useState('13:00'); // HH:MM
  const [eventLocation, setEventLocation] = useState('');
  const [eventIsOnline, setEventIsOnline] = useState(false);
  const [eventType, setEventType] = useState<'free' | 'paid'>('free');
  const [eventPrice, setEventPrice] = useState<number>(399);
  const [eventImageUrl, setEventImageUrl] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [autoPostToFacebook, setAutoPostToFacebook] = useState(true);
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);

  // CAMPAIGN FORM STATE
  const [campTitle, setCampTitle] = useState('');
  const [campCategory, setCampCategory] = useState('Workplace Rights');
  const [campGoal, setCampGoal] = useState<number>(2000);
  const [campDeadline, setCampDeadline] = useState(''); // YYYY-MM-DD
  const [campImageUrl, setCampImageUrl] = useState('');
  const [campSummary, setCampSummary] = useState('');
  const [campContent, setCampContent] = useState('');

  // NEWS FORM STATE
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsItem['category']>('Community');
  const [newsDate, setNewsDate] = useState(''); // YYYY-MM-DD
  const [newsAuthor, setNewsAuthor] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');

  // FACEBOOK CONFIG STATE
  const [fbConfig, setFbConfig] = useState<FacebookConfig>(getFacebookConfig());
  const [fbLogs, setFbLogs] = useState<FacebookPostRecord[]>(getFacebookPostLogs());

  if (!isOpen) return null;

  const members = getStoredUsers();

  const handleSaveFacebookConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveFacebookConfig(fbConfig);
    onShowToast('Settings Saved', 'Meta Facebook Graph API credentials updated.', 'success');
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) {
      alert('Please enter an event title.');
      return;
    }
    if (eventEndDate && eventStartDate && eventEndDate < eventStartDate) {
      onShowToast('Invalid Date Range', 'Event End Date cannot be earlier than Event Start Date.', 'error');
      return;
    }

    setIsSubmittingEvent(true);
    const eventId = `evt-${Date.now()}`;
    const resolvedEndDate =
      eventEndDate && (!eventStartDate || eventEndDate >= eventStartDate)
        ? eventEndDate
        : eventStartDate;
    const formattedDate = formatEventDateRange(eventStartDate, resolvedEndDate, 'Upcoming Weekend');
    const formattedTime = formatTimeRange(eventStartTime, eventEndTime);

    const newEvent: EventItem = {
      id: eventId,
      title: eventTitle.trim(),
      category: eventCategory,
      date: formattedDate,
      startDate: eventStartDate || undefined,
      endDate: resolvedEndDate || undefined,
      time: formattedTime,
      location: eventLocation.trim() || 'Online Hybrid Stream',
      isOnline: eventIsOnline || eventLocation.toLowerCase().includes('online'),
      type: eventType,
      price: eventType === 'paid' ? Number(eventPrice) : 0,
      premiumDiscountPercent: eventType === 'paid' ? 100 : undefined,
      imageUrl: eventImageUrl.trim() || '/images/indian-tech-talk.jpg',
      description: eventDescription.trim() || 'Interactive discussion with SEA members.',
      organizer: 'SEA Executive Secretariat',
      maxAttendees: 500,
      rsvpCount: 1,
      postedToFacebook: autoPostToFacebook,
    };

    saveEvent(newEvent);

    // Auto-post to Facebook if toggled
    if (autoPostToFacebook) {
      try {
        const fbResult = await postEventToFacebook({
          id: eventId,
          title: newEvent.title,
          description: newEvent.description,
          date: newEvent.date,
          time: newEvent.time,
          location: newEvent.location,
          type: newEvent.type,
          price: newEvent.price,
          imageUrl: newEvent.imageUrl,
        });

        setFbLogs(getFacebookPostLogs());
        onShowToast(
          'Event Published & Synced to Facebook!',
          fbResult.message,
          'success'
        );
      } catch (err) {
        console.error('FB post simulation error:', err);
      }
    } else {
      onShowToast('Event Published', `"${newEvent.title}" is now live for all members!`, 'success');
    }

    setIsSubmittingEvent(false);
    onRefreshData();

    // Reset Form - Clear all fields
    setEventTitle('');
    setEventCategory('Tech Talk');
    setEventStartDate('');
    setEventEndDate('');
    setEventStartTime('10:00');
    setEventEndTime('13:00');
    setEventLocation('');
    setEventIsOnline(false);
    setEventType('free');
    setEventPrice(399);
    setEventImageUrl('');
    setEventDescription('');
    setAutoPostToFacebook(false);

    // Trigger Success Dialog
    setCreatedSuccessItem({
      type: 'Event',
      title: newEvent.title,
      details: `${formattedDate} • ${formattedTime}`,
    });
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campSummary.trim()) {
      alert('Please fill out campaign title and summary.');
      return;
    }

    const formattedDeadline = campDeadline ? formatDateToReadable(campDeadline) : undefined;

    const newCampaign: CampaignItem = {
      id: `cmp-${Date.now()}`,
      title: campTitle.trim(),
      category: campCategory,
      summary: campSummary.trim(),
      content: campContent.trim() || campSummary.trim(),
      deadline: formattedDeadline,
      imageUrl: campImageUrl.trim() || '/images/indian-college-guidance.jpg',
      signaturesCount: 1,
      goalCount: Number(campGoal) || 1000,
      status: 'active',
      supporters: ['admin-1'],
    };

    saveCampaign(newCampaign);
    onRefreshData();

    // Reset Form - Clear all fields
    setCampTitle('');
    setCampCategory('Workplace Rights');
    setCampGoal(2000);
    setCampDeadline('');
    setCampImageUrl('');
    setCampSummary('');
    setCampContent('');

    // Trigger Success Dialog
    setCreatedSuccessItem({
      type: 'Campaign',
      title: newCampaign.title,
      details: formattedDeadline ? `Goal: ${newCampaign.goalCount.toLocaleString()} Signatures • Deadline: ${formattedDeadline}` : `Goal: ${newCampaign.goalCount.toLocaleString()} Signatures`,
    });

    onShowToast('Campaign Launched', `"${newCampaign.title}" is now open for member signatures!`, 'success');
  };

  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim()) {
      alert('Please fill out news title and summary.');
      return;
    }

    const formattedNewsDate = newsDate ? formatDateToReadable(newsDate) : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const newNews: NewsItem = {
      id: `news-${Date.now()}`,
      title: newsTitle.trim(),
      category: newsCategory,
      summary: newsSummary.trim(),
      content: newsContent.trim() || newsSummary.trim(),
      imageUrl: newsImageUrl.trim() || '/images/indian-community-event.jpg',
      date: formattedNewsDate,
      readTime: '3 min read',
      author: newsAuthor.trim() || 'SEA Editorial Board',
      featured: true,
    };

    saveNews(newNews);
    onRefreshData();

    // Reset Form - Clear all fields
    setNewsTitle('');
    setNewsCategory('Community');
    setNewsDate('');
    setNewsAuthor('');
    setNewsSummary('');
    setNewsContent('');
    setNewsImageUrl('');

    // Trigger Success Dialog
    setCreatedSuccessItem({
      type: 'News Article',
      title: newNews.title,
      details: `${formattedNewsDate} • By ${newNews.author}`,
    });

    onShowToast('Article Published', `"${newNews.title}" is published on the portal!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">
                  SEA Admin Management Console
                </h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-500/40">
                  Authorized Secretariat
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Post Events, Campaigns, News, and Auto-Sync to Facebook
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-slate-50 gap-4 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'events'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Post Event (With Facebook Sync)</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'campaigns'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>

          <button
            onClick={() => setActiveTab('news')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'news'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>Post News &amp; Updates</span>
          </button>

          <button
            onClick={() => setActiveTab('facebook')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'facebook'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Share2 className="w-4 h-4 text-blue-600" />
            <span>Facebook Sync Log &amp; API</span>
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'members'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Users className="w-4 h-4" />
            <span>Members Directory ({members.length})</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 md:p-8 max-h-[70vh] overflow-y-auto">
          {/* TAB 1: POST EVENT */}
          {activeTab === 'events' && (
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Publish New Event
                </h4>
                <p className="text-xs text-slate-500">
                  Events will appear immediately on the Member website and optionally auto-post to Facebook.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SEA Annual National Convention: The Future of Tech Work"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={eventCategory}
                    onChange={(e: any) => setEventCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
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
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Event Type (Free vs Paid)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEventType('free')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${eventType === 'free'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 text-slate-600'
                        }`}
                    >
                      Free RSVP
                    </button>
                    <button
                      type="button"
                      onClick={() => setEventType('paid')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${eventType === 'paid'
                        ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20'
                        : 'border-slate-200 text-slate-600'
                        }`}
                    >
                      Paid Ticket
                    </button>
                  </div>
                </div>

                {eventType === 'paid' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Ticket Price (INR ₹)
                    </label>
                    <input
                      type="number"
                      value={eventPrice}
                      onChange={(e) => setEventPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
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
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">End Date</span>
                      <input
                        type="date"
                        min={eventStartDate || undefined}
                        value={eventEndDate}
                        onChange={(e) => setEventEndDate(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Time Range (Select Time)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">Start Time</span>
                      <input
                        type="time"
                        value={eventStartTime}
                        onChange={(e) => setEventStartTime(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">End Time</span>
                      <input
                        type="time"
                        value={eventEndTime}
                        onChange={(e) => setEventEndTime(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Location / Platform
                  </label>
                  <input
                    type="text"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Banner Image URL
                  </label>
                  <input
                    type="url"
                    value={eventImageUrl}
                    onChange={(e) => setEventImageUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Event Description
                  </label>
                  <textarea
                    rows={3}
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* FACEBOOK AUTO-POST INTEGRATION BOX */}
              <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-blue-600" />
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">
                        Automatic Facebook Page Broadcast
                      </h5>
                      <p className="text-[11px] text-slate-600">
                        Automatically publishes announcement post to SEA Facebook Page
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoPostToFacebook}
                      onChange={(e) => setAutoPostToFacebook(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {autoPostToFacebook && (
                  <div className="p-3 bg-white rounded-xl border border-blue-200/80 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Meta Graph API Connector Active
                      </span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">
                        Meta Account in Process
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      When published, an event flyer post with registration link will be broadcast to the SEA Facebook Page (Page ID: {fbConfig.pageId}).
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmittingEvent}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isSubmittingEvent ? (
                  <span>Publishing &amp; Syncing...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Publish Event to Member Website {autoPostToFacebook && '& Facebook'}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: CREATE CAMPAIGN */}
          {activeTab === 'campaigns' && (
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Launch New Campaign or Petition
                </h4>
                <p className="text-xs text-slate-500">
                  Mobilize software employees on workplace rights, severance laws, and labor safeguards.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cap On Mandatory Working Hours & Night Shift Health Allowances"
                  value={campTitle}
                  onChange={(e) => setCampTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={campCategory}
                    onChange={(e) => setCampCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Signature Goal
                  </label>
                  <input
                    type="number"
                    value={campGoal}
                    onChange={(e) => setCampGoal(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>Deadline (Select Date)</span>
                  </label>
                  <input
                    type="date"
                    value={campDeadline}
                    onChange={(e) => setCampDeadline(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Banner Image URL
                </label>
                <input
                  type="url"
                  value={campImageUrl}
                  onChange={(e) => setCampImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Campaign Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Short explanation for the card..."
                  value={campSummary}
                  onChange={(e) => setCampSummary(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Detailed Petition Text
                </label>
                <textarea
                  rows={4}
                  placeholder="Full background, demands submitted to authorities..."
                  value={campContent}
                  onChange={(e) => setCampContent(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-md transition-all"
              >
                Launch Campaign &rarr;
              </button>
            </form>
          )}

          {/* TAB 3: POST NEWS */}
          {activeTab === 'news' && (
            <form onSubmit={handleCreateNews} className="space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Publish News &amp; Updates
                </h4>
                <p className="text-xs text-slate-500">
                  Association press statements, industry policy analysis, and worker advisories.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SEA Appoints Regional Grievance Legal Counsel in Hyderabad"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={newsCategory}
                    onChange={(e: any) => setNewsCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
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
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    <span>Publish Date</span>
                  </label>
                  <input
                    type="date"
                    value={newsDate}
                    onChange={(e) => setNewsDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Author / Byline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SEA Secretariat Editorial"
                    value={newsAuthor}
                    onChange={(e) => setNewsAuthor(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={newsImageUrl}
                  onChange={(e) => setNewsImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Brief Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Article Body
                </label>
                <textarea
                  rows={4}
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-md transition-all"
              >
                Publish News Article &rarr;
              </button>
            </form>
          )}

          {/* TAB 4: FACEBOOK CONFIG & LOGS */}
          {activeTab === 'facebook' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Meta Facebook Integration Settings
                </h4>
                <p className="text-xs text-slate-500">
                  Connect your official Facebook Page so newly published events automatically broadcast to Facebook.
                </p>
              </div>

              {/* Status Alert */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Meta Account Verification In Process</p>
                  <p className="mt-0.5 text-amber-800 leading-relaxed">
                    As noted, your Meta business account is in review. The system currently simulates auto-posts with verified mock responses and full broadcast logging. Once your token is approved, simply enter your Page Access Token below to switch live!
                  </p>
                </div>
              </div>

              {/* Meta Credentials Form */}
              <form onSubmit={handleSaveFacebookConfig} className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Facebook Page ID
                    </label>
                    <input
                      type="text"
                      value={fbConfig.pageId}
                      onChange={(e) => setFbConfig({ ...fbConfig, pageId: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Meta App ID
                    </label>
                    <input
                      type="text"
                      value={fbConfig.appId}
                      onChange={(e) => setFbConfig({ ...fbConfig, appId: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Page Access Token (EAAB...)
                  </label>
                  <input
                    type="password"
                    placeholder="Enter permanent Page Access Token when issued by Meta"
                    value={fbConfig.accessToken}
                    onChange={(e) => setFbConfig({ ...fbConfig, accessToken: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                >
                  Save Meta Configuration
                </button>
              </form>

              {/* Broadcast Logs */}
              <div>
                <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Recent Facebook Broadcast Logs ({fbLogs.length})
                </h5>
                <div className="space-y-3">
                  {fbLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-slate-900">{log.eventTitle}</span>
                          <p className="text-[11px] text-slate-500">{log.timestamp}</p>
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 uppercase">
                          {log.status}
                        </span>
                      </div>
                      <p className="text-slate-600 font-mono text-[11px] bg-slate-50 p-2.5 rounded-lg whitespace-pre-wrap">
                        {log.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: MEMBERS DIRECTORY */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Registered Members Directory
                  </h4>
                  <p className="text-xs text-slate-500">
                    Live database of verified SEA membership holders.
                  </p>
                </div>
                <span className="text-xs font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
                  {members.length} Members Registered
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
                  <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3">Member ID</th>
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Plan / Fee</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Valid Until</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {members.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/80">
                        <td className="p-3 font-mono font-bold text-blue-600">{m.memberId}</td>
                        <td className="p-3 font-semibold text-slate-900">{m.name}</td>
                        <td className="p-3 text-slate-600">{m.email}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${m.tier === 'premium'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 text-slate-700'
                              }`}
                          >
                            {m.tier} (₹{m.tier === 'premium' ? '1,000' : '200'})
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        </td>
                        <td className="p-3 text-slate-500">{m.validUntil}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SUCCESS MODAL POPUP */}
      {createdSuccessItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-3xl p-6 shadow-2xl relative text-center space-y-4 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setCreatedSuccessItem(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 inline-block mb-2">
                {createdSuccessItem.type} Published
              </span>
              <h3 className="text-xl font-black text-slate-900">
                Created Successfully!
              </h3>
              <p className="text-sm font-semibold text-slate-700 mt-2 line-clamp-2 px-2">
                &ldquo;{createdSuccessItem.title}&rdquo;
              </p>
              {createdSuccessItem.details && (
                <p className="text-xs text-slate-500 mt-1">
                  {createdSuccessItem.details}
                </p>
              )}
            </div>

            <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              Your item is now live and saved to the portal database. Existing form fields have been cleared.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCreatedSuccessItem(null)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-emerald-600/20"
              >
                Close &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
