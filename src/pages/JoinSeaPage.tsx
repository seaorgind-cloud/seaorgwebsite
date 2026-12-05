import React, { useState, useEffect } from 'react';
import type {
  InvolveRole,
  MemberApplication,
  RouteKey,
  User,
} from '../types';
import { INTEREST_CIRCLES, STATES_AND_CITIES } from '../data/seaContent';
import {
  clearJoinDraft,
  getJoinDraft,
  getStoredApplications,
  getStoredUsers,
  saveApplication,
  saveJoinDraft,
  saveUser,
  setCurrentUser,
} from '../services/storage';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  CheckCircle2,
  Shield,
  ArrowRight,
  ArrowLeft,
  Save,
  Upload,
  X,
  Plus,
} from 'lucide-react';

interface JoinSeaPageProps {
  onNavigate: (route: RouteKey) => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

const STEP_LABELS = [
  'About you',
  'Location',
  'Work',
  'Interests',
  'Getting involved',
  'Confirm',
];

const INTEREST_OPTIONS = [
  'Networking & community',
  'Job opportunities & referrals',
  'Learning & Tech Talks',
  'Getting a mentor',
  'Health & mental wellbeing',
  'Financial wellbeing',
  'Social initiatives & volunteering',
  'College career guidance',
  'Civic and local community issues',
  'Sports & cultural activities',
  'Entrepreneurship',
];

const LANGUAGE_OPTIONS = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Other'];

const CONTRIBUTE_OPTIONS = [
  'Mentoring',
  'Speaking at Tech Talks',
  'College career sessions',
  'Organising events',
  'Awareness campaigns',
  'Sharing job referrals',
  'Content writing',
  'Design & tech for SEA',
  'Photography & social media',
];

export const JoinSeaPage: React.FC<JoinSeaPageProps> = ({
  onNavigate,
  onRefreshData,
  onShowToast,
}) => {
  const [step, setStep] = useState(1);
  const [submittedApp, setSubmittedApp] = useState<MemberApplication | null>(null);
  const [submitError, setSubmitError] = useState('');

  // Step 1 — Personal details
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('Prefer not to say');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileOtp, setMobileOtp] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState('');

  // Step 2 — Location
  const [stateName, setStateName] = useState('Telangana');
  const [city, setCity] = useState('Hyderabad');
  const [area, setArea] = useState('');
  const [pinCode, setPinCode] = useState('');

  // Step 3 — Professional details
  const [currentStatus, setCurrentStatus] = useState('Employed');
  const [sector, setSector] = useState('IT Services');
  const [organisation, setOrganisation] = useState('');
  const [designation, setDesignation] = useState('');
  const [functionalArea, setFunctionalArea] = useState('Development');
  const [experience, setExperience] = useState('3–5 years');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Step 4 — Interests
  const [interestedIn, setInterestedIn] = useState<string[]>(['Networking & community']);
  const [interestCircles, setInterestCircles] = useState<string[]>([]);
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>(['English', 'Telugu']);
  const [localConcernType, setLocalConcernType] = useState('');
  const [localConcernNote, setLocalConcernNote] = useState('');
  const [hearAbout, setHearAbout] = useState('Friend / Colleague');
  const [referredBy, setReferredBy] = useState('');

  // Step 5 — How you'd like to be involved
  const [joinAs, setJoinAs] = useState<InvolveRole>('Member');
  const [contributeBy, setContributeBy] = useState<string[]>([]);
  const [availability, setAvailability] = useState('Weekends');

  // Step 6 — Declarations & Consent
  const [declAgeTrue, setDeclAgeTrue] = useState(false);
  const [declConduct, setDeclConduct] = useState(false);
  const [declNeutral, setDeclNeutral] = useState(false);
  const [declPrivacy, setDeclPrivacy] = useState(false);
  const [optJobAlerts, setOptJobAlerts] = useState(true);
  const [optDirectory, setOptDirectory] = useState(false);

