import React, { useState } from 'react';
import type {
  ApplicationStatus,
  CivicConcern,
  DonationRecord,
  EventTicket,
  MemberApplication,
  User,
} from '../types';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  HandHeart,
  IdCard,
  Mail,
  MapPin,
  Phone,
  Printer,
  Search,
  ShieldCheck,
  User as UserIcon,
  XCircle,
} from 'lucide-react';

interface AdminMemberDetailsViewProps {
  members: User[];
  applications: MemberApplication[];
  tickets: EventTicket[];
  donations: DonationRecord[];
  concerns: CivicConcern[];
  selectedMemberKey: string | null;
  onSelectMemberKey: (key: string | null) => void;
  onUpdateApplicationStatus: (app: MemberApplication, status: ApplicationStatus) => void;
  onBackToMembersTable: () => void;
}

interface UnifiedProfile {
  key: string;
  user?: User;
  app?: MemberApplication;
  name: string;
  memberId: string;
  email: string;
  phone: string;
  whatsapp?: string;
  photo?: string;
  roleLabel: string;
  status: ApplicationStatus;
  city: string;
  state: string;
  area?: string;
  pinCode?: string;
  gender?: string;
  dob?: string;
  sector?: string;
  organisation?: string;
  designation?: string;
  functionalArea?: string;
  experience?: string;
  currentStatus?: string;
  linkedin?: string;
  skills: string[];
  interests: string[];
  interestCircles: string[];
  languages: string[];
  contributeBy: string[];
  availability?: string;
  hearAbout?: string;
  referredBy?: string;
  localConcernType?: string;
  localConcernNote?: string;
  directoryOptIn: boolean;
  jobAlertsOptIn: boolean;
  joinedDate?: string;
  validUntil?: string;
  volunteerHours: number;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'S';
}

