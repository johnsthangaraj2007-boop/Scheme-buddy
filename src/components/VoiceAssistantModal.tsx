import React, { useState } from 'react';
import { SupportedLanguage, UserProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { speakText, stopSpeech, startVoiceRecognition, isRecognitionSupported } from '../utils/speech';
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  X, 
  Bot, 
  User, 
  ArrowRight,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

interface VoiceAssistantModalProps {
  language: SupportedLanguage;
  userProfile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  language,
  userProfile,
  isOpen,
  onClose,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: language === 'hi' 
        ? 'नमस्ते! मैं आपका योजना साथी हूँ। आप मुझसे किसी भी सरकारी योजना के बारे में बोलकर या लिखकर पूछ सकते हैं।'
        : language === 'ta'
        ? 'வணக்கம்! நான் உங்கள் திட்டம் நண்பன். அரசு திட்டங்கள் குறித்து எந்த கேள்வியையும் என்னிடம் கேட்கலாம்.'
        : 'Hello! I am your Scheme Buddy assistant. Ask me anything about welfare schemes, documents, or eligibility in simple words.',
    },
  ]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/ask-buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend,
          language,
          userProfile,
        }),
      });

      const data = await response.json();
      const answer = data.answer || 'I am ready to help. Please visit your nearest CSC center for offline assistance.';

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: answer,
      };

      setMessages((prev) => [...prev, botMsg]);
      // Automatically read aloud the answer for low-literacy users
      speakText(answer, language);
    } catch (err) {
      console.error('AI Ask error', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'Sorry, I had trouble connecting. Please try asking again or visit your local CSC center.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartVoice = () => {
    if (!isRecognitionSupported()) {
      alert('Microphone input is not supported in this browser. Please type or tap the suggested questions.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    startVoiceRecognition(
      language,
      (transcript) => {
        setIsListening(false);
        setInputQuery(transcript);
        handleSendMessage(transcript);
      },
      (err) => {
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-[36px] border-4 border-[#1B4332] max-w-2xl w-full h-[90vh] max-h-[750px] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header in Natural Tones theme */}
        <div className="bg-[#1B4332] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#FF7B00] text-white p-2.5 rounded-2xl">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black">
                {t.aiAssistantTitle}
              </h3>
              <p className="text-xs font-bold text-[#D8F3DC]">
                {t.aiAssistantSubtitle}
              </p>
            </div>
          </div>

          <button
            id="close-voice-modal-btn"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-2xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Suggested Quick Questions Bar */}
        <div className="bg-[#F1EFE7] p-3 border-b-2 border-[#E6E0D4] overflow-x-auto flex items-center gap-2">
          <span className="text-xs font-black text-[#52796F] whitespace-nowrap pl-1">
            {t.sampleQuestions}
          </span>
          <button
            onClick={() => handleSendMessage(t.sampleQ1)}
            className="bg-white hover:bg-[#D8F3DC] text-[#1B4332] border border-[#D4CDBE] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shadow-xs"
          >
            🌾 {t.sampleQ1}
          </button>
          <button
            onClick={() => handleSendMessage(t.sampleQ2)}
            className="bg-white hover:bg-[#D8F3DC] text-[#1B4332] border border-[#D4CDBE] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shadow-xs"
          >
            🏠 {t.sampleQ2}
          </button>
          <button
            onClick={() => handleSendMessage(t.sampleQ3)}
            className="bg-white hover:bg-[#D8F3DC] text-[#1B4332] border border-[#D4CDBE] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shadow-xs"
          >
            🏥 {t.sampleQ3}
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 bg-[#FDFBF7]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] text-white flex items-center justify-center font-black shrink-0 text-lg shadow-sm">
                  🤖
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-[24px] p-4 font-bold text-base sm:text-lg leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-[#2D6A4F] text-white rounded-tr-none'
                    : 'bg-white text-[#1B4332] border-2 border-[#E6E0D4] rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.sender === 'assistant' && (
                  <button
                    onClick={() => speakText(msg.text, language)}
                    className="mt-2.5 pt-2 border-t border-[#E6E0D4] flex items-center gap-1.5 text-xs font-black text-[#2D6A4F] hover:text-[#1B4332]"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{t.readAloud}</span>
                  </button>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-10 h-10 rounded-2xl bg-[#FF7B00] text-white flex items-center justify-center font-black shrink-0 text-lg shadow-sm">
                  👤
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] text-white flex items-center justify-center text-lg">
                🤖
              </div>
              <div className="bg-white border-2 border-[#E6E0D4] rounded-[24px] p-4 text-sm font-black text-[#52796F] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF7B00] animate-spin" />
                <span>Scheme Buddy is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Controls: Big Mic + Text Input */}
        <div className="p-4 bg-white border-t-4 border-[#E6E0D4] flex items-center gap-3">
          {/* Big Voice Button */}
          <button
            id="voice-mic-input-btn"
            onClick={handleStartVoice}
            className={`p-4 rounded-2xl font-black text-lg transition-all active:scale-95 shadow-md flex items-center justify-center ${
              isListening
                ? 'bg-[#FF7B00] text-white ring-4 ring-[#FF7B00]/40 animate-pulse'
                : 'bg-[#D8F3DC] text-[#1B4332] border-2 border-[#2D6A4F]/40 hover:bg-[#bbf0c2]'
            }`}
            title="Press and Speak"
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6 text-[#2D6A4F]" />}
          </button>

          <input
            id="voice-assistant-input"
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder={isListening ? t.voiceSearching : t.askPlaceholder}
            className="flex-1 bg-[#F9F7F2] border-2 border-[#D4CDBE] focus:border-[#2D6A4F] rounded-2xl px-4 py-3.5 font-bold text-base sm:text-lg text-[#1B4332] outline-none"
          />

          <button
            id="voice-send-btn"
            onClick={() => handleSendMessage()}
            disabled={!inputQuery.trim() || loading}
            className="bg-[#2D6A4F] text-white p-4 rounded-2xl hover:bg-[#1B4332] disabled:opacity-50 active:scale-95 transition-transform"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
