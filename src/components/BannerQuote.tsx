import React from 'react';

export const BannerQuote: React.FC = () => {
  return (
    <section className="bg-slate-100/80 border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-lg sm:text-xl font-medium text-slate-700 leading-relaxed tracking-tight">
          &ldquo;A stronger software community starts with all of us. SEA brings people together to grow, find support, and shape a better working life.&rdquo;
        </p>
      </div>
    </section>
  );
};