  // Restore saved draft if present
  useEffect(() => {
    const draft = getJoinDraft();
    if (!draft) return;
    if (typeof draft.step === 'number') setStep(draft.step);
    if (typeof draft.fullName === 'string') setFullName(draft.fullName);
    if (typeof draft.gender === 'string') setGender(draft.gender);
    if (typeof draft.dob === 'string') setDob(draft.dob);
    if (typeof draft.mobile === 'string') setMobile(draft.mobile);
    if (typeof draft.email === 'string') setEmail(draft.email);
    if (typeof draft.stateName === 'string') setStateName(draft.stateName);
    if (typeof draft.city === 'string') setCity(draft.city);
    if (typeof draft.area === 'string') setArea(draft.area);
    if (typeof draft.sector === 'string') setSector(draft.sector);
    if (typeof draft.joinAs === 'string') setJoinAs(draft.joinAs as InvolveRole);
  }, []);

  const handleSaveDraft = () => {
    saveJoinDraft({
      step,
      fullName,
      gender,
      dob,
      mobile,
      email,
      stateName,
      city,
      area,
      sector,
      joinAs,
    });
    onShowToast(
      'Progress Saved',
      'Your enrollment draft has been saved on this device so you can finish later.',
      'success'
    );
  };

  const toggleItem = (list: string[], setter: (v: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onShowToast('File Too Large', 'Please choose an image under 10 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 360;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            setProfilePhoto(canvas.toDataURL('image/jpeg', 0.78));
            return;
          }
        } catch {
          // fallback below
        }
        setProfilePhoto(rawDataUrl);
      };
      img.onerror = () => setProfilePhoto(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const addSkillTag = () => {
    const trimmed = skillInput.trim();
    if (!trimmed || skills.length >= 10 || skills.includes(trimmed)) return;
    setSkills([...skills, trimmed]);
    setSkillInput('');
  };

  const isAge18Plus = (dobStr: string) => {
    if (!dobStr) return false;
    const birth = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age >= 18;
  };

  const handleNext = () => {
    if (step === 1) {
      if (fullName.trim().length < 3) {
        onShowToast('Check Name', 'Please enter your full name (3–80 characters).', 'error');
        return;
      }
      if (!isAge18Plus(dob)) {
        onShowToast('Age Requirement', 'Please enter a valid Date of Birth (must be 18 or older).', 'error');
        return;
      }
      if (!/^\d{10}$/.test(mobile.replace(/\D/g, ''))) {
        onShowToast('Mobile Number', 'Please enter a valid 10-digit +91 mobile number.', 'error');
        return;
      }
      if (!mobileVerified) {
        onShowToast('Verify Mobile OTP', 'Please verify your mobile number using the 6-digit OTP.', 'error');
        return;
      }
      if (!email.includes('@') || !emailVerified) {
        onShowToast('Verify Email OTP', 'Please enter a valid email and verify via OTP.', 'error');
        return;
      }
    } else if (step === 2) {
      if (!stateName || !city) {
        onShowToast('Location Required', 'Please select your state and city.', 'error');
        return;
      }
    } else if (step === 3) {
      if (linkedin && !linkedin.toLowerCase().includes('linkedin.com')) {
        onShowToast('LinkedIn URL', 'LinkedIn profile URL must include linkedin.com.', 'error');
        return;
      }
    } else if (step === 4) {
      if (interestedIn.length === 0) {
        onShowToast('Select Interests', 'Please select at least one interest.', 'error');
        return;
      }
    } else if (step === 5) {
      if ((joinAs === 'Mentor' || joinAs === 'Volunteer') && contributeBy.length === 0) {
        onShowToast(
          'Contribution Area',
          'Please pick at least one way you would like to contribute.',
          'error'
        );
        return;
      }
    }

    setStep((s) => Math.min(6, s + 1));
  };

  const handleSubmitEnrollment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSubmitError('');

    if (!declAgeTrue || !declConduct || !declNeutral || !declPrivacy) {
      const msg = 'Please tick all four required declaration boxes before clicking Join SEA.';
      setSubmitError(msg);
      onShowToast('Declarations Required', msg, 'error');
      return;
    }

    try {
      const existingApps = getStoredApplications();
      const existingUsers = getStoredUsers();
      const usedAppNumbers = new Set(existingApps.map((a) => a.applicationNumber));
      const usedMemberIds = new Set([
        ...existingApps.map((a) => a.memberId),
        ...existingUsers.map((u) => u.memberId),
      ]);

      const cityCode = city.slice(0, 3).toUpperCase() || 'HYD';
      const stateCode = stateName === 'Telangana' ? 'TS' : stateName.slice(0, 2).toUpperCase();

      let applicationNumber = '';
      do {
        applicationNumber = `SEA-${Math.floor(1000 + Math.random() * 9000)}`;
      } while (usedAppNumbers.has(applicationNumber));

      let generatedMemberId = '';
      do {
        const seq = String(Math.floor(100000 + Math.random() * 899999)).padStart(6, '0');
        generatedMemberId = `SEA-${stateCode}-${cityCode}-${seq}`;
      } while (usedMemberIds.has(generatedMemberId));

      const application: MemberApplication = {
        id: `app-${Date.now()}`,
        applicationNumber,
        memberId: generatedMemberId,
        submittedAt: new Date().toISOString().split('T')[0],
        status: 'Pending',
        fullName: fullName.trim(),
        gender,
        dob,
        mobile,
        whatsappSame,
        whatsappNumber: whatsappSame ? mobile : whatsappNumber,
        email: email.trim(),
        profilePhoto: profilePhoto || undefined,
        state: stateName,
        city,
        area: area.trim() || undefined,
        pinCode: pinCode.trim() || undefined,
        currentStatus,
        sector,
        organisation: organisation.trim() || undefined,
        designation: designation.trim() || undefined,
        functionalArea,
        experience,
        skills,
        linkedin: linkedin.trim() || undefined,
        interestedIn,
        interestCircles,
        preferredLanguages,
        localConcernType: localConcernType || undefined,
        localConcernNote: localConcernNote.trim() || undefined,
        hearAbout,
        referredBy: referredBy.trim() || undefined,
        joinAs,
        contributeBy,
        availability: joinAs === 'Member' ? undefined : availability,
        jobAlertsOptIn: optJobAlerts,
        directoryOptIn: optDirectory,
      };

      saveApplication(application);

      const newUser: User = {
        id: `user-${Date.now()}`,
        memberId: generatedMemberId,
        name: fullName.trim(),
        email: email.trim(),
        phone: `+91 ${mobile}`,
        whatsapp: whatsappSame ? `+91 ${mobile}` : `+91 ${whatsappNumber}`,
        company: organisation.trim() || undefined,
        designation: designation.trim() || functionalArea,
        role: 'member',
        involveRole: joinAs,
        tier: 'standard',
        joinedDate: new Date().toISOString().split('T')[0],
        validUntil: 'Active Community Member',
        isVerified: true,
        avatar: profilePhoto || undefined,
        state: stateName,
        city,
        area: area.trim() || undefined,
        sector,
        functionalArea,
        experience,
        skills,
        interests: interestedIn,
        interestCircles,
        languages: preferredLanguages,
        directoryOptIn: optDirectory,
        volunteerHours: 0,
        applicationStatus: 'Pending',
      };

      saveUser(newUser);
      setCurrentUser(newUser);
      clearJoinDraft();
      onRefreshData();
      setSubmittedApp(application);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onShowToast('Welcome to SEA!', `Application ${application.applicationNumber} submitted.`, 'success');
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Unable to submit: ${err.message}`
          : 'Unable to submit enrollment. Please try without a large photo or refresh.';
      setSubmitError(msg);
      onShowToast('Submission Error', msg, 'error');
    }
  };

  const citiesForState = STATES_AND_CITIES[stateName] || ['Other City'];

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="13 • Join SEA"
        title="Join India’s IT & ITES community"
        subtitle="It takes about three minutes. Your details stay confidential and are never shared with your employer."
      />

      {/* Why join + Role cards */}
      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="text-xl font-extrabold text-[#0A224E]">Why join SEA</h2>
              <ul className="text-xs sm:text-sm text-slate-600 space-y-2">
                <li>&bull; <strong>A wider network</strong> &mdash; meet professionals across companies and roles.</li>
                <li>&bull; <strong>Opportunities</strong> &mdash; job openings and referrals shared by fellow members.</li>
                <li>&bull; <strong>Learning</strong> &mdash; online Tech Talks, learning paths and workshops.</li>
                <li>&bull; <strong>Mentorship</strong> &mdash; one-to-one guidance from experienced professionals.</li>
                <li>&bull; <strong>Wellbeing support</strong> &mdash; health camps, stress-management and money workshops.</li>
                <li>&bull; <strong>A chance to give back</strong> &mdash; college career sessions, awareness drives and service.</li>
                <li>&bull; <strong>Fun &amp; Recognition</strong> &mdash; sports leagues, digital member ID and volunteer certificates.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#0A224E]">How to join</h2>
              <ol className="text-xs sm:text-sm text-slate-600 space-y-2 list-decimal list-inside">
                <li>Fill in the form below &mdash; about three minutes.</li>
                <li>Verify your mobile number and email with a one-time code.</li>
                <li>Approval &mdash; our team reviews your application, usually within 48 hours.</li>
                <li>Welcome! Your digital member ID arrives by email and WhatsApp.</li>
              </ol>
              <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#0063C6] shrink-0 mt-0.5" />
                <span>
                  <strong>Your privacy:</strong> We never ask for Aadhaar, PAN, salary, caste,
                  religion or political affiliation. Your organisation name is optional and kept
                  strictly confidential.
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Representing a company, college, hospital or NGO?{' '}
                <button
                  onClick={() => onNavigate('partner')}
                  className="text-[#0063C6] font-bold hover:underline cursor-pointer"
                >
                  Partner with us instead &rarr;
                </button>
              </p>
            </div>
          </div>

          {/* EMBEDDED 6-STEP ENROLLMENT FORM OR CONFIRMATION */}
          {submittedApp ? (
            <div className="p-8 sm:p-10 rounded-3xl bg-[#F7F9FC] border-2 border-[#0063C6] text-center space-y-5 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-[#0063C6]/10 text-[#0063C6] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A224E]">
                Welcome to SEA, {submittedApp.fullName.split(' ')[0]}!
              </h2>
              <p className="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed">
                Your application number is{' '}
                <strong className="text-[#0063C6]">{submittedApp.applicationNumber}</strong>. Your
                digital member ID (<strong>{submittedApp.memberId}</strong>) will reach you within
                48 hours. Meanwhile, join your city&rsquo;s WhatsApp group and see what&rsquo;s
                coming up.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate('community')}
                  className="px-6 py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                >
                  Join {submittedApp.city} WhatsApp group
                </button>
                <button
                  onClick={() => onNavigate('events')}
                  className="px-6 py-3 rounded-full bg-white border border-[#0A224E]/25 text-[#0A224E] text-xs font-bold cursor-pointer"
                >
                  See upcoming events
                </button>
                <button
                  onClick={() => onNavigate('portal')}
                  className="px-6 py-3 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                >
                  Open Member Portal Preview
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              {/* Form Header & Stepper */}
              <div className="bg-[#0A224E] text-white p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold">
                      Join the Software Employees Association (SEA)
                    </h2>
                    <p className="text-xs text-slate-300 mt-1">
                      Step {step} of 6 &bull; {STEP_LABELS[step - 1]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer self-start"
                  >
                    <Save className="w-3.5 h-3.5 text-[#FF6600]" />
                    <span>Save and finish later</span>
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="grid grid-cols-6 gap-2">
                  {STEP_LABELS.map((label, idx) => {
                    const num = idx + 1;
                    const active = num <= step;
                    return (
                      <div key={label} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            active ? 'bg-[#FF6600]' : 'bg-white/20'
                          }`}
                        />
                        <p
                          className={`text-[10px] font-bold truncate hidden sm:block ${
                            num === step ? 'text-white' : 'text-slate-400'
                          }`}
                        >
                          {num}. {label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmitEnrollment} noValidate className="p-6 sm:p-8 space-y-6">
                {/* STEP 1 — PERSONAL DETAILS */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 1 &mdash; Personal details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Full name *
                        </label>
                        <input
                          type="text"
                          minLength={3}
                          maxLength={80}
                          placeholder="Letters and spaces (3–80 chars)"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Gender *
                        </label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Date of birth * (must be 18+)
                        </label>
                        <input
                          type="date"
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Profile photo (optional &bull; JPG/PNG max 2 MB for Member ID)
                        </label>
                        <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 text-xs text-slate-600 cursor-pointer hover:border-[#0063C6]">
                          <Upload className="w-4 h-4 text-[#0063C6]" />
                          <span>{profilePhoto ? 'Photo attached ✓' : 'Upload photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Mobile + OTP */}
                    <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Mobile number * (+91, 10 digits)
                          </label>
                          <input
                            type="tel"
                            placeholder="10-digit mobile number"
                            value={mobile}
                            onChange={(e) => {
                              setMobile(e.target.value);
                              setMobileVerified(false);
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm"
                          />
                        </div>
                        {!mobileVerified && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!/^\d{10}$/.test(mobile.replace(/\D/g, ''))) {
                                onShowToast('Enter Mobile', 'Enter a 10-digit mobile number first.', 'error');
                                return;
                              }
                              setMobileOtpSent(true);
                              setMobileOtp('123456');
                              onShowToast('Demo OTP Sent', 'Use 6-digit code 123456 to verify mobile.', 'info');
                            }}
                            className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                          >
                            Send Mobile OTP
                          </button>
                        )}
                      </div>

                      {mobileOtpSent && !mobileVerified && (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6-digit code"
                            value={mobileOtp}
                            onChange={(e) => setMobileOtp(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs w-44"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (mobileOtp.trim().length === 6) setMobileVerified(true);
                            }}
                            className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                          >
                            Verify Code
                          </button>
                        </div>
                      )}

                      {mobileVerified && (
                        <p className="text-xs font-bold text-[#0063C6] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Mobile verified (+91 {mobile})
                        </p>
                      )}

                      <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
                        <input
                          type="checkbox"
                          checked={whatsappSame}
                          onChange={(e) => setWhatsappSame(e.target.checked)}
                        />
                        <span>WhatsApp on same number?</span>
                      </label>

                      {!whatsappSame && (
                        <input
                          type="tel"
                          placeholder="WhatsApp 10-digit number"
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value)}
                          className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs"
                        />
                      )}
                    </div>

