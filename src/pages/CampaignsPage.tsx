import React, { useState } from 'react';
import type { CampaignItem, User } from '../types';
import { saveCampaign } from '../services/storage';
import { HeartHandshake, CheckCircle, ArrowRight, X, ArrowLeft, Users, Filter, Search } from 'lucide-react';

interface CampaignsPageProps {
  campaigns: CampaignItem[];
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onRefreshCampaigns: () => void;
  onNavigateHome: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const CampaignsPage: React.FC<CampaignsPageProps> = ({
  campaigns,
  currentUser,
  onOpenAuth,
  onRefreshCampaigns,
  onNavigateHome,
  onShowToast,
}) => {
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignItem | null>(null);
  const [pledgeComment, setPledgeComment] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'victorious'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const hasSupported = (campaign: CampaignItem) => {
    if (!currentUser) return false;
    return campaign.supporters.includes(currentUser.id);
  };

  const handleOpenPledge = (campaign: CampaignItem) => {
    if (!currentUser) {
      onOpenAuth('register');
      onShowToast('Membership Required', 'Please register or sign in to support SEA campaigns and petitions.', 'info');
      return;
    }
    setSelectedCampaign(campaign);
    setPledgeComment('');
    setIsModalOpen(true);
  };

  const handleConfirmPledge = () => {
    if (!selectedCampaign || !currentUser) return;

    if (!selectedCampaign.supporters.includes(currentUser.id)) {
      selectedCampaign.supporters.push(currentUser.id);
      selectedCampaign.signaturesCount += 1;
      saveCampaign(selectedCampaign);
      onRefreshCampaigns();
    }

    setIsModalOpen(false);
    onShowToast(
      'Petition Signed!',
      `Thank you ${currentUser.name}! Your voice has been added to "${selectedCampaign.title}".`,
      'success'
    );
  };

  const filteredCampaigns = campaigns.filter((c) => {
    if (filter === 'active' && c.status !== 'active') return false;
    if (filter === 'victorious' && c.status !== 'victorious') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return c.title.toLowerCase().includes(q) ||
             c.summary.toLowerCase().includes(q) ||
             c.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 rounded-full">
            SEA Collective Action
          </span>
        </div>

        {/* Page Header */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl border border-slate-800">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Workplace Rights &bull; Labor Reforms &bull; Well-being
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              All SEA Campaigns &amp; Petitions
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              We mobilize collective representation to demand transparent severance standards, mandatory notice period protections, and mental health safeguards across Indian tech hubs.
            </p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'all' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Petitions
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'active' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('victorious')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'victorious' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Victories
            </button>
          </div>
        </div>

        {/* 3-COLUMN CAMPAIGN GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredCampaigns.map((camp) => {
            const progress = Math.min(100, Math.round((camp.signaturesCount / camp.goalCount) * 100));
            const supported = hasSupported(camp);

            return (
              <div
                key={camp.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                    <img
                      src={camp.imageUrl}
                      alt={camp.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20" />
                    <span className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-slate-900 backdrop-blur-md">
                      {camp.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {camp.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {camp.summary}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          {camp.signaturesCount.toLocaleString()} Signed
                        </span>
                        <span className="text-slate-500">
                          Goal: {camp.goalCount.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 text-right">
                        {progress}% of goal reached
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  {supported ? (
                    <div className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>You have signed this petition</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleOpenPledge(camp)}
                      className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm flex items-center justify-center gap-2 transition-all"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>Sign Petition &amp; Support</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SIGN PLEDGE MODAL */}
      {isModalOpen && selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Sign Campaign Petition
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {selectedCampaign.category}
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-2">
                  {selectedCampaign.title}
                </h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {selectedCampaign.content}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p className="font-bold text-slate-800">Signing as Verified Member:</p>
                <p className="text-slate-700">{currentUser?.name} &bull; {currentUser?.designation}</p>
                <p className="text-slate-500 font-mono text-[11px]">{currentUser?.memberId} &bull; {currentUser?.email}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Words of Solidarity / Comment (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="I stand with SEA for fair workplace standards and transparent appraisals..."
                  value={pledgeComment}
                  onChange={(e) => setPledgeComment(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleConfirmPledge}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Add My Official Signature</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
