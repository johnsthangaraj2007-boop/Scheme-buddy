import React, { useState, useMemo } from 'react';
import { SupportedLanguage, UserProfile, Scheme } from './types';
import { ALL_SCHEMES } from './data/schemes';
import { TRANSLATIONS } from './data/translations';
import { speakText, stopSpeech } from './utils/speech';
import { Header } from './components/Header';
import { OnboardingWizard } from './components/OnboardingWizard';
import { SchemeList } from './components/SchemeList';
import { ApplicationGuide } from './components/ApplicationGuide';
import { DocumentChecklist } from './components/DocumentChecklist';
import { ApplicationTracker } from './components/ApplicationTracker';
import { HelpCenterLocator } from './components/HelpCenterLocator';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { BottomNav } from './components/BottomNav';

export const App: React.FC = () => {
  const [language, setLanguage] = useState<SupportedLanguage>('hi');
  const [activeTab, setActiveTab] = useState<'home' | 'schemes' | 'track' | 'centers'>('home');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);
  const [textSize, setTextSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState<boolean>(false);

  // Active user profile state from wizard
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Kisan Beneficiary',
    phone: '9840123456',
    ageGroup: '36_59',
    gender: 'male',
    occupation: 'farmer',
    landOwnership: 'small',
    incomeLevel: 'below_1lakh',
    state: 'Tamil Nadu',
    hasBplCard: true,
    hasKisanCreditCard: false,
    hasAadhaar: true,
    hasBankPassbook: true,
  });

  // Wizard completed state
  const [wizardCompleted, setWizardCompleted] = useState<boolean>(false);

  // Sub-views inside Schemes flow
  const [activeSchemeForGuide, setActiveSchemeForGuide] = useState<Scheme | null>(null);
  const [activeSchemeForDocs, setActiveSchemeForDocs] = useState<Scheme | null>(null);

  // Filter schemes matching the user's answers
  const eligibleSchemes = useMemo(() => {
    return ALL_SCHEMES.filter((scheme) => {
      const crit = scheme.eligibilityCriteria;
      if (!crit) return true;
      // 1. Occupation check
      if (crit.occupations && crit.occupations.length > 0 && !crit.occupations.includes(userProfile.occupation)) {
        return false;
      }
      // 2. Land ownership check
      if (crit.allowedLand && crit.allowedLand.length > 0 && !crit.allowedLand.includes(userProfile.landOwnership)) {
        return false;
      }
      // 3. Gender check
      if (crit.gender && crit.gender.length > 0 && !crit.gender.includes(userProfile.gender)) {
        return false;
      }
      // 4. Age check
      if (crit.minAge && userProfile.ageGroup === '18_35' && crit.minAge > 35) {
        return false;
      }
      if (crit.minAge && crit.minAge >= 60 && userProfile.ageGroup !== '60_plus') {
        return false;
      }
      // 5. Income check
      if (crit.allowedIncome && crit.allowedIncome.length > 0 && !crit.allowedIncome.includes(userProfile.incomeLevel)) {
        return false;
      }
      return true;
    });
  }, [userProfile]);

  // Global Read Aloud toggle handler
  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const t = TRANSLATIONS[language] || TRANSLATIONS.en;
    let textToRead = '';

    if (activeSchemeForGuide) {
      const name = activeSchemeForGuide.name[language] || activeSchemeForGuide.name.en;
      const desc = activeSchemeForGuide.shortDescription[language] || activeSchemeForGuide.shortDescription.en;
      textToRead = `${name}. ${desc}. Here are the numbered application steps.`;
    } else if (activeSchemeForDocs) {
      textToRead = `${t.docsTitle}. ${t.docsSubtitle}`;
    } else if (activeTab === 'home' && !wizardCompleted) {
      textToRead = `${t.wizardTitle}. ${t.wizardSubtitle}. Question: ${t.stepOccupation}`;
    } else if (activeTab === 'home' || activeTab === 'schemes') {
      textToRead = `${t.eligibleSchemesTitle}. You qualify for ${eligibleSchemes.length} direct government welfare benefits.`;
    } else if (activeTab === 'track') {
      textToRead = `${t.trackerTitle}. ${t.trackerSubtitle}`;
    } else if (activeTab === 'centers') {
      textToRead = `${t.locatorTitle}. ${t.locatorSubtitle}`;
    }

    setIsSpeaking(true);
    speakText(
      textToRead,
      language,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleWizardCompleted = () => {
    setWizardCompleted(true);
    setActiveTab('schemes');
    const t = TRANSLATIONS[language] || TRANSLATIONS.en;
    speakText(`Congratulations! Based on your answers, you qualify for ${eligibleSchemes.length} direct welfare schemes.`, language);
  };

  const handleRestartWizard = () => {
    setWizardCompleted(false);
    setActiveTab('home');
    setActiveSchemeForGuide(null);
    setActiveSchemeForDocs(null);
  };

  // Text size classes
  const textSizeClass =
    textSize === 'xlarge'
      ? 'text-lg'
      : textSize === 'large'
      ? 'text-base'
      : 'text-sm';

  return (
    <div className={`min-h-screen flex flex-col bg-[#FDFBF7] text-[#2D2A26] ${textSizeClass} pb-28`}>
      {/* Header */}
      <Header
        language={language}
        setLanguage={setLanguage}
        isSpeaking={isSpeaking}
        onToggleSpeech={handleToggleSpeech}
        lowDataMode={lowDataMode}
        setLowDataMode={setLowDataMode}
        textSize={textSize}
        setTextSize={setTextSize}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto py-6">
        {/* VIEW 1: Application Step Guide */}
        {activeSchemeForGuide ? (
          <ApplicationGuide
            scheme={activeSchemeForGuide}
            language={language}
            userProfile={userProfile}
            onBack={() => setActiveSchemeForGuide(null)}
            onNavigateToCenters={() => {
              setActiveSchemeForGuide(null);
              setActiveTab('centers');
            }}
          />
        ) : activeSchemeForDocs ? (
          /* VIEW 2: Document Checklist */
          <DocumentChecklist
            scheme={activeSchemeForDocs}
            language={language}
            onBack={() => setActiveSchemeForDocs(null)}
            onNavigateToCenters={() => {
              setActiveSchemeForDocs(null);
              setActiveTab('centers');
            }}
          />
        ) : activeTab === 'home' && !wizardCompleted ? (
          /* VIEW 3: Onboarding Questionnaire Wizard */
          <OnboardingWizard
            language={language}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            onComplete={handleWizardCompleted}
            lowDataMode={lowDataMode}
          />
        ) : activeTab === 'schemes' || (activeTab === 'home' && wizardCompleted) ? (
          /* VIEW 4: Qualified Schemes List */
          <SchemeList
            schemes={eligibleSchemes.length > 0 ? eligibleSchemes : ALL_SCHEMES}
            language={language}
            userProfile={userProfile}
            onSelectSchemeGuide={(scheme) => setActiveSchemeForGuide(scheme)}
            onSelectSchemeDocs={(scheme) => setActiveSchemeForDocs(scheme)}
            onRestartWizard={handleRestartWizard}
          />
        ) : activeTab === 'track' ? (
          /* VIEW 5: Application Status Tracker */
          <ApplicationTracker
            language={language}
            onNavigateToCenters={() => setActiveTab('centers')}
          />
        ) : activeTab === 'centers' ? (
          /* VIEW 6: Nearby Help Centers Locator */
          <HelpCenterLocator
            language={language}
          />
        ) : null}
      </main>

      {/* Voice Assistant AI Modal */}
      <VoiceAssistantModal
        language={language}
        userProfile={userProfile}
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
      />

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveSchemeForGuide(null);
          setActiveSchemeForDocs(null);
          setActiveTab(tab);
        }}
        language={language}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
      />
    </div>
  );
};

export default App;
