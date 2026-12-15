import React from 'react';
import { SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  PhoneCall,
  Languages,
  Type
} from 'lucide-react';

interface HeaderProps {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  isSpeaking: boolean;
  onToggleSpeech: () => void;
  lowDataMode: boolean;
  setLowDataMode: React.Dispatch<React.SetStateAction<boolean>>;
  textSize: 'normal' | 'large' | 'xlarge';
  setTextSize: (size: 'normal' | 'large' | 'xlarge') => void;
  onOpenVoiceAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  setLanguage,
  isSpeaking,
  onToggleSpeech,
  lowDataMode,
  setLowDataMode,
  textSize,
  setTextSize,
  onOpenVoiceAssistant,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const languagesList: { code: SupportedLanguage; label: string; native: string }[] = [
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'en', label: 'English', native: 'English' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'bn', label: 'Bengali', native: 'বাংলা' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
  ];

  return (
    <header className="w-full bg-white border-b-4 border-[#E6E0D4] shadow-sm sticky top-0 z-40">
      {/* Top Banner with Helpline and Low Data Toggle */}
      <div className="bg-[#1B4332] text-[#D8F3DC] px-4 py-1.5 flex flex-wrap items-center justify-between text-xs font-bold sm:px-6">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-3.5 h-3.5 text-[#FF7B00]" />
          <span>Toll-Free Kisan & Welfare Helpline: <strong className="text-white">1800-115-526</strong></span>
        </div>
        <div className="flex items-center gap-4 mt-1 sm:mt-0">
          <button
            id="low-data-mode-toggle"
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black transition-colors ${
              lowDataMode ? 'bg-[#FF7B00] text-white' : 'bg-[#2D6A4F] text-[#D8F3DC] hover:bg-[#52796F]'
            }`}
            title="Saves mobile data for slow 2G/3G networks"
          >
            {lowDataMode ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
            <span>{lowDataMode ? '2G/3G Active' : '2G/3G Mode'}</span>
          </button>

          <div className="hidden sm:flex items-center gap-1">
            <Type className="w-3 h-3 text-[#D8F3DC]" />
            <button
              onClick={() => setTextSize('normal')}
              className={`px-1.5 py-0.5 rounded ${textSize === 'normal' ? 'bg-[#2D6A4F] text-white font-black' : 'text-[#D8F3DC]'}`}
            >
              A
            </button>
            <button
              onClick={() => setTextSize('large')}
              className={`px-1.5 py-0.5 rounded text-sm ${textSize === 'large' ? 'bg-[#2D6A4F] text-white font-black' : 'text-[#D8F3DC]'}`}
            >
              A+
            </button>
            <button
              onClick={() => setTextSize('xlarge')}
              className={`px-1.5 py-0.5 rounded text-base ${textSize === 'xlarge' ? 'bg-[#2D6A4F] text-white font-black' : 'text-[#D8F3DC]'}`}
            >
              A++
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="bg-[#2D6A4F] text-white p-2.5 rounded-2xl shadow-sm flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-[#1B4332] tracking-tight leading-none">
                Scheme Buddy
              </h1>
              <span className="hidden md:inline-block bg-[#D8F3DC] text-[#1B4332] text-xs font-black px-2.5 py-0.5 rounded-full border border-[#2D6A4F]/30">
                Village Sahayak
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#52796F] mt-0.5">
              योजना सहायक | திட்டம் நண்பன் | సంక్షేమ సహాయకుడు
            </p>
          </div>
        </div>

        {/* Right side controls: Language buttons + Read Aloud + Voice Assistant */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Language Toggle with Natural Tones buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[200px] sm:max-w-none py-1">
            {languagesList.map((l) => (
              <button
                key={l.code}
                id={`lang-btn-${l.code}`}
                onClick={() => setLanguage(l.code)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl font-black text-sm sm:text-base transition-all ${
                  language === l.code
                    ? 'bg-[#2D6A4F] text-white shadow-md ring-2 ring-[#D8F3DC] border-2 border-[#1B4332]'
                    : 'bg-[#F1EFE7] text-[#2D2A26] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4]'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>

          {/* Read Aloud Audio Toggle */}
          <button
            id="read-aloud-global-btn"
            onClick={onToggleSpeech}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-2xl font-black text-sm transition-transform active:scale-95 ${
              isSpeaking
                ? 'bg-[#FF7B00] text-white ring-4 ring-[#FF7B00]/30 animate-pulse'
                : 'bg-[#D8F3DC] text-[#1B4332] border-2 border-[#2D6A4F]/40 hover:bg-[#bbf0c2]'
            }`}
            title="Listen to this screen in your language"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-5 h-5" />
                <span className="hidden sm:inline">{t.stopAudio}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
                <span className="hidden sm:inline">{t.readAloud}</span>
              </>
            )}
          </button>

          {/* Ask Buddy Voice Assistant Trigger */}
          <button
            id="ask-buddy-header-btn"
            onClick={onOpenVoiceAssistant}
            className="bg-[#FF7B00] text-white p-2.5 sm:px-4 sm:py-2 rounded-2xl font-black text-sm shadow-md flex items-center gap-2 hover:bg-[#e06c00] active:scale-95 transition-transform"
            title="Ask Voice Assistant"
          >
            <Sparkles className="w-5 h-5 animate-spin-slow" />
            <span className="hidden md:inline">{t.tabAskBuddy}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
