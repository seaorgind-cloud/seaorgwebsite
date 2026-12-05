import React from 'react';
import type { RouteKey } from '../types';
import { ABOUT_VALUES, APPROACH_STATEMENT, FOCUS_AREAS } from '../data/seaContent';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface PageBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export const EditorialPageBanner: React.FC<PageBannerProps> = ({ eyebrow, title, subtitle }) => (
  <section className="bg-[#F7F9FC] border-b border-slate-200 py-14">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
      <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#0A224E]">
        <span className="w-2 h-2 rounded-full bg-[#FF6600]" />
        <span>{eyebrow}</span>
      </div>
      <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0A224E] tracking-tight">
        {title}
      </h1>
      <div className="w-16 h-1 bg-[#FF6600] rounded-full" />
      <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">{subtitle}</p>
    </div>
  </section>
);

export const AboutPage: React.FC<{ onNavigate: (route: RouteKey) => void }> = ({ onNavigate }) => {
  const missionPoints = [
    {
      num: '1',
      title: 'Connect',
      desc: 'Build a trusted, nationwide network of IT and ITES professionals.',
    },
    {
      num: '2',
      title: 'Grow',
      desc: 'Share job opportunities, knowledge and mentoring so every member can keep growing.',
    },
    {
      num: '3',
      title: 'Care',
      desc: 'Promote physical, mental and financial wellbeing across the community.',
    },
    {
      num: '4',
      title: 'Give back',
      desc: 'Run social initiatives and awareness programmes, especially for students and underserved communities.',
    },
    {
      num: '5',
      title: 'Engage constructively',
      desc: 'Share members’ common concerns with local governments and local bodies through respectful dialogue and practical suggestions.',
    },
  ];

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="About SEA"
        title="About SEA"
        subtitle="A community built by IT and ITES professionals, for IT and ITES professionals — and for the society we live in."
      />

      {/* Who we are + Vision */}
      <section className="py-14 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Who we are</h2>
            <p>
              The <strong className="text-[#0A224E]">Software Employees Association (SEA)</strong> is a
              community of people who work in India&rsquo;s information technology and IT-enabled
              services industry. Our members are developers, testers, analysts, architects, support
              engineers, designers, managers, HR and operations professionals &mdash; from start-ups,
              product companies, service firms, global capability centres and BPOs.
            </p>
            <p>
              We came together around a simple idea: millions of us work in the same industry and
              face many of the same challenges, yet we rarely have a common place to meet, share and
              help each other. SEA is that place. It is where members find opportunities, learn from
              one another, look after their wellbeing and channel their skills and energy into
              meaningful social initiatives.
            </p>
            <p className="font-semibold text-[#0063C6]">
              Membership is open to every IT and ITES professional in India.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F9FC] border-l-4 border-[#0063C6] border-y border-r border-slate-200 space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF6600]">
              Our Vision
            </span>
            <p className="text-xl sm:text-2xl font-extrabold text-[#0A224E]">
              A connected, skilled and healthy IT &amp; ITES community that grows together and gives
              back to society.
            </p>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="py-14 bg-[#F7F9FC] border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl font-extrabold text-[#0A224E]">Our mission</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missionPoints.map((m) => (
              <div
                key={m.num}
                className="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5"
              >
                <span className="w-7 h-7 rounded-full bg-[#0063C6] text-white text-xs font-black flex items-center justify-center shrink-0">
                  {m.num}
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0A224E]">{m.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values Table */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl font-extrabold text-[#0A224E]">Our values</h2>
          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-5 font-bold w-1/3">Value</th>
                  <th className="py-3.5 px-5 font-bold">What it means for us</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {ABOUT_VALUES.map((row) => (
                  <tr key={row.value} className="hover:bg-[#F7F9FC]">
                    <td className="py-4 px-5 font-extrabold text-[#0063C6]">{row.value}</td>
                    <td className="py-4 px-5 text-slate-700">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="py-14 bg-[#0A224E] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF6600]">
            How We Work
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold">Building bridges, not barriers</h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{APPROACH_STATEMENT}</p>
          <p className="text-sm text-slate-300 leading-relaxed">
            Our role is to create awareness, bring people together and contribute to society. Where
            many members share a common, everyday concern &mdash; such as commute, safety or civic
            amenities around their workplaces &mdash; we listen, gather the facts, and share
            practical suggestions with the relevant local department or local body, in a spirit of
            partnership.
          </p>
          <ul className="space-y-2 pt-1 text-sm font-semibold">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF6600]" />
              <span>We build bridges, not barriers.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF6600]" />
              <span>We focus on awareness and solutions, not disputes.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF6600]" />
              <span>We partner with government, industry and civil society for the common good.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-[#F7F9FC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0A224E]">Grow with us. Give back with us.</h2>
            <p className="text-sm text-slate-600 mt-1">
              Whether you want to connect, learn, mentor or volunteer, there is a place for you in
              SEA.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('join')}
              className="px-6 py-3 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <span>Join SEA</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('partner')}
              className="px-6 py-3 rounded-full bg-white border border-[#0A224E]/25 text-[#0A224E] text-xs font-bold cursor-pointer"
            >
              Partner with us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export const WhatWeDoPage: React.FC<{ onNavigate: (route: RouteKey) => void }> = ({
  onNavigate,
}) => {
  const extendedCopy: Record<string, string> = {
    community:
      'Work can be isolating, even in a team of hundreds. SEA’s community brings professionals together across companies and cities through interest circles, informal meet-ups, sports leagues, cultural celebrations and family events. It is where colleagues become friends, and where a quick question can lead to a lasting connection.',
    jobs: 'The best opportunities often come through people you know. Our members share openings in their own companies, offer referrals and help each other prepare for interviews. Every listing comes from the community, and SEA never charges for jobs or referrals.',
    learn:
      'Technology changes fast, and no one should have to keep up alone. SEA runs online Tech Talks by members and industry experts, curated learning paths, leadership and soft-skills sessions, and hackathons that put skills to work for a good cause. Members teach members, so knowledge keeps flowing through the community.',
    mentorship:
      'A good mentor can save years of trial and error. Our mentorship programme matches members with experienced professionals for structured, one-to-one guidance on career growth, role changes, leadership and entrepreneurship. Senior members find it just as rewarding to give back.',
    wellbeing:
      'Long hours, screen time and pressure take a toll. SEA organises health camps, fitness challenges, stress and burnout awareness sessions, and practical money-management workshops so that members can look after their bodies, minds and finances.',
    'social-impact':
      'Our skills can change lives beyond our offices. SEA members guide students in government, government-affiliated and rural colleges on IT careers, run awareness campaigns on issues like drug abuse and cyber safety, teach digital literacy, and take part in blood donation, plantation and clean-up drives.',
    'civic-connect':
      'When many members face the same everyday problem — a difficult commute, an unsafe stretch of road, a missing civic amenity near their workplace — SEA gathers the facts and shares practical suggestions with the relevant local department or local body. We do this through respectful dialogue and partnership, never confrontation.',
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="What We Do"
        title="What we do"
        subtitle="Seven focus areas, one purpose: a community that grows together and gives back."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <p className="text-base text-slate-600 leading-relaxed">
            Everything SEA does is run by members, for members and for society. Our work falls into
            seven focus areas. You can take part in one or all of them &mdash; as a participant, a
            mentor, a speaker or a volunteer.
          </p>

          <div className="space-y-4">
            {FOCUS_AREAS.map((area) => (
              <div
                key={area.id}
                className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-[#F7F9FC]/60 hover:bg-white hover:border-[#0063C6] transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-black text-[#FF6600]">{area.num}</span>
                    <h2 className="text-xl font-extrabold text-[#0A224E]">{area.title}</h2>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{extendedCopy[area.id]}</p>
                </div>
                <button
                  onClick={() => onNavigate(area.id)}
                  className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>{area.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#0A224E] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Find your place in SEA</h2>
          <p className="text-sm text-slate-300">
            Join as a member and choose the focus areas that matter to you. You can change your
            interests at any time.
          </p>
          <button
            onClick={() => onNavigate('join')}
            className="mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FF6600] hover:bg-[#e65c00] text-white text-xs font-bold cursor-pointer"
          >
            <span>Join SEA</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
};
