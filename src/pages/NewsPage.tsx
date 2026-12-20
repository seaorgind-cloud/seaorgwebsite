import React, { useState } from 'react';
import type { NewsItem } from '../types';
import { BLOG_STARTER_IDEAS, DOWNLOADABLE_GUIDES } from '../data/seaContent';
import { saveFormSubmission, saveNewsletterSubscriber } from '../services/storage';
import { ActiveEmailNotice } from '../components/ActiveEmailNotice';
import { EditorialPageBanner } from './AboutAndWhatWeDoPages';
import {
  FileDown,
  Mail,
  PenLine,
  X,
  Newspaper,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

interface NewsPageProps {
  news: NewsItem[];
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

const NEWS_CATEGORIES = [
  'All',
  'Community',
  'Careers',
  'Technology',
  'Wellbeing',
  'Social Impact',
  'Announcements',
];

export const NewsPage: React.FC<NewsPageProps> = ({ news, onShowToast }) => {
  const [category, setCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [writeModal, setWriteModal] = useState(false);
  const [pitchTitle, setPitchTitle] = useState('');
  const [pitchBody, setPitchBody] = useState('');

  // The SEA Monthly Newsletter
  const [nlEmail, setNlEmail] = useState('');
  const [nlName, setNlName] = useState('');
  const [nlWhatsapp, setNlWhatsapp] = useState(false);
  const [nlDone, setNlDone] = useState(false);

  const visibleNews = news.filter(
    (n) => category === 'All' || n.category.toLowerCase() === category.toLowerCase()
  );

  const handleDownloadGuide = (guideTitle: string, summary: string) => {
    const content = `SOFTWARE EMPLOYEES ASSOCIATION (SEA)\n${guideTitle}\n\n${summary}\n\nPublished for IT & ITES community awareness.\nVisit https://seaorg.in`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${guideTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Guide Downloaded', `"${guideTitle}" downloaded.`, 'success');
  };

  return (
    <div className="bg-white">
      <EditorialPageBanner
        eyebrow="12 • News & Resources"
        title="News & Resources"
        subtitle="Stories from our community, practical guides and the latest from SEA."
      />

      <section className="py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {NEWS_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                  category === c
                    ? 'bg-[#0063C6] text-white border-[#0063C6]'
                    : 'bg-white text-[#0A224E] border-slate-200 hover:border-[#0063C6]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Latest Articles Grid */}
          {visibleNews.length === 0 ? (
            <div className="p-10 rounded-3xl border border-slate-200 bg-[#F7F9FC] text-center space-y-3">
              <h3 className="text-lg font-extrabold text-[#0A224E]">
                No news articles published yet.
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Community updates and stories published in the Admin Console will appear here.
              </p>
              <button
                onClick={() => setWriteModal(true)}
                className="px-6 py-2.5 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
              >
                Write for us
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleNews.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedArticle(item)}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer"
              >
                <div>
                  <div className="bg-slate-100 relative overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full max-h-56 object-contain mx-auto bg-slate-100"
                    />
                    {item.imageUrls && item.imageUrls.length > 1 && (
                      <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-[#0A224E]/85 text-white text-[10px] font-bold">
                        +{item.imageUrls.length - 1} more photo{item.imageUrls.length > 2 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[#FF6600] uppercase">{item.category}</span>
                      <span className="text-slate-400">{item.date}</span>
                    </div>
                    <h2 className="text-base font-extrabold text-[#0A224E] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 text-xs font-bold text-[#0063C6]">Read article &rarr;</div>
              </article>
            ))}
          </div>
          )}

          {/* Member Blog & Write For Us */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#F7F9FC] border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center gap-2 text-[#0063C6]">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-xl font-extrabold text-[#0A224E]">
                  Community Blog &mdash; Written by members, for members
                </h2>
              </div>
              <p className="text-xs text-slate-600">
                Share what you know, what you&rsquo;ve learned and what you&rsquo;ve seen.
                Contribute an article on topics like:
              </p>
              <div className="flex flex-wrap gap-2">
                {BLOG_STARTER_IDEAS.map((idea) => (
                  <span
                    key={idea}
                    className="text-[11px] px-3 py-1 rounded-full bg-white border border-slate-200 text-[#0A224E] font-medium"
                  >
                    {idea}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                onClick={() => setWriteModal(true)}
                className="px-6 py-3 rounded-full bg-[#0A224E] hover:bg-[#0063C6] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <PenLine className="w-4 h-4" />
                <span>Write for us</span>
              </button>
            </div>
          </div>

          {/* Guides to Download + The SEA Monthly Newsletter */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Guides Table */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-2xl font-extrabold text-[#0A224E]">Guides to download</h2>
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0A224E] text-white text-xs uppercase tracking-wider">
                      <th className="py-3 px-4">Guide</th>
                      <th className="py-3 px-4">Format</th>
                      <th className="py-3 px-4 text-right">Download</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {DOWNLOADABLE_GUIDES.map((g) => (
                      <tr key={g.id} className="hover:bg-[#F7F9FC]">
                        <td className="py-3.5 px-4 font-bold text-[#0A224E]">{g.title}</td>
                        <td className="py-3.5 px-4 text-[#FF6600] font-extrabold">{g.format}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDownloadGuide(g.title, g.summary)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0063C6] text-white font-bold cursor-pointer"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                            <span>Get Guide</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-6 sm:p-7 rounded-3xl bg-[#0A224E] text-white space-y-4">
                <div className="flex items-center gap-2 text-[#FF6600] text-xs font-extrabold uppercase tracking-wider">
                  <Mail className="w-4 h-4" />
                  <span>Newsletter</span>
                </div>
                <h3 className="text-xl font-extrabold">The SEA Monthly</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  One email a month with upcoming events, new opportunities, a wellbeing tip and
                  stories from our initiatives. No spam, unsubscribe anytime.
                </p>

                {nlDone ? (
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/20 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6600]" />
                    <span>Subscribed to The SEA Monthly!</span>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveNewsletterSubscriber({
                        email: nlEmail.trim(),
                        name: nlName.trim() || undefined,
                        whatsapp: nlWhatsapp,
                      });
                      setNlDone(true);
                      onShowToast('Subscribed', 'You are subscribed to The SEA Monthly.', 'success');
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <input
                        type="email"
                        required
                        placeholder="Email *"
                        value={nlEmail}
                        onChange={(e) => setNlEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white text-[#0A224E] text-xs"
                      />
                      <ActiveEmailNotice dark />
                    </div>
                    <input
                      type="text"
                      placeholder="Name (optional)"
                      value={nlName}
                      onChange={(e) => setNlName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white text-[#0A224E] text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-200">
                      <input
                        type="checkbox"
                        checked={nlWhatsapp}
                        onChange={(e) => setNlWhatsapp(e.target.checked)}
                      />
                      <span>Also send on WhatsApp</span>
                    </label>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-full bg-[#0063C6] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-1.5 text-xs">
                <p className="font-extrabold text-[#0A224E] flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4 text-[#0063C6]" />
                  <span>In the media &amp; press enquiries</span>
                </p>
                <p className="text-slate-600">
                  For press enquiries, interviews or information about SEA initiatives, write to{' '}
                  <strong>seaorgind@gmail.com</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/65 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative space-y-4 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedArticle(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0A224E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-extrabold uppercase text-[#FF6600]">
              {selectedArticle.category} &bull; {selectedArticle.date}
            </span>
            <h3 className="text-2xl font-extrabold text-[#0A224E]">{selectedArticle.title}</h3>
            <p className="text-xs text-slate-500">
              By {selectedArticle.author} &bull; {selectedArticle.readTime}
            </p>
            <div className="space-y-3">
              {(selectedArticle.imageUrls && selectedArticle.imageUrls.length > 0
                ? selectedArticle.imageUrls
                : [selectedArticle.imageUrl]
              ).map((photo, idx) => (
                <img
                  key={`${idx}-${photo.slice(0, 24)}`}
                  src={photo}
                  alt={`${selectedArticle.title} photo ${idx + 1}`}
                  className="w-full max-h-96 object-contain rounded-2xl bg-slate-100 border border-slate-200"
                />
              ))}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </p>
          </div>
        </div>
      )}

      {/* Write For Us Modal */}
      {writeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A224E]/60 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveFormSubmission('blog_pitch', { pitchTitle, pitchBody });
              setWriteModal(false);
              setPitchTitle('');
              setPitchBody('');
              onShowToast(
                'Article Draft Submitted',
                'Thank you! Our community editorial volunteers will review your story.',
                'success'
              );
            }}
            className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0A224E]">Write for SEA News &amp; Blog</h3>
              <button type="button" onClick={() => setWriteModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Headline / Article Topic *"
              value={pitchTitle}
              onChange={(e) => setPitchTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
            <textarea
              rows={4}
              required
              placeholder="Outline or draft story..."
              value={pitchBody}
              onChange={(e) => setPitchBody(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#0063C6] text-white text-xs font-bold cursor-pointer"
            >
              Submit Article Pitch
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
