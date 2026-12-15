export type SupportedLanguage = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'mr';

export type OccupationType =
  | 'farmer'
  | 'laborer'
  | 'vendor'
  | 'homemaker'
  | 'senior'
  | 'youth'
  | 'artisan'
  | 'other';

export type LandOwnershipType = 'landless' | 'small' | 'medium' | 'large';

export type IncomeLevelType = 'below_1lakh' | '1lakh_2.5lakh' | 'above_2.5lakh';

export type AgeGroupType = '18_35' | '36_59' | '60_plus';

export type GenderType = 'male' | 'female' | 'other';

export interface UserProfile {
  name: string;
  phone: string;
  ageGroup: AgeGroupType;
  gender: GenderType;
  occupation: OccupationType;
  landOwnership: LandOwnershipType;
  incomeLevel: IncomeLevelType;
  state: string;
  hasBplCard: boolean;
  hasKisanCreditCard: boolean;
  hasAadhaar: boolean;
  hasBankPassbook: boolean;
}

export interface SchemeStep {
  stepNumber: number;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  iconName: string;
  highlightTip?: Record<SupportedLanguage, string>;
}

export interface SchemeDocument {
  id: string;
  name: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  sampleImage: string;
  howToGet: Record<SupportedLanguage, string>;
  required: boolean;
}

export interface Scheme {
  id: string;
  code: string;
  title: Record<SupportedLanguage, string>;
  tagline: Record<SupportedLanguage, string>;
  category: 'agriculture' | 'housing' | 'employment' | 'health' | 'women_child' | 'pension' | 'business';
  benefitAmount: string;
  benefitPeriod: Record<SupportedLanguage, string>;
  benefitSummary: Record<SupportedLanguage, string>;
  ministry: string;
  badgeColor: string;
  iconName: string;
  eligibilityDescription: Record<SupportedLanguage, string>;
  eligibilityCriteria: {
    minAge?: number;
    maxAge?: number;
    occupations?: OccupationType[];
    allowedLand?: LandOwnershipType[];
    allowedIncome?: IncomeLevelType[];
    gender?: GenderType[];
    bplRequired?: boolean;
  };
  keyDocuments: string[]; // document IDs
  applicationSteps: SchemeStep[];
  helpline: string;
  officialPortalUrl: string;
  cscAssistanceAvailable: boolean;
}

export interface TrackedApplication {
  id: string;
  schemeId: string;
  schemeName: Record<SupportedLanguage, string>;
  applicantName: string;
  phone: string;
  submissionDate: string;
  status: 'approved' | 'in_progress' | 'action_needed';
  statusText: Record<SupportedLanguage, string>;
  currentStage: Record<SupportedLanguage, string>;
  nextStepAdvice: Record<SupportedLanguage, string>;
  officerInCharge: string;
  referenceOffice: string;
  timeline: {
    stage: Record<SupportedLanguage, string>;
    date: string;
    completed: boolean;
    active?: boolean;
    note?: Record<SupportedLanguage, string>;
  }[];
}

export interface HelpCenter {
  id: string;
  name: string;
  type: 'CSC' | 'Panchayat' | 'eSeva' | 'PostOffice';
  district: string;
  taluk: string;
  address: Record<SupportedLanguage, string>;
  distanceKm: number;
  phone: string;
  operatorName: string;
  openHours: string;
  isGovernmentCertified: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  audioUrl?: string;
}
