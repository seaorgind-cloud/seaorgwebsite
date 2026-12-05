import React from 'react';
import {
  Shield,
  Users,
  GraduationCap,
  Sparkles,
  Scale,
  HeartHandshake,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const Pillars: React.FC = () => {
  const objectives = [
    {
      num: '01',
      title: 'Protecting Rights and Interests',
      desc: 'Safeguarding the rights and interests of software employees, ensuring fair treatment, non-discrimination, and respectful workplace practices across all tech enterprises.',
      icon: Shield,
      accent: 'border-blue-200 bg-blue-50/70 hover:bg-blue-50 text-blue-700',
      badge: 'bg-blue-100 text-blue-800',
    },
    {
      num: '02',
      title: 'Networking and Community Building',
      desc: 'Establishing a robust platform for software professionals to connect, collaborate, exchange ideas, share career leads, and eliminate corporate isolation.',
      icon: Users,
      accent: 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-700',
      badge: 'bg-emerald-100 text-emerald-800',
    },
    {
      num: '03',
      title: 'Professional Development',
      desc: 'Organizing executive masterclasses, AI upskilling workshops, and specialized training programs aimed at continuous skill enhancement and career longevity.',
      icon: GraduationCap,
      accent: 'border-purple-200 bg-purple-50/70 hover:bg-purple-50 text-purple-700',
      badge: 'bg-purple-100 text-purple-800',
    },
    {
      num: '04',
      title: 'Promoting Best Practices',
      desc: 'Raising awareness of IT industry best practices that enhance technical efficiency, work-life balance, mental wellness, and overall developer health.',
      icon: Sparkles,
      accent: 'border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-amber-700',
      badge: 'bg-amber-100 text-amber-800',
    },
    {
      num: '05',
      title: 'Advocacy for Fair Labor Practices',
      desc: 'Advocating for fair labor practices, awareness of statutory labor rights under Indian law, standard severance frameworks, and reasonable working hours.',
      icon: Scale,
      accent: 'border-rose-200 bg-rose-50/70 hover:bg-rose-50 text-rose-700',
      badge: 'bg-rose-100 text-rose-800',
    },
    {
      num: '06',
      title: 'Dispute Resolution & Grievance Support',
      desc: 'Offering guidance, mediation, and legal support to resolve workplace conflicts, sudden terminations, and contract grievances, fostering a harmonious workplace.',
      icon: HeartHandshake,
      accent: 'border-cyan-200 bg-cyan-50/70 hover:bg-cyan-50 text-cyan-700',
      badge: 'bg-cyan-100 text-cyan-800',
    },
  ];

  return (
    <section id="about" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header & Official Association Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block">
              Official Association Charter &bull; seaorg.in
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              About Software Employees Association
            </h2>
            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
              Representing, supporting, and advocating for the interests of IT professionals across India.
            </p>
          </div>

          <div className="lg:col-span-7 bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-4">
            <p className="text-slate-600 text-sm leading-relaxed">
              The <strong>Software Employees Association (SEA)</strong> is dedicated to representing, supporting, and advocating for the interests of IT professionals across India. Our primary objective is to ensure that Software Employees thrive in an environment that promotes professional growth, fair working conditions, knowledge-sharing, and skill enhancement.
            </p>
            <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-sm">
              <span className="text-[10px] uppercase font-black tracking-widest text-blue-200 block mb-1">
                Our Core Mission
              </span>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                &ldquo;To protect and empower Software Employees, fostering a community where professionals can collaborate, learn, and excel. We strive to be the voice of Software Employees, advocating for their rights and working towards a better workplace environment in the IT industry.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* The 6 Core Objectives Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block">
                Official Charter Framework
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Our 6 Core Objectives
              </h3>
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              Guiding every initiative, legal consultation, tech masterclass, and policy representation undertaken by the association.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {objectives.map((obj) => {
              const IconComponent = obj.icon;
              return (
                <div
                  key={obj.num}
                  className={`rounded-3xl p-7 border transition-all duration-300 hover:shadow-xl flex flex-col justify-between group ${obj.accent}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${obj.badge}`}>
                        {obj.num}
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-white/90 shadow-xs flex items-center justify-center text-slate-900 group-hover:scale-110 transition-transform">
                        <IconComponent className="w-5 h-5 text-current" />
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {obj.title}
                    </h4>

                    <p className="text-slate-600 text-xs leading-relaxed">
                      {obj.desc}
                    </p>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-200/60 flex items-center text-[11px] font-bold text-slate-700">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> SEA Charter Enforced
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Association Operating Hubs & Helpline Bar */}
        <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            
            {/* Hub 1: Hyderabad */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400" /> Hyderabad Hub
              </span>
              <h5 className="text-base font-bold text-white">Cyberabad &amp; HITEC City</h5>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <a href="tel:+917989389999" className="hover:text-white font-mono font-semibold">+91 79893 89999</a>
              </p>
            </div>

            {/* Hub 2: Bengaluru */}
            <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
              <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400" /> Bengaluru Hub
              </span>
              <h5 className="text-base font-bold text-white">Silicon Plateau &amp; Electronic City</h5>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <a href="tel:+918040008920" className="hover:text-white font-mono font-semibold">+91 80 4000 8920</a>
              </p>
            </div>

            {/* Central Helpline & Email */}
            <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" /> Official Secretariat
              </span>
              <h5 className="text-base font-bold text-white">seaorgind@gmail.com</h5>
              <p className="text-xs text-slate-400">
                Community Helpline: <span className="font-mono text-slate-300">+91 79893 89999</span>
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
