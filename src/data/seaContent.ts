import type { MentorProfile } from '../types';

export const APPROACH_STATEMENT =
  'SEA works through awareness, collaboration and dialogue. We are an independent and neutral community, and we do not take up disputes or adversarial positions with any employer, organisation or government. When members share a common concern, we bring it to the relevant local department or local body as a constructive suggestion, in a spirit of partnership.';

export const APPROACH_SHORT =
  'An independent community working through awareness and dialogue.';

export const TELE_MANAS_HELPLINE = {
  shortNumber: '14416',
  tollFree: '1-800-891-4416',
  emergency: '112',
};

export interface FocusAreaSpec {
  id:
    | 'community'
    | 'jobs'
    | 'learn'
    | 'mentorship'
    | 'wellbeing'
    | 'social-impact'
    | 'civic-connect';
  num: string;
  title: string;
  shortDesc: string;
  whatMembersGet: string;
  ctaLabel: string;
}

export const FOCUS_AREAS: FocusAreaSpec[] = [
  {
    id: 'community',
    num: '01',
    title: 'Community',
    shortDesc:
      'Meet professionals beyond your company through interest circles, meet-ups, sports and cultural events.',
    whatMembersGet:
      'A trusted network of peers, interest groups, sports and cultural activities',
    ctaLabel: 'Explore the community',
  },
  {
    id: 'jobs',
    num: '02',
    title: 'Jobs & Referrals',
    shortDesc:
      'See openings and referrals shared by fellow members, and help others find theirs.',
    whatMembersGet: 'Openings and referrals shared by fellow members',
    ctaLabel: 'Browse opportunities',
  },
  {
    id: 'learn',
    num: '03',
    title: 'Learn',
    shortDesc:
      'Tech Talks, learning paths and leadership sessions run by the community.',
    whatMembersGet: 'Knowledge sessions and guided learning paths',
    ctaLabel: 'Start learning',
  },
  {
    id: 'mentorship',
    num: '04',
    title: 'Mentorship',
    shortDesc:
      'Get one-to-one guidance from experienced professionals, or become a mentor yourself.',
    whatMembersGet: 'One-to-one guidance from experienced professionals',
    ctaLabel: 'Find or become a mentor',
  },
  {
    id: 'wellbeing',
    num: '05',
    title: 'Wellbeing',
    shortDesc:
      'Health camps, stress-management sessions and money-management workshops.',
    whatMembersGet: 'Physical, mental and financial wellbeing support',
    ctaLabel: 'Look after yourself',
  },
  {
    id: 'social-impact',
    num: '06',
    title: 'Social Impact',
    shortDesc:
      'Career guidance for college students, awareness drives and community service.',
    whatMembersGet: 'Volunteering for students, citizens and social causes',
    ctaLabel: 'See our initiatives',
  },
  {
    id: 'civic-connect',
    num: '07',
    title: 'Civic Connect',
    shortDesc:
      'Common local concerns shared constructively with local bodies.',
    whatMembersGet: 'Common local concerns shared constructively with local bodies',
    ctaLabel: 'Learn about Civic Connect',
  },
];

export const ABOUT_VALUES = [
  {
    value: 'Community first',
    meaning: 'We succeed when our members and our society succeed.',
  },
  {
    value: 'Collaboration',
    meaning: 'We work with industry, government, colleges and civil society, not against anyone.',
  },
  {
    value: 'Inclusivity',
    meaning: 'Everyone in IT and ITES is welcome, whatever their role, level, company, background or language.',
  },
  {
    value: 'Integrity',
    meaning: 'We are transparent, fair and honest in everything we do.',
  },
  {
    value: 'Service',
    meaning: 'We give our time and skills generously to help others.',
  },
  {
    value: 'Neutrality',
    meaning: 'We stay independent and impartial, and keep our focus on people and positive change.',
  },
];

