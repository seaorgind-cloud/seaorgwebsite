import React, { useState } from 'react';
import { CampaignItem, User } from '../types';
import { saveCampaign } from '../services/storage';
import { Users, CheckCircle, HeartHandshake, ArrowRight, X, Sparkles } from 'lucide-react';

interface CampaignsSectionProps {
  campaigns: CampaignItem[];
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onRefreshCampaigns: () => void;
  onViewAll?: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'error') => void;
}

export const CampaignsSection: React.FC<CampaignsSectionProps> = ({
  campaigns,
  currentUser,
  onOpenAuth,
  onRefreshCampaigns,
  onViewAll,
  onShowToast,
}) => {
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignItem | null>(null);
  const [pledgeComment, setPledgeComment] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  return (
    <section id="campaigns" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              Our Campaigns
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              A shared voice. Meaningful action.
            </h2>
            <p className="text-slate-500 text-sm mt-1 max-w-xl">
              Stronger when we stand together. Explore SEA campaigns and find ways to participate in causes that matter to our community.
            </p>
          </div>

          {onViewAll && (
            <button
              onClick={onViewAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors shadow-xs self-start md:self-auto"
            >
              <span>View All Campaigns ({campaigns.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Campaign Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {campaigns.map((camp) => {
            const progress = Math.min(100, Math.round((camp.signaturesCount / camp.goalCount) * 100));
            const supported = hasSupported(camp);

            return (
              <div
                key={camp.id}
                className="bg-slate-50/60 rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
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

                  <div className="p-6 md:p-7 space-y-4">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {camp.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {camp.summary}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          {camp.signaturesCount.toLocaleString()} Signed
                        </span>
                        <span className="text-slate-500">
                          Goal: {camp.goalCount.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 text-right">
                        {progress}% of goal reached
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 md:p-7 pt-0">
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
    </section>
  );
};
