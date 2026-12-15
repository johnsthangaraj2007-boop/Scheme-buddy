import { SupportedLanguage } from '../types';

let currentUtterance: SpeechSynthesisUtterance | null = null;

const LANG_CODE_MAP: Record<SupportedLanguage, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  en: 'en-IN',
};

export const isSpeechSupported = (): boolean => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

export const isRecognitionSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
};

export const stopSpeech = (): void => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
};

export const speakText = (
  text: string,
  lang: SupportedLanguage = 'hi',
  onStart?: () => void,
  onEnd?: () => void
): void => {
  if (!isSpeechSupported()) {
    console.warn('Speech synthesis not supported on this browser.');
    return;
  }

  stopSpeech();

  if (!text || text.trim() === '') return;

  // Clean text of emojis or brackets for natural speech
  const cleanText = text
    .replace(/[₹]/g, 'रुपये ')
    .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
    .replace(/[\u{2600}-\u{26FF}]/gu, '')
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const targetLangCode = LANG_CODE_MAP[lang] || 'hi-IN';
  utterance.lang = targetLangCode;
  utterance.rate = 0.88; // Slightly slower, clear cadence for rural audio understanding
  utterance.pitch = 1.0;

  // Attempt to select the most appropriate regional Indian voice
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(
    (v) => v.lang.toLowerCase().replace('_', '-') === targetLangCode.toLowerCase()
  ) || voices.find((v) => v.lang.includes(lang));

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onstart = () => {
    onStart?.();
  };

  utterance.onend = () => {
    currentUtterance = null;
    onEnd?.();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis error:', e);
    currentUtterance = null;
    onEnd?.();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
};

export const startVoiceRecognition = (
  lang: SupportedLanguage = 'hi',
  onResult: (transcript: string) => void,
  onError: (error: string) => void,
  onEnd: () => void
): (() => void) => {
  if (!isRecognitionSupported()) {
    onError('Speech recognition not supported.');
    onEnd();
    return () => {};
  }

  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  const recognition = new SpeechRecognition();
  recognition.lang = LANG_CODE_MAP[lang] || 'hi-IN';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    onResult(transcript);
  };

  recognition.onerror = (event: any) => {
    onError(event.error || 'Voice input error');
  };

  recognition.onend = () => {
    onEnd();
  };

  try {
    recognition.start();
  } catch (err: any) {
    onError(err.message || 'Could not start microphone');
    onEnd();
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      // ignore
    }
  };
};
