import React, { useState } from 'react';
import { NewsItem } from '../types';
import { Newspaper, Calendar, Clock, ArrowRight, X, Share2, BookOpen } from 'lucide-react';

interface NewsSectionProps {
  news: NewsItem[];
  onViewAll?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const NewsSection: React.FC<NewsSectionProps> = ({ news, onViewAll, onShowToast }) => {
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  const handleShare = (item: NewsItem) => {
    if (navigator.share) {
      navigator.share({
        title: item.title,
        text: item.summary,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`${item.title} - ${window.location.href}`);
      onShowToast('Link Copied', 'Article link copied to clipboard.', 'info');
    }
  };

  return (
    <section id="news" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              Shaping Our Perspective
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              News, updates &amp; fresh perspectives.
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Follow what is happening across membership, events, and community campaigns.
            </p>
          </div>

          {onViewAll && (
            <button
              onClick={onViewAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors shadow-xs self-start md:self-auto"
            >
              <span>View All News ({news.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* News Grid (matching the 3 cards in user sample) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {news.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20" />
                  <span className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-slate-900 backdrop-blur-md">
                    {item.category}
                  </span>
                </div>

                <div className="p-6 md:p-7 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" />
                    <span>{item.date}</span>
                    <span>&bull;</span>
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.readTime}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="p-6 md:p-7 pt-0 flex items-center justify-between border-t border-slate-100">
                <button
                  onClick={() => setSelectedArticle(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800"
                >
                  <span>Read full article</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => handleShare(item)}
                  title="Share article"
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ARTICLE READER MODAL */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="relative h-64 w-full bg-slate-950">
              <img
                src={selectedArticle.imageUrl}
                alt={selectedArticle.title}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <button
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-blue-600 text-white inline-block">
                  {selectedArticle.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {selectedArticle.title}
                </h3>
                <p className="text-xs text-slate-300 flex items-center gap-2">
                  <span>By {selectedArticle.author}</span>
                  <span>&bull;</span>
                  <span>{selectedArticle.date}</span>
                </p>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-4 max-h-[50vh] overflow-y-auto text-sm text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-900 text-base leading-snug">
                {selectedArticle.summary}
              </p>
              <p>{selectedArticle.content}</p>
              <p className="text-xs text-slate-500 pt-4 border-t border-slate-100">
                Official statement from the Software Employees Association (SEA). For press inquiries or legal representation, contact seaorgind@gmail.com.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleShare(selectedArticle)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600"
              >
                <Share2 className="w-4 h-4" /> Share Article
              </button>
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-5 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