export const AdminMemberDetailsView: React.FC<AdminMemberDetailsViewProps> = ({
  members,
  applications,
  tickets,
  donations,
  concerns,
  selectedMemberKey,
  onSelectMemberKey,
  onUpdateApplicationStatus,
  onBackToMembersTable,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Member' | 'Mentor' | 'Volunteer'>('All');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  // Merge Users and MemberApplications cleanly without dropping distinct enrollments
  const unifiedMap = new Map<string, UnifiedProfile>();
  const matchedAppIds = new Set<string>();

  const findMatchingApp = (u: User): MemberApplication | undefined =>
    applications.find(
      (a) =>
        !matchedAppIds.has(a.id) &&
        a.memberId === u.memberId &&
        a.email.toLowerCase() === u.email.toLowerCase()
    ) ||
    applications.find(
      (a) => !matchedAppIds.has(a.id) && a.email.toLowerCase() === u.email.toLowerCase()
    ) ||
    applications.find((a) => !matchedAppIds.has(a.id) && a.memberId === u.memberId);

  members.forEach((u) => {
    const app = findMatchingApp(u);
    if (app) matchedAppIds.add(app.id);
    const key = app?.id || u.id || u.memberId || u.email.toLowerCase();
    unifiedMap.set(key, {
      key,
      user: u,
      app,
      name: app?.fullName || u.name,
      memberId: u.memberId,
      email: u.email,
      phone: u.phone || app?.mobile || '',
      whatsapp: u.whatsapp || app?.whatsappNumber || u.phone || app?.mobile,
      photo: u.avatar || app?.profilePhoto,
      roleLabel: u.involveRole || app?.joinAs || 'Member',
      status: app?.status || u.applicationStatus || 'Approved',
      city: u.city || app?.city || 'India',
      state: u.state || app?.state || '',
      area: u.area || app?.area,
      pinCode: app?.pinCode,
      gender: app?.gender,
      dob: app?.dob,
      sector: u.sector || app?.sector,
      organisation: u.company || app?.organisation,
      designation: u.designation || app?.designation,
      functionalArea: u.functionalArea || app?.functionalArea,
      experience: u.experience || app?.experience,
      currentStatus: app?.currentStatus,
      linkedin: app?.linkedin,
      skills: u.skills?.length ? u.skills : app?.skills || [],
      interests: u.interests?.length ? u.interests : app?.interestedIn || [],
      interestCircles: u.interestCircles?.length ? u.interestCircles : app?.interestCircles || [],
      languages: u.languages?.length ? u.languages : app?.preferredLanguages || [],
      contributeBy: app?.contributeBy || [],
      availability: app?.availability,
      hearAbout: app?.hearAbout,
      referredBy: app?.referredBy,
      localConcernType: app?.localConcernType,
      localConcernNote: app?.localConcernNote,
      directoryOptIn: Boolean(u.directoryOptIn ?? app?.directoryOptIn),
      jobAlertsOptIn: Boolean(app?.jobAlertsOptIn),
      joinedDate: u.joinedDate || app?.submittedAt,
      validUntil: u.validUntil,
      volunteerHours: u.volunteerHours ?? 0,
    });
  });

  applications.forEach((app) => {
    if (!matchedAppIds.has(app.id)) {
      const key = app.id || app.memberId || app.email.toLowerCase();
      unifiedMap.set(key, {
        key,
        app,
        name: app.fullName,
        memberId: app.memberId,
        email: app.email,
        phone: app.mobile,
        whatsapp: app.whatsappNumber || app.mobile,
        photo: app.profilePhoto,
        roleLabel: app.joinAs || 'Member',
        status: app.status,
        city: app.city,
        state: app.state,
        area: app.area,
        pinCode: app.pinCode,
        gender: app.gender,
        dob: app.dob,
        sector: app.sector,
        organisation: app.organisation,
        designation: app.designation,
        functionalArea: app.functionalArea,
        experience: app.experience,
        currentStatus: app.currentStatus,
        linkedin: app.linkedin,
        skills: app.skills || [],
        interests: app.interestedIn || [],
        interestCircles: app.interestCircles || [],
        languages: app.preferredLanguages || [],
        contributeBy: app.contributeBy || [],
        availability: app.availability,
        hearAbout: app.hearAbout,
        referredBy: app.referredBy,
        localConcernType: app.localConcernType,
        localConcernNote: app.localConcernNote,
        directoryOptIn: Boolean(app.directoryOptIn),
        jobAlertsOptIn: Boolean(app.jobAlertsOptIn),
        joinedDate: app.submittedAt,
        volunteerHours: 0,
      });
    }
  });

  const allProfiles = Array.from(unifiedMap.values());
  const selectedProfile = selectedMemberKey
    ? allProfiles.find((p) => p.app?.id === selectedMemberKey) ||
      allProfiles.find((p) => p.user?.id === selectedMemberKey) ||
      allProfiles.find((p) => p.key === selectedMemberKey) ||
      allProfiles.find((p) => p.memberId === selectedMemberKey) ||
      allProfiles.find((p) => p.email.toLowerCase() === selectedMemberKey.toLowerCase()) ||
      null
    : null;

  const filteredProfiles = allProfiles.filter((p) => {
    const matchesRole = roleFilter === 'All' || p.roleLabel === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.memberId.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.skills.some((s) => s.toLowerCase().includes(q));
    return matchesRole && matchesQuery;
  });

  if (selectedProfile) {
    const memberTickets = tickets.filter(
      (t) =>
        t.userMemberId === selectedProfile.memberId ||
        t.userEmail.toLowerCase() === selectedProfile.email.toLowerCase()
    );
    const memberDonations = donations.filter(
      (d) =>
        (d.memberId && d.memberId === selectedProfile.memberId) ||
        d.donorEmail.toLowerCase() === selectedProfile.email.toLowerCase()
    );
    const memberConcerns = concerns.filter(
      (c) =>
        (c.memberId && c.memberId === selectedProfile.memberId) ||
        c.name.toLowerCase() === selectedProfile.name.toLowerCase()
    );

    return (
      <div className="space-y-6">
        {/* Top Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onSelectMemberKey(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0A224E] hover:border-[#0063C6] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Member Profiles</span>
            </button>
            <button
              onClick={onBackToMembersTable}
              className="px-4 py-2 rounded-full bg-[#F7F9FC] border border-slate-200 text-xs font-bold text-slate-600 hover:text-[#0A224E] cursor-pointer"
            >
              Members Directory Table
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedProfile.app && selectedProfile.status !== 'Approved' && (
              <button
                onClick={() => onUpdateApplicationStatus(selectedProfile.app!, 'Approved')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
            )}
            {selectedProfile.app && selectedProfile.status === 'Pending' && (
              <button
                onClick={() => onUpdateApplicationStatus(selectedProfile.app!, 'Rejected')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Profile</span>
            </button>
          </div>
        </div>

        {/* Hero Profile Banner with Picture */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center gap-6">
          <div className="shrink-0">
            {selectedProfile.photo ? (
              <button
                type="button"
                onClick={() => setPhotoPreviewUrl(selectedProfile.photo || null)}
                title="Click to enlarge profile photo"
                className="group relative block cursor-pointer"
              >
                <img
                  src={selectedProfile.photo}
                  alt={selectedProfile.name}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-[#0063C6] shadow-md group-hover:opacity-95"
                />
                <span className="mt-1.5 block text-[10px] font-bold text-[#0063C6] text-center">
                  Click to view photo
                </span>
              </button>
            ) : (
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-[#0A224E] to-[#0063C6] text-white flex flex-col items-center justify-center font-black text-3xl shadow-md">
                <span>{getInitials(selectedProfile.name)}</span>
                <span className="text-[10px] font-semibold text-blue-200 mt-1">No Photo</span>
              </div>
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#0063C6] text-white text-[11px] font-mono font-bold">
                {selectedProfile.memberId}
              </span>
              {selectedProfile.app?.applicationNumber && (
                <span className="px-3 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 text-[#0A224E] text-[11px] font-mono font-bold">
                  App: {selectedProfile.app.applicationNumber}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-[#FFF7F0] border border-[#FF6600]/30 text-[#FF6600] text-[11px] font-extrabold">
                {selectedProfile.roleLabel}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                  selectedProfile.status === 'Approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : selectedProfile.status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {selectedProfile.status}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E]">
                {selectedProfile.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {[
                  selectedProfile.designation,
                  selectedProfile.organisation || 'Organisation not shared',
                  `${selectedProfile.city}${selectedProfile.state ? `, ${selectedProfile.state}` : ''}`,
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0063C6]" /> {selectedProfile.email}
              </span>
              {selectedProfile.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#FF6600]" /> {selectedProfile.phone}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Directory: {selectedProfile.directoryOptIn ? 'Public (Opted-in)' : 'Private'}
              </span>
            </div>
          </div>
        </div>

        {/* Full Detail Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Personal & Location */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0A224E] flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#0063C6]" />
              <span>Personal, Contact &amp; Location</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Email</span>
                <span className="font-bold text-[#0A224E] break-all">{selectedProfile.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Mobile</span>
                <span className="font-bold text-[#0A224E]">{selectedProfile.phone || '—'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">WhatsApp</span>
                <span className="font-bold text-[#0A224E]">{selectedProfile.whatsapp || '—'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Gender &amp; DOB
                </span>
                <span className="font-bold text-[#0A224E]">
                  {[selectedProfile.gender, selectedProfile.dob].filter(Boolean).join(' • ') || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  City &amp; State
                </span>
                <span className="font-bold text-[#0A224E]">
                  {[selectedProfile.city, selectedProfile.state].filter(Boolean).join(', ') || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Area &amp; PIN
                </span>
                <span className="font-bold text-[#0A224E]">
                  {[selectedProfile.area, selectedProfile.pinCode].filter(Boolean).join(' • ') || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Joined</span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.joinedDate
                    ? new Date(selectedProfile.joinedDate).toLocaleDateString('en-IN')
                    : '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Job Alerts Opt-In
                </span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.jobAlertsOptIn ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Work, Skills & Experience */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0A224E] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#FF6600]" />
              <span>Career, Employer &amp; Skills</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Current Status
                </span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.currentStatus || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Sector</span>
                <span className="font-bold text-[#0A224E]">{selectedProfile.sector || '—'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Organisation (Confidential)
                </span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.organisation || 'Not provided'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Designation
                </span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.designation || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Functional Area
                </span>
                <span className="font-bold text-[#0A224E]">
                  {selectedProfile.functionalArea || '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F9FC]">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Experience
                </span>
                <span className="font-bold text-[#0A224E]">{selectedProfile.experience || '—'}</span>
              </div>
            </div>

            {selectedProfile.linkedin && (
              <a
                href={selectedProfile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0063C6] hover:underline"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{selectedProfile.linkedin}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Skills</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedProfile.skills.length > 0 ? (
                  selectedProfile.skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-[#0063C6]"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No skills listed</span>
                )}
              </div>
            </div>
          </div>

          {/* 3. Interests, Volunteering & Civic Notes */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0A224E] flex items-center gap-2">
              <HandHeart className="w-4 h-4 text-[#0063C6]" />
              <span>Interests, Circles &amp; Volunteering</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Interested Areas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProfile.interests.length > 0 ? (
                    selectedProfile.interests.map((it) => (
                      <span
                        key={it}
                        className="px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 font-semibold text-[#0A224E]"
                      >
                        {it}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Interest Circles
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProfile.interestCircles.length > 0 ? (
                    selectedProfile.interestCircles.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-1 rounded-full bg-[#FFF7F0] border border-[#FF6600]/30 font-semibold text-[#FF6600]"
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-[#F7F9FC]">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Languages
                  </span>
                  <span className="font-bold text-[#0A224E]">
                    {selectedProfile.languages.join(', ') || '—'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F9FC]">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Availability &amp; Hours
                  </span>
                  <span className="font-bold text-[#0A224E]">
                    {selectedProfile.availability || `${selectedProfile.volunteerHours} hrs`}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F9FC]">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Contribute By
                  </span>
                  <span className="font-bold text-[#0A224E]">
                    {selectedProfile.contributeBy.join(', ') || '—'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F9FC]">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Source / Referred By
                  </span>
                  <span className="font-bold text-[#0A224E]">
                    {[selectedProfile.hearAbout, selectedProfile.referredBy]
                      .filter(Boolean)
                      .join(' • ') || '—'}
                  </span>
                </div>
              </div>

              {(selectedProfile.localConcernType || selectedProfile.localConcernNote) && (
                <div className="p-3.5 rounded-xl bg-[#FFF7F0] border border-[#FF6600]/30 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#FF6600] block">
                    Local Concern Shared During Enrollment
                  </span>
                  {selectedProfile.localConcernType && (
                    <p className="font-bold text-[#0A224E]">{selectedProfile.localConcernType}</p>
                  )}
                  {selectedProfile.localConcernNote && (
                    <p className="text-slate-600">{selectedProfile.localConcernNote}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 4. Activity Ledger: Events, Donations & Civic Reports */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0A224E] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#FF6600]" />
              <span>Portal Activity &amp; History</span>
            </h3>

            <div className="space-y-4 text-xs">
              {/* Event Passes */}
              <div>
                <p className="font-extrabold text-[#0A224E] flex items-center gap-1.5 mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#0063C6]" />
                  <span>Registered Events ({memberTickets.length})</span>
                </p>
                {memberTickets.length === 0 ? (
                  <p className="text-slate-500 bg-[#F7F9FC] p-3 rounded-xl">
                    No event registrations yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {memberTickets.map((t) => (
                      <div
                        key={t.ticketId}
                        className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-[#0A224E]">{t.eventTitle}</div>
                          <div className="text-[11px] text-slate-500">
                            {t.eventDate} &bull; {t.ticketId}
                          </div>
                        </div>
                        <span className="font-bold text-[#0063C6]">
                          {t.amountPaid === 0 ? 'FREE' : `₹${t.amountPaid}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Donations */}
              <div>
                <p className="font-extrabold text-[#0A224E] flex items-center gap-1.5 mb-2">
                  <CreditCard className="w-3.5 h-3.5 text-[#FF6600]" />
                  <span>Donations ({memberDonations.length})</span>
                </p>
                {memberDonations.length === 0 ? (
                  <p className="text-slate-500 bg-[#F7F9FC] p-3 rounded-xl">No donations recorded.</p>
                ) : (
                  <div className="space-y-2">
                    {memberDonations.map((d) => (
                      <div
                        key={d.id}
                        className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-[#0A224E]">{d.purpose}</div>
                          <div className="text-[11px] text-slate-500">
                            {d.receiptId} &bull; {new Date(d.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <span className="font-black text-[#0A224E]">
                          ₹{d.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Civic Concerns */}
              <div>
                <p className="font-extrabold text-[#0A224E] flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Civic Connect Submissions ({memberConcerns.length})</span>
                </p>
                {memberConcerns.length === 0 ? (
                  <p className="text-slate-500 bg-[#F7F9FC] p-3 rounded-xl">
                    No civic reports submitted.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {memberConcerns.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200"
                      >
                        <div className="font-bold text-[#0A224E]">
                          {c.concernType} &bull; {c.cityArea}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{c.description}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Full Photo Lightbox */}
        {photoPreviewUrl && (
          <div
            onClick={() => setPhotoPreviewUrl(null)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
          >
            <img
              src={photoPreviewUrl}
              alt={selectedProfile.name}
              className="max-w-full max-h-[85vh] rounded-2xl border-2 border-white shadow-2xl object-contain"
            />
          </div>
        )}
      </div>
    );
  }

  // GALLERY OVERVIEW WHEN NO SINGLE MEMBER IS SELECTED
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0A224E]">
            Member Profiles &amp; Full Details ({filteredProfiles.length})
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            View member photographs, complete enrollment answers, skills, contact details, and portal
            activity.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, ID, phone, skill, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-300 text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Member', 'Mentor', 'Volunteer'] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
              roleFilter === r
                ? 'bg-[#0A224E] text-white border-[#0A224E]'
                : 'bg-white text-[#0A224E] border-slate-200 hover:border-[#0063C6]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {filteredProfiles.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
          <IdCard className="w-10 h-10 text-[#0063C6] mx-auto" />
          <h3 className="text-base font-extrabold text-[#0A224E]">No member profiles found.</h3>
          <p className="text-xs text-slate-500">
            Submitted Join SEA enrollments and registered member accounts will appear here with
            their photos and complete details.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProfiles.map((p) => (
            <div
              key={p.key}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  {p.photo ? (
                    <img
                      src={p.photo}
                      alt={p.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[#0063C6]/10 text-[#0063C6] flex items-center justify-center font-extrabold text-lg shrink-0">
                      {getInitials(p.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#0063C6] truncate">
                        {p.memberId}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : p.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#0A224E] truncate mt-0.5">
                      {p.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[#FF6600]">{p.roleLabel}</p>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p className="truncate">{p.email}</p>
                  {p.phone && <p>{p.phone}</p>}
                  <p>
                    {p.city}
                    {p.state ? `, ${p.state}` : ''}
                    {p.functionalArea ? ` • ${p.functionalArea}` : ''}
                  </p>
                </div>

                {p.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {p.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-full bg-[#F7F9FC] border border-slate-200 text-[10px] font-semibold text-[#0A224E]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => onSelectMemberKey(p.key)}
                className="w-full py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
              >
                View Full Details &amp; Photo &rarr;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
