import React from 'react';
import { Shield, Navigation, AlertCircle, HeartHandshake, ChevronRight, CheckCircle2 } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-900 text-white p-6 justify-between animate-fadeIn">
      {/* Top Banner & Visual Logo */}
      <div className="flex flex-col items-center text-center mt-6">
        <div className="relative mb-6">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 border-4 border-slate-800">
            <Shield className="w-16 h-16 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-full shadow-md border-2 border-slate-900 flex items-center gap-1">
            <span>75세+ 안심</span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
          안전이음
        </h1>
        <p className="text-xl sm:text-2xl font-bold text-emerald-400 mb-2 leading-relaxed">
          "안전한 길을 함께 안내해드릴게요."
        </p>
        <p className="text-base text-slate-300 max-w-xs leading-relaxed">
          가장 빠른 길보다 <strong className="text-white underline decoration-emerald-400 decoration-2">더 안전하고 편안한 길</strong>을 안내하는 어르신 맞춤형 내비게이션입니다.
        </p>
      </div>

      {/* Core Benefits for Elderly Drivers */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 my-6 space-y-4 shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 border border-amber-500/30">
            <AlertCircle className="w-5 h-5 font-bold" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">위험구간 미리 알림</h3>
            <p className="text-sm text-slate-300">사고다발, 스쿨존, 급경사를 300m 전에 큰 글씨와 음성으로 안내합니다.</p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/30">
            <Navigation className="w-5 h-5 font-bold" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">단 하나의 안심 경로</h3>
            <p className="text-sm text-slate-300">복잡한 선택지 없이 가장 완만하고 차선이 넓은 안전 경로만 제시합니다.</p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5 border border-blue-500/30">
            <HeartHandshake className="w-5 h-5 font-bold" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">크고 선명한 화면</h3>
            <p className="text-sm text-slate-300">눈이 편안한 고대비 화면과 큼직한 버튼으로 조작이 간편합니다.</p>
          </div>
        </div>
      </div>

      {/* Bottom CTA Button */}
      <div className="mt-auto pt-2 pb-4">
        <button
          onClick={onStart}
          id="start-screen-btn"
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-black text-2xl py-5 px-6 rounded-2xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] border-2 border-emerald-300 min-h-[64px]"
        >
          <span>안전이음 시작하기</span>
          <ChevronRight className="w-7 h-7 stroke-[3]" />
        </button>
        <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>경찰청 교통안전 위험데이터 기반 안심 안내</span>
        </p>
      </div>
    </div>
  );
};
