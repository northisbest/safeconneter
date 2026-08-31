import React from 'react';
import { MapPin, Car, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { Destination } from '../types/navigation';

interface NearDestinationCardProps {
  destination: Destination;
  onDismiss?: () => void;
}

export const NearDestinationCard: React.FC<NearDestinationCardProps> = ({ destination, onDismiss }) => {
  return (
    <div
      id="near-destination-card"
      className="absolute inset-x-3 bottom-24 z-30 animate-slideUp"
    >
      <div className="bg-gradient-to-br from-slate-900 to-slate-850 border-4 border-emerald-400 rounded-3xl p-5 shadow-2xl space-y-3 text-white">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-black text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
              목적지 100m 전 안내
            </span>
          </div>
          <span className="text-xs font-bold text-slate-400">서행하세요</span>
        </div>

        {/* Title */}
        <div>
          <h2 className="text-2xl font-black text-white">
            목적지에 거의 도착했습니다
          </h2>
          <p className="text-sm font-bold text-emerald-300 mt-0.5">
            "건물 입구와 편리한 주차장을 안내해드릴게요."
          </p>
        </div>

        {/* Entrance & Parking Details */}
        <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-2.5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold">주출입구 안내</span>
              <p className="font-extrabold text-base text-white">
                {destination.entranceInfo || '정문 1층 어르신 전용 드롭존 앞'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold">어르신 안심 주차</span>
              <p className="font-extrabold text-base text-white">
                {destination.parkingInfo || '지상 1층 넓은 주차면 이용 권장'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