export const INTEREST_CIRCLES = [
  {
    name: 'AI & Data',
    activity: 'Hands-on demos, paper discussions and tool reviews',
    cadence: 'Every 2nd Saturday • Online & City Chapters',
  },
  {
    name: 'Cloud & DevOps',
    activity: 'Architecture chats, certification tips and lab sessions',
    cadence: 'Monthly • Online & Local Hubs',
  },
  {
    name: 'SAP & ERP',
    activity: 'Functional and technical knowledge sharing',
    cadence: 'Monthly • Online & Local Hubs',
  },
  {
    name: 'Product & Design',
    activity: 'Portfolio reviews, UX critiques and product teardown sessions',
    cadence: 'Bi-weekly • Online',
  },
  {
    name: 'Entrepreneurs',
    activity: 'Idea feedback, founder stories and side-project showcases',
    cadence: 'Monthly • Online & City Meet-ups',
  },
  {
    name: 'Running & Cycling',
    activity: 'Weekend group runs and rides',
    cadence: 'Every Sunday 6:00 AM • City Chapters',
  },
  {
    name: 'Photography',
    activity: 'Photo walks and editing workshops',
    cadence: 'Monthly • City Photo Walks',
  },
  {
    name: 'Book Club',
    activity: 'A monthly book and a conversation',
    cadence: 'Last Sunday • Online & Local Chapters',
  },
];

export const LEARNING_PATHS = [
  { path: 'AI & GenAI', audience: 'Anyone who wants to use or build with AI tools' },
  { path: 'Cloud (AWS, Azure, GCP)', audience: 'Developers, infra and support engineers' },
  { path: 'Data & Analytics', audience: 'Aspiring data engineers, analysts and BI developers' },
  { path: 'Cybersecurity', audience: 'Developers, testers and IT support professionals' },
  { path: 'SAP & ERP', audience: 'Functional and technical ERP professionals' },
  { path: 'Testing & Automation', audience: 'Manual testers moving to automation' },
  { path: 'Product & Project Management', audience: 'Engineers moving into product or delivery roles' },
];

export const MENTOR_PROFILES: MentorProfile[] = [];

export const INITIATIVES_IN_ACTION = [
  {
    id: 'init-1',
    title: 'Career guidance for college students',
    date: 'Social Impact',
    caption:
      'Members visit government colleges, government-affiliated colleges and universities, and rural colleges to guide students on IT careers.',
    imageUrl:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'init-2',
    title: 'Nasha Mukt Bharat / Nasha Mukt Telangana',
    date: 'Awareness campaign',
    caption:
      'Awareness drives with Alai Balai Foundation and Vidyarthi Nestham Foundation among students and young professionals.',
    imageUrl:
      'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'init-3',
    title: 'Health camps & screening drives',
    date: 'Wellbeing',
    caption:
      'Screening camps with partner hospitals for common lifestyle conditions such as blood pressure, blood sugar, cholesterol and eye strain.',
    imageUrl:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  },
];

export const VOLUNTEER_ROLES = [
  {
    role: 'College session speaker',
    whatYouDo: 'Guide students on IT careers in government and rural colleges',
    time: 'Half a day, occasionally',
  },
  {
    role: 'Event volunteer',
    whatYouDo: 'Help with registrations, logistics and hosting at events',
    time: 'A few hours per event',
  },
  {
    role: 'Campaign volunteer',
    whatYouDo: 'Support awareness drives on cyber safety, drug-free living and road safety',
    time: 'A few hours a month',
  },
  {
    role: 'Tech for good',
    whatYouDo: 'Build websites or tools for NGOs and schools',
    time: 'Project-based',
  },
  {
    role: 'Content & media',
    whatYouDo: 'Write articles, take photos, run social media',
    time: 'Flexible',
  },
  {
    role: 'Wellbeing facilitator',
    whatYouDo: 'Host peer listening circles (training provided)',
    time: 'Two hours a month',
  },
];

export const DOWNLOADABLE_GUIDES = [
  {
    id: 'guide-1',
    title: 'SEA brochure — who we are and how to get involved',
    format: 'PDF',
    summary: 'Overview of SEA focus areas, values, community circles, and volunteering.',
  },
  {
    id: 'guide-2',
    title: 'Desk wellbeing guide — posture, eyes and breaks',
    format: 'PDF',
    summary: 'Ergonomic setup checklist, 20-20-20 eye care routine, and 5-minute desk stretches.',
  },
  {
    id: 'guide-3',
    title: 'Stay safe online — a cyber-safety guide for families',
    format: 'PDF',
    summary: 'How to spot phishing links, UPI scams, fake job offers, and loan-app traps.',
  },
  {
    id: 'guide-4',
    title: 'Career roadmap for students (used in college sessions)',
    format: 'PDF',
    summary: 'Starter skills across Software, Cloud, Data, and Testing plus portfolio tips.',
  },
  {
    id: 'guide-5',
    title: 'Money basics for young professionals',
    format: 'PDF',
    summary: 'Emergency funds, health & term insurance basics, salary slip breakdown, and saving habits.',
  },
];