                    {/* Email + OTP */}
                    <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Email address *
                          </label>
                          <input
                            type="email"
                            placeholder="you@domain.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setEmailVerified(false);
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm"
                          />
                        </div>
                        {!emailVerified && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!email.includes('@')) {
                                onShowToast('Enter Email', 'Enter a valid email address first.', 'error');
                                return;
                              }
                              setEmailOtpSent(true);
                              setEmailOtp('654321');
                              onShowToast('Email OTP Sent', 'Use 6-digit code 654321 to verify email.', 'info');
                            }}
                            className="px-5 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
                          >
                            Send Email OTP
                          </button>
                        )}
                      </div>
                      {emailOtpSent && !emailVerified && (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6-digit code"
                            value={emailOtp}
                            onChange={(e) => setEmailOtp(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs w-44"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (emailOtp.trim().length === 6) setEmailVerified(true);
                            }}
                            className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer"
                          >
                            Verify Email
                          </button>
                        </div>
                      )}
                      {emailVerified && (
                        <p className="text-xs font-bold text-[#0063C6] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Email verified
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 2 — LOCATION */}
                {step === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 2 &mdash; Location
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          State *
                        </label>
                        <select
                          value={stateName}
                          onChange={(e) => {
                            const nextState = e.target.value;
                            setStateName(nextState);
                            setCity((STATES_AND_CITIES[nextState] || ['Other City'])[0]);
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          {Object.keys(STATES_AND_CITIES).map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          City / District *
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          {citiesForState.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Area / Locality (optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Gachibowli, HITEC City"
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          PIN code (optional, 6 digits)
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="500081"
                          value={pinCode}
                          onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3 — PROFESSIONAL DETAILS */}
                {step === 3 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 3 &mdash; Professional details
                    </h3>
                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-2">
                        Current status *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {['Employed', 'Between jobs', 'Freelancer', 'Entrepreneur', 'Career break'].map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setCurrentStatus(st)}
                              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                                currentStatus === st
                                  ? 'bg-[#0063C6] text-white border-[#0063C6]'
                                  : 'bg-white text-[#0A224E] border-slate-300'
                              }`}
                            >
                              {st}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Sector *
                        </label>
                        <select
                          value={sector}
                          onChange={(e) => setSector(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          {[
                            'IT Services',
                            'Product',
                            'ITES-BPO',
                            'KPO',
                            'GCC (Global Capability Centre)',
                            'Startup',
                            'Other',
                          ].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Organisation name{' '}
                          <span className="text-[#0063C6] font-normal">
                            (Optional &mdash; kept confidential)
                          </span>
                        </label>
                        <input
                          type="text"
                          placeholder="Optional — never shared with your employer"
                          value={organisation}
                          onChange={(e) => setOrganisation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Designation / Role (optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Senior Software Engineer"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Functional area *
                        </label>
                        <select
                          value={functionalArea}
                          onChange={(e) => setFunctionalArea(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          {[
                            'Development',
                            'Testing',
                            'Data & AI',
                            'Cloud & Infra',
                            'Cybersecurity',
                            'SAP-ERP',
                            'Support & Operations',
                            'HR',
                            'Sales',
                            'Other',
                          ].map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Total experience *
                        </label>
                        <select
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          {['0–2 years', '3–5 years', '6–10 years', '11–15 years', '15+ years'].map(
                            (ex) => (
                              <option key={ex} value={ex}>
                                {ex}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          LinkedIn profile (optional)
                        </label>
                        <input
                          type="url"
                          placeholder="https://linkedin.com/in/..."
                          value={linkedin}
                          onChange={(e) => setLinkedin(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    {/* Key skills tags */}
                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-1">
                        Key skills (up to 10 tags)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add skill (e.g. React, Python, SAP) & click +"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSkillTag();
                            }
                          }}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                        <button
                          type="button"
                          onClick={addSkillTag}
                          className="px-4 py-2 rounded-xl bg-[#0A224E] text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {skills.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-slate-200 text-xs font-bold text-[#0A224E]"
                          >
                            {s}
                            <button
                              type="button"
                              onClick={() => setSkills(skills.filter((k) => k !== s))}
                              className="cursor-pointer"
                            >
                              <X className="w-3 h-3 text-slate-400" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4 — INTERESTS */}
                {step === 4 && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 4 &mdash; Interests
                    </h3>

                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-2">
                        I&rsquo;m interested in * (pick at least 1)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {INTEREST_OPTIONS.map((opt) => (
                          <label
                            key={opt}
                            className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FC]/60 text-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={interestedIn.includes(opt)}
                              onChange={() => toggleItem(interestedIn, setInterestedIn, opt)}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-2">
                        Interest circles to join (optional)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {INTEREST_CIRCLES.map((c) => {
                          const selected = interestCircles.includes(c.name);
                          return (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => toggleItem(interestCircles, setInterestCircles, c.name)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                                selected
                                  ? 'bg-[#0063C6] text-white border-[#0063C6]'
                                  : 'bg-white text-[#0A224E] border-slate-300'
                              }`}
                            >
                              {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0A224E] mb-2">
                        Preferred language (optional)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {LANGUAGE_OPTIONS.map((l) => {
                          const selected = preferredLanguages.includes(l);
                          return (
                            <button
                              key={l}
                              type="button"
                              onClick={() =>
                                toggleItem(preferredLanguages, setPreferredLanguages, l)
                              }
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                                selected
                                  ? 'bg-[#0A224E] text-white border-[#0A224E]'
                                  : 'bg-white text-[#0A224E] border-slate-300'
                              }`}
                            >
                              {l}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          A local concern you&rsquo;d like SEA to look into (optional)
                        </label>
                        <select
                          value={localConcernType}
                          onChange={(e) => setLocalConcernType(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white mb-2"
                        >
                          <option value="">None / Skip</option>
                          <option value="Traffic & commute">Traffic &amp; commute</option>
                          <option value="Public transport">Public transport</option>
                          <option value="Safe travel at night">Safe travel at night</option>
                          <option value="Civic amenities">Civic amenities</option>
                          <option value="Public health">Public health</option>
                          <option value="Other">Other</option>
                        </select>
                        {localConcernType && (
                          <input
                            type="text"
                            placeholder="Short area note (used only to spot common concerns)"
                            value={localConcernNote}
                            onChange={(e) => setLocalConcernNote(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        )}
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            How did you hear about SEA?
                          </label>
                          <select
                            value={hearAbout}
                            onChange={(e) => setHearAbout(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                          >
                            {['Friend / Colleague', 'LinkedIn', 'WhatsApp', 'Event', 'News', 'Other'].map(
                              (h) => (
                                <option key={h} value={h}>
                                  {h}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Referred by (SEA Member ID, optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. SEA-TS-HYD-000123"
                            value={referredBy}
                            onChange={(e) => setReferredBy(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5 — HOW YOU'D LIKE TO BE INVOLVED */}
                {step === 5 && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 5 &mdash; How you&rsquo;d like to be involved
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        {
                          role: 'Member' as InvolveRole,
                          desc: 'Joins the community and takes part in activities.',
                        },
                        {
                          role: 'Mentor' as InvolveRole,
                          desc: 'Also guides other members or students with your experience.',
                        },
                        {
                          role: 'Volunteer' as InvolveRole,
                          desc: 'Also helps run events, campaigns and college sessions.',
                        },
                      ].map((card) => (
                        <button
                          key={card.role}
                          type="button"
                          onClick={() => setJoinAs(card.role)}
                          className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                            joinAs === card.role
                              ? 'border-[#0063C6] bg-[#F7F9FC]'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <p className="text-sm font-extrabold text-[#0A224E]">{card.role}</p>
                          <p className="text-xs text-slate-600 mt-1">{card.desc}</p>
                        </button>
                      ))}
                    </div>

                    {(joinAs === 'Mentor' || joinAs === 'Volunteer') && (
                      <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-[#0A224E] mb-2">
                            I can contribute by *
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {CONTRIBUTE_OPTIONS.map((c) => (
                              <label key={c} className="flex items-center gap-2 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={contributeBy.includes(c)}
                                  onChange={() => toggleItem(contributeBy, setContributeBy, c)}
                                />
                                <span>{c}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Availability
                          </label>
                          <select
                            value={availability}
                            onChange={(e) => setAvailability(e.target.value)}
                            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                          >
                            {[
                              'A few hours a month',
                              'Weekends',
                              'Weekday evenings',
                              'Occasionally',
                            ].map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 6 — DECLARATION & CONSENT */}
                {step === 6 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 6 &mdash; Declaration and consent
                    </h3>
                    <div className="space-y-3 text-xs text-slate-700">
                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={declAgeTrue}
                          onChange={(e) => setDeclAgeTrue(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I confirm that the information I have given is true and that I am 18 years
                          or older. <strong className="text-[#FF6600]">(required)</strong>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={declConduct}
                          onChange={(e) => setDeclConduct(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I agree to follow SEA&rsquo;s Code of Conduct.{' '}
                          <strong className="text-[#FF6600]">(required)</strong>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={declNeutral}
                          onChange={(e) => setDeclNeutral(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I understand that SEA is an independent community that works through
                          awareness, social initiatives and constructive dialogue.{' '}
                          <strong className="text-[#FF6600]">(required)</strong>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={declPrivacy}
                          onChange={(e) => setDeclPrivacy(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I consent to SEA processing my personal data for membership, communication
                          and activities, as described in the Privacy Policy. I can withdraw consent
                          at any time. <strong className="text-[#FF6600]">(required)</strong>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={optJobAlerts}
                          onChange={(e) => setOptJobAlerts(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          Send me job alerts, event updates and newsletters on WhatsApp / email.
                          (optional)
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={optDirectory}
                          onChange={(e) => setOptDirectory(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          List me in the members-only directory so other members can find me by skill
                          and city. (optional)
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Navigation Footer */}
                <div className="pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-[#0A224E] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 6 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="flex flex-col items-end gap-2">
                      {submitError && (
                        <p className="text-xs font-bold text-[#FF6600] bg-[#FFF7F0] border border-[#FF6600]/40 px-3 py-1.5 rounded-xl">
                          {submitError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-7 py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold shadow-md cursor-pointer"
                      >
                        <span>Join SEA</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
