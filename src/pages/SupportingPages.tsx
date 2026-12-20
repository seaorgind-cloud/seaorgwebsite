import React, { useState } from 'react';
import type { RouteKey, User } from '../types';
import {
  APPROACH_STATEMENT,
  CODE_OF_CONDUCT_RULES,
  FAQ_ITEMS,
  VOLUNTEER_ROLES,
} from '../data/seaContent';
import { saveFormSubmission } from '../services/storage';
import { MemberAuthGate } from '../components/MemberAuthGate';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import { CheckCircle2, Mail, Phone, MapPin, Shield, ChevronDown } from 'lucide-react';

interface SupportingSharedProps {
  currentUser: User | null;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

/* =========================================================
   VOLUNTEER PAGE
   ========================================================= */
export const VolunteerPage: React.FC<SupportingSharedProps> = ({
  currentUser,
  onNavigate,
  onOpenLogin,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [name, setName] = useState(isMember ? currentUser?.name || '' : '');
  const [memberId, setMemberId] = useState(isMember ? currentUser?.memberId || '' : '');
  const [city, setCity] = useState(isMember ? currentUser?.city || '' : '');
  const [roles, setRoles] = useState<string[]>([]);
  const [availability, setAvailability] = useState('Weekends');
  const [languages, setLanguages] = useState(
    isMember && currentUser?.languages?.length ? currentUser.languages.join(', ') : ''
  );
  const [notes, setNotes] = useState('');

  const toggleRole = (r: string) => {
    setRoles(roles.includes(r) ? roles.filter((x) => x !== r) : [...roles, r]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('volunteer', { name, memberId, city, roles, availability, languages, notes });
    setNotes('');
    onShowToast(
      'Signed Up to Volunteer!',
      'Thank you for giving your time. Our volunteer coordinators will reach out shortly.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="Volunteer"
        title="Give a few hours. Make a real difference."
        subtitle="SEA runs on volunteers. Whether you have a spare Saturday a month or a skill to share, there is a way for you to help."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Ways to volunteer</h2>
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Role</th>
                    <th className="py-3.5 px-5">What you&rsquo;d do</th>
                    <th className="py-3.5 px-5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {VOLUNTEER_ROLES.map((vr) => (
                    <tr key={vr.role} className="hover:bg-[#F7F9FC]">
                      <td className="py-3.5 px-5 font-extrabold text-[#0063C6]">{vr.role}</td>
                      <td className="py-3.5 px-5 text-slate-700">{vr.whatYouDo}</td>
                      <td className="py-3.5 px-5 text-slate-500">{vr.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600">
              <strong>What you get:</strong> new friends, new skills, a volunteering certificate, and
              the satisfaction of helping others.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-3xl bg-[#F7F9FC] border border-slate-200 space-y-5"
          >
            <h3 className="text-xl font-extrabold text-[#0A224E]">Sign up to volunteer</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                placeholder="Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Member ID (optional)"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0A224E] mb-2">
                Roles of interest
              </label>
              <div className="flex flex-wrap gap-2">
                {VOLUNTEER_ROLES.map((vr) => (
                  <button
                    key={vr.role}
                    type="button"
                    onClick={() => toggleRole(vr.role)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      roles.includes(vr.role)
                        ? 'bg-[#0063C6] text-white border-[#0063C6]'
                        : 'bg-white text-[#0A224E] border-slate-300'
                    }`}
                  >
                    {vr.role}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              >
                {['Weekends', 'A few hours a month', 'Weekday evenings', 'Occasionally'].map((a) => (
                  <option key={a} value={a}>
                    Availability: {a}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Languages (e.g. English, Telugu, Hindi)"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>

            <textarea
              rows={3}
              placeholder="Anything else we should know"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl bg-white border border-slate-300 text-xs"
            />

            {!isMember ? (
              <MemberAuthGate
                actionLabel="sign up as a SEA volunteer"
                onOpenLogin={() => onOpenLogin && onOpenLogin()}
                onJoin={onNavigate}
              />
            ) : (
              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Sign up to volunteer
              </button>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   PARTNER WITH US PAGE
   ========================================================= */
export const PartnerPage: React.FC<SupportingSharedProps> = ({ onShowToast }) => {
  const [orgName, setOrgName] = useState('');
  const [type, setType] = useState('Company / CSR Team');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [howPartner, setHowPartner] = useState('Co-host a social impact initiative');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('partner_inquiry', {
      orgName,
      type,
      contactPerson,
      email,
      phone,
      city,
      howPartner,
      message,
    });
    setOrgName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setMessage('');
    onShowToast(
      'Partnership Inquiry Sent',
      'Thank you! Our team will reach out within two working days.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="Partner with us"
        title="Let’s create impact together"
        subtitle="SEA works with organisations that share our belief in community, learning and service. Partnerships help us reach more professionals, students and communities."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0A224E]">Who we partner with</h2>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
              <li>
                &bull; <strong>Companies and CSR teams:</strong> co-host initiatives, support
                college programmes, encourage employee volunteering.
              </li>
              <li>
                &bull; <strong>Colleges and universities:</strong> host career guidance sessions for
                students.
              </li>
              <li>
                &bull; <strong>Hospitals and health providers:</strong> run health camps and
                wellbeing sessions.
              </li>
              <li>
                &bull; <strong>NGOs and foundations:</strong> collaborate on awareness and
                community-service initiatives.
              </li>
              <li>
                &bull; <strong>Training providers:</strong> offer learning resources or member
                discounts.
              </li>
              <li>
                &bull; <strong>Local bodies and government departments:</strong> partner on public
                awareness programmes.
              </li>
            </ul>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#F7F9FC] border border-slate-200 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-[#0A224E]">Start a partnership conversation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Organisation name *"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              >
                {[
                  'Company / CSR Team',
                  'College / University',
                  'Hospital / Health Provider',
                  'NGO / Foundation',
                  'Training Provider',
                  'Local Body / Government Dept',
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Contact person *"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <div>
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                />
                <ActiveEmailNotice />
              </div>
              <input
                type="tel"
                required
                placeholder="Phone *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="How you'd like to partner"
              value={howPartner}
              onChange={(e) => setHowPartner(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl bg-white border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Start a conversation
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   CONTACT PAGE
   ========================================================= */
export const ContactPage: React.FC<SupportingSharedProps> = ({ onShowToast }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [topic, setTopic] = useState('Membership');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('contact', { name, email, mobile, topic, message });
    setSent(true);
    setName('');
    setEmail('');
    setMobile('');
    setMessage('');
    onShowToast('Message Sent', "Thanks for reaching out! We'll reply within two working days.", 'success');
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="Contact"
        title="Get in touch"
        subtitle="Questions, ideas or feedback? We’d love to hear from you."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3 text-xs text-slate-700">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#0063C6]" />
                <span>
                  Official email:{' '}
                  <a href="mailto:seaorgind@gmail.com" className="font-bold text-[#0063C6] hover:underline">
                    seaorgind@gmail.com
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FF6600]" />
                <span>
                  Phone / WhatsApp:{' '}
                  <a
                    href="https://wa.me/917989389999"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#0063C6] hover:underline"
                  >
                    +91 79893 89999
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0063C6]" />
                <span>Serving IT &amp; ITES Professionals Across India</span>
              </p>
              <p className="text-slate-500 pt-1">Office hours: Mon&ndash;Sat, 10:00 AM &ndash; 6:00 PM IST</p>
            </div>
          </div>

          <div className="md:col-span-7">
            {sent ? (
              <div className="p-8 rounded-3xl bg-[#F7F9FC] border border-[#0063C6] text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#0063C6] mx-auto" />
                <h3 className="text-lg font-extrabold text-[#0A224E]">Thanks for reaching out!</h3>
                <p className="text-xs text-slate-600">We&rsquo;ll reply within two working days.</p>
                <button
                  onClick={() => setSent(false)}
                  className="px-5 py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-6 sm:p-8 rounded-3xl bg-[#F7F9FC] border border-slate-200 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                  <div>
                    <input
                      type="email"
                      required
                      placeholder="Email *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                    />
                    <ActiveEmailNotice />
                  </div>
                  <input
                    type="tel"
                    placeholder="Mobile (optional)"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  >
                    {['Membership', 'Events', 'Volunteering', 'Partnerships', 'Media', 'Other'].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder="Message *"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   FAQ PAGE
   ========================================================= */
export const FaqPage: React.FC<{ onNavigate: (route: RouteKey) => void }> = ({ onNavigate }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="FAQ"
        title="Frequently asked questions"
        subtitle="Clear answers about SEA’s purpose, approach, membership and privacy."
      />
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F7F9FC]"
                >
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6600] block">
                      {item.category}
                    </span>
                    <span className="text-sm font-extrabold text-[#0A224E]">{item.q}</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#0063C6] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-6 text-center">
            <button
              onClick={() => onNavigate('join')}
              className="px-7 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Join SEA
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   CODE OF CONDUCT / PRIVACY / TERMS PAGES
   ========================================================= */
export const CodeOfConductPage: React.FC = () => (
  <div className="bg-white">
    <EditorialPageBanner
      eyebrow="Governance"
      title="SEA Code of Conduct"
      subtitle="SEA is a community built on respect and goodwill. Every member, mentor, volunteer and partner agrees to uphold these principles."
    />
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {CODE_OF_CONDUCT_RULES.map((r) => (
          <div
            key={r.num}
            className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex items-start gap-4"
          >
            <span className="w-7 h-7 rounded-full bg-[#0063C6] text-white text-xs font-black flex items-center justify-center shrink-0">
              {r.num}
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#0A224E]">{r.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{r.desc}</p>
            </div>
          </div>
        ))}
        <div className="p-5 rounded-2xl bg-[#0A224E] text-white text-xs leading-relaxed">
          <strong>Breaches:</strong> May lead to a warning, removal from groups, or cancellation of
          membership. Report concerns to the SEA team in confidence via{' '}
          <strong>seaorgind@gmail.com</strong>.
        </div>
      </div>
    </section>
  </div>
);

export const PrivacyPolicyPage: React.FC = () => {
  const sections = [
    { title: '1. What we collect', body: 'The details submitted in the enrollment form, event registrations and portal activity.' },
    { title: '2. Why we collect it', body: 'To run membership, organise activities and communicate updates with you.' },
    { title: '3. What we never do', body: 'We never collect Aadhaar/PAN numbers, salary, caste or political affiliation, and we never sell your data or share it with your employer.' },
    { title: '4. Who can see it', body: 'Authorised SEA volunteers only; member directory details appear only if you explicitly opt in.' },
    { title: '5. How we protect it', body: 'Hosted in India, encrypted and protected by strict role-based access controls.' },
    { title: '6. Your choices', body: 'Access, correct or delete your data, and withdraw consent at any time.' },
    { title: '7. How long we keep it', body: 'For as long as you are a member, then deleted promptly on request.' },
    { title: '8. Privacy contact', body: 'SEA Data Privacy Desk — seaorgind@gmail.com (DPDP Act, 2023 aligned).' },
  ];

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="Privacy Policy"
        title="Privacy Policy (DPDP Act 2023)"
        subtitle="Designed in alignment with India’s Digital Personal Data Protection Act, 2023."
      />
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {sections.map((s) => (
            <div key={s.title} className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-1">
              <h3 className="text-sm font-extrabold text-[#0A224E] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#0063C6]" />
                <span>{s.title}</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const TermsOfUsePage: React.FC = () => (
  <div className="bg-white">
    <EditorialPageBanner
      eyebrow="Legal & Terms"
      title="Terms of Use"
      subtitle="Terms governing the use of the SEA website, community directory, jobs board and member portal."
    />
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
        <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC]">
          <strong className="text-[#0A224E] block mb-1">1. Community Purpose</strong>
          {APPROACH_STATEMENT}
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <strong className="text-[#0A224E] block mb-1">2. Job Listings &amp; Referrals</strong>
          Job openings and referrals are posted by community members and are not independently
          verified by SEA. SEA never charges fees for jobs, referrals or membership.
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <strong className="text-[#0A224E] block mb-1">3. Third-Party Links &amp; Content</strong>
          External links and training partner resources are provided for convenience; SEA assumes no
          liability for external third-party platforms.
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <strong className="text-[#0A224E] block mb-1">4. Governing Law</strong>
          These terms are governed by the laws of India.
        </div>
      </div>
    </section>
  </div>
);
