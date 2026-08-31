import React from 'react';
import { RefreshCw, Compass, ShieldCheck } from 'lucide-react';

interface RouteDeviationModalProps {
  onRecalculate: () => void;
}

export const RouteDeviationModal: React.FC<RouteDeviationModalProps> = ({ onRecalculate }) => {
  return (
    <div
      id="route-deviation-modal"
      className="absolute inset-x-3 top-20 z-40 animate-slideDown"
    >
      <div className="bg-amber-600 text-white border-4 border-white rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-black/25 flex items-center justify-center shrink-0">
            <RefreshCw className="w-8 h-8 text-white animate-spin" />
          </div>
          <div>
            <span className="text-xs font-black bg-black/30 px-2.5 py-0.5 rounded-full uppercase">
              경로 재탐색
            </span>
            <h2 className="text-2xl font-black mt-0.5">
              경로를 벗어나셨습니다
            </h2>
          </div>
        </div>

        <div className="bg-black/30 rounded-2xl p-4 border border-white/20">
          <p className="text-base sm:text-lg font-bold text-white leading-snug">
            "당황하지 마시고 직진하세요.<br />
            어르신을 위한 <strong className="underline decoration-emerald-300">새로운 안심 경로</strong>를 탐색 중입니다."
          </p>
        </div>

        <button
          onClick={onRecalculate}
          id="manual-reroute-btn"
          className="w-full bg-slate-950 hover:bg-slate-900 active:bg-slate-850 text-emerald-400 font-black text-lg py-3.5 px-4 rounded-xl border border-emerald-400/60 flex items-center justify-center gap-2 shadow-lg min-h-[52px]"
        >
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>안심 경로 즉시 재안내</span>
        </button>
      </div>
    </div>
  );
};
