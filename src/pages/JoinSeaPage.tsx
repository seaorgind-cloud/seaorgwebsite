import React, { useState, useEffect } from 'react';
import type {
  InvolveRole,
  MemberApplication,
  RouteKey,
  User,
} from '../types';
import { STATES_AND_CITIES } from '../data/seaContent';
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
import { apiSendOtp, apiVerifyOtp } from '../services/api';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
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
  MessageCircle,
  Mail,
} from 'lucide-react';

interface JoinSeaPageProps {
  onNavigate: (route: RouteKey) => void;
  onRefreshData: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

const STEP_LABELS = [
  'About & Location',
  'Work & Role',
  'Interests',
  'Consent & Join',
];

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'USA / Canada (+1)' },
  { code: '+44', label: 'United Kingdom (+44)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: 'OTHER', label: 'Other Country' },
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
  'Sports & cultural activities',
  'Entrepreneurship',
];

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

  // Step 1 — Personal details & Location (merged Steps 1 & 2)
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('Prefer not to say');
  const [dob, setDob] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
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
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpErrorMsg, setOtpErrorMsg] = useState('');
  const [waPreviewHint, setWaPreviewHint] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [stateName, setStateName] = useState('Telangana');
  const [city, setCity] = useState('Hyderabad');
  const [workingLocation, setWorkingLocation] = useState('');
  const [livingLocation, setLivingLocation] = useState('');
  const [nativeLocation, setNativeLocation] = useState('');
  const [pinCode, setPinCode] = useState('');

  // Step 2 — Work & Involvement (merged Steps 3 & 5)
  const [currentStatus, setCurrentStatus] = useState('Employed');
  const [sector, setSector] = useState('IT Services');
  const [organisation, setOrganisation] = useState('');
  const [designation, setDesignation] = useState('');
  const [functionalArea, setFunctionalArea] = useState('Development');
  const [experience, setExperience] = useState('3–5 years');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [joinAs, setJoinAs] = useState<InvolveRole>('Member');
  const [contributeBy, setContributeBy] = useState<string[]>([]);
  const [availability, setAvailability] = useState('Weekends');

  // Step 3 — Interests (SEA-005 & SEA-006)
  const [interestedIn, setInterestedIn] = useState<string[]>(['Networking & community']);

  // Step 4 — Unified Declaration & Consent (SEA-008)
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [optJobAlerts, setOptJobAlerts] = useState(true);
  const [optDirectory, setOptDirectory] = useState(false);

  const isIndianMobile = countryCode === '+91';

  // Restore saved draft if present
  useEffect(() => {
    const draft = getJoinDraft();
    if (!draft) return;
    if (typeof draft.step === 'number') setStep(Math.min(4, Math.max(1, draft.step)));
    if (typeof draft.fullName === 'string') setFullName(draft.fullName);
    if (typeof draft.gender === 'string') setGender(draft.gender);
    if (typeof draft.dob === 'string') setDob(draft.dob);
    if (typeof draft.countryCode === 'string') setCountryCode(draft.countryCode);
    if (typeof draft.mobile === 'string') setMobile(draft.mobile);
    if (typeof draft.email === 'string') setEmail(draft.email);
    if (typeof draft.stateName === 'string') setStateName(draft.stateName);
    if (typeof draft.city === 'string') setCity(draft.city);
    if (typeof draft.workingLocation === 'string') setWorkingLocation(draft.workingLocation);
    if (typeof draft.livingLocation === 'string') setLivingLocation(draft.livingLocation);
    if (typeof draft.nativeLocation === 'string') setNativeLocation(draft.nativeLocation);
    if (typeof draft.sector === 'string') setSector(draft.sector);
    if (typeof draft.joinAs === 'string') setJoinAs(draft.joinAs as InvolveRole);
  }, []);

  const handleSaveDraft = () => {
    saveJoinDraft({
      step,
      fullName,
      gender,
      dob,
      countryCode,
      mobile,
      email,
      stateName,
      city,
      workingLocation,
      livingLocation,
      nativeLocation,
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

  const mobileDigits = mobile.replace(/\D/g, '');
  const whatsappDigits = (whatsappSame ? mobile : whatsappNumber).replace(/\D/g, '');
  const isValidEmailInput = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const areBasicDetailsComplete = Boolean(
    fullName.trim().length >= 3 &&
      gender &&
      isAge18Plus(dob) &&
      (isIndianMobile ? /^\d{10}$/.test(mobileDigits) : mobileDigits.length >= 6) &&
      (isIndianMobile ? whatsappSame || /^\d{10}$/.test(whatsappDigits) : true) &&
      isValidEmailInput &&
      (!isIndianMobile || (stateName && city))
  );
  const isStep1OtpVerified = isIndianMobile ? mobileVerified : emailVerified;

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
      if (isIndianMobile && !/^\d{10}$/.test(mobileDigits)) {
        onShowToast('Mobile Number', 'Please enter a valid 10-digit +91 mobile number.', 'error');
        return;
      }
      if (!isIndianMobile && mobileDigits.length < 6) {
        onShowToast('Mobile Number', 'Please enter a valid mobile / WhatsApp number.', 'error');
        return;
      }
      if (!isValidEmailInput) {
        onShowToast('Valid Email Required', 'Please enter a valid active email address.', 'error');
        return;
      }
      if (isIndianMobile && (!stateName || !city)) {
        onShowToast('Location Required', 'Please select your state and city.', 'error');
        return;
      }
      if (isIndianMobile && !mobileVerified) {
        onShowToast('Verify WhatsApp OTP', 'Please complete WhatsApp OTP verification before continuing.', 'error');
        return;
      }
      if (!isIndianMobile && !emailVerified) {
        onShowToast(
          'Verify Email OTP',
          'Please verify the Email OTP sent to your email address before continuing.',
          'error'
        );
        return;
      }
    } else if (step === 2) {
      if (linkedin && !linkedin.toLowerCase().includes('linkedin.com')) {
        onShowToast('LinkedIn URL', 'LinkedIn profile URL must include linkedin.com.', 'error');
        return;
      }
      if ((joinAs === 'Mentor' || joinAs === 'Volunteer') && contributeBy.length === 0) {
        onShowToast(
          'Contribution Area',
          'Please pick at least one way you would like to contribute.',
          'error'
        );
        return;
      }
    } else if (step === 3) {
      if (interestedIn.length === 0) {
        onShowToast('Select Interests', 'Please select at least one interest.', 'error');
        return;
      }
    }

    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitEnrollment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSubmitError('');

    if (!consentAgreed) {
      const msg = 'Please click "I agree" to accept the declarations and consent before joining SEA.';
      setSubmitError(msg);
      onShowToast('Consent Required', msg, 'error');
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

      const resolvedState = isIndianMobile ? stateName : 'International';
      const resolvedCity = isIndianMobile
        ? city
        : COUNTRY_CODES.find((c) => c.code === countryCode)?.label || 'International';
      const cityCode = isIndianMobile ? city.slice(0, 3).toUpperCase() || 'HYD' : 'INT';
      const stateCode = isIndianMobile
        ? stateName === 'Telangana'
          ? 'TS'
          : stateName.slice(0, 2).toUpperCase()
        : 'GL';

      let applicationNumber = '';
      do {
        applicationNumber = `SEA-${Math.floor(1000 + Math.random() * 9000)}`;
      } while (usedAppNumbers.has(applicationNumber));

      let generatedMemberId = '';
      do {
        const seq = String(Math.floor(100000 + Math.random() * 899999)).padStart(6, '0');
        generatedMemberId = `SEA-${stateCode}-${cityCode}-${seq}`;
      } while (usedMemberIds.has(generatedMemberId));

      const phonePrefix = countryCode === 'OTHER' ? '' : `${countryCode} `;
      const application: MemberApplication = {
        id: `app-${Date.now()}`,
        applicationNumber,
        memberId: generatedMemberId,
        submittedAt: new Date().toISOString().split('T')[0],
        status: 'Pending',
        fullName: fullName.trim(),
        gender,
        dob,
        countryCode,
        mobile: `${phonePrefix}${mobile.trim()}`,
        whatsappSame,
        whatsappNumber: whatsappSame ? `${phonePrefix}${mobile.trim()}` : `${phonePrefix}${whatsappNumber.trim()}`,
        email: email.trim(),
        profilePhoto: profilePhoto || undefined,
        state: resolvedState,
        city: resolvedCity,
        area: isIndianMobile ? workingLocation.trim() || livingLocation.trim() || undefined : undefined,
        workingLocation: isIndianMobile ? workingLocation.trim() || undefined : undefined,
        livingLocation: isIndianMobile ? livingLocation.trim() || undefined : undefined,
        nativeLocation: isIndianMobile ? nativeLocation.trim() || undefined : undefined,
        pinCode: isIndianMobile ? pinCode.trim() || undefined : undefined,
        currentStatus,
        sector,
        organisation: organisation.trim() || undefined,
        designation: designation.trim() || undefined,
        functionalArea,
        experience,
        skills,
        linkedin: linkedin.trim() || undefined,
        interestedIn,
        interestCircles: [],
        preferredLanguages: [],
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
        phone: `${phonePrefix}${mobile.trim()}`,
        whatsapp: whatsappSame ? `${phonePrefix}${mobile.trim()}` : `${phonePrefix}${whatsappNumber.trim()}`,
        company: organisation.trim() || undefined,
        designation: designation.trim() || functionalArea,
        role: 'member',
        involveRole: joinAs,
        tier: 'standard',
        joinedDate: new Date().toISOString().split('T')[0],
        validUntil: 'Active Community Member',
        isVerified: true,
        avatar: profilePhoto || undefined,
        state: resolvedState,
        city: resolvedCity,
        area: isIndianMobile ? workingLocation.trim() || livingLocation.trim() || undefined : undefined,
        sector,
        functionalArea,
        experience,
        skills,
        interests: interestedIn,
        interestCircles: [],
        languages: [],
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
                      Step {step} of 4 &bull; {STEP_LABELS[step - 1]}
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
                <div className="grid grid-cols-4 gap-2">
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
                {/* STEP 1 — PERSONAL DETAILS & LOCATION (Merged Steps 1 & 2) */}
                {step === 1 && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 1 &mdash; Personal details &amp; Location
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
                          Profile photo (optional &bull; JPG/PNG for Member ID)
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

                    {/* Country Code, Mobile / WhatsApp & Email */}
                    <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-4">
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Country Code *
                          </label>
                          <select
                            value={countryCode}
                            onChange={(e) => {
                              const next = e.target.value;
                              setCountryCode(next);
                              setMobileVerified(false);
                              setMobileOtpSent(false);
                              setEmailVerified(false);
                              setEmailOtpSent(false);
                              setMobileOtp('');
                              setEmailOtp('');
                              setOtpErrorMsg('');
                              setWaPreviewHint('');
                            }}
                            className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm"
                          >
                            {COUNTRY_CODES.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-8">
                          <label className="block text-xs font-bold text-[#0A224E] mb-1">
                            Mobile / WhatsApp number * {isIndianMobile ? '(10 digits)' : ''}
                          </label>
                          <input
                            type="tel"
                            placeholder={isIndianMobile ? '10-digit WhatsApp mobile' : 'Enter mobile number'}
                            value={mobile}
                            onChange={(e) => {
                              setMobile(e.target.value);
                              setMobileVerified(false);
                              setMobileOtpSent(false);
                              setOtpErrorMsg('');
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={whatsappSame}
                            onChange={(e) => {
                              setWhatsappSame(e.target.checked);
                              setMobileVerified(false);
                              setMobileOtpSent(false);
                            }}
                          />
                          <span>WhatsApp on same number?</span>
                        </label>
                        {isIndianMobile && (
                          <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full inline-flex items-center gap-1.5">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>No SMS will be sent for registration &mdash; OTP is delivered on WhatsApp only.</span>
                          </p>
                        )}
                      </div>

                      {!whatsappSame && (
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="tel"
                            placeholder="WhatsApp number"
                            value={whatsappNumber}
                            onChange={(e) => {
                              setWhatsappNumber(e.target.value);
                              setMobileVerified(false);
                              setMobileOtpSent(false);
                            }}
                            className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs"
                          />
                          {isIndianMobile && (
                            <span className="text-[11px] text-slate-600">
                              WhatsApp OTP will be delivered to this number only (no SMS).
                            </span>
                          )}
                        </div>
                      )}

                      {!isIndianMobile && (
                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#0A224E] flex items-center gap-2 font-bold">
                          <Mail className="w-4 h-4 text-[#0063C6] shrink-0" />
                          <span>
                            International number selected ({countryCode === 'OTHER' ? 'Other' : countryCode}) &mdash; your verification will be done via Email OTP please check your email for OTP.
                          </span>
                        </div>
                      )}

                      {/* Email address field */}
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          Email address * {!isIndianMobile && <span className="text-[#0063C6]">(Required for Email OTP verification)</span>}
                        </label>
                        <input
                          type="email"
                          placeholder="you@domain.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailVerified(false);
                            setEmailOtpSent(false);
                            setEmailOtp('');
                            setOtpErrorMsg('');
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm"
                        />
                        <ActiveEmailNotice />
                      </div>
                    </div>

                    {/* Location Details — visible ONLY when India (+91) is selected */}
                    {isIndianMobile && (
                      <div className="pt-4 border-t border-slate-200 space-y-4">
                        <h4 className="text-sm font-extrabold text-[#0A224E]">Location Details</h4>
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
                              Current Working Location
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Mind Space, Raidurg, Hyderabad"
                              value={workingLocation}
                              onChange={(e) => setWorkingLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                            />
                            <span className="text-[11px] text-slate-500 mt-0.5 block">
                              Tip: Mind Space, Raidurg, Hyderabad
                            </span>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0A224E] mb-1">
                              Living Location
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Kukatpally, Hyderabad"
                              value={livingLocation}
                              onChange={(e) => setLivingLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                            />
                            <span className="text-[11px] text-slate-500 mt-0.5 block">
                              Tip: Kukatpally, Hyderabad
                            </span>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0A224E] mb-1">
                              Native Location
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Village, District, State"
                              value={nativeLocation}
                              onChange={(e) => setNativeLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                            />
                            <span className="text-[11px] text-slate-500 mt-0.5 block">
                              Tip: Village, District, State
                            </span>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0A224E] mb-1">
                              PIN # of Native Location
                            </label>
                            <input
                              type="text"
                              maxLength={6}
                              placeholder="e.g. 500081"
                              value={pinCode}
                              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Bottom OTP Verification Box (Enabled only after Basic Details are complete) */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F9FC] border border-blue-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-extrabold text-[#0A224E]">
                            {isIndianMobile ? 'WhatsApp OTP Verification (+91)' : 'Email OTP Verification'}
                          </h4>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {!areBasicDetailsComplete
                              ? 'Enter your full name, valid DOB (18+), mobile number, email address, and required details above to enable OTP.'
                              : isIndianMobile
                                ? 'OTP will be delivered to your +91 WhatsApp number only (no SMS is sent).'
                                : 'Click Send Email OTP and enter the 6-digit code sent to your active email.'}
                          </p>
                        </div>

                        {isIndianMobile ? (
                          !mobileVerified && (
                            <button
                              type="button"
                              disabled={!areBasicDetailsComplete || otpSending}
                              onClick={async () => {
                                setOtpErrorMsg('');
                                setOtpSending(true);
                                const res = await apiSendOtp({
                                  channel: 'whatsapp',
                                  target: whatsappDigits,
                                  countryCode: '+91',
                                });
                                setOtpSending(false);
                                setMobileOtpSent(true);
                                if (res.delivered) {
                                  setWaPreviewHint('');
                                  setMobileOtp('');
                                  onShowToast(
                                    'WhatsApp OTP Sent',
                                    `OTP sent to WhatsApp +91 ${whatsappDigits}.`,
                                    'success'
                                  );
                                } else {
                                  const hint = res.previewCode || '';
                                  setWaPreviewHint(hint);
                                  onShowToast(
                                    'WhatsApp OTP Generated',
                                    hint
                                      ? `WhatsApp API pending — enter preview code ${hint} below.`
                                      : 'WhatsApp API unavailable.',
                                    'info'
                                  );
                                }
                              }}
                              className="px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed shrink-0"
                            >
                              {otpSending ? 'Sending...' : mobileOtpSent ? 'Resend WhatsApp OTP' : 'Send WhatsApp OTP'}
                            </button>
                          )
                        ) : (
                          !emailVerified && (
                            <button
                              type="button"
                              disabled={!areBasicDetailsComplete || otpSending}
                              onClick={async () => {
                                setOtpErrorMsg('');
                                setOtpSending(true);
                                const res = await apiSendOtp({
                                  channel: 'email',
                                  target: email.trim(),
                                  countryCode,
                                });
                                setOtpSending(false);
                                if (!res.ok) {
                                  const err = res.message || 'Could not send OTP to your email.';
                                  setOtpErrorMsg(err);
                                  onShowToast('Email OTP Error', err, 'error');
                                  return;
                                }
                                setEmailOtpSent(true);
                                setEmailOtp('');
                                onShowToast(
                                  'Email OTP Sent',
                                  res.message || `Please check ${email.trim()} for your 6-digit OTP.`,
                                  'success'
                                );
                              }}
                              className="px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed shrink-0"
                            >
                              {otpSending ? 'Sending...' : emailOtpSent ? 'Resend Email OTP' : 'Send Email OTP'}
                            </button>
                          )
                        )}
                      </div>

                      {otpErrorMsg && (
                        <p className="text-xs font-bold text-rose-600">{otpErrorMsg}</p>
                      )}

                      {isIndianMobile && mobileOtpSent && !mobileVerified && (
                        <div className="space-y-2 pt-1">
                          {waPreviewHint && (
                            <p className="text-[11px] font-semibold text-amber-700">
                              WhatsApp API token pending in GoDaddy config &mdash; preview code: <strong>{waPreviewHint}</strong>
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              maxLength={6}
                              placeholder="Enter 6-digit WhatsApp OTP"
                              value={mobileOtp}
                              onChange={(e) => setMobileOtp(e.target.value.replace(/\D/g, ''))}
                              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs w-52"
                            />
                            <button
                              type="button"
                              disabled={mobileOtp.trim().length !== 6 || otpVerifying}
                              onClick={async () => {
                                setOtpErrorMsg('');
                                setOtpVerifying(true);
                                const res = await apiVerifyOtp({
                                  channel: 'whatsapp',
                                  target: whatsappDigits,
                                  code: mobileOtp.trim(),
                                });
                                setOtpVerifying(false);
                                if (res.verified) {
                                  setMobileVerified(true);
                                  onShowToast('WhatsApp Verified', 'Your WhatsApp number is verified!', 'success');
                                } else {
                                  setOtpErrorMsg(res.error || 'Invalid OTP code.');
                                }
                              }}
                              className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              {otpVerifying ? 'Verifying...' : 'Verify WhatsApp OTP'}
                            </button>
                          </div>
                        </div>
                      )}

                      {!isIndianMobile && emailOtpSent && !emailVerified && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6-digit Email OTP"
                            value={emailOtp}
                            onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs w-52"
                          />
                          <button
                            type="button"
                            disabled={emailOtp.trim().length !== 6 || otpVerifying}
                            onClick={async () => {
                              setOtpErrorMsg('');
                              setOtpVerifying(true);
                              const res = await apiVerifyOtp({
                                channel: 'email',
                                target: email.trim(),
                                code: emailOtp.trim(),
                              });
                              setOtpVerifying(false);
                              if (res.verified) {
                                setEmailVerified(true);
                                onShowToast('Email Verified', 'Your active email is verified!', 'success');
                              } else {
                                const msg = res.error || 'Invalid or expired Email OTP. Please check your inbox.';
                                setOtpErrorMsg(msg);
                                onShowToast('Invalid OTP', msg, 'error');
                              }
                            }}
                            className="px-4 py-2 rounded-full bg-[#0A224E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {otpVerifying ? 'Verifying...' : 'Verify Email OTP'}
                          </button>
                        </div>
                      )}

                      {isIndianMobile && mobileVerified && (
                        <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> WhatsApp number verified (+91 {whatsappDigits}) &mdash; you can now click Continue.
                        </p>
                      )}

                      {!isIndianMobile && emailVerified && (
                        <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Email verified ({email.trim()}) &mdash; you can now click Continue.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 2 — WORK & INVOLVEMENT (Merged Steps 3 & 5) */}
                {step === 2 && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 2 &mdash; Professional details &amp; Involvement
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
                    {/* How you'd like to be involved — Dropdown (SEA-007) */}
                    <div className="pt-4 border-t border-slate-200 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0A224E] mb-1">
                          How you&rsquo;d like to be involved *
                        </label>
                        <select
                          value={joinAs}
                          onChange={(e) => setJoinAs(e.target.value as InvolveRole)}
                          className="w-full sm:w-96 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-semibold text-[#0A224E]"
                        >
                          <option value="Member">Member — Join the community &amp; attend activities</option>
                          <option value="Mentor">Mentor — Guide members or students with your experience</option>
                          <option value="Volunteer">Volunteer — Help run events, campaigns &amp; college sessions</option>
                        </select>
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
                  </div>
                )}

                {/* STEP 3 — INTERESTS (Multi-selection Frame, SEA-005 & SEA-006) */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold text-[#0A224E]">
                        Step 3 &mdash; Interests
                      </h3>
                      <span className="text-xs font-bold text-[#0063C6] bg-[#0063C6]/10 px-3 py-1 rounded-full">
                        {interestedIn.length} selected
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#0063C6]/25 bg-[#F7F9FC] space-y-3">
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0A224E]">
                        I&rsquo;m interested in * (multi-selection frame &mdash; pick 1 or more)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                        {INTEREST_OPTIONS.map((opt) => {
                          const isSelected = interestedIn.includes(opt);
                          return (
                            <label
                              key={opt}
                              className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-[#0063C6] text-white border-[#0063C6] shadow-xs'
                                  : 'bg-white text-[#0A224E] border-slate-200 hover:border-[#0063C6]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleItem(interestedIn, setInterestedIn, opt)}
                                className="accent-[#FF6600]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4 — DECLARATION & CONSENT (Single Unified Consent Page, SEA-008) */}
                {step === 4 && (
                  <div className="space-y-5">
                    <h3 className="text-lg font-extrabold text-[#0A224E]">
                      Step 4 &mdash; Declaration and consent
                    </h3>

                    <div className="p-5 sm:p-6 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0063C6]">
                        SEA Membership Terms &amp; Declarations
                      </p>
                      <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed list-disc list-inside">
                        <li>
                          I confirm that all information provided in this form is true and accurate, and that I am <strong>18 years or older</strong>.
                        </li>
                        <li>
                          I agree to abide by <strong>SEA&rsquo;s Code of Conduct</strong> and treat all fellow members respectfully.
                        </li>
                        <li>
                          I understand that SEA is an independent community working through awareness, social initiatives, and constructive dialogue.
                        </li>
                        <li>
                          I consent to SEA processing my personal data for membership, communication, and community activities in accordance with the Privacy Policy (with the right to withdraw consent anytime).
                        </li>
                      </ul>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setConsentAgreed((prev) => !prev)}
                          className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-extrabold border-2 transition-all cursor-pointer ${
                            consentAgreed
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                              : 'bg-white border-[#0063C6] text-[#0063C6] hover:bg-[#0063C6]/5'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{consentAgreed ? 'I agree ✓' : 'I agree'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-slate-700">
                      <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={optJobAlerts}
                          onChange={(e) => setOptJobAlerts(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          Send me job alerts, event updates and newsletters on WhatsApp / email. (optional)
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
                          List me in the members-only directory so other members can find me by skill and city. (optional)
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

                  {step < 4 ? (
                    <button
                      type="button"
                      disabled={step === 1 && (!areBasicDetailsComplete || !isStep1OtpVerified)}
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed"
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
