import React, { useState } from 'react';
import { TrackedApplication, SupportedLanguage } from '../types';
import { SAMPLE_TRACKED_APPLICATIONS } from '../data/schemes';
import { TRANSLATIONS } from '../data/translations';
import { speakText } from '../utils/speech';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Phone, 
  Volume2, 
  Sparkles,
  MapPin
} from 'lucide-react';

interface ApplicationTrackerProps {
  language: SupportedLanguage;
  onNavigateToCenters: () => void;
}

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  language,
  onNavigateToCenters,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [searchQuery, setSearchQuery] = useState<string>('PMK-984201');
  const [selectedApp, setSelectedApp] = useState<TrackedApplication | null>(SAMPLE_TRACKED_APPLICATIONS[0]);
  const [hasSearched, setHasSearched] = useState<boolean>(true);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    const found = SAMPLE_TRACKED_APPLICATIONS.find(
      (a) => a.id.toLowerCase() === query || a.phone.includes(query)
    );
    setSelectedApp(found || null);
    setHasSearched(true);
  };

  const handleSelectSample = (sampleId: string) => {
    setSearchQuery(sampleId);
    const found = SAMPLE_TRACKED_APPLICATIONS.find((a) => a.id === sampleId);
    setSelectedApp(found || null);
    setHasSearched(true);
  };

  const readStatusAloud = () => {
    if (!selectedApp) return;
    const scheme = selectedApp.schemeName[language] || selectedApp.schemeName.en;
    const stage = selectedApp.currentStage[language] || selectedApp.currentStage.en;
    const next = selectedApp.nextStepAdvice[language] || selectedApp.nextStepAdvice.en;
    speakText(`Application ID: ${selectedApp.id}. Scheme: ${scheme}. Status is ${selectedApp.status}. Current Stage: ${stage}. What to do next: ${next}.`, language);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Search Header Banner */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="bg-[#D8F3DC] text-3xl p-3.5 rounded-2xl text-[#1B4332] border-2 border-[#2D6A4F]/20">
            🔎
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
              {t.trackerTitle}
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#52796F]">
              {t.trackerSubtitle}
            </p>
          </div>
        </div>

        {/* Search Bar with Natural Tones buttons */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[#52796F]" />
            <input
              id="tracker-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.inputPlaceholder}
              className="w-full bg-[#F9F7F2] border-4 border-[#E6E0D4] focus:border-[#2D6A4F] rounded-2xl pl-13 pr-4 py-4 font-black text-lg text-[#1B4332] outline-none transition-colors"
            />
          </div>
          <button
            id="tracker-submit-btn"
            type="submit"
            className="bg-[#2D6A4F] text-white px-8 py-4 rounded-2xl font-black text-lg hover:bg-[#1B4332] active:scale-95 transition-transform shadow-md"
          >
            {t.btnTrack}
          </button>
        </form>

        {/* Quick Sample Selector Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t-2 border-[#F1EFE7]">
          <span className="text-xs font-bold text-[#52796F]">{t.trySample}</span>
          {SAMPLE_TRACKED_APPLICATIONS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleSelectSample(sample.id)}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all ${
                selectedApp?.id === sample.id
                  ? 'bg-[#2D6A4F] text-white shadow-xs'
                  : 'bg-[#F1EFE7] text-[#2D2A26] border border-[#D4CDBE] hover:bg-[#E6E0D4]'
              }`}
            >
              {sample.id} ({sample.status.toUpperCase()})
            </button>
          ))}
        </div>
      </div>

      {/* TRACKING STATUS RESULT CARD */}
      {selectedApp ? (
        <div className="bg-white rounded-[36px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          {/* Header of Result */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b-2 border-[#F1EFE7]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-black text-[#52796F] uppercase">Application Reference</span>
                <span className="bg-[#F1EFE7] text-[#1B4332] font-black text-xs px-2.5 py-0.5 rounded-md border border-[#D4CDBE]">
                  {selectedApp.id}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
                {selectedApp.schemeName[language] || selectedApp.schemeName.en}
              </h3>
              <p className="text-sm font-bold text-[#52796F] mt-1">
                Applicant: <strong>{selectedApp.applicantName}</strong> (Ph: {selectedApp.phone})
              </p>
            </div>

            {/* Read Status Audio Button */}
            <button
              id="read-tracker-status-btn"
              onClick={readStatusAloud}
              className="bg-[#D8F3DC] text-[#1B4332] px-4 py-2.5 rounded-2xl font-black text-sm border-2 border-[#2D6A4F]/30 hover:bg-[#bbf0c2] flex items-center gap-2 active:scale-95"
            >
              <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
              <span>{t.readAloud}</span>
            </button>
          </div>

          {/* COLOR CODED STATUS BADGE (Green/Yellow/Red) */}
          <div
            className={`p-5 rounded-[28px] border-4 flex items-center gap-4 ${
              selectedApp.status === 'approved'
                ? 'bg-[#D8F3DC]/40 border-[#2D6A4F] text-[#1B4332]'
                : selectedApp.status === 'action_needed'
                ? 'bg-[#FCE8E6]/50 border-[#C5221F] text-[#C5221F]'
                : 'bg-[#FEF3E2] border-[#FF7B00] text-[#B06000]'
            }`}
          >
            <div className="text-3xl">
              {selectedApp.status === 'approved' ? (
                <CheckCircle2 className="w-10 h-10 text-[#2D6A4F]" />
              ) : selectedApp.status === 'action_needed' ? (
                <AlertTriangle className="w-10 h-10 text-[#C5221F]" />
              ) : (
                <Clock className="w-10 h-10 text-[#FF7B00]" />
              )}
            </div>
            <div className="flex-1">
              <span className="text-xs font-black uppercase tracking-wider block">
                Current Status ({selectedApp.status.replace('_', ' ').toUpperCase()})
              </span>
              <strong className="text-xl sm:text-2xl font-black block">
                {selectedApp.currentStage[language] || selectedApp.currentStage.en}
              </strong>
            </div>
            <div className="hidden sm:block text-right">
              <span className="text-xs font-bold block">Submitted On</span>
              <span className="text-sm font-black">{selectedApp.submissionDate}</span>
            </div>
          </div>

          {/* ACTION REQUIRED CALLOUT BOX */}
          <div className="bg-[#F9F7F2] border-2 border-[#E6E0D4] rounded-[28px] p-5 sm:p-6 flex flex-col gap-3">
            <h4 className="text-lg font-black text-[#1B4332] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF7B00]" />
              <span>{t.nextActionTitle}</span>
            </h4>
            <p className="text-base sm:text-lg font-bold text-[#2D2A26] leading-relaxed">
              {selectedApp.nextStepAdvice[language] || selectedApp.nextStepAdvice.en}
            </p>
          </div>

          {/* VERIFYING OFFICER & CSC CONTACT INFO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F1EFE7] p-4 rounded-2xl border border-[#D4CDBE]">
              <span className="text-xs font-bold text-[#52796F] block mb-1">
                {t.officerDesk}
              </span>
              <strong className="text-base font-black text-[#1B4332] block">
                {selectedApp.officerInCharge}
              </strong>
              <span className="text-xs font-bold text-[#52796F] block mt-1">
                Office: {selectedApp.referenceOffice}
              </span>
            </div>

            <div className="bg-[#F1EFE7] p-4 rounded-2xl border border-[#D4CDBE] flex flex-col justify-between">
              <span className="text-xs font-bold text-[#52796F] block mb-1">
                Need Help at Center?
              </span>
              <button
                id="tracker-visit-center-btn"
                onClick={onNavigateToCenters}
                className="bg-[#2D6A4F] text-white py-2 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-[#1B4332]"
              >
                <MapPin className="w-4 h-4" />
                <span>Visit Nearest Help Center</span>
              </button>
            </div>
          </div>
        </div>
      ) : hasSearched ? (
        <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-8 text-center">
          <p className="text-xl font-black text-[#1B4332]">
            No application found for "{searchQuery}".
          </p>
          <p className="text-sm font-bold text-[#52796F] mt-2">
            Please check your application ID from the SMS or try one of the sample IDs above.
          </p>
        </div>
      ) : null}
    </div>
  );
};
