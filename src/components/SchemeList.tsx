import React, { useState } from 'react';
import { Scheme, SupportedLanguage, UserProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { speakText } from '../utils/speech';
import { 
  Volume2, 
  CheckCircle2, 
  MessageSquare, 
  ArrowRight,
  FileText
} from 'lucide-react';

interface SchemeListProps {
  schemes: Scheme[];
  language: SupportedLanguage;
  userProfile: UserProfile;
  onSelectSchemeGuide: (scheme: Scheme) => void;
  onSelectSchemeDocs: (scheme: Scheme) => void;
  onRestartWizard: () => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'agriculture': return '🌾';
    case 'housing': return '🏠';
    case 'employment': return '🛠️';
    case 'health': return '🏥';
    case 'women_child': return '👩';
    case 'pension': return '👵';
    case 'business': return '🏪';
    default: return '📜';
  }
};

export const SchemeList: React.FC<SchemeListProps> = ({
  schemes,
  language,
  userProfile,
  onSelectSchemeGuide,
  onSelectSchemeDocs,
  onRestartWizard,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [shareLoadingId, setShareLoadingId] = useState<string | null>(null);
  const [shareSuccessMessage, setShareSuccessMessage] = useState<string>('');

  const categories = [
    { id: 'all', label: t.filterAll, icon: '🌟' },
    { id: 'agriculture', label: t.filterFarming, icon: '🌾' },
    { id: 'housing', label: t.filterHousing, icon: '🏠' },
    { id: 'employment', label: t.filterWork, icon: '🛠️' },
    { id: 'health', label: t.filterHealth, icon: '🏥' },
    { id: 'women_child', label: t.filterWomen, icon: '👩' },
    { id: 'pension', label: t.filterPension, icon: '👵' },
    { id: 'business', label: t.filterBusiness, icon: '🏪' },
  ];

  const filteredSchemes = schemes.filter((s) => {
    if (selectedCategory === 'all') return true;
    return s.category === selectedCategory;
  });

  const readSchemeCard = (scheme: Scheme) => {
    const title = scheme.title[language] || scheme.title.en;
    const desc = scheme.tagline[language] || scheme.tagline.en;
    const benefit = scheme.benefitSummary[language] || scheme.benefitSummary.en;
    const textToRead = `${title}. ${desc}. ${t.benefitLabel} ${benefit}.`;
    speakText(textToRead, language);
  };

  const handleShareToWhatsApp = async (scheme: Scheme) => {
    setShareLoadingId(scheme.id);
    try {
      const response = await fetch('/api/sms/generate-share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemeId: scheme.id,
          language,
          channel: 'whatsapp',
        }),
      });
      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank');
        setShareSuccessMessage(`Opening WhatsApp with details for ${scheme.title[language] || scheme.title.en}...`);
        setTimeout(() => setShareSuccessMessage(''), 5000);
      }
    } catch (err) {
      console.error('Share error', err);
    } finally {
      setShareLoadingId(null);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Top Banner with Profile Summary & Restart option */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#D8F3DC] text-[#1B4332] font-black text-sm px-3 py-1 rounded-full border border-[#2D6A4F]/30">
              {filteredSchemes.length} Schemes Available
            </span>
            <span className="text-xs font-bold text-[#52796F]">
              Profile: {userProfile.occupation.toUpperCase()} • {userProfile.landOwnership.toUpperCase()} LAND
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
            {t.eligibleSchemesTitle}
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#52796F] mt-1">
            {t.eligibleSubtitle}
          </p>
        </div>

        <button
          id="restart-profile-btn"
          onClick={onRestartWizard}
          className="self-start md:self-auto bg-[#F1EFE7] text-[#2D2A26] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4] px-5 py-3 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2 active:scale-95 transition-transform"
        >
          <span>🔄</span>
          <span>{t.btnRestart}</span>
        </button>
      </div>

      {shareSuccessMessage && (
        <div className="bg-[#D8F3DC] border-2 border-[#2D6A4F] text-[#1B4332] p-4 rounded-2xl font-black text-base flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#2D6A4F]" />
          <span>{shareSuccessMessage}</span>
        </div>
      )}

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            id={`filter-cat-${cat.id}`}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-base whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#2D6A4F] text-white shadow-md border-2 border-[#1B4332]'
                : 'bg-white text-[#2D2A26] border-2 border-[#E6E0D4] hover:bg-[#F9F7F2]'
            }`}
          >
            <span className="text-xl">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* SCHEME CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSchemes.map((scheme) => {
          const schemeTitle = scheme.title[language] || scheme.title.en;
          const schemeDesc = scheme.tagline[language] || scheme.tagline.en;
          const schemeBenefit = scheme.benefitSummary[language] || scheme.benefitSummary.en;
          const schemeIcon = getCategoryIcon(scheme.category);

          return (
            <div
              key={scheme.id}
              id={`scheme-card-${scheme.id}`}
              className="bg-white rounded-[36px] border-4 border-[#E6E0D4] p-6 sm:p-7 shadow-sm hover:border-[#D4CDBE] flex flex-col justify-between transition-all"
            >
              <div>
                {/* Header with Icon, Tag & Audio reader */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="bg-[#D8F3DC] text-4xl p-3.5 rounded-2xl border-2 border-[#2D6A4F]/20 flex items-center justify-center">
                      {schemeIcon}
                    </div>
                    <div>
                      <span className="bg-[#FEF3E2] text-[#FF7B00] border border-[#FF7B00]/30 text-xs font-black px-3 py-0.5 rounded-full inline-block mb-1">
                        {scheme.ministry}
                      </span>
                      <h3 className="text-2xl font-black text-[#1B4332] leading-tight">
                        {schemeTitle}
                      </h3>
                    </div>
                  </div>

                  {/* Speaker Read Card */}
                  <button
                    id={`read-card-btn-${scheme.id}`}
                    onClick={() => readSchemeCard(scheme)}
                    className="bg-[#F1EFE7] text-[#2D2A26] p-3 rounded-2xl hover:bg-[#D8F3DC] border border-[#D4CDBE] active:scale-95 transition-transform"
                    title={t.readAloud}
                  >
                    <Volume2 className="w-6 h-6 text-[#2D6A4F]" />
                  </button>
                </div>

                {/* Description */}
                <p className="text-base font-bold text-[#52796F] mb-4">
                  {schemeDesc}
                </p>

                {/* Highlighted Benefit Box in Natural Tones theme */}
                <div className="bg-[#D8F3DC]/40 border-2 border-[#2D6A4F]/30 rounded-2xl p-4 mb-4 flex items-start gap-3">
                  <div className="text-2xl">💰</div>
                  <div>
                    <span className="text-xs font-black text-[#2D6A4F] uppercase tracking-wider block">
                      {t.benefitLabel}
                    </span>
                    <strong className="text-lg sm:text-xl font-black text-[#1B4332] block">
                      {schemeBenefit}
                    </strong>
                  </div>
                </div>

                {/* Plain language eligibility check reasons */}
                <div className="bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl p-3.5 mb-5 text-sm font-bold text-[#2D2A26] flex items-center gap-2">
                  <span className="text-base text-[#2D6A4F]">✓</span>
                  <span>
                    <strong>{t.whyQualify}</strong> {userProfile.occupation.toUpperCase()} eligible, land status verified.
                  </span>
                </div>
              </div>

              {/* ACTION BUTTONS (Guide, Docs, WhatsApp) */}
              <div className="flex flex-col gap-2.5 pt-2 border-t-2 border-[#F1EFE7]">
                {/* Primary Button: Step-by-Step Guide */}
                <button
                  id={`btn-guide-${scheme.id}`}
                  onClick={() => onSelectSchemeGuide(scheme)}
                  className="w-full bg-[#2D6A4F] text-white py-4 px-6 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-md hover:bg-[#1B4332] active:scale-98 transition-transform"
                >
                  <FileText className="w-6 h-6" />
                  <span>{t.btnViewGuide}</span>
                  <ArrowRight className="w-5 h-5 ml-auto" />
                </button>

                {/* Secondary Row: Docs Checklist & WhatsApp Share */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id={`btn-docs-${scheme.id}`}
                    onClick={() => onSelectSchemeDocs(scheme)}
                    className="bg-[#F1EFE7] text-[#1B4332] py-3 px-3 rounded-2xl font-black text-sm sm:text-base border-2 border-[#D4CDBE] hover:bg-[#E6E0D4] flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <span>📋</span>
                    <span className="truncate">{t.btnDocsNeeded}</span>
                  </button>

                  <button
                    id={`btn-whatsapp-${scheme.id}`}
                    onClick={() => handleShareToWhatsApp(scheme)}
                    disabled={shareLoadingId === scheme.id}
                    className="bg-[#25D366] text-white py-3 px-3 rounded-2xl font-black text-sm sm:text-base shadow-sm hover:bg-[#20ba5a] flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span className="truncate">WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
