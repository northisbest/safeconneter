import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, X, Sparkles, Check, RefreshCw } from 'lucide-react';
import { ttsService } from '../services/ttsVoiceService';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResult: (spokenText: string) => void;
}

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({ isOpen, onClose, onResult }) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('듣고 있습니다. 편안하게 말씀하세요.');

  const sampleVoices = ['서울대학교병원', '우리집', '종로노인복지관', '이마트 청계천점', '광장시장'];

  useEffect(() => {
    if (!isOpen) {
      setIsListening(false);
      setTranscript('');
      return;
    }

    // Announce voice search prompt
    setStatusMessage('듣고 있습니다. 목적지를 편안하게 말씀해주세요.');
    setIsListening(true);
    ttsService.speak('어르신, 가실 목적지를 말씀해주세요.');

    // Check Web Speech Recognition API
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    let recognition: any = null;

    if (SpeechRecognition) {
      try {
        recognition = new SpeechRecognition();
        recognition.lang = 'ko-KR';
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const text = event.results[current][0].transcript;
          setTranscript(text);
          if (event.results[current].isFinal) {
            setStatusMessage(`"${text}" (으)로 검색합니다.`);
            setTimeout(() => {
              onResult(text);
              onClose();
            }, 900);
          }
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition fallback available:', e);
          setStatusMessage('음성을 다시 감지하고 있습니다. 아래 예시를 누르셔도 됩니다.');
        };

        recognition.start();
      } catch (err) {
        console.log('Voice recognition auto-start error:', err);
      }
    }

    return () => {
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {}
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSimulatedSelect = (text: string) => {
    setTranscript(text);
    setStatusMessage(`"${text}" (으)로 검색합니다.`);
    ttsService.speak(`${text}으로 경로를 안내합니다.`);
    setTimeout(() => {
      onResult(text);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-emerald-500 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5 text-white">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-sm font-bold text-emerald-400">음성 인식 중</span>
          </div>
          <button
            onClick={onClose}
            id="close-voice-modal-btn"
            className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 active:bg-slate-600 flex items-center justify-center text-slate-300 border border-slate-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Animated Mic Graphic */}
        <div className="py-4">
          <div className="relative inline-flex items-center justify-center">
            <div className="w-28 h-28 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 animate-ping absolute"></div>
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-xl shadow-emerald-500/40 z-10">
              <Mic className="w-12 h-12 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Spoken Text Box */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 min-h-[88px] flex flex-col items-center justify-center">
          {transcript ? (
            <p className="text-2xl font-black text-emerald-300 animate-pulse">
              "{transcript}"
            </p>
          ) : (
            <p className="text-lg font-bold text-slate-200">{statusMessage}</p>
          )}
          <p className="text-xs text-slate-400 mt-2">
            예: "서울대병원", "우리집", "종로구청"
          </p>
        </div>

        {/* Quick Voice Choice Shortcuts */}
        <div className="space-y-2 pt-1 text-left">
          <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>터치해서 바로 말씀하신 것으로 선택:</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {sampleVoices.map((item) => (
              <button
                key={item}
                onClick={() => handleSimulatedSelect(item)}
                className="bg-slate-800 hover:bg-emerald-900/60 active:bg-emerald-800 border border-slate-700 hover:border-emerald-500 text-white font-bold text-sm px-3.5 py-2.5 rounded-xl transition-all shadow-sm"
              >
                "{item}"
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          id="cancel-voice-search-btn"
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3.5 px-4 rounded-xl text-base border border-slate-700 min-h-[48px]"
        >
          직접 글자로 입력하기
        </button>
      </div>
    </div>
  );
};
