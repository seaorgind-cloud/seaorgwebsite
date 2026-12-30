export type MembershipTier = 'standard' | 'premium';

export type RouteKey =
  | 'home'
  | 'about'
  | 'what-we-do'
  | 'community'
  | 'jobs'
  | 'learn'
  | 'mentorship'
  | 'wellbeing'
  | 'social-impact'
  | 'events'
  | 'news'
  | 'join'
  | 'portal'
  | 'profile'
  | 'my-events'
  | 'volunteer'
  | 'donate'
  | 'partner'
  | 'contact'
  | 'faq'
  | 'code-of-conduct'
  | 'privacy'
  | 'terms'
  | 'admin';

export type InvolveRole = 'Member' | 'Mentor' | 'Volunteer';
export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface User {
  id: string;
  memberId: string; // e.g. "SEA-TS-HYD-000123"
  name: string;
  email: string;
  phone: string;
  whatsapp?: string;
  company?: string; // Optional — kept confidential
  designation?: string;
  role: 'member' | 'admin';
  involveRole?: InvolveRole;
  tier: MembershipTier;
  joinedDate: string;
  validUntil: string;
  isVerified: boolean;
  avatar?: string;
  state?: string;
  city?: string;
  area?: string;
  sector?: string;
  functionalArea?: string;
  experience?: string;
  skills?: string[];
  interests?: string[];
  interestCircles?: string[];
  languages?: string[];
  directoryOptIn?: boolean;
  volunteerHours?: number;
  applicationStatus?: ApplicationStatus;
}

export interface MemberApplication {
  id: string;
  applicationNumber: string; // e.g. "SEA-4821"
  memberId: string; // e.g. "SEA-TS-HYD-000124"
  submittedAt: string;
  status: ApplicationStatus;
  fullName: string;
  gender: string;
  dob: string;
  countryCode?: string;
  mobile: string;
  whatsappSame: boolean;
  whatsappNumber?: string;
  email: string;
  profilePhoto?: string;
  state: string;
  city: string;
  area?: string;
  workingLocation?: string;
  livingLocation?: string;
  nativeLocation?: string;
  pinCode?: string;
  currentStatus: string;
  sector: string;
  organisation?: string;
  designation?: string;
  functionalArea: string;
  experience: string;
  skills: string[];
  linkedin?: string;
  interestedIn: string[];
  interestCircles: string[];
  preferredLanguages: string[];
  localConcernType?: string;
  localConcernNote?: string;
  hearAbout?: string;
  referredBy?: string;
  joinAs: InvolveRole;
  contributeBy: string[];
  availability?: string;
  jobAlertsOptIn: boolean;
  directoryOptIn: boolean;
}

export interface EventPricingCategory {
  id: string;
  name: string;
  earlyBirdPrice: number;
  regularPrice: number;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category:
    | 'Tech Talk'
    | 'Workshop'
    | 'Wellbeing session'
    | 'Health camp'
    | 'College career session'
    | 'Awareness drive'
    | 'Community service'
    | 'Sports'
    | 'Meet-up'
    | 'Cultural'
    | 'Community'
    | 'Career'
    | 'Networking';
  date: string;
  startDate?: string; // ISO YYYY-MM-DD
  endDate?: string; // ISO YYYY-MM-DD
  time: string;
  registrationDeadline?: string;
  youtubeUrl?: string;
  location: string;
  city?: string;
  isOnline: boolean;
  type: 'free' | 'paid';
  price: number;
  earlyBirdPrice?: number;
  regularPrice?: number;
  earlyBirdActive?: boolean;
  earlyBirdDeadline?: string;
  pricingGroupLabel?: string;
  pricingCategories?: EventPricingCategory[];
  premiumDiscountPercent?: number;
  imageUrl: string;
  organizer: string;
  maxAttendees: number;
  rsvpCount: number;
  postedToFacebook?: boolean;
  facebookPostId?: string;
  featured?: boolean;
  membersOnly?: boolean;
  agenda?: string[];
  speakers?: { name: string; role: string }[];
}

export interface JobListing {
  id: string;
  title: string;
  company: string; // or "Company confidential"
  location: string;
  experience: string;
  workMode: 'Hybrid' | 'On-site' | 'Remote';
  postedBy: string;
  referralAvailable: boolean;
  postedDate: string;
  skills: string[];
  description: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  role: string;
  domain: string;
  experienceYears: number;
  languages: string[];
  availability: string;
  city: string;
  bio: string;
  imageUrl: string;
}

export interface CivicConcern {
  id: string;
  name: string;
  memberId?: string;
  cityArea: string;
  concernType: string;
  description: string;
  landmark?: string;
  suggestion?: string;
  submittedAt: string;
  status: 'Under Review' | 'Fact-Finding Survey' | 'Shared with Department' | 'Update Posted';
}

export interface CampaignItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string;
  signaturesCount: number;
  goalCount: number;
  deadline?: string;
  status: 'active' | 'victorious' | 'ongoing';
  supporters: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  category:
    | 'Community'
    | 'Careers'
    | 'Technology'
    | 'Wellbeing'
    | 'Social Impact'
    | 'Announcements'
    | 'Association News'
    | 'Community Updates'
    | 'Tech Policy';
  summary: string;
  content: string;
  imageUrl: string;
  imageUrls?: string[];
  date: string;
  readTime: string;
  author: string;
  featured?: boolean;
}

export interface EventTicket {
  ticketId: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userMemberId: string;
  amountPaid: number;
  datePurchased: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  qrData: string;
  registrationType?: 'member' | 'participant';
  participantRole?: string;
  participantPhone?: string;
  selectedCategory?: string;
  priceTier?: 'free' | 'early_bird' | 'regular';
  paymentId?: string;
  paymentGateway?: string;
  emailSent?: boolean;
  lastEmailSentAt?: string;
}

export interface FacebookConfig {
  pageId: string;
  appId: string;
  accessToken: string;
  autoPostEnabled: boolean;
  accountStatus: 'in_review' | 'connected' | 'mock_mode';
}

export interface FacebookPostRecord {
  id: string;
  eventId: string;
  eventTitle: string;
  timestamp: string;
  pageName: string;
  content: string;
  status: 'published' | 'simulated';
  fbPostUrl: string;
}

export interface DonationRecord {
  id: string;
  receiptId: string;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  donorCity?: string;
  memberId?: string;
  donorType: 'Member' | 'Public Supporter';
  amount: number;
  currency: 'INR';
  purpose: string;
  note?: string;
  paymentGateway: 'Online Payment' | 'Online Payment (Test Preview)';
  razorpayPaymentId: string;
  razorpayOrderId?: string;
  status: 'paid' | 'test_preview';
  emailStatus: 'sent' | 'queued_local';
  emailSentAt?: string;
  createdAt: string;
}

export interface RazorpayConfig {
  keyId: string;
  organizationName: string;
  emailWebhookUrl: string;
  mode: 'test' | 'live';
}
