import React, { useState, useEffect } from 'react';
import { UserProfile, SupportedLanguage, OccupationType, LandOwnershipType, IncomeLevelType, AgeGroupType, GenderType } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { speakText, stopSpeech, startVoiceRecognition, isRecognitionSupported } from '../utils/speech';
import { 
  Tractor, 
  Hammer, 
  Store, 
  HeartHandshake, 
  Users, 
  GraduationCap, 
  Scissors, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Volume2, 
  Mic, 
  MicOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building,
  RotateCcw
} from 'lucide-react';

interface OnboardingWizardProps {
  language: SupportedLanguage;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onComplete: () => void;
  lowDataMode: boolean;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  language,
  userProfile,
  setUserProfile,
  onComplete,
  lowDataMode,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceHint, setVoiceHint] = useState<string>('');

  const totalSteps = 4;

  // Auto read question when step changes if user taps speaker
  const readCurrentQuestion = () => {
    let questionText = '';
    if (currentStep === 1) {
      questionText = `${t.stepOccupation}. ${t.occFarmer}, ${t.occLaborer}, ${t.occVendor}, ${t.occHomemaker}, ${t.occSenior}`;
    } else if (currentStep === 2) {
      questionText = `${t.stepLand}. ${t.landNone}, ${t.landSmall}, ${t.landMedium}`;
    } else if (currentStep === 3) {
      questionText = `${t.stepAge}. ${t.age18_35}, ${t.age36_59}, ${t.age60_plus}`;
    } else if (currentStep === 4) {
      questionText = `${t.stepIncome}. ${t.incomeLow}, ${t.incomeMedium}, ${t.incomeHigh}`;
    }
    speakText(questionText, language);
  };

  // Trigger voice recognition for illiterate user to speak their choice
  const handleVoiceInput = () => {
    if (!isRecognitionSupported()) {
      setVoiceHint('Speech recognition not available. Please tap your choice button.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setVoiceHint('Listening... Speak your answer now');

    startVoiceRecognition(
      language,
      (transcript) => {
        setIsListening(false);
        setVoiceHint(`Heard: "${transcript}"`);
        const lower = transcript.toLowerCase();

        if (currentStep === 1) {
          if (lower.includes('kisan') || lower.includes('farmer') || lower.includes('kheti') || lower.includes('விவசாயி') || lower.includes('రైతు')) {
            setUserProfile((prev) => ({ ...prev, occupation: 'farmer' }));
          } else if (lower.includes('mazdoor') || lower.includes('labor') || lower.includes('coolie') || lower.includes('100') || lower.includes('மஜ்தூர்') || lower.includes('కూలీ')) {
            setUserProfile((prev) => ({ ...prev, occupation: 'laborer' }));
          } else if (lower.includes('dukan') || lower.includes('thela') || lower.includes('shop') || lower.includes('vendor') || lower.includes('வியாபாரி')) {
            setUserProfile((prev) => ({ ...prev, occupation: 'vendor' }));
          } else if (lower.includes('ghar') || lower.includes('mahila') || lower.includes('housewife') || lower.includes('இல்லத்தரசி')) {
            setUserProfile((prev) => ({ ...prev, occupation: 'homemaker', gender: 'female' }));
          } else if (lower.includes('old') || lower.includes('bujurg') || lower.includes('pension') || lower.includes('முதியவர்')) {
            setUserProfile((prev) => ({ ...prev, occupation: 'senior', ageGroup: '60_plus' }));
          }
        } else if (currentStep === 2) {
          if (lower.includes('nahi') || lower.includes('no') || lower.includes('landless') || lower.includes('இல்லை') || lower.includes('లేదు')) {
            setUserProfile((prev) => ({ ...prev, landOwnership: 'landless' }));
          } else if (lower.includes('kam') || lower.includes('small') || lower.includes('1') || lower.includes('2') || lower.includes('ஏக்கர்')) {
            setUserProfile((prev) => ({ ...prev, landOwnership: 'small' }));
          } else {
            setUserProfile((prev) => ({ ...prev, landOwnership: 'medium' }));
          }
        }
      },
      (error) => {
        setIsListening(false);
        setVoiceHint('Could not hear clearly. Please tap the button directly.');
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const handleNext = () => {
    stopSpeech();
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    stopSpeech();
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Wizard Header with Natural Tones frame */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="bg-[#2D6A4F] text-white text-base sm:text-lg font-black px-4 py-1.5 rounded-full shadow-sm">
              {t.stepOf} {currentStep} {t.of} {totalSteps}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
              {t.wizardTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Reader for Question */}
            <button
              id="wizard-read-question-btn"
              onClick={readCurrentQuestion}
              className="flex items-center gap-1.5 bg-[#D8F3DC] text-[#1B4332] font-black px-4 py-2 rounded-2xl border-2 border-[#2D6A4F]/30 hover:bg-[#bbf0c2] active:scale-95 transition-transform"
            >
              <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
              <span className="text-sm">{t.readAloud}</span>
            </button>

            {/* Mic button for answering via voice */}
            <button
              id="wizard-voice-input-btn"
              onClick={handleVoiceInput}
              className={`p-2.5 rounded-2xl font-black transition-all ${
                isListening 
                  ? 'bg-[#FF7B00] text-white ring-4 ring-[#FF7B00]/40 animate-pulse' 
                  : 'bg-[#F1EFE7] text-[#2D2A26] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4]'
              }`}
              title="Speak your answer"
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Progress Bar in Natural Tones theme */}
        <div className="w-full bg-[#E6E0D4] h-3.5 rounded-full overflow-hidden">
          <div
            className="bg-[#2D6A4F] h-full transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>

        {voiceHint && (
          <div className="bg-[#FEF3E2] text-[#FF7B00] px-4 py-2 rounded-xl text-sm font-bold border border-[#FF7B00]/30 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{voiceHint}</span>
          </div>
        )}
      </div>

      {/* QUESTION STEP CONTENT */}
      <div className="bg-white rounded-[40px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm">
        {/* STEP 1: OCCUPATION */}
        {currentStep === 1 && (
          <div className="flex flex-col gap-6">
            <div className="border-b-2 border-[#F1EFE7] pb-4">
              <span className="text-sm font-bold text-[#FF7B00] uppercase tracking-wider">Step 1 of 4</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1B4332] mt-1">
                {t.stepOccupation}
              </h3>
              <p className="text-base text-[#52796F] font-bold">
                Tap your primary work or trade to match eligible schemes
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Farmer */}
              <button
                id="opt-occ-farmer"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'farmer' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'farmer'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#D8F3DC] text-[#1B4332] p-4 rounded-2xl text-3xl">
                  🚜
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occFarmer}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    PM-KISAN, KCC, Fertilizer Subsidy
                  </p>
                </div>
                {userProfile.occupation === 'farmer' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Laborer */}
              <button
                id="opt-occ-laborer"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'laborer' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'laborer'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#FEF3E2] text-[#FF7B00] p-4 rounded-2xl text-3xl">
                  🛠️
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occLaborer}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    MGNREGA 100-Day Work, E-Shram
                  </p>
                </div>
                {userProfile.occupation === 'laborer' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Street Vendor */}
              <button
                id="opt-occ-vendor"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'vendor' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'vendor'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#E8F0FE] text-[#1967D2] p-4 rounded-2xl text-3xl">
                  🏪
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occVendor}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    PM SVANidhi ₹10,000 - ₹50,000 Loan
                  </p>
                </div>
                {userProfile.occupation === 'vendor' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Homemaker / Women */}
              <button
                id="opt-occ-homemaker"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'homemaker', gender: 'female' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'homemaker'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#FCE8E6] text-[#C5221F] p-4 rounded-2xl text-3xl">
                  👩‍🍳
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occHomemaker}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    PM Ujjwala Free Gas, Lakhpati Didi
                  </p>
                </div>
                {userProfile.occupation === 'homemaker' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Senior Citizen */}
              <button
                id="opt-occ-senior"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'senior', ageGroup: '60_plus' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'senior'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#F3E8FD] text-[#8430CE] p-4 rounded-2xl text-3xl">
                  👵
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occSenior}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    Old Age Monthly Pension, Ayushman 70+
                  </p>
                </div>
                {userProfile.occupation === 'senior' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Artisan / Handloom */}
              <button
                id="opt-occ-artisan"
                onClick={() => setUserProfile((p) => ({ ...p, occupation: 'artisan' }))}
                className={`p-5 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.occupation === 'artisan'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#FEF7E0] text-[#B06000] p-4 rounded-2xl text-3xl">
                  🧶
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-black text-[#1B4332]">
                    {t.occArtisan}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    PM Vishwakarma Toolkit & Loan
                  </p>
                </div>
                {userProfile.occupation === 'artisan' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: LAND OWNERSHIP */}
        {currentStep === 2 && (
          <div className="flex flex-col gap-6">
            <div className="border-b-2 border-[#F1EFE7] pb-4">
              <span className="text-sm font-bold text-[#FF7B00] uppercase tracking-wider">Step 2 of 4</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1B4332] mt-1">
                {t.stepLand}
              </h3>
              <p className="text-base text-[#52796F] font-bold">
                Agricultural land ownership is required for PM-KISAN, while landless qualify for PMAY & MGNREGA.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {/* Landless */}
              <button
                id="opt-land-none"
                onClick={() => setUserProfile((p) => ({ ...p, landOwnership: 'landless' }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-5 transition-all active:scale-98 ${
                  userProfile.landOwnership === 'landless'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#FEF3E2] p-4 rounded-2xl text-4xl">
                  🚫
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.landNone}
                  </h4>
                  <p className="text-base font-bold text-[#52796F] mt-1">
                    Qualifies for MGNREGA Job Card, PMAY Free House, and Ration Card.
                  </p>
                </div>
                {userProfile.landOwnership === 'landless' && (
                  <div className="bg-[#2D6A4F] text-white p-2.5 rounded-full">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Small Land */}
              <button
                id="opt-land-small"
                onClick={() => setUserProfile((p) => ({ ...p, landOwnership: 'small' }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-5 transition-all active:scale-98 ${
                  userProfile.landOwnership === 'small'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#D8F3DC] p-4 rounded-2xl text-4xl">
                  🌾
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.landSmall}
                  </h4>
                  <p className="text-base font-bold text-[#52796F] mt-1">
                    Qualifies for PM-KISAN ₹6,000/yr, Crop Insurance (PMFBY), and Solar Pump subsidy.
                  </p>
                </div>
                {userProfile.landOwnership === 'small' && (
                  <div className="bg-[#2D6A4F] text-white p-2.5 rounded-full">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                )}
              </button>

              {/* Medium/Large Land */}
              <button
                id="opt-land-medium"
                onClick={() => setUserProfile((p) => ({ ...p, landOwnership: 'medium' }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-5 transition-all active:scale-98 ${
                  userProfile.landOwnership === 'medium'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2] hover:border-[#D4CDBE]'
                }`}
              >
                <div className="bg-[#E6E0D4] p-4 rounded-2xl text-4xl">
                  🚜
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.landMedium}
                  </h4>
                  <p className="text-base font-bold text-[#52796F] mt-1">
                    Qualifies for Agriculture Infrastructure Fund and Tractor machinery subsidies.
                  </p>
                </div>
                {userProfile.landOwnership === 'medium' && (
                  <div className="bg-[#2D6A4F] text-white p-2.5 rounded-full">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AGE & GENDER */}
        {currentStep === 3 && (
          <div className="flex flex-col gap-6">
            <div className="border-b-2 border-[#F1EFE7] pb-4">
              <span className="text-sm font-bold text-[#FF7B00] uppercase tracking-wider">Step 3 of 4</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1B4332] mt-1">
                {t.stepAge}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                id="opt-age-youth"
                onClick={() => setUserProfile((p) => ({ ...p, ageGroup: '18_35' }))}
                className={`p-6 rounded-[28px] border-4 text-center flex flex-col items-center gap-3 transition-all active:scale-98 ${
                  userProfile.ageGroup === '18_35'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <span className="text-4xl">👦</span>
                <h4 className="text-xl font-black text-[#1B4332]">{t.age18_35}</h4>
              </button>

              <button
                id="opt-age-adult"
                onClick={() => setUserProfile((p) => ({ ...p, ageGroup: '36_59' }))}
                className={`p-6 rounded-[28px] border-4 text-center flex flex-col items-center gap-3 transition-all active:scale-98 ${
                  userProfile.ageGroup === '36_59'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <span className="text-4xl">👨</span>
                <h4 className="text-xl font-black text-[#1B4332]">{t.age36_59}</h4>
              </button>

              <button
                id="opt-age-senior"
                onClick={() => setUserProfile((p) => ({ ...p, ageGroup: '60_plus' }))}
                className={`p-6 rounded-[28px] border-4 text-center flex flex-col items-center gap-3 transition-all active:scale-98 ${
                  userProfile.ageGroup === '60_plus'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <span className="text-4xl">👴</span>
                <h4 className="text-xl font-black text-[#1B4332]">{t.age60_plus}</h4>
              </button>
            </div>

            {/* Gender Toggle */}
            <div className="mt-4 pt-4 border-t-2 border-[#F1EFE7]">
              <h4 className="text-lg font-black text-[#1B4332] mb-3">{t.stepGender}</h4>
              <div className="grid grid-cols-2 gap-4">
                <button
                  id="opt-gender-male"
                  onClick={() => setUserProfile((p) => ({ ...p, gender: 'male' }))}
                  className={`p-4 rounded-2xl border-2 font-black text-lg flex items-center justify-center gap-2 ${
                    userProfile.gender === 'male'
                      ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white shadow-md'
                      : 'border-[#D4CDBE] bg-[#F9F7F2] text-[#2D2A26]'
                  }`}
                >
                  <span>👨</span> {t.genderMale}
                </button>

                <button
                  id="opt-gender-female"
                  onClick={() => setUserProfile((p) => ({ ...p, gender: 'female' }))}
                  className={`p-4 rounded-2xl border-2 font-black text-lg flex items-center justify-center gap-2 ${
                    userProfile.gender === 'female'
                      ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white shadow-md'
                      : 'border-[#D4CDBE] bg-[#F9F7F2] text-[#2D2A26]'
                  }`}
                >
                  <span>👩</span> {t.genderFemale}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: INCOME LEVEL & BPL */}
        {currentStep === 4 && (
          <div className="flex flex-col gap-6">
            <div className="border-b-2 border-[#F1EFE7] pb-4">
              <span className="text-sm font-bold text-[#FF7B00] uppercase tracking-wider">Step 4 of 4</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#1B4332] mt-1">
                {t.stepIncome}
              </h3>
              <p className="text-base text-[#52796F] font-bold">
                Low income & BPL families qualify for PMAY house grants, Ayushman Bharat, and free rations.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <button
                id="opt-income-low"
                onClick={() => setUserProfile((p) => ({ ...p, incomeLevel: 'below_1lakh', hasBplCard: true }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.incomeLevel === 'below_1lakh'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <div className="bg-[#D8F3DC] p-4 rounded-2xl text-3xl">
                  🏷️
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.incomeLow}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    Highest Priority for Free Pucca House (₹1.2 Lakh) & ₹5 Lakh Health Cover
                  </p>
                </div>
                {userProfile.incomeLevel === 'below_1lakh' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              <button
                id="opt-income-medium"
                onClick={() => setUserProfile((p) => ({ ...p, incomeLevel: '1lakh_2.5lakh' }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.incomeLevel === '1lakh_2.5lakh'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <div className="bg-[#FEF3E2] p-4 rounded-2xl text-3xl">
                  💰
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.incomeMedium}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    Qualifies for PM-KISAN, Business Loans & Subsidized Agriculture tools
                  </p>
                </div>
                {userProfile.incomeLevel === '1lakh_2.5lakh' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>

              <button
                id="opt-income-high"
                onClick={() => setUserProfile((p) => ({ ...p, incomeLevel: 'above_2.5lakh' }))}
                className={`p-6 rounded-[28px] border-4 text-left flex items-center gap-4 transition-all active:scale-98 ${
                  userProfile.incomeLevel === 'above_2.5lakh'
                    ? 'border-[#2D6A4F] bg-[#D8F3DC]/40 ring-4 ring-[#D8F3DC]'
                    : 'border-[#E6E0D4] bg-[#F9F7F2]'
                }`}
              >
                <div className="bg-[#E6E0D4] p-4 rounded-2xl text-3xl">
                  💳
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-[#1B4332]">
                    {t.incomeHigh}
                  </h4>
                  <p className="text-sm font-bold text-[#52796F]">
                    Qualifies for General Agriculture Credits & Solar Schemes
                  </p>
                </div>
                {userProfile.incomeLevel === 'above_2.5lakh' && (
                  <div className="bg-[#2D6A4F] text-white p-2 rounded-full">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* BOTTOM NAVIGATION BUTTONS */}
        <div className="mt-8 pt-6 border-t-4 border-[#F1EFE7] flex items-center justify-between gap-4">
          {currentStep > 1 ? (
            <button
              id="wizard-back-btn"
              onClick={handleBack}
              className="bg-[#E6E0D4] text-[#2D2A26] px-6 py-4 rounded-[20px] font-black text-xl border-2 border-[#D4CDBE] hover:bg-[#d8d2c4] active:scale-95 flex items-center gap-2 transition-transform"
            >
              <ChevronLeft className="w-6 h-6 stroke-[3]" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            id="wizard-next-btn"
            onClick={handleNext}
            className="bg-[#2D6A4F] text-white px-8 py-5 rounded-[24px] text-2xl font-black shadow-xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-transform"
          >
            <span>{currentStep === totalSteps ? t.btnSeeSchemes : t.btnNext}</span>
            <ArrowRight className="w-8 h-8 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
};