export const BLOG_STARTER_IDEAS = [
  'Five things I wish I knew in my first year in IT',
  'How to ask for a referral the right way',
  'Burnout: the early signs and what to do about them',
  'A beginner’s guide to using AI assistants safely at work',
  'What we learned from our first rural college career session',
  'Simple money habits for young professionals',
  'Spotting fake job offers and online scams',
  'Member spotlight: from support engineer to cloud architect',
];

export const FAQ_ITEMS = [
  {
    category: 'About SEA',
    q: 'What is SEA?',
    a: 'An independent community of IT and ITES professionals who come together to network, learn, look after their wellbeing and give back to society.',
  },
  {
    category: 'About SEA',
    q: 'What kind of organisation is SEA?',
    a: 'SEA is an independent and neutral community. We work through awareness, social initiatives and constructive dialogue. We do not take up disputes or adversarial positions with any employer, organisation or government.',
  },
  {
    category: 'About SEA',
    q: 'Does SEA take up individual workplace issues?',
    a: 'No. We focus on community activities and social initiatives. Where many members share a common, local civic concern, we share constructive suggestions with the relevant local body.',
  },
  {
    category: 'Membership',
    q: 'Who can join?',
    a: 'Anyone aged 18 or over working in IT or ITES in India.',
  },
  {
    category: 'Membership',
    q: 'Will my employer know I joined?',
    a: 'No. Your details are never shared with your employer. Providing your organisation name during enrollment is optional and kept confidential.',
  },
  {
    category: 'Membership',
    q: 'How is my data used and how do I leave?',
    a: 'Your details are used only for membership communication and activities as described in our Privacy Policy. You can leave anytime from your profile Settings or by writing to us, and we will delete your data on request.',
  },
  {
    category: 'Getting involved',
    q: 'How can I volunteer or mentor?',
    a: 'Choose "Mentor" or "Volunteer" when you join, or sign up later from the Volunteer or Mentorship page.',
  },
  {
    category: 'Getting involved',
    q: 'Can my college request a career session?',
    a: 'Yes — use the college partnership request form on the Social Impact page.',
  },
  {
    category: 'Getting involved',
    q: 'Can my company partner with SEA?',
    a: 'Yes — visit Partner with us to explore CSR co-hosting, employee volunteering, and community initiatives.',
  },
];

export const CODE_OF_CONDUCT_RULES = [
  {
    num: '1',
    title: 'Treat everyone with respect',
    desc: 'No harassment, discrimination or abusive language, online or offline.',
  },
  {
    num: '2',
    title: 'Stay neutral',
    desc: 'No campaigning or promotion in SEA groups, events or channels.',
  },
  {
    num: '3',
    title: 'Stay constructive',
    desc: 'SEA works through awareness and dialogue; members do not use SEA’s name to take up disputes with any employer, organisation or government.',
  },
  {
    num: '4',
    title: 'No commercial misuse',
    desc: 'No selling, spamming or bulk recruitment outreach through SEA channels.',
  },
  {
    num: '5',
    title: 'Protect privacy',
    desc: 'Don’t share other members’ details or confidential company information.',
  },
  {
    num: '6',
    title: 'Verify before forwarding',
    desc: 'Don’t spread unverified news or rumours.',
  },
  {
    num: '7',
    title: 'Use SEA’s name responsibly',
    desc: 'Only office bearers may speak or collect money on behalf of SEA; SEA never charges members.',
  },
  {
    num: '8',
    title: 'Look after young people',
    desc: 'When volunteering with students, follow the institution’s rules and SEA’s safeguarding guidance.',
  },
];

export const STATES_AND_CITIES: Record<string, string[]> = {
  Telangana: ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad', 'Khammam'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Guntur'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Maharashtra: ['Pune', 'Mumbai', 'Nagpur', 'Nashik'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  Delhi: ['New Delhi'],
  Haryana: ['Gurugram', 'Faridabad'],
  'Uttar Pradesh': ['Noida', 'Lucknow', 'Kanpur'],
  Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'GIFT City'],
  'West Bengal': ['Kolkata', 'Siliguri'],
  Rajasthan: ['Jaipur', 'Udaipur'],
  'Madhya Pradesh': ['Indore', 'Bhopal'],
  Odisha: ['Bhubaneswar', 'Cuttack'],
  Punjab: ['Chandigarh', 'Mohali'],
  Other: ['Other City'],
};
