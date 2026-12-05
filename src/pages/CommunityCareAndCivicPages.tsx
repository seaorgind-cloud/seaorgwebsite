import React, { useState } from 'react';
import type { CivicConcern, EventItem, RouteKey, User } from '../types';
import {
  APPROACH_STATEMENT,
  INITIATIVES_IN_ACTION,
  TELE_MANAS_HELPLINE,
} from '../data/seaContent';
import { saveConcern, saveFormSubmission } from '../services/storage';
import { MemberAuthGate } from '../components/MemberAuthGate';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  HeartPulse,
  PhoneCall,
  AlertCircle,
  Calendar,
  HandHeart,
  GraduationCap,
  ShieldCheck,
  Landmark,
  CheckCircle2,
  X,
} from 'lucide-react';

interface SharedProps {
  currentUser: User | null;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

/* =========================================================
   08. WELLBEING PAGE
   ========================================================= */
interface WellbeingPageProps extends SharedProps {
  events: EventItem[];
  onRegisterEvent: (evt: EventItem) => void;
}

export const WellbeingPage: React.FC<WellbeingPageProps> = ({
  events,
  onNavigate,
  onRegisterEvent,
  onShowToast,
}) => {
  const wellbeingEvents = events
    .filter((e) => e.category === 'Wellbeing session' || e.category === 'Health camp')
    .slice(0, 3);

  const displayEvents = wellbeingEvents.length > 0 ? wellbeingEvents : events.slice(0, 3);

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="08 • Wellbeing"
        title="Look after yourself. We’ll help."
        subtitle="Practical support for your body, your mind and your money."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <p className="text-base text-slate-600 leading-relaxed">
            Technology careers are rewarding, but long hours at a screen, tight deadlines and night
            shifts can quietly wear us down. SEA&rsquo;s wellbeing programme helps members build
            healthy habits and find the right support early &mdash; through awareness sessions,
            health camps and practical workshops.
          </p>

          {/* 4 Wellbeing Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-3">
              <div className="flex items-center gap-2 text-[#0063C6]">
                <HeartPulse className="w-5 h-5" />
                <h2 className="text-lg font-extrabold text-[#0A224E]">Physical health</h2>
              </div>
              <ul className="text-xs text-slate-700 space-y-2 leading-relaxed">
                <li>
                  <strong>Health camps:</strong> Screening camps with partner hospitals for blood
                  pressure, blood sugar, cholesterol and eye strain.
                </li>
                <li>
                  <strong>Fitness challenges:</strong> Monthly step, running and cycling challenges
                  with community leaderboards.
                </li>
                <li>
                  <strong>Yoga &amp; stretching:</strong> Short online sessions designed for people
                  who sit for long hours.
                </li>
                <li>
                  <strong>Desk ergonomics:</strong> Simple guides to set up your workstation and
                  protect your back, neck, wrists and eyes.
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-3">
              <div className="flex items-center gap-2 text-[#FF6600]">
                <HandHeart className="w-5 h-5" />
                <h2 className="text-lg font-extrabold text-[#0A224E]">Mental wellbeing</h2>
              </div>
              <p className="text-xs font-semibold text-[#0063C6]">
                It&rsquo;s okay not to be okay. Stress, anxiety and burnout are common in
                high-pressure jobs, and talking about them is the first step.
              </p>
              <ul className="text-xs text-slate-700 space-y-2 leading-relaxed">
                <li>
                  <strong>Awareness sessions:</strong> Recognising stress and burnout, building
                  resilience, sleep and screen habits.
                </li>
                <li>
                  <strong>Peer listening circles:</strong> Safe, confidential group conversations
                  facilitated by trained volunteers.
                </li>
                <li>
                  <strong>Finding professional help:</strong> A list of verified counselling services
                  and how to approach them.
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3">
              <h2 className="text-lg font-extrabold text-[#0A224E]">Financial wellbeing</h2>
              <ul className="text-xs text-slate-700 space-y-2 leading-relaxed">
                <li>
                  <strong>Money basics:</strong> Budgeting, emergency funds and managing EMIs.
                </li>
                <li>
                  <strong>Tax planning:</strong> Understanding your salary slip, deductions and filing
                  returns.
                </li>
                <li>
                  <strong>Insurance:</strong> Health and term insurance explained simply.
                </li>
                <li>
                  <strong>Planning ahead:</strong> Retirement, children&rsquo;s education and
                  long-term goals.
                </li>
                <li>
                  <strong>Stay safe:</strong> Spotting loan-app traps, investment scams and online
                  fraud.
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3">
              <h2 className="text-lg font-extrabold text-[#0A224E]">Work-life balance</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Parenting and caregiving sessions, family events, and hobby circles that help members
                switch off and recharge beyond work hours.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onNavigate('community')}
                  className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
                >
                  Explore Running, Photography &amp; Book Circles &rarr;
                </button>
              </div>
            </div>
          </div>

          {/* Tele-MANAS National Mental Health Helpline Box */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0A224E] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-[#FF6600]">
            <div className="space-y-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600] flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>24x7 National Mental Health Support</span>
              </span>
              <h3 className="text-lg font-extrabold">Need to talk to someone now?</h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Call <strong>Tele-MANAS</strong>, the national mental health helpline, on{' '}
                <strong className="text-white underline">{TELE_MANAS_HELPLINE.shortNumber}</strong> or{' '}
                <strong className="text-white underline">{TELE_MANAS_HELPLINE.tollFree}</strong>{' '}
                (24x7). If you or someone near you is in immediate danger, call{' '}
                <strong className="text-[#FF6600]">{TELE_MANAS_HELPLINE.emergency}</strong>.
              </p>
            </div>
          </div>

          {/* Wellbeing Calendar */}
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A224E]">Wellbeing calendar</h2>
              <p className="text-xs text-slate-600 mt-1">
                One wellbeing session every month, alternating between physical, mental and
                financial topics.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {displayEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-extrabold uppercase text-[#FF6600]">
                      {evt.category}
                    </span>
                    <h3 className="text-sm font-extrabold text-[#0A224E]">{evt.title}</h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0063C6]" />
                      <span>
                        {evt.date} &bull; {evt.time}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => onRegisterEvent(evt)}
                    className="w-full py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                  >
                    Join session
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
            <AlertCircle className="w-4 h-4 text-[#0063C6] shrink-0 mt-0.5" />
            <p>
              <strong>Important note:</strong> Wellbeing content and sessions are for general
              awareness only. They are not medical, psychological or financial advice. Please consult
              a qualified professional for advice about your situation.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('events')}
              className="px-6 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Join a wellbeing session
            </button>
            <button
              onClick={() => onNavigate('news')}
              className="px-6 py-3 rounded-full bg-white border border-slate-300 text-[#0A224E] text-xs font-bold cursor-pointer"
            >
              Read the guides
            </button>
            <button
              onClick={() => {
                saveFormSubmission('wellbeing_facilitator', { interested: true });
                onShowToast(
                  'Facilitator Interest Noted',
                  'Thank you! Visit Volunteer or complete enrollment to facilitate peer circles.',
                  'success'
                );
                onNavigate('volunteer');
              }}
              className="px-6 py-3 rounded-full bg-[#F7F9FC] border border-slate-300 text-[#0A224E] text-xs font-bold cursor-pointer"
            >
              Volunteer as a wellbeing facilitator
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   09. SOCIAL IMPACT PAGE
   ========================================================= */
export const SocialImpactPage: React.FC<SharedProps> = ({ onNavigate, onShowToast }) => {
  const [collegeModal, setCollegeModal] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  const [collegeContact, setCollegeContact] = useState('');

  const handleCollegeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('college_session_request', { collegeName, collegeContact });
    setCollegeModal(false);
    setCollegeName('');
    setCollegeContact('');
    onShowToast(
      'College Session Request Logged',
      'Our volunteer coordinators will coordinate dates and Telugu/English/Hindi speakers with your institution.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="09 • Social Impact"
        title="Our skills, for society"
        subtitle="IT and ITES professionals giving their time and knowledge where it matters most."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <p className="text-base text-slate-600 leading-relaxed">
            Our industry has given many of us opportunities our parents could only dream of.
            SEA&rsquo;s social initiatives are our way of passing those opportunities on &mdash; to
            students who need guidance, to communities that need awareness, and to causes that need
            willing hands.
          </p>

          {/* Career Guidance for Students */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-5">
            <div className="flex items-center gap-2 text-[#0063C6]">
              <GraduationCap className="w-6 h-6" />
              <h2 className="text-2xl font-extrabold text-[#0A224E]">
                Bringing the industry to the classroom
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Many talented students in government colleges, government-affiliated colleges and
              universities, and rural colleges have little exposure to how the IT industry works or
              how to get into it. SEA members visit these institutions to close that gap.
            </p>
            <ol className="text-xs sm:text-sm text-slate-700 space-y-2 list-decimal list-inside">
              <li>
                <strong>Career awareness talk</strong> &mdash; the roles that exist in IT and ITES,
                what each involves, and skills in demand today.
              </li>
              <li>
                <strong>How hiring works</strong> &mdash; campus and off-campus hiring, online
                tests, interviews and what recruiters look for.
              </li>
              <li>
                <strong>Resume and interview workshop</strong> &mdash; building a first resume, and
                live mock interviews with student volunteers.
              </li>
              <li>
                <strong>Learning roadmap</strong> &mdash; open learning resources students can use
                on their own.
              </li>
              <li>
                <strong>Ongoing guidance</strong> &mdash; follow-up sessions and volunteer mentors.
              </li>
            </ol>
            <p className="text-xs font-semibold text-[#0063C6]">
              Sessions are offered as a community service and can be delivered in English, Telugu or
              Hindi.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => setCollegeModal(true)}
                className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Request a session for your college
              </button>
              <button
                onClick={() => onNavigate('volunteer')}
                className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-[#0A224E] text-xs font-bold cursor-pointer"
              >
                Volunteer as a speaker
              </button>
            </div>
          </div>

          {/* Awareness, Digital Literacy, Community Service, Tech for Good */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 space-y-3">
              <ShieldCheck className="w-5 h-5 text-[#FF6600]" />
              <h3 className="text-lg font-extrabold text-[#0A224E]">Awareness campaigns</h3>
              <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <li>
                  <strong>Drug-free society:</strong> SEA supports the{' '}
                  <strong>Nasha Mukt Bharat / Nasha Mukt Telangana</strong> campaign with{' '}
                  <strong>Alai Balai Foundation</strong> and{' '}
                  <strong>Vidyarthi Nestham Foundation</strong>, spreading awareness among students
                  and young professionals.
                </li>
                <li>
                  <strong>Cyber safety:</strong> Protecting families and senior citizens from online
                  fraud, phishing and identity theft.
                </li>
                <li>
                  <strong>Road safety &amp; Health:</strong> Helmet/seatbelt awareness and school
                  hygiene drives.
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 space-y-3">
              <HandHeart className="w-5 h-5 text-[#0063C6]" />
              <h3 className="text-lg font-extrabold text-[#0A224E]">
                Digital literacy, Community service &amp; Tech for good
              </h3>
              <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <li>
                  <strong>Digital literacy:</strong> Basic computer skills, safe internet use and
                  digital payments taught in government schools and for senior citizens.
                </li>
                <li>
                  <strong>Community service:</strong> Blood donation drives near IT hubs, tree
                  plantation, certified e-waste collection, and lake/park clean-up drives.
                </li>
                <li>
                  <strong>Tech for good:</strong> Skilled volunteers build websites, simple apps and
                  data tools for NGOs, schools and community organisations.
                </li>
              </ul>
            </div>
          </div>

          {/* Volunteer Wall */}
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Volunteer wall</h2>
            <p className="text-xs text-slate-600">
              Active volunteers receive an SEA volunteering certificate recording their hours and
              initiatives.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {INITIATIVES_IN_ACTION.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white"
                >
                  <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover" />
                  <div className="p-4 space-y-1">
                    <span className="text-[10px] font-bold text-[#FF6600]">{item.date}</span>
                    <h4 className="text-xs font-extrabold text-[#0A224E]">{item.title}</h4>
                    <p className="text-[11px] text-slate-600">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CSR Connect */}
          <div className="p-8 rounded-2xl bg-[#0A224E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold">CSR connect &amp; institutional partnerships</h3>
              <p className="text-xs text-slate-300 max-w-xl">
                Companies can support or co-host our initiatives through their CSR teams. NGOs,
                colleges and hospitals can work with us to reach more people.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('volunteer')}
                className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Volunteer for an initiative
              </button>
              <button
                onClick={() => onNavigate('partner')}
                className="px-5 py-2.5 rounded-full bg-white text-[#0A224E] text-xs font-bold cursor-pointer"
              >
                Partner with us
              </button>
            </div>
          </div>
        </div>
      </section>

      {collegeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          <form
            onSubmit={handleCollegeSubmit}
            className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0A224E]">
                Request a Career Session for Your College
              </h3>
              <button type="button" onClick={() => setCollegeModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="College / Institution Name & Location *"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              required
              placeholder="Coordinator Name, Phone/Email, Preferred Language (English/Telugu/Hindi) & Student Count..."
              value={collegeContact}
              onChange={(e) => setCollegeContact(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Submit College Request
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   10. CIVIC CONNECT PAGE
   ========================================================= */
interface CivicConnectPageProps extends SharedProps {
  concerns: CivicConcern[];
  onRefreshData: () => void;
}

export const CivicConnectPage: React.FC<CivicConnectPageProps> = ({
  concerns,
  currentUser,
  onNavigate,
  onOpenLogin,
  onRefreshData,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [name, setName] = useState(isMember ? currentUser?.name || '' : '');
  const [memberId, setMemberId] = useState(isMember ? currentUser?.memberId || '' : '');
  const [cityArea, setCityArea] = useState('');
  const [concernType, setConcernType] = useState('Commute and traffic');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [suggestion, setSuggestion] = useState('');

  const handleConcernSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMember) {
      onShowToast('Membership Required', 'Please sign in or Join SEA to submit a civic concern.', 'info');
      if (onOpenLogin) onOpenLogin();
      return;
    }
    const newConcern: CivicConcern = {
      id: `cc-${Date.now()}`,
      name: name.trim(),
      memberId: memberId.trim() || undefined,
      cityArea: cityArea.trim(),
      concernType,
      description: description.trim().slice(0, 500),
      landmark: landmark.trim() || undefined,
      suggestion: suggestion.trim() || undefined,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Under Review',
    };
    saveConcern(newConcern);
    onRefreshData();
    setDescription('');
    setLandmark('');
    setSuggestion('');
    onShowToast(
      'Community Concern Shared',
      'Thank you for helping improve our communities. SEA reviews common concerns constructively.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="10 • Civic Connect"
        title="Working with local bodies, for better communities"
        subtitle="When many of us face the same everyday challenge, we share it — constructively."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Opening Approach */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F9FC] border-l-4 border-[#0063C6] border-y border-r border-slate-200 space-y-3">
            <h2 className="text-lg font-extrabold text-[#0A224E] flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#0063C6]" />
              <span>Our approach</span>
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{APPROACH_STATEMENT}</p>
          </div>

          {/* Typical Topics & How It Works */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">
                The kind of concerns we share
              </h3>
              <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <li>
                  &bull; <strong>Commute and traffic:</strong> Congestion points near major IT
                  corridors.
                </li>
                <li>
                  &bull; <strong>Public transport:</strong> Bus and metro connectivity and last-mile
                  options.
                </li>
                <li>
                  &bull; <strong>Safe travel:</strong> Lighting, footpaths and safe late-night
                  options.
                </li>
                <li>
                  &bull; <strong>Civic amenities:</strong> Roads, drainage and pedestrian crossings
                  near IT hubs.
                </li>
                <li>
                  &bull; <strong>Public health:</strong> Participation in vaccination and screening
                  drives.
                </li>
              </ul>
              <p className="text-[11px] font-semibold text-[#FF6600] pt-1">
                We do not take up individual workplace matters, employment concerns or legal cases.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">How it works</h3>
              <ol className="text-xs text-slate-600 space-y-2 list-decimal list-inside leading-relaxed">
                <li>You share a concern through the form below.</li>
                <li>
                  We look for common ground &mdash; checking whether many members face the same
                  issue.
                </li>
                <li>We prepare a constructive note with practical suggestions.</li>
                <li>
                  We share it respectfully with the relevant local department or local body, and
                  offer volunteer help where we can.
                </li>
                <li>We keep members informed of updates.</li>
              </ol>
            </div>
          </div>

          {/* Share a community concern Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleConcernSubmit}
              className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4"
            >
              <h3 className="text-xl font-extrabold text-[#0A224E]">Share a community concern</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">Your name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">
                    Member ID (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="SEA-TS-HYD-..."
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">
                    City and area *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. City & Area / IT Corridor"
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">
                    Type of concern
                  </label>
                  <select
                    value={concernType}
                    onChange={(e) => setConcernType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  >
                    <option value="Commute and traffic">Commute and traffic</option>
                    <option value="Public transport">Public transport</option>
                    <option value="Safe travel at night">Safe travel at night</option>
                    <option value="Civic amenities">Civic amenities</option>
                    <option value="Public health">Public health</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#0A224E] mb-1">
                  <label>Description *</label>
                  <span className="text-slate-400">{description.length}/500</span>
                </div>
                <textarea
                  rows={3}
                  maxLength={500}
                  required
                  placeholder="Describe the everyday local issue clearly..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">
                    Location or landmark
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Raidurg Metro / Waverock"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0A224E] mb-1">
                    Practical suggestion (if any)
                  </label>
                  <input
                    type="text"
                    placeholder="Constructive idea for local body"
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {!isMember ? (
                <MemberAuthGate
                  actionLabel="share a local concern with SEA"
                  onOpenLogin={() => onOpenLogin && onOpenLogin()}
                  onJoin={onNavigate}
                  compact
                />
              ) : (
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
                >
                  Share a concern
                </button>
              )}
            </form>

            {/* Right Sidebar Note + Live Community Log */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 rounded-2xl bg-[#0A224E] text-white text-xs leading-relaxed space-y-2">
                <p className="font-bold text-[#FF6600] uppercase tracking-wider text-[10px]">
                  How submissions are reviewed
                </p>
                <p>
                  Thank you for helping improve our communities. SEA reviews concerns that affect
                  many members and shares them constructively with the authorities concerned. We may
                  not be able to act on every submission individually.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0A224E]">
                  Recent Constructive Notes ({concerns.length})
                </h4>
                {concerns.length === 0 ? (
                  <p className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] text-xs text-slate-600">
                    No community concerns submitted yet. Share a common local concern using the form.
                  </p>
                ) : (
                  concerns.slice(0, 3).map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#0063C6]">{c.concernType}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F7F9FC] border border-slate-200 text-[#0A224E] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#FF6600]" />
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#0A224E]">{c.cityArea}</p>
                      <p className="text-[11px] text-slate-600">{c.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
