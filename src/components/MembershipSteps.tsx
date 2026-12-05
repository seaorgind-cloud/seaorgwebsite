import React from 'react';
import { CreditCard, Mail, KeyRound, ShieldCheck, IdCard } from 'lucide-react';

export const MembershipSteps: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Choose a plan',
      desc: 'Select Standard (₹200) or Premium (₹1000) annual membership.',
      icon: CreditCard,
    },
    {
      num: '02',
      title: 'Register by email',
      desc: 'Enter your email & professional details to begin registration.',
      icon: Mail,
    },
    {
      num: '03',
      title: 'Verify your OTP',
      desc: 'Enter the one-time password sent securely to your email address.',
      icon: KeyRound,
    },
    {
      num: '04',
      title: 'Complete payment',
      desc: 'Pay the annual fee for your selected plan via UPI / Card.',
      icon: ShieldCheck,
    },
    {
      num: '05',
      title: 'Get your member ID',
      desc: 'Receive your official digital membership ID and card after payment.',
      icon: IdCard,
    },
  ];

  return (
    <section className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
            How Sign-up to Membership Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Your membership in five simple steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/30 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                      {step.num}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 group-hover:text-blue-600 group-hover:border-blue-200 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
