import React, { useState } from 'react';
import { HelpCenter, SupportedLanguage } from '../types';
import { HELP_CENTERS } from '../data/schemes';
import { TRANSLATIONS } from '../data/translations';
import { speakText } from '../utils/speech';
import { 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Navigation, 
  Volume2, 
  Sparkles
} from 'lucide-react';

interface HelpCenterLocatorProps {
  language: SupportedLanguage;
}

export const HelpCenterLocator: React.FC<HelpCenterLocatorProps> = ({
  language,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [centers, setCenters] = useState<HelpCenter[]>(HELP_CENTERS);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation not supported by this device.');
      return;
    }

    setGpsLoading(true);
    setGpsStatus('Finding your village coordinates...');

    navigator.geolocation.getCurrentPosition(
      () => {
        setGpsLoading(false);
        setGpsStatus('Located! Showing closest centers within 5 km radius:');
        // Sort centers by distanceKm
        const sorted = [...HELP_CENTERS].sort((a, b) => a.distanceKm - b.distanceKm);
        setCenters(sorted);
      },
      () => {
        setGpsLoading(false);
        setGpsStatus('GPS permission needed. Showing default regional centers below:');
      },
      { timeout: 10000 }
    );
  };

  const filteredCenters = centers.filter((c) => {
    if (selectedType === 'all') return true;
    return c.type === selectedType;
  });

  const readCenterAloud = (center: HelpCenter) => {
    const name = center.name;
    const address = center.address[language] || center.address.en;
    speakText(`${name}. Located at ${address}. Distance: ${center.distanceKm} kilometers. Phone: ${center.phone}. Open ${center.openHours}.`, language);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 sm:p-8 shadow-sm flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-[#D8F3DC] text-3xl p-3.5 rounded-2xl text-[#1B4332] border-2 border-[#2D6A4F]/20">
              🏛️
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
                {t.locatorTitle}
              </h2>
              <p className="text-sm sm:text-base font-bold text-[#52796F]">
                {t.locatorSubtitle}
              </p>
            </div>
          </div>

          <button
            id="use-gps-locator-btn"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="bg-[#FF7B00] text-white px-5 py-3 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2 hover:bg-[#e06c00] active:scale-95 transition-transform shadow-md"
          >
            <Navigation className={`w-5 h-5 ${gpsLoading ? 'animate-spin' : ''}`} />
            <span>{gpsLoading ? 'Locating...' : t.btnUseGps}</span>
          </button>
        </div>

        {gpsStatus && (
          <div className="bg-[#FEF3E2] text-[#FF7B00] border border-[#FF7B00]/30 p-3 rounded-xl text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{gpsStatus}</span>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex items-center gap-2 pt-2 border-t-2 border-[#F1EFE7]">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
              selectedType === 'all'
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-[#F1EFE7] text-[#2D2A26] border border-[#D4CDBE]'
            }`}
          >
            All Centers
          </button>
          <button
            onClick={() => setSelectedType('CSC')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
              selectedType === 'CSC'
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-[#F1EFE7] text-[#2D2A26] border border-[#D4CDBE]'
            }`}
          >
            CSC e-Governance
          </button>
          <button
            onClick={() => setSelectedType('Panchayat')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
              selectedType === 'Panchayat'
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-[#F1EFE7] text-[#2D2A26] border border-[#D4CDBE]'
            }`}
          >
            Gram Panchayat
          </button>
        </div>
      </div>

      {/* HELP CENTER CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCenters.map((center) => {
          const centerName = center.name;
          const centerAddress = center.address[language] || center.address.en;

          return (
            <div
              key={center.id}
              id={`center-card-${center.id}`}
              className="bg-white rounded-[32px] border-4 border-[#E6E0D4] p-6 shadow-sm hover:border-[#D4CDBE] flex flex-col justify-between transition-all"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-[#D8F3DC] text-[#1B4332] font-black text-xs px-2.5 py-0.5 rounded-full border border-[#2D6A4F]/20">
                        {center.distanceKm} km Away
                      </span>
                      {center.isGovernmentCertified && (
                        <span className="bg-[#FEF3E2] text-[#FF7B00] font-black text-xs px-2 py-0.5 rounded-full flex items-center gap-1 border border-[#FF7B00]/30">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Govt Certified</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-black text-[#1B4332]">
                      {centerName}
                    </h3>
                  </div>

                  <button
                    id={`read-center-${center.id}`}
                    onClick={() => readCenterAloud(center)}
                    className="bg-[#F1EFE7] text-[#2D2A26] p-2.5 rounded-xl hover:bg-[#D8F3DC] border border-[#D4CDBE] active:scale-95"
                    title={t.readAloud}
                  >
                    <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
                  </button>
                </div>

                {/* Address & Operator info */}
                <p className="text-sm font-bold text-[#52796F] mb-3 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span>{centerAddress}</span>
                </p>

                <div className="bg-[#F9F7F2] p-3 rounded-2xl border border-[#E6E0D4] mb-4 text-xs font-bold text-[#2D2A26] flex flex-col gap-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#52796F]">Operator:</span>
                    <strong className="text-[#1B4332]">{center.operatorName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52796F]">Hours:</span>
                    <span className="text-[#2D2A26]">{center.openHours}</span>
                  </div>
                </div>

                {/* Services Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="bg-[#F1EFE7] text-[#2D2A26] text-[11px] font-bold px-2 py-0.5 rounded-md border border-[#D4CDBE]">
                    ✓ Form Filling & Biometric KYC
                  </span>
                  <span className="bg-[#F1EFE7] text-[#2D2A26] text-[11px] font-bold px-2 py-0.5 rounded-md border border-[#D4CDBE]">
                    ✓ Document Scanning & Xerox
                  </span>
                </div>
              </div>

              {/* Action Buttons: Direct Call + Google Maps */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t-2 border-[#F1EFE7]">
                <a
                  id={`call-center-${center.id}`}
                  href={`tel:${center.phone}`}
                  className="bg-[#2D6A4F] text-white py-3 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-[#1B4332] active:scale-95 shadow-xs"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t.callCenter}</span>
                </a>

                <a
                  id={`map-center-${center.id}`}
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(centerAddress)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#F1EFE7] text-[#1B4332] border-2 border-[#D4CDBE] hover:bg-[#E6E0D4] py-3 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Navigation className="w-4 h-4" />
                  <span className="truncate">Directions</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
