import type {
  CampaignItem,
  CivicConcern,
  DonationRecord,
  EventItem,
  EventTicket,
  JobListing,
  MemberApplication,
  NewsItem,
  User,
} from '../types';
import { apiBootstrap, apiSyncDelete, apiSyncUpsert } from './api';
import { saveRazorpayConfig } from './razorpayService';

const USERS_KEY = 'sea_v4_users';
const CURRENT_USER_KEY = 'sea_v4_current_user';
const ADMIN_USER_KEY = 'sea_v4_admin_user';
const EVENTS_KEY = 'sea_v4_events';
const CAMPAIGNS_KEY = 'sea_v4_campaigns';
const NEWS_KEY = 'sea_v4_news';
const TICKETS_KEY = 'sea_v4_tickets';
const JOBS_KEY = 'sea_v4_jobs';
const CONCERNS_KEY = 'sea_v4_concerns';
const APPLICATIONS_KEY = 'sea_v4_applications';
const JOIN_DRAFT_KEY = 'sea_v4_join_draft';
const NEWSLETTER_KEY = 'sea_v4_newsletter';
const SUBMISSIONS_KEY = 'sea_v4_submissions';
const DONATIONS_KEY = 'sea_v4_donations';

// Start empty — all events, jobs, concerns, initiatives, news & members come from live submissions/Admin
const INITIAL_EVENTS: EventItem[] = [];
const INITIAL_JOBS: JobListing[] = [];
const INITIAL_CONCERNS: CivicConcern[] = [];
const INITIAL_CAMPAIGNS: CampaignItem[] = [];
const INITIAL_NEWS: NewsItem[] = [];
const INITIAL_USERS: User[] = [];
const INITIAL_APPLICATIONS: MemberApplication[] = [];

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    try {
      localStorage.removeItem(JOIN_DRAFT_KEY);
      localStorage.setItem(key, value);
    } catch {
      // iOS Safari Private Browsing or strict quota — allow remote API & in-memory UI state to continue
    }
  }
}

function safeParseArray<T>(raw: string | null, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export const hydrateStorageFromServer = async (): Promise<boolean> => {
  const data = await apiBootstrap();
  if (!data) return false;

  if (Array.isArray(data.users)) safeSetItem(USERS_KEY, JSON.stringify(data.users));
  if (Array.isArray(data.applications)) safeSetItem(APPLICATIONS_KEY, JSON.stringify(data.applications));
  if (Array.isArray(data.events)) safeSetItem(EVENTS_KEY, JSON.stringify(data.events));
  if (Array.isArray(data.tickets)) safeSetItem(TICKETS_KEY, JSON.stringify(data.tickets));
  if (Array.isArray(data.donations)) safeSetItem(DONATIONS_KEY, JSON.stringify(data.donations));
  if (Array.isArray(data.news)) safeSetItem(NEWS_KEY, JSON.stringify(data.news));
  if (Array.isArray(data.jobs)) safeSetItem(JOBS_KEY, JSON.stringify(data.jobs));
  if (Array.isArray(data.concerns)) safeSetItem(CONCERNS_KEY, JSON.stringify(data.concerns));
  if (Array.isArray(data.campaigns)) safeSetItem(CAMPAIGNS_KEY, JSON.stringify(data.campaigns));
  if (data.paymentConfig && data.paymentConfig.keyId) {
    saveRazorpayConfig(data.paymentConfig, true);
  }
  return true;
};

export const getStoredUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    safeSetItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  return safeParseArray(data, INITIAL_USERS);
};

export const saveUser = (user: User): void => {
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.id === user.id || u.memberId === user.memberId);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  safeSetItem(USERS_KEY, JSON.stringify(users));
  void apiSyncUpsert('users', user);
};

