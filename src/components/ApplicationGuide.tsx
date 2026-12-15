import React, { useState } from 'react';
import { Scheme, SupportedLanguage, UserProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { speakText } from '../utils/speech';
import confetti from 'canvas-confetti';
import { 
  Volume2, 
  CheckCircle2, 
  ArrowLeft, 
  Printer, 
  MapPin, 
  Building
} from 'lucide-react';

interface ApplicationGuideProps {
  scheme: Scheme;
  language: SupportedLanguage;
  userProfile: UserProfile;
  onBack: () => void;
  onNavigateToCenters: () => void;
}

const getStepIcon = (iconName: string) => {
  switch (iconName) {
    case 'IdCard': return '🪪';
    case 'FileSpreadsheet': return '📑';
    case 'Fingerprint': return '👆';
    case 'Building2': return '🏛️';
    case 'BadgeCheck': return '✅';
    case 'CheckCircle': return '🎯';
    case 'Users': return '👥';
    case 'Camera': return '📸';
    case 'CreditCard': return '💳';
    default: return '📄';
  }
};

export const ApplicationGuide: React.FC<ApplicationGuideProps> = ({
  scheme,
  language,
  userProfile,
  onBack,
  onNavigateToCenters,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [showSlipModal, setShowSlipModal] = useState<boolean>(false);

  const schemeTitle = scheme.title[language] || scheme.title.en;
  const schemeBenefit = scheme.benefitSummary[language] || scheme.benefitSummary.en;

  const toggleStep = (stepNumber: number) => {
    if (completedSteps.includes(stepNumber)) {
      setCompletedSteps(completedSteps.filter((s) => s !== stepNumber));
    } else {
      const updated = [...completedSteps, stepNumber];
      setCompletedSteps(updated);

      // Trigger confetti if all steps completed
      if (updated.length === scheme.applicationSteps.length) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2D6A4F', '#FF7B00', '#D8F3DC', '#1B4332'],
        });
      }
    }
  };

  const readStepAloud = (stepNumber: number, title: string, desc: string, tip?: string) => {
    const text = `${t.stepOf} ${stepNumber}: ${title}. ${desc}. ${tip ? `Tip: ${tip}` : ''}`;
    speakText(text, language);
  };

  const progressPercent = Math.round((completedSteps.length / scheme.applicationSteps.length) * 100);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Back Button and Title */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
        <button
          id="guide-back-to-list-btn"
          onClick={onBack}
          className="self-start flex items-center gap-2 bg-[#F1EFE7] text-[#2D2A26] px-4 py-2 rounded-2xl font-black text-sm border-2 border-[#D4CDBE] hover:bg-[#E6E0D4] active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.btnBack}</span>
        </button>

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-[#D8F3DC] text-4xl p-4 rounded-3xl border-2 border-[#2D6A4F]/20">
              📜
            </div>
            <div>
              <span className="bg-[#FEF3E2] text-[#FF7B00] border border-[#FF7B00]/30 text-xs font-black px-3 py-1 rounded-full uppercase">
                {scheme.ministry}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332] mt-1">
                {schemeTitle}
              </h2>
              <p className="text-base font-bold text-[#52796F]">
                {t.guideSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Highlight Benefit */}
        <div className="bg-[#D8F3DC]/50 border-2 border-[#2D6A4F]/30 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-black text-[#2D6A4F] uppercase">{t.benefitLabel}</span>
            <strong className="text-lg sm:text-xl font-black text-[#1B4332] block">{schemeBenefit}</strong>
          </div>
          <button
            id="print-sahayak-slip-btn"
            onClick={() => setShowSlipModal(true)}
            className="bg-[#2D6A4F] text-white px-4 py-2.5 rounded-xl font-black text-sm flex items-center gap-2 hover:bg-[#1B4332] shadow-sm active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>{t.slipTitle}</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-sm font-black text-[#1B4332] mb-1.5">
            <span>Guide Progress ({completedSteps.length}/{scheme.applicationSteps.length} Steps)</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-[#E6E0D4] h-3.5 rounded-full overflow-hidden">
            <div
              className="bg-[#2D6A4F] h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* STEP BY STEP CARDS */}
      <div className="flex flex-col gap-4">
        {scheme.applicationSteps.map((step) => {
          const stepTitle = step.title[language] || step.title.en;
          const stepDesc = step.description[language] || step.description.en;
          const stepTip = step.highlightTip ? (step.highlightTip[language] || step.highlightTip.en) : '';
          const isDone = completedSteps.includes(step.stepNumber);
          const iconEmoji = getStepIcon(step.iconName);

          return (
            <div
              key={step.stepNumber}
              id={`step-card-${step.stepNumber}`}
              className={`bg-white rounded-[32px] border-4 p-6 sm:p-7 shadow-sm transition-all ${
                isDone
                  ? 'border-[#2D6A4F] bg-[#D8F3DC]/20 ring-2 ring-[#D8F3DC]'
                  : 'border-[#E6E0D4] hover:border-[#D4CDBE]'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl ${
                      isDone
                        ? 'bg-[#2D6A4F] text-white shadow-md'
                        : 'bg-[#F1EFE7] text-[#1B4332] border-2 border-[#D4CDBE]'
                    }`}
                  >
                    {step.stepNumber}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#FF7B00] uppercase tracking-wider block">
                      {t.stepOf} {step.stepNumber}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-[#1B4332] leading-tight">
                      {stepTitle}
                    </h3>
                  </div>
                </div>

                {/* Read aloud step */}
                <button
                  id={`read-step-${step.stepNumber}`}
                  onClick={() => readStepAloud(step.stepNumber, stepTitle, stepDesc, stepTip)}
                  className="bg-[#F1EFE7] text-[#2D2A26] p-3 rounded-2xl hover:bg-[#D8F3DC] border border-[#D4CDBE] active:scale-95 transition-transform"
                  title={t.readAloud}
                >
                  <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
                </button>
              </div>

              {/* Visual step icon/illustration */}
              <div className="flex items-center gap-3 bg-[#F9F7F2] p-4 rounded-2xl border border-[#E6E0D4] mb-4">
                <div className="text-3xl bg-white p-2.5 rounded-xl border border-[#E6E0D4]">
                  {iconEmoji}
                </div>
                <p className="text-base sm:text-lg font-bold text-[#2D2A26] leading-relaxed">
                  {stepDesc}
                </p>
              </div>

              {/* Practical Village Action Tip */}
              {stepTip && (
                <div className="bg-[#FEF3E2] border border-[#FF7B00]/40 p-3.5 rounded-2xl mb-4 text-sm font-black text-[#B06000] flex items-start gap-2.5">
                  <span className="text-lg">💡</span>
                  <span><strong>Village Pro Tip:</strong> {stepTip}</span>
                </div>
              )}

              {/* Checkbox: Mark as done */}
              <button
                id={`check-step-${step.stepNumber}`}
                onClick={() => toggleStep(step.stepNumber)}
                className={`w-full py-4 px-5 rounded-2xl font-black text-base flex items-center justify-center gap-3 transition-all ${
                  isDone
                    ? 'bg-[#2D6A4F] text-white shadow-md'
                    : 'bg-[#F1EFE7] text-[#1B4332] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4]'
                }`}
              >
                <CheckCircle2 className={`w-6 h-6 ${isDone ? 'text-white' : 'text-[#2D6A4F]'}`} />
                <span>{isDone ? t.stepDone : t.markStepDone}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* CSC Assistance Callout */}
      <div className="bg-white rounded-[32px] border-4 border-[#2D6A4F] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-[#D8F3DC] text-4xl p-4 rounded-2xl border border-[#2D6A4F]/30">
            🏛️
          </div>
          <div>
            <h3 className="text-2xl font-black text-[#1B4332]">
              {t.needHelpDesk}
            </h3>
            <p className="text-base font-bold text-[#52796F] mt-0.5">
              {t.visitNearestCSC} - Trained village staff (VLE) will scan papers and upload for you.
            </p>
          </div>
        </div>

        <button
          id="guide-find-csc-btn"
          onClick={onNavigateToCenters}
          className="w-full md:w-auto bg-[#FF7B00] text-white px-6 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-[#e06c00] active:scale-95 shadow-md transition-transform"
        >
          <MapPin className="w-6 h-6" />
          <span>{t.tabHelpCenters}</span>
        </button>
      </div>

      {/* SLIP MODAL (Village Sahayak Slip) */}
      {showSlipModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] border-4 border-[#1B4332] max-w-lg w-full p-6 sm:p-8 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-[#E6E0D4] pb-4">
              <div className="flex items-center gap-2">
                <span className="text-3xl">🇮🇳</span>
                <div>
                  <h3 className="text-2xl font-black text-[#1B4332]">
                    {t.slipTitle}
                  </h3>
                  <p className="text-xs font-bold text-[#52796F]">
                    Show this slip at your nearest CSC / Panchayat Center
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSlipModal(false)}
                className="bg-[#F1EFE7] p-2 rounded-xl text-lg font-black text-[#2D2A26]"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#F9F7F2] border-2 border-dashed border-[#2D6A4F] p-5 rounded-2xl flex flex-col gap-3 text-sm">
              <div className="flex justify-between border-b border-[#E6E0D4] pb-2">
                <span className="font-bold text-[#52796F]">Target Scheme:</span>
                <strong className="font-black text-[#1B4332] text-base">{schemeTitle}</strong>
              </div>
              <div className="flex justify-between border-b border-[#E6E0D4] pb-2">
                <span className="font-bold text-[#52796F]">Direct Benefit:</span>
                <strong className="font-black text-[#FF7B00]">{schemeBenefit}</strong>
              </div>
              <div className="flex justify-between border-b border-[#E6E0D4] pb-2">
                <span className="font-bold text-[#52796F]">User Profile:</span>
                <strong className="font-bold text-[#2D2A26]">
                  {userProfile.occupation.toUpperCase()} • {userProfile.landOwnership.toUpperCase()}
                </strong>
              </div>

              <div className="pt-2">
                <span className="font-black text-[#1B4332] block mb-1">Bring These Original Documents:</span>
                <ul className="list-disc list-inside space-y-1 text-xs font-bold text-[#2D2A26]">
                  {scheme.keyDocuments.map((docId) => (
                    <li key={docId} className="capitalize">
                      {docId.replace('_', ' ')}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 bg-white p-3 rounded-xl border border-[#E6E0D4] text-center">
                <div className="w-24 h-24 mx-auto bg-[#1B4332] text-white flex items-center justify-center font-black rounded-lg text-xs">
                  [ QR Code ]
                  <br />
                  SCHEME-{scheme.id}
                </div>
                <span className="text-[11px] font-bold text-[#52796F] mt-1 block">
                  Official CSC Operator Quick-Scan Code
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-[#2D6A4F] text-white py-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 hover:bg-[#1B4332]"
              >
                <Printer className="w-5 h-5" />
                <span>Print / Save Slip</span>
              </button>
              <button
                onClick={() => setShowSlipModal(false)}
                className="bg-[#E6E0D4] text-[#2D2A26] py-3 px-5 rounded-2xl font-black text-base"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
