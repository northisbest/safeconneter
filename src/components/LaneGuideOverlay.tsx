import React from 'react';
import { ArrowUp, ArrowUpRight, ArrowUpLeft, AlertCircle } from 'lucide-react';

interface LaneGuideOverlayProps {
  totalLanes?: number;
  recommendedLane?: number;
  guideText?: string;
}

export const LaneGuideOverlay: React.FC<LaneGuideOverlayProps> = ({
  totalLanes = 4,
  recommendedLane = 2,
  guideText = '2번 차로를 따라 안전하게 직진하세요.',
}) => {
  const lanes = Array.from({ length: totalLanes }, (_, i) => i + 1);

  return (
    <div
      id="lane-guide-overlay"
      className="bg-slate-900/95 border-2 border-emerald-500 rounded-2xl p-3.5 shadow-2xl backdrop-blur-md animate-fadeIn"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-black text-emerald-400 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          안심 차선 유도 안내
        </span>
        <span className="text-xs font-bold text-slate-300">
          <strong className="text-emerald-400 font-extrabold">{recommendedLane}번</strong> 차로 권장
        </span>
      </div>

      {/* Visual Lanes Graphic */}
      <div className="flex items-center justify-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
        {lanes.map((laneNum) => {
          const isRecommended = laneNum === recommendedLane;
          return (
            <div
              key={laneNum}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-xl transition-all border ${
                isRecommended
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 ring-2 ring-emerald-400 shadow-lg scale-105'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <span className={`text-xs font-black mb-1 ${isRecommended ? 'text-slate-950' : 'text-slate-400'}`}>
                {laneNum}차로
              </span>
              <div className="h-8 flex items-center justify-center">
                <ArrowUp
                  className={`w-6 h-6 stroke-[3] ${
                    isRecommended ? 'text-slate-950 animate-bounce' : 'text-slate-500'
                  }`}
                />
              </div>
              {isRecommended && (
                <span className="text-[10px] font-black bg-slate-950 text-emerald-300 px-1.5 py-0.5 rounded-md mt-1">
                  추천
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs sm:text-sm font-bold text-center text-slate-200 mt-2">
        {guideText}
      </p>
    </div>
  );
};
