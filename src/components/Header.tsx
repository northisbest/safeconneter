import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Shield, PhoneCall, ArrowLeft, HelpCircle } from 'lucide-react';
import { ScreenType } from '../types/navigation';
import { ttsService } from '../services/ttsVoiceService';

interface HeaderProps {
  currentScreen: ScreenType;
  onBack?: () => void;
  onHelp?: () => void;
  onEmergency?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentScreen, onBack, onHelp, onEmergency }) => {
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = ttsService.subscribe((speaking) => {
      setIsSpeaking(speaking);
    });
    return () => unsubscribe();
  }, []);

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    ttsService.setMuted(nextMuted);
  };

  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'start':
        return '안전이음';
      case 'home':
        return '안전이음 홈';
      case 'home-map':
        return '안심 지도 경로';
      case 'search':
        return '목적지 검색';
      case 'risk-briefing':
        return '출발 전 위험 브리핑';
      case 'route-confirm':
        return '안심 경로 확인';
      case 'navigation':
        return '안심 주행 안내';
      case 'arrival':
        return '도착 완료';
      default:
        return '안전이음';
    }
  };

  return (
    <header className="bg-slate-900 text-white px-4 py-3 border-b border-slate-800 shadow-md sticky top-0 z-40">
      <div className="max-w-lg mx-auto flex items-center justify-between">
        {/* Left side: Back button or App Logo */}
        <div className="flex items-center gap-2">
          {onBack && currentScreen !== 'start' && currentScreen !== 'home' ? (
            <button
              onClick={onBack}
              id="header-back-btn"
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-white font-bold py-2 px-3.5 rounded-xl text-base transition-colors border border-slate-700 min-h-[48px]"
              aria-label="이전 화면으로 돌아가기"
            >
              <ArrowLeft className="w-6 h-6 text-emerald-400" />
              <span>이전</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
                <Shield className="w-6 h-6 text-slate-950 stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5">
                  안전이음
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                    어르신 전용
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Center / Screen indicator */}
        <div className="hidden sm:block text-center font-bold text-slate-200 text-sm">
          {getScreenTitle()}
        </div>

        {/* Right side controls: Sound TTS toggle & Emergency Call */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            id="header-sound-toggle-btn"
            className={`flex items-center gap-1.5 py-2 px-3 rounded-xl font-bold text-sm transition-all border min-h-[48px] ${
              isMuted
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-600/60 shadow-sm'
            }`}
            title={isMuted ? '음성 안내 켜기' : '음성 안내 끄기'}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-5 h-5 text-slate-400" />
                <span className="text-xs">음성 끔</span>
              </>
            ) : (
              <>
                <Volume2 className={`w-5 h-5 ${isSpeaking ? 'text-emerald-400 animate-pulse' : 'text-emerald-300'}`} />
                <span className="text-xs">음성 켬</span>
              </>
            )}
          </button>

          <button
            onClick={onEmergency}
            id="header-emergency-btn"
            className="flex items-center gap-1 bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-bold py-2 px-3 rounded-xl text-sm transition-colors border border-red-500 shadow-md min-h-[48px]"
            title="긴급 안심 전화 (112 / 가족)"
          >
            <PhoneCall className="w-5 h-5 text-white animate-pulse" />
            <span className="text-xs font-black">긴급</span>
          </button>
        </div>
      </div>
    </header>
  );
};
