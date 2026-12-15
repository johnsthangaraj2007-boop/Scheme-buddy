import React from 'react';
import { SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { 
  Home, 
  Layers, 
  SearchCheck, 
  MapPin, 
  Sparkles,
  FileText
} from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'schemes' | 'track' | 'centers';
  setActiveTab: (tab: 'home' | 'schemes' | 'track' | 'centers') => void;
  language: SupportedLanguage;
  onOpenVoiceAssistant: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  language,
  onOpenVoiceAssistant,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-4 border-[#E6E0D4] shadow-lg max-w-7xl mx-auto">
      <div className="flex items-center justify-around py-2 px-2 sm:px-6">
        {/* Tab 1: Home / Checker */}
        <button
          id="nav-tab-home"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl font-black text-xs transition-all ${
            activeTab === 'home'
              ? 'text-[#1B4332] bg-[#D8F3DC]/60 font-black'
              : 'text-[#52796F] hover:text-[#1B4332]'
          }`}
        >
          <div className={`p-1.5 rounded-xl ${activeTab === 'home' ? 'bg-[#2D6A4F] text-white shadow-xs' : ''}`}>
            <Home className="w-5 h-5" />
          </div>
          <span className="truncate max-w-[70px] sm:max-w-none">{t.tabHome}</span>
        </button>

        {/* Tab 2: Schemes */}
        <button
          id="nav-tab-schemes"
          onClick={() => setActiveTab('schemes')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl font-black text-xs transition-all ${
            activeTab === 'schemes'
              ? 'text-[#1B4332] bg-[#D8F3DC]/60 font-black'
              : 'text-[#52796F] hover:text-[#1B4332]'
          }`}
        >
          <div className={`p-1.5 rounded-xl ${activeTab === 'schemes' ? 'bg-[#2D6A4F] text-white shadow-xs' : ''}`}>
            <Layers className="w-5 h-5" />
          </div>
          <span className="truncate max-w-[70px] sm:max-w-none">{t.tabSchemes}</span>
        </button>

        {/* Center Floating Button: Ask Voice Buddy */}
        <button
          id="nav-center-voice-btn"
          onClick={onOpenVoiceAssistant}
          className="-mt-5 bg-[#FF7B00] text-white p-3.5 rounded-3xl shadow-xl hover:bg-[#e06c00] active:scale-90 transition-transform ring-4 ring-white border-2 border-[#1B4332]/20 flex flex-col items-center"
          title="Ask Scheme Buddy with Voice"
        >
          <Sparkles className="w-6 h-6 animate-pulse" />
          <span className="text-[10px] font-black mt-0.5 tracking-tight">{t.tabAskBuddy}</span>
        </button>

        {/* Tab 3: Track Status */}
        <button
          id="nav-tab-track"
          onClick={() => setActiveTab('track')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl font-black text-xs transition-all ${
            activeTab === 'track'
              ? 'text-[#1B4332] bg-[#D8F3DC]/60 font-black'
              : 'text-[#52796F] hover:text-[#1B4332]'
          }`}
        >
          <div className={`p-1.5 rounded-xl ${activeTab === 'track' ? 'bg-[#2D6A4F] text-white shadow-xs' : ''}`}>
            <SearchCheck className="w-5 h-5" />
          </div>
          <span className="truncate max-w-[70px] sm:max-w-none">{t.tabTrack}</span>
        </button>

        {/* Tab 4: Help Centers */}
        <button
          id="nav-tab-centers"
          onClick={() => setActiveTab('centers')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl font-black text-xs transition-all ${
            activeTab === 'centers'
              ? 'text-[#1B4332] bg-[#D8F3DC]/60 font-black'
              : 'text-[#52796F] hover:text-[#1B4332]'
          }`}
        >
          <div className={`p-1.5 rounded-xl ${activeTab === 'centers' ? 'bg-[#2D6A4F] text-white shadow-xs' : ''}`}>
            <MapPin className="w-5 h-5" />
          </div>
          <span className="truncate max-w-[70px] sm:max-w-none">{t.tabHelpCenters}</span>
        </button>
      </div>
    </nav>
  );
};
