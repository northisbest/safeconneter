import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, ShieldCheck, Home, Clock, Navigation, Heart, Award, ArrowRight } from 'lucide-react';
import { SafeRoute } from '../types/navigation';
import { ttsService } from '../services/ttsVoiceService';

interface ArrivalScreenProps {
  safeRoute: SafeRoute;
  onReturnHome: () => void;
}

export const ArrivalScreen: React.FC<ArrivalScreenProps> = ({ safeRoute, onReturnHome }) => {
  useEffect(() => {
    // Fire celebratory confetti for safe driving completion
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#f59e0b', '#3b82f6'],
      });
    } catch (e) {}

    const text = `수고하셨습니다. 목적지 ${safeRoute.destination.name}에 안전하게 도착하셨습니다. 오늘도 안전 운전해주셔서 감사합니다.`;
    ttsService.speak(text);
  }, [safeRoute]);

  return (
    <div className="flex flex-col min-h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-900 text-white p-5 space-y-5 animate-fadeIn justify-between pb-10">
      {/* Top Success Badge */}
      <div className="flex flex-col items-center text-center mt-4">
        <div className="relative mb-5">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-2xl shadow-emerald-500/30 border-4 border-slate-800">
            <CheckCircle2 className="w-14 h-14 stroke-[2.5]" />
          </div>
          <div className="absolute -bottom-2 bg-slate-900 text-emerald-400 font-extrabold text-xs px-3 py-1 rounded-full border border-emerald-500 shadow-md">
            도착 완료
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          수고하셨습니다!
        </h1>
        <p className="text-xl font-bold text-emerald-400 mt-1">
          {safeRoute.destination.name}
        </p>
        <p className="text-sm text-slate-300 mt-2 max-w-xs leading-relaxed">
          오늘도 안전수칙을 지켜 목적지까지 편안하게 운전을 마치셨습니다.
        </p>
      </div>

      {/* Driving Summary Card */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="font-extrabold text-base text-white">안전 주행 요약</span>
          </div>
          <span className="text-xs font-black text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
            안전 지수 {safeRoute.safetyScore}점 달성
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-750 text-center">
            <span className="text-xs text-slate-400 font-bold block">총 주행시간</span>
            <p className="text-2xl font-black text-white mt-0.5">
              {safeRoute.estimatedMinutes}분
            </p>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-750 text-center">
            <span className="text-xs text-slate-400 font-bold block">총 주행거리</span>
            <p className="text-2xl font-black text-white mt-0.5">
              {safeRoute.totalDistanceKm}km
            </p>
          </div>
        </div>

        {/* Hazard Passing Success Notice */}
        <div className="bg-emerald-950/60 border border-emerald-800/80 rounded-2xl p-4 flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
          <p className="text-xs sm:text-sm font-bold text-emerald-200 leading-snug">
            사고다발 및 스쿨존 <strong className="text-white font-extrabold">{safeRoute.riskPoints.length}개 주의 구간</strong>을 모두 안전속도로 무사히 통과하셨습니다.
          </p>
        </div>
      </div>

      {/* Return to Home CTA */}
      <div className="pt-2">
        <button
          onClick={onReturnHome}
          id="arrival-return-home-btn"
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-black text-2xl py-5 px-6 rounded-2xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] border-2 border-emerald-300 min-h-[64px]"
        >
          <Home className="w-7 h-7 stroke-[2.5]" />
          <span>안전이음 홈으로 가기</span>
        </button>
      </div>
    </div>
  );
};
