import React, { useState } from 'react';
import type { JobListing, RouteKey, User } from '../types';
import {
  INTEREST_CIRCLES,
  LEARNING_PATHS,
  MENTOR_PROFILES,
} from '../data/seaContent';
import { saveFormSubmission, saveJob } from '../services/storage';
import { MemberAuthGate } from '../components/MemberAuthGate';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  ArrowRight,
  Building2,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  X,
  BookOpen,
  Award,
  Code2,
  Users,
  Bell,
} from 'lucide-react';

interface FocusSharedProps {
  currentUser: User | null;
  onNavigate: (route: RouteKey) => void;
  onOpenLogin?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

/* =========================================================
   04. COMMUNITY PAGE
   ========================================================= */
export const CommunityPage: React.FC<FocusSharedProps> = ({
  currentUser,
  onNavigate,
  onOpenLogin,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [circleModalOpen, setCircleModalOpen] = useState(false);
  const [circleName, setCircleName] = useState('');
  const [circlePlan, setCirclePlan] = useState('');

  const handleSubmitCircle = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('start_circle', { circleName, circlePlan });
    setCircleModalOpen(false);
    setCircleName('');
    setCirclePlan('');
    onShowToast(
      'Circle Proposal Received',
      'Thank you! Our community coordinators will connect with you to help launch your circle.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="04 • Community"
        title="More than colleagues. A community."
        subtitle="Meet people who share your work, your interests and your wish to make a difference."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-base text-slate-600 leading-relaxed">
            Most of us know the people in our own team and little beyond it. SEA opens the door to
            a much wider circle &mdash; professionals from different companies, roles and cities
            who share your interests. Our community activities are friendly, informal and open to
            every member.
          </p>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0A224E]">Interest circles</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Small, member-led groups that meet online or in person around a shared interest.
                  Each circle has a volunteer host, a WhatsApp/Telegram group, and at least one
                  session a month.
                </p>
              </div>
              <button
                onClick={() => setCircleModalOpen(true)}
                className="shrink-0 px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
              >
                Start a circle
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Circle</th>
                    <th className="py-3.5 px-5">What happens there</th>
                    <th className="py-3.5 px-5 hidden sm:table-cell">Schedule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {INTEREST_CIRCLES.map((c) => (
                    <tr key={c.name} className="hover:bg-[#F7F9FC]">
                      <td className="py-3.5 px-5 font-extrabold text-[#0063C6]">{c.name}</td>
                      <td className="py-3.5 px-5 text-slate-700">{c.activity}</td>
                      <td className="py-3.5 px-5 text-slate-500 hidden sm:table-cell">
                        {c.cadence}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-600">
              Don&rsquo;t see your interest? <strong>Start a circle</strong> &mdash; all you need
              is five members and a plan for your first meet-up.
            </p>
          </div>
        </div>
      </section>

      {/* Meet-ups, Sports & Culture, Member Spotlight */}
      <section className="py-12 bg-[#F7F9FC] border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              Meet-ups
            </span>
            <h3 className="text-lg font-extrabold text-[#0A224E]">
              Informal gatherings near major IT corridors
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Relaxed gatherings near major IT corridors &mdash; a coffee, a short talk, and plenty
              of time to talk to new people. No agenda, no sales pitches, just good company.
            </p>
            <button
              onClick={() => onNavigate('events')}
              className="text-xs font-bold text-[#0063C6] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Suggest or join a meet-up</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              Sports &amp; Culture
            </span>
            <h3 className="text-lg font-extrabold text-[#0A224E]">Leagues, festivals &amp; family days</h3>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <li>
                <strong>Sports leagues:</strong> Inter-company cricket, badminton, table tennis and
                chess tournaments.
              </li>
              <li>
                <strong>Festival celebrations:</strong> Community celebrations open to members&rsquo;
                families.
              </li>
              <li>
                <strong>Talent showcase &amp; Family day:</strong> Annual music/art evening and day
                out for partners and children.
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              Member Spotlight
            </span>
            <h3 className="text-lg font-extrabold text-[#0A224E]">
              Celebrating member journeys &amp; volunteer stories
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every month we feature one member &mdash; a project they built, a milestone they
              reached, or the difference they made as a volunteer.
            </p>
            <button
              onClick={() => onNavigate('contact')}
              className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
            >
              Nominate a member
            </button>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              Community Groups
            </span>
            <h3 className="text-lg font-extrabold text-[#0A224E]">
              City &amp; interest WhatsApp / Telegram groups
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              On joining, members can opt into WhatsApp or Telegram groups for their area and
              interests. Every group follows the SEA Code of Conduct: respectful conversation, no
              campaigning or commercial promotion, and no forwarding of unverified information.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-[#0A224E] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-4">
          <h2 className="text-2xl font-extrabold">Your people are here</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onNavigate('join')}
              className="px-6 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Join SEA
            </button>
            <button
              onClick={() => setCircleModalOpen(true)}
              className="px-6 py-3 rounded-full bg-white text-[#0A224E] text-xs font-bold cursor-pointer"
            >
              Join an interest circle
            </button>
            <button
              onClick={() => onNavigate('events')}
              className="px-6 py-3 rounded-full border border-white/30 text-white text-xs font-bold cursor-pointer"
            >
              Suggest a meet-up
            </button>
          </div>
        </div>
      </section>

      {circleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          {!isMember ? (
            <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl relative">
              <button
                type="button"
                onClick={() => setCircleModalOpen(false)}
                className="absolute top-4 right-4 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
              <MemberAuthGate
                actionLabel="start or join an interest circle"
                onOpenLogin={() => onOpenLogin && onOpenLogin()}
                onJoin={onNavigate}
                onAfterTrigger={() => setCircleModalOpen(false)}
              />
            </div>
          ) : (
            <form
              onSubmit={handleSubmitCircle}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#0A224E]">Start or Join an Interest Circle</h3>
                <button type="button" onClick={() => setCircleModalOpen(false)} className="cursor-pointer">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0A224E] mb-1">Circle Topic *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cybersecurity Circle"
                  value={circleName}
                  onChange={(e) => setCircleName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0A224E] mb-1">
                  First Meet-up Idea / Notes *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share what members will do and preferred city corridor or online slot..."
                  value={circlePlan}
                  onChange={(e) => setCirclePlan(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Submit Circle Request
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================
   05. JOBS & REFERRALS PAGE
   ========================================================= */
interface JobsPageProps extends FocusSharedProps {
  jobs: JobListing[];
  onRefreshData: () => void;
}

export const JobsPage: React.FC<JobsPageProps> = ({
  jobs,
  currentUser,
  onNavigate,
  onOpenLogin,
  onRefreshData,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [search, setSearch] = useState('');
  const [referralOnly, setReferralOnly] = useState(false);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [referralModalJob, setReferralModalJob] = useState<JobListing | null>(null);
  const [referralNote, setReferralNote] = useState('');
  const [alertsOn, setAlertsOn] = useState(false);

  // Post job fields
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLoc, setJobLoc] = useState('');
  const [jobExp, setJobExp] = useState('3–5 years');
  const [jobMode, setJobMode] = useState<'Hybrid' | 'On-site' | 'Remote'>('Hybrid');
  const [jobDesc, setJobDesc] = useState('');
  const [jobRef, setJobRef] = useState(true);

  const filtered = jobs.filter((j) => {
    const matchesQ =
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesRef = !referralOnly || j.referralAvailable;
    return matchesQ && matchesRef;
  });

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob: JobListing = {
      id: `job-${Date.now()}`,
      title: jobTitle.trim(),
      company: jobCompany.trim() || 'Company confidential',
      location: jobLoc.trim() || 'India / Hybrid',
      experience: jobExp,
      workMode: jobMode,
      postedBy: currentUser ? `${currentUser.name} (SEA Member)` : 'SEA Community Member',
      referralAvailable: jobRef,
      postedDate: 'Just now',
      skills: ['IT / Software'],
      description: jobDesc.trim(),
    };
    saveJob(newJob);
    onRefreshData();
    setPostJobOpen(false);
    setJobTitle('');
    setJobCompany('');
    setJobDesc('');
    onShowToast('Opening Posted', 'Your job opening is now visible on the community board.', 'success');
  };

  const handleRequestReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralModalJob) return;
    saveFormSubmission('referral_request', {
      jobId: referralModalJob.id,
      jobTitle: referralModalJob.title,
      applicant: currentUser?.name || 'Guest',
      note: referralNote,
    });
    setReferralModalJob(null);
    setReferralNote('');
    onShowToast(
      'Referral Request Sent',
      'Your note has been shared with the posting member. Track updates in your Member Portal.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="05 • Jobs & Referrals"
        title="Opportunities, shared by people who know"
        subtitle="Openings and referrals posted by fellow members."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
            The right opportunity often comes through the right person. At SEA, members share
            openings from their own companies and offer referrals to fellow members. Because
            listings come from inside the community, you get a clearer picture of the role, the team
            and the hiring process.
          </p>

          {/* Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search role, skill, or company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={referralOnly}
                  onChange={(e) => setReferralOnly(e.target.checked)}
                />
                <span>Referral available only</span>
              </label>
              <button
                onClick={() => {
                  if (!isMember) {
                    onShowToast('Membership Required', 'Please sign in or Join SEA to post a job.', 'info');
                    if (onOpenLogin) onOpenLogin();
                    else onNavigate('join');
                    return;
                  }
                  setPostJobOpen(true);
                }}
                className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Post a job
              </button>
              <button
                onClick={() => {
                  if (!isMember) {
                    onShowToast('Membership Required', 'Sign in or Join SEA to enable weekly job alerts.', 'info');
                    if (onOpenLogin) onOpenLogin();
                    else onNavigate('join');
                    return;
                  }
                  setAlertsOn(!alertsOn);
                  onShowToast(
                    alertsOn ? 'Job Alerts Paused' : 'Weekly Job Alerts Active',
                    alertsOn
                      ? 'Weekly digest alerts paused.'
                      : 'You will receive a weekly WhatsApp/email digest matched to your skills.',
                    'success'
                  );
                }}
                className={`px-4 py-2.5 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  alertsOn
                    ? 'bg-[#0A224E] text-white border-[#0A224E]'
                    : 'bg-white text-[#0A224E] border-slate-300'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{alertsOn ? 'Job alerts on' : 'Turn on job alerts'}</span>
              </button>
            </div>
          </div>

          {/* Job Board */}
          {filtered.length === 0 ? (
            <div className="p-10 rounded-2xl border border-slate-200 text-center space-y-3 bg-[#F7F9FC]">
              <p className="text-sm font-bold text-[#0A224E]">
                No openings are listed right now matching that filter.
              </p>
              <p className="text-xs text-slate-600">
                Turn on job alerts and we&rsquo;ll tell you when one comes up.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filtered.map((job) => (
                <div
                  key={job.id}
                  className="p-6 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-4 hover:border-[#0063C6] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-extrabold text-[#0A224E]">{job.title}</h3>
                      {job.referralAvailable && (
                        <span className="shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0063C6]/10 text-[#0063C6]">
                          Referral Available
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Building2 className="w-3.5 h-3.5 text-[#0063C6]" /> {job.company}
                      </span>
                      <span>&bull;</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#FF6600]" /> {job.location}
                      </span>
                      <span>&bull;</span>
                      <span>{job.experience}</span>
                      <span>&bull;</span>
                      <span className="font-bold">{job.workMode}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.skills.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F7F9FC] border border-slate-200 text-[#0A224E]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      Posted by {job.postedBy} &bull; {job.postedDate}
                    </span>
                    <button
                      onClick={() => {
                        if (!isMember) {
                          onShowToast('Membership Required', 'Sign in or Join SEA to apply or request a referral.', 'info');
                          if (onOpenLogin) onOpenLogin();
                          else onNavigate('join');
                          return;
                        }
                        setReferralModalJob(job);
                      }}
                      className="px-4 py-2 rounded-full bg-[#0A224E] hover:bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                    >
                      {job.referralAvailable ? 'Request referral' : 'View & apply'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* How referrals work + Career clinics + Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">How referrals work</h3>
              <ol className="text-xs text-slate-700 space-y-2 list-decimal list-inside">
                <li>Find a role marked &ldquo;Referral available&rdquo;.</li>
                <li>Request a referral &mdash; share your resume and a short note through the portal.</li>
                <li>
                  The member reviews your profile and, if it&rsquo;s a good fit, refers you through
                  their company&rsquo;s process.
                </li>
                <li>You hear back on the status of your request in your dashboard.</li>
              </ol>
              <p className="text-[11px] text-slate-500 pt-1 italic">
                Note: Referrals are at the member&rsquo;s discretion. A referral is an introduction,
                not a guarantee of selection.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">Career resources &amp; clinics</h3>
              <ul className="text-xs text-slate-700 space-y-1.5">
                <li>&bull; <strong>Resume templates:</strong> clean, ATS-friendly templates.</li>
                <li>&bull; <strong>Interview guides:</strong> common technical &amp; behavioural questions.</li>
                <li>&bull; <strong>LinkedIn checklist &amp; salary conversation tips.</strong></li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    if (!isMember) {
                      onShowToast('Membership Required', 'Sign in or Join SEA to book a career clinic slot.', 'info');
                      if (onOpenLogin) onOpenLogin();
                      else onNavigate('join');
                      return;
                    }
                    saveFormSubmission('career_clinic_slot', { user: currentUser?.email || '' });
                    onShowToast(
                      'Career Clinic Requested',
                      'We will confirm your 20-minute volunteer mock interview/resume review slot.',
                      'success'
                    );
                  }}
                  className="px-4 py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Book a career clinic slot
                </button>
                <button
                  onClick={() => onNavigate('news')}
                  className="px-4 py-2 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                >
                  Download Career Guides
                </button>
              </div>
            </div>
          </div>

          {/* Stay Safe Notice */}
          <div className="p-6 rounded-2xl bg-[#FFF7F0] border border-[#FF6600]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#FF6600] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#0A224E]">Stay safe</h4>
                <p className="text-xs text-slate-700">
                  <strong>SEA never charges for jobs or referrals.</strong> If anyone asks you for
                  money in SEA&rsquo;s name, or for a job or interview, do not pay. Report it to us
                  at once.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('contact')}
              className="shrink-0 px-4 py-2 rounded-full bg-[#FF6600] text-white text-xs font-bold cursor-pointer"
            >
              Report a suspicious listing
            </button>
          </div>
        </div>
      </section>

      {/* Post Job Modal */}
      {postJobOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          <form
            onSubmit={handlePostJob}
            className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0A224E]">Post an Opening from Your Team</h3>
              <button type="button" onClick={() => setPostJobOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Role Title *"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder='Company (or leave blank for "Company confidential")'
                value={jobCompany}
                onChange={(e) => setJobCompany(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Location (e.g. Bengaluru / Hybrid)"
                value={jobLoc}
                onChange={(e) => setJobLoc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Experience (e.g. 3–6 years)"
                value={jobExp}
                onChange={(e) => setJobExp(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <select
                value={jobMode}
                onChange={(e) => setJobMode(e.target.value as 'Hybrid' | 'On-site' | 'Remote')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Role summary, key skills, and hiring process details..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0A224E]">
              <input
                type="checkbox"
                checked={jobRef}
                onChange={(e) => setJobRef(e.target.checked)}
              />
              <span>I can offer referrals for matching profiles</span>
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Publish Job Opening
            </button>
          </form>
        </div>
      )}

      {/* Referral Request Modal */}
      {referralModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          <form
            onSubmit={handleRequestReferral}
            className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0A224E]">
                Request Referral: {referralModalJob.title}
              </h3>
              <button
                type="button"
                onClick={() => setReferralModalJob(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <textarea
              rows={4}
              required
              placeholder="Write a 3-bullet summary of why your skills match this role + resume link..."
              value={referralNote}
              onChange={(e) => setReferralNote(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Send Referral Request
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   06. LEARN PAGE
   ========================================================= */
export const LearnPage: React.FC<FocusSharedProps> = ({
  currentUser,
  onNavigate,
  onOpenLogin,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [speakerModal, setSpeakerModal] = useState(false);
  const [topic, setTopic] = useState('');

  const handleSpeakerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('tech_talk_topic', { topic });
    setSpeakerModal(false);
    setTopic('');
    onShowToast(
      'Topic Submitted',
      'Thank you! SEA Learn volunteers will reach out to schedule your session.',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="06 • Learn"
        title="Keep learning, together"
        subtitle="Sessions and learning paths, shared by professionals who use these skills every day."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <p className="text-base text-slate-600 leading-relaxed">
            In our industry, what you know today may not be enough tomorrow. SEA makes continuous
            learning easier by tapping into the knowledge already inside our community. Members
            teach members &mdash; practical and current.
          </p>

          {/* Tech Talks */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold text-[#0A224E]">Tech Talks</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onNavigate('events')}
                  className="px-4 py-2 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Register for the next Tech Talk
                </button>
                <button
                  onClick={() => onNavigate('events')}
                  className="px-4 py-2 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                >
                  Watch past sessions
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              Online sessions by members and industry experts; recordings in the member library.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'Getting started with GenAI at work',
                'Cloud cost optimisation',
                'Modern data platforms',
                'Secure coding basics',
                'Moving from developer to architect',
                'Agile in practice',
              ].map((t) => (
                <span
                  key={t}
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0A224E]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Learning Paths Table */}
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A224E]">Learning paths</h2>
              <p className="text-xs text-slate-600 mt-1">
                Curated, step-by-step guides that point to the best learning resources, reviewed by
                experienced members.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Path</th>
                    <th className="py-3.5 px-5">Who it&rsquo;s for</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {LEARNING_PATHS.map((lp) => (
                    <tr key={lp.path} className="hover:bg-[#F7F9FC]">
                      <td className="py-3.5 px-5 font-extrabold text-[#0063C6]">{lp.path}</td>
                      <td className="py-3.5 px-5 text-slate-700">{lp.audience}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4 Cards: Leadership, AI for Everyone, Hackathons, Certification */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
              <Users className="w-5 h-5 text-[#0063C6]" />
              <h3 className="text-base font-extrabold text-[#0A224E]">
                Leadership &amp; soft skills series
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Quarterly sessions on communication, presenting with confidence, managing people,
                handling difficult conversations and building a personal brand.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
              <Sparkles className="w-5 h-5 text-[#FF6600]" />
              <h3 className="text-base font-extrabold text-[#0A224E]">AI for everyone</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Short, practical workshops on using AI assistants safely and productively at work:
                writing, analysis, coding help, and knowing what not to share.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 space-y-3">
              <Code2 className="w-5 h-5 text-[#0063C6]" />
              <h3 className="text-base font-extrabold text-[#0A224E]">Hackathons for good</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Weekend events where teams of members build simple, useful tools for NGOs,
                government schools or local bodies &mdash; a volunteer sign-up app, a school
                attendance tracker, an awareness website.
              </p>
              <button
                onClick={() => {
                  if (!isMember) {
                    onShowToast('Membership Required', 'Sign in or Join SEA for Hackathon updates.', 'info');
                    if (onOpenLogin) onOpenLogin();
                    else onNavigate('join');
                    return;
                  }
                  onShowToast(
                    'Hackathon Alerts Enabled',
                    'You will be notified about the next Hackathon for Good.',
                    'success'
                  );
                }}
                className="text-xs font-bold text-[#0063C6] hover:underline cursor-pointer"
              >
                Get notified about the next hackathon &rarr;
              </button>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
              <Award className="w-5 h-5 text-[#FF6600]" />
              <h3 className="text-base font-extrabold text-[#0A224E]">Certification guidance</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Members who have cleared popular certifications share what worked: study plans,
                resources and exam-day tips.
              </p>
            </div>
          </div>

          {/* Partner offers + Teach with us */}
          <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-2">
            <h3 className="text-sm font-extrabold text-[#0A224E]">Partner offers</h3>
            <p className="text-xs text-slate-600">
              Member-only discounts from training partners. Each offer is clearly labelled with
              partner name and discount; <strong>SEA does not sell courses</strong>.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#0A224E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold">Have something to share?</h3>
              <p className="text-xs text-slate-300 max-w-xl">
                If you have expertise and enjoy explaining things, lead a Tech Talk or a workshop.
                We&rsquo;ll help with the format, promotion and hosting.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setSpeakerModal(true)}
                className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Become a speaker
              </button>
              <button
                onClick={() => setSpeakerModal(true)}
                className="px-5 py-2.5 rounded-full bg-white text-[#0A224E] text-xs font-bold cursor-pointer"
              >
                Suggest a topic
              </button>
            </div>
          </div>
        </div>
      </section>

      {speakerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          {!isMember ? (
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 relative">
              <button
                type="button"
                onClick={() => setSpeakerModal(false)}
                className="absolute top-4 right-4 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
              <MemberAuthGate
                actionLabel="propose a Tech Talk or become a speaker"
                onOpenLogin={() => onOpenLogin && onOpenLogin()}
                onJoin={onNavigate}
                onAfterTrigger={() => setSpeakerModal(false)}
              />
            </div>
          ) : (
            <form
              onSubmit={handleSpeakerSubmit}
              className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#0A224E]">Become a Speaker / Suggest a Topic</h3>
                <button type="button" onClick={() => setSpeakerModal(false)} className="cursor-pointer">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Topic title, key takeaways, and whether you'd like to present or suggest..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Submit to SEA Learn Team
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================
   07. MENTORSHIP PAGE
   ========================================================= */
export const MentorshipPage: React.FC<FocusSharedProps> = ({
  currentUser,
  onNavigate,
  onOpenLogin,
  onShowToast,
}) => {
  const isMember = Boolean(currentUser && currentUser.role === 'member');
  const [domainFilter, setDomainFilter] = useState('All');
  const [applyModal, setApplyModal] = useState(false);
  const [mentorBio, setMentorBio] = useState('');

  const domains = ['All', ...Array.from(new Set(MENTOR_PROFILES.map((m) => m.domain)))];
  const visibleMentors = MENTOR_PROFILES.filter(
    (m) => domainFilter === 'All' || m.domain === domainFilter
  );

  const handleApplyMentor = (e: React.FormEvent) => {
    e.preventDefault();
    saveFormSubmission('mentor_application', {
      name: currentUser?.name || 'Member',
      bio: mentorBio,
    });
    setApplyModal(false);
    setMentorBio('');
    onShowToast(
      'Mentor Application Received',
      'Thank you for volunteering to pass on your experience!',
      'success'
    );
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="07 • Mentorship"
        title="Learn from those who’ve walked the path"
        subtitle="Structured one-to-one mentoring from experienced IT and ITES professionals."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <p className="text-base text-slate-600 leading-relaxed max-w-4xl">
            Every career has moments when the right advice makes all the difference &mdash;
            choosing a specialisation, stepping into a lead role, changing domains, or starting
            something of your own. SEA&rsquo;s mentorship programme connects members with
            experienced professionals who volunteer their time to help others grow.
          </p>

          {/* 5 Steps */}
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0A224E]">How it works</h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {[
                { step: '1', title: 'Create your mentee profile', desc: 'Share your background and goal.' },
                { step: '2', title: 'Get matched', desc: 'Pick from suggested mentors by domain & language.' },
                { step: '3', title: 'Meet monthly (3 mos)', desc: '45–60 min conversation online or in person.' },
                { step: '4', title: 'Work on your goal', desc: 'Agree on small actions between sessions.' },
                { step: '5', title: 'Share feedback', desc: 'Help us keep improving the programme.' },
              ].map((s) => (
                <div key={s.step} className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-1.5">
                  <span className="w-6 h-6 rounded-full bg-[#FF6600] text-white text-xs font-black inline-flex items-center justify-center">
                    {s.step}
                  </span>
                  <h3 className="text-xs font-extrabold text-[#0A224E]">{s.title}</h3>
                  <p className="text-[11px] text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mentor Directory */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0A224E]">Mentor directory</h2>
                <p className="text-xs text-slate-600">
                  Photo, domain, years of experience, languages and availability.
                </p>
              </div>
              {domains.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {domains.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDomainFilter(d)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                        domainFilter === d
                          ? 'bg-[#0063C6] text-white border-[#0063C6]'
                          : 'bg-white text-[#0A224E] border-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visibleMentors.length === 0 ? (
              <div className="p-8 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-[#0A224E]">
                    Mentor matching opens through your profile
                  </h3>
                  <p className="text-xs text-slate-600">
                    Join SEA to create your mentee profile, pick a goal, and get matched by domain
                    and language &mdash; or apply to become a volunteer mentor.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onNavigate('join')}
                    className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                  >
                    Find a mentor
                  </button>
                  <button
                    onClick={() => setApplyModal(true)}
                    className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-[#0A224E] text-xs font-bold cursor-pointer"
                  >
                    Become a mentor
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {visibleMentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="p-6 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row gap-4 items-start"
                  >
                    <img
                      src={mentor.imageUrl}
                      alt={mentor.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="space-y-2 flex-1">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6600]">
                          {mentor.domain} &bull; {mentor.experienceYears}+ Years
                        </span>
                        <h3 className="text-base font-extrabold text-[#0A224E]">{mentor.name}</h3>
                        <p className="text-xs font-semibold text-[#0063C6]">{mentor.role}</p>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{mentor.bio}</p>
                      <p className="text-[11px] text-slate-500">
                        Languages: {mentor.languages.join(', ')} &bull; {mentor.availability}
                      </p>
                      <button
                        onClick={() => {
                          if (!currentUser) {
                            onNavigate('join');
                            onShowToast('Join SEA First', 'Complete enrollment to request a mentor match.', 'info');
                            return;
                          }
                          onShowToast(
                            'Mentor Match Requested',
                            `Your mentorship request with ${mentor.name} has been logged.`,
                            'success'
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-[#0A224E] hover:bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                      >
                        Find a mentor
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mentoring Circles & Our Mentoring Promise */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
              <BookOpen className="w-5 h-5 text-[#0063C6]" />
              <h3 className="text-lg font-extrabold text-[#0A224E]">Mentoring circles</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Small groups of 6&ndash;8 members guided by one mentor over three months. Current
                circles: <strong>First-time Managers</strong> &bull;{' '}
                <strong>Women in Tech Leadership</strong> &bull;{' '}
                <strong>Aspiring Entrepreneurs</strong>.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
              <CheckCircle2 className="w-5 h-5 text-[#FF6600]" />
              <h3 className="text-lg font-extrabold text-[#0A224E]">Our mentoring promise</h3>
              <ul className="text-xs text-slate-600 space-y-1.5">
                <li>&bull; Conversations are confidential.</li>
                <li>&bull; Mentoring is a voluntary service &mdash; no mentor may charge a mentee.</li>
                <li>&bull; Mentors and mentees follow the SEA Code of Conduct.</li>
                <li>&bull; Either side can end the match at any time by informing the SEA team.</li>
              </ul>
            </div>
          </div>

          {/* Pass it on CTA */}
          <div className="p-8 rounded-2xl bg-[#0A224E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold">Pass it on &mdash; Become a mentor</h3>
              <p className="text-xs text-slate-300 max-w-xl">
                Members with substantial industry experience (typically 8+ years) give about one
                hour per mentee per month for three months and receive a certificate of
                appreciation.
              </p>
            </div>
            <button
              onClick={() => setApplyModal(true)}
              className="shrink-0 px-6 py-3 rounded-full bg-[#FF6600] hover:bg-[#e65c00] text-white text-xs font-bold cursor-pointer"
            >
              Apply to be a mentor
            </button>
          </div>
        </div>
      </section>

      {applyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          {!isMember ? (
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 relative">
              <button
                type="button"
                onClick={() => setApplyModal(false)}
                className="absolute top-4 right-4 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
              <MemberAuthGate
                actionLabel="apply to become a SEA mentor"
                onOpenLogin={() => onOpenLogin && onOpenLogin()}
                onJoin={onNavigate}
                onAfterTrigger={() => setApplyModal(false)}
              />
            </div>
          ) : (
            <form
              onSubmit={handleApplyMentor}
              className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#0A224E]">Apply to Be a Mentor</h3>
                <button type="button" onClick={() => setApplyModal(false)} className="cursor-pointer">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <textarea
                rows={4}
                required
                placeholder="Share your domain, years of experience (8+ recommended), languages, and preferred mentoring focus..."
                value={mentorBio}
                onChange={(e) => setMentorBio(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Submit Mentor Application
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
