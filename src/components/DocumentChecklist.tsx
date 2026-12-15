import React, { useState } from 'react';
import { SchemeDocument, SupportedLanguage, Scheme } from '../types';
import { REQUIRED_DOCUMENTS } from '../data/schemes';
import { TRANSLATIONS } from '../data/translations';
import { speakText } from '../utils/speech';
import { 
  Volume2, 
  CheckCircle2, 
  ArrowLeft, 
  Sparkles,
  Building
} from 'lucide-react';

interface DocumentChecklistProps {
  scheme?: Scheme;
  language: SupportedLanguage;
  onBack: () => void;
  onNavigateToCenters: () => void;
}

const getDocumentEmoji = (id: string) => {
  switch (id) {
    case 'aadhaar': return '🪪';
    case 'bank_passbook': return '🏦';
    case 'land_record': return '📜';
    case 'ration_card': return '🍚';
    case 'job_card': return '🛠️';
    case 'income_certificate': return '📑';
    case 'passport_photo': return '📸';
    default: return '📄';
  }
};

export const DocumentChecklist: React.FC<DocumentChecklistProps> = ({
  scheme,
  language,
  onBack,
  onNavigateToCenters,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [readyDocs, setReadyDocs] = useState<string[]>(['aadhaar']);

  // Filter documents required for the specific scheme, or show all general documents
  const activeDocs: SchemeDocument[] = scheme
    ? REQUIRED_DOCUMENTS.filter((d) => scheme.keyDocuments.includes(d.id))
    : REQUIRED_DOCUMENTS;

  const toggleDoc = (id: string) => {
    if (readyDocs.includes(id)) {
      setReadyDocs(readyDocs.filter((d) => d !== id));
    } else {
      setReadyDocs([...readyDocs, id]);
    }
  };

  const readDocAloud = (doc: SchemeDocument) => {
    const name = doc.name[language] || doc.name.en;
    const desc = doc.description[language] || doc.description.en;
    const tip = doc.howToGet[language] || doc.howToGet.en;
    speakText(`${name}. ${desc}. How to find: ${tip}`, language);
  };

  const readinessPercent = Math.round((readyDocs.length / activeDocs.length) * 100);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
        <button
          id="docs-back-btn"
          onClick={onBack}
          className="self-start flex items-center gap-2 bg-[#F1EFE7] text-[#2D2A26] px-4 py-2 rounded-2xl font-black text-sm border-2 border-[#D4CDBE] hover:bg-[#E6E0D4] active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.btnBack}</span>
        </button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-[#FEF3E2] text-[#FF7B00] border border-[#FF7B00]/30 text-xs font-black px-3 py-0.5 rounded-full">
                {scheme ? scheme.title[language] || scheme.title.en : 'All Welfare Schemes'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
              {t.docsTitle}
            </h2>
            <p className="text-base font-bold text-[#52796F] mt-1">
              {t.docsSubtitle}
            </p>
          </div>

          <div className="bg-[#D8F3DC] text-[#1B4332] p-4 rounded-3xl text-3xl font-black border-2 border-[#2D6A4F]/20 flex flex-col items-center">
            <span>📋</span>
            <span className="text-sm mt-1">{readyDocs.length}/{activeDocs.length}</span>
          </div>
        </div>

        {/* Readiness Meter */}
        <div className="bg-[#F9F7F2] p-4 rounded-2xl border border-[#E6E0D4]">
          <div className="flex items-center justify-between font-black text-sm text-[#1B4332] mb-2">
            <span>{t.readyScore} ({readyDocs.length} of {activeDocs.length} Ready)</span>
            <span className="text-[#FF7B00]">{readinessPercent}%</span>
          </div>
          <div className="w-full bg-[#E6E0D4] h-3.5 rounded-full overflow-hidden">
            <div
              className="bg-[#2D6A4F] h-full transition-all duration-300 rounded-full"
              style={{ width: `${readinessPercent}%` }}
            />
          </div>
          {readinessPercent === 100 && (
            <p className="text-xs sm:text-sm font-black text-[#2D6A4F] mt-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FF7B00]" />
              <span>{t.allDocsReady}</span>
            </p>
          )}
        </div>
      </div>

      {/* DOCUMENT CARDS WITH VISUAL SAMPLES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {activeDocs.map((doc) => {
          const docName = doc.name[language] || doc.name.en;
          const docDesc = doc.description[language] || doc.description.en;
          const docHowToGet = doc.howToGet[language] || doc.howToGet.en;
          const isReady = readyDocs.includes(doc.id);
          const docEmoji = getDocumentEmoji(doc.id);

          return (
            <div
              key={doc.id}
              id={`doc-card-${doc.id}`}
              className={`bg-white rounded-[32px] border-4 p-6 shadow-sm flex flex-col justify-between transition-all ${
                isReady
                  ? 'border-[#2D6A4F] bg-[#D8F3DC]/20 ring-2 ring-[#D8F3DC]'
                  : 'border-[#E6E0D4] hover:border-[#D4CDBE]'
              }`}
            >
              <div>
                {/* Header with Icon and Audio button */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#F1EFE7] text-3xl p-3 rounded-2xl border border-[#D4CDBE]">
                      {docEmoji}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[#1B4332] leading-tight">
                        {docName}
                      </h3>
                      <span className="text-xs font-bold text-[#FF7B00]">
                        {doc.required ? 'Mandatory Original Required' : 'Optional / If applicable'}
                      </span>
                    </div>
                  </div>

                  <button
                    id={`read-doc-${doc.id}`}
                    onClick={() => readDocAloud(doc)}
                    className="bg-[#F1EFE7] text-[#2D2A26] p-2.5 rounded-xl hover:bg-[#D8F3DC] border border-[#D4CDBE] active:scale-95 transition-transform"
                    title={t.readAloud}
                  >
                    <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
                  </button>
                </div>

                {/* Visual Sample Container */}
                <div className="bg-[#F9F7F2] border-2 border-dashed border-[#D4CDBE] rounded-2xl p-4 mb-4 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl bg-white border border-[#E6E0D4] flex flex-col items-center justify-center p-1 text-center shadow-xs">
                    <span className="text-2xl">{docEmoji}</span>
                    <span className="text-[9px] font-black text-[#52796F] truncate w-full">SAMPLE</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#2D2A26] leading-tight">
                      {docDesc}
                    </p>
                  </div>
                </div>

                {/* Where to find tip */}
                <div className="bg-[#FEF3E2] border border-[#FF7B00]/30 p-3 rounded-xl mb-4 text-xs font-bold text-[#B06000] flex items-start gap-2">
                  <span className="text-base">📍</span>
                  <span><strong>Where to find:</strong> {docHowToGet}</span>
                </div>
              </div>

              {/* Ready Checkbox Button */}
              <button
                id={`check-doc-${doc.id}`}
                onClick={() => toggleDoc(doc.id)}
                className={`w-full py-3.5 px-4 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 transition-all active:scale-98 ${
                  isReady
                    ? 'bg-[#2D6A4F] text-white shadow-md'
                    : 'bg-[#F1EFE7] text-[#1B4332] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4]'
                }`}
              >
                <CheckCircle2 className={`w-5 h-5 ${isReady ? 'text-white' : 'text-[#2D6A4F]'}`} />
                <span>{isReady ? 'Ready & Verified' : t.iHaveThisDoc}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* CSC Help Desk Footer */}
      <div className="bg-white rounded-[32px] border-4 border-[#2D6A4F] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-2xl font-black text-[#1B4332]">
            Missing any document or need photo copies?
          </h3>
          <p className="text-base font-bold text-[#52796F] mt-1">
            CSC Centers offer Aadhaar updating, photo printing, and land record downloads for ₹20-30.
          </p>
        </div>

        <button
          id="docs-find-csc-btn"
          onClick={onNavigateToCenters}
          className="w-full md:w-auto bg-[#2D6A4F] text-white px-7 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-[#1B4332] active:scale-95 shadow-md transition-transform"
        >
          <Building className="w-6 h-6" />
          <span>{t.tabHelpCenters}</span>
        </button>
      </div>
    </div>
  );
};