export const deleteUserAccount = (userId: string): void => {
  const users = getStoredUsers().filter((u) => u.id !== userId);
  safeSetItem(USERS_KEY, JSON.stringify(users));
  const cur = getCurrentUser();
  if (cur && cur.id === userId) setCurrentUser(null);
  void apiSyncDelete('users', userId);
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const setCurrentUser = (user: User | null): void => {
  if (!user) localStorage.removeItem(CURRENT_USER_KEY);
  else safeSetItem(CURRENT_USER_KEY, JSON.stringify(user));
};

export const getAdminUser = (): User | null => {
  const data = localStorage.getItem(ADMIN_USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const setAdminUser = (user: User | null): void => {
  if (!user) localStorage.removeItem(ADMIN_USER_KEY);
  else safeSetItem(ADMIN_USER_KEY, JSON.stringify(user));
};

export const getStoredEvents = (): EventItem[] => {
  const data = localStorage.getItem(EVENTS_KEY);
  if (!data) {
    safeSetItem(EVENTS_KEY, JSON.stringify(INITIAL_EVENTS));
    return INITIAL_EVENTS;
  }
  return safeParseArray(data, INITIAL_EVENTS);
};

export const saveEvent = (event: EventItem): void => {
  const events = getStoredEvents();
  const idx = events.findIndex((e) => e.id === event.id);
  if (idx >= 0) events[idx] = event;
  else events.unshift(event);
  safeSetItem(EVENTS_KEY, JSON.stringify(events));
  void apiSyncUpsert('events', event);
};

export const deleteEvent = (id: string): void => {
  safeSetItem(EVENTS_KEY, JSON.stringify(getStoredEvents().filter((e) => e.id !== id)));
  void apiSyncDelete('events', id);
};

export const getStoredCampaigns = (): CampaignItem[] => {
  const data = localStorage.getItem(CAMPAIGNS_KEY);
  if (!data) {
    safeSetItem(CAMPAIGNS_KEY, JSON.stringify(INITIAL_CAMPAIGNS));
    return INITIAL_CAMPAIGNS;
  }
  return safeParseArray(data, INITIAL_CAMPAIGNS);
};

export const saveCampaign = (campaign: CampaignItem): void => {
  const list = getStoredCampaigns();
  const idx = list.findIndex((c) => c.id === campaign.id);
  if (idx >= 0) list[idx] = campaign;
  else list.unshift(campaign);
  safeSetItem(CAMPAIGNS_KEY, JSON.stringify(list));
  void apiSyncUpsert('campaigns', campaign);
};

export const deleteCampaign = (id: string): void => {
  safeSetItem(
    CAMPAIGNS_KEY,
    JSON.stringify(getStoredCampaigns().filter((c) => c.id !== id))
  );
  void apiSyncDelete('campaigns', id);
};

export const getStoredNews = (): NewsItem[] => {
  const data = localStorage.getItem(NEWS_KEY);
  if (!data) {
    safeSetItem(NEWS_KEY, JSON.stringify(INITIAL_NEWS));
    return INITIAL_NEWS;
  }
  return safeParseArray(data, INITIAL_NEWS);
};

export const saveNews = (item: NewsItem): void => {
  const list = getStoredNews();
  const idx = list.findIndex((n) => n.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  safeSetItem(NEWS_KEY, JSON.stringify(list));
  void apiSyncUpsert('news', item);
};

export const deleteNews = (id: string): void => {
  safeSetItem(NEWS_KEY, JSON.stringify(getStoredNews().filter((n) => n.id !== id)));
  void apiSyncDelete('news', id);
};

export const getStoredJobs = (): JobListing[] => {
  const data = localStorage.getItem(JOBS_KEY);
  if (!data) {
    safeSetItem(JOBS_KEY, JSON.stringify(INITIAL_JOBS));
    return INITIAL_JOBS;
  }
  return safeParseArray(data, INITIAL_JOBS);
};

export const saveJob = (job: JobListing): void => {
  const list = getStoredJobs();
  list.unshift(job);
  safeSetItem(JOBS_KEY, JSON.stringify(list));
  void apiSyncUpsert('jobs', job);
};

export const deleteJob = (id: string): void => {
  safeSetItem(JOBS_KEY, JSON.stringify(getStoredJobs().filter((j) => j.id !== id)));
  void apiSyncDelete('jobs', id);
};

export const getStoredConcerns = (): CivicConcern[] => {
  const data = localStorage.getItem(CONCERNS_KEY);
  if (!data) {
    safeSetItem(CONCERNS_KEY, JSON.stringify(INITIAL_CONCERNS));
    return INITIAL_CONCERNS;
  }
  return safeParseArray(data, INITIAL_CONCERNS);
};

export const saveConcern = (concern: CivicConcern): void => {
  const list = getStoredConcerns();
  const idx = list.findIndex((c) => c.id === concern.id);
  if (idx >= 0) list[idx] = concern;
  else list.unshift(concern);
  safeSetItem(CONCERNS_KEY, JSON.stringify(list));
  void apiSyncUpsert('concerns', concern);
};

export const getStoredApplications = (): MemberApplication[] => {
  const data = localStorage.getItem(APPLICATIONS_KEY);
  if (!data) {
    safeSetItem(APPLICATIONS_KEY, JSON.stringify(INITIAL_APPLICATIONS));
    return INITIAL_APPLICATIONS;
  }
  return safeParseArray(data, INITIAL_APPLICATIONS);
};

export const saveApplication = (app: MemberApplication): void => {
  const list = getStoredApplications();
  const idx = list.findIndex((a) => a.id === app.id);
  if (idx >= 0) list[idx] = app;
  else list.unshift(app);
  safeSetItem(APPLICATIONS_KEY, JSON.stringify(list));
  void apiSyncUpsert('applications', app);
};

export const saveJoinDraft = (draft: Record<string, unknown>): void => {
  safeSetItem(JOIN_DRAFT_KEY, JSON.stringify(draft));
};

export const getJoinDraft = (): Record<string, unknown> | null => {
  const raw = localStorage.getItem(JOIN_DRAFT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const clearJoinDraft = (): void => {
  try {
    localStorage.removeItem(JOIN_DRAFT_KEY);
  } catch {
    // ignore
  }
};

export const getStoredTickets = (): EventTicket[] => {
  return safeParseArray(localStorage.getItem(TICKETS_KEY), []);
};

export const saveTicket = (ticket: EventTicket): void => {
  const tickets = getStoredTickets();
  const idx = tickets.findIndex((t) => t.ticketId === ticket.ticketId);
  if (idx >= 0) tickets[idx] = ticket;
  else tickets.unshift(ticket);
  safeSetItem(TICKETS_KEY, JSON.stringify(tickets));
  void apiSyncUpsert('tickets', ticket);
};

export const saveNewsletterSubscriber = (entry: {
  email: string;
  name?: string;
  whatsapp: boolean;
}): void => {
  const existing = safeParseArray<Record<string, unknown>>(localStorage.getItem(NEWSLETTER_KEY), []);
  existing.unshift({ ...entry, date: new Date().toISOString() });
  safeSetItem(NEWSLETTER_KEY, JSON.stringify(existing));
  void apiSyncUpsert('newsletter', entry);
};

export const saveFormSubmission = (type: string, payload: Record<string, unknown>): void => {
  const existing = safeParseArray<Record<string, unknown>>(localStorage.getItem(SUBMISSIONS_KEY), []);
  const rec = { id: `sub-${Date.now()}`, type, payload, submittedAt: new Date().toISOString() };
  existing.unshift(rec);
  safeSetItem(SUBMISSIONS_KEY, JSON.stringify(existing));
  void apiSyncUpsert('submissions', rec);
};

export const getStoredDonations = (): DonationRecord[] => {
  return safeParseArray(localStorage.getItem(DONATIONS_KEY), []);
};

export const saveDonation = (donation: DonationRecord): void => {
  const list = getStoredDonations();
  const idx = list.findIndex((d) => d.id === donation.id);
  if (idx >= 0) list[idx] = donation;
  else list.unshift(donation);
  safeSetItem(DONATIONS_KEY, JSON.stringify(list));
  void apiSyncUpsert('donations', donation);
};
