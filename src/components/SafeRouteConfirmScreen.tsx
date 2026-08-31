import React from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Navigation,
  Sparkles,
  ShieldCheck,
  Play,
  RotateCcw,
  Clock,
  MapPin,
  AlertTriangle,
  ChevronRight,
  Edit2,
  RefreshCw,
} from 'lucide-react';
import { SafeRoute } from '../types/navigation';
import { KakaoMapView } from './KakaoMapView';

interface SafeRouteConfirmScreenProps {
  safeRoute: SafeRoute;
  onStartNavigation: () => void;
  onStartBriefing: () => void;
  onBack: () => void;
  onOpenOriginSearch?: () => void;
  onOpenDestinationSearch?: () => void;
  onResetOriginToCurrentGps?: () => void;
  onSwapOriginDestination?: () => void;
  isCustomOrigin?: boolean;
}

export const SafeRouteConfirmScreen: React.FC<SafeRouteConfirmScreenProps> = ({
  safeRoute,
  onStartNavigation,
  onStartBriefing,
  onBack,
  onOpenOriginSearch,
  onOpenDestinationSearch,
  onResetOriginToCurrentGps,
  onSwapOriginDestination,
  isCustomOrigin = false,
}) => {
  const originCoord = safeRoute.waypoints?.[0] || {
    lat: safeRoute.origin?.lat || 37.5824,
    lng: safeRoute.origin?.lng || 127.0016,
  };

  return (
    <div className="relative w-full h-[calc(100vh-68px)] bg-slate-950 overflow-hidden font-sans select-none">
      {/* 1. Background Real Kakao Map with Route & Hazards */}
      <div className="absolute inset-0 z-0">
        <KakaoMapView
          center={originCoord}
          level={4}
          safeRoute={safeRoute}
          destinationPoint={safeRoute.destination}
          originPoint={{
            lat: safeRoute.origin?.lat || originCoord.lat,
            lng: safeRoute.origin?.lng || originCoord.lng,
            name: safeRoute.originName,
          }}
        />
      </div>

      {/* 2. Top Floating Origin & Destination Route Card (Reference: 경로 확인 화면) */}
      <div className="absolute top-3 left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto z-20">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 p-3 text-slate-800 flex items-center gap-2 sm:gap-3">
          {/* Back Button */}
          <button
            onClick={onBack}
            id="route-confirm-back-btn"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shrink-0"
            title="뒤로가기"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Input Boxes for Origin & Destination */}
          <div className="flex-1 space-y-1.5 min-w-0">
            {/* Origin Box (Clickable to change origin) */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenOriginSearch}
                id="route-confirm-origin-click-box"
                className="flex-1 bg-slate-100 hover:bg-emerald-50 active:bg-emerald-100 rounded-xl px-3 py-1.5 flex items-center justify-between gap-2 border border-slate-200 hover:border-emerald-400 transition-all text-left group"
                title="출발지 변경하기"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span className="text-xs sm:text-sm font-extrabold text-slate-800 truncate group-hover:text-emerald-700">
                    {safeRoute.originName || '현재 위치'}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                  <Edit2 className="w-3 h-3" />
                  <span>변경</span>
                </div>
              </button>

              {/* Reset to Current GPS Location Button (shown when custom origin is set) */}
              {isCustomOrigin && onResetOriginToCurrentGps && (
                <button
                  onClick={onResetOriginToCurrentGps}
                  id="reset-origin-to-gps-btn"
                  className="bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white p-2 rounded-xl text-xs font-black shrink-0 shadow-md flex items-center gap-1"
                  title="현재 내 GPS 위치로 되돌리기"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">내 위치</span>
                </button>
              )}
            </div>

            {/* Destination Box (Clickable to change destination) */}
            <button
              onClick={onOpenDestinationSearch}
              id="route-confirm-dest-click-box"
              className="w-full bg-slate-100 hover:bg-blue-50 active:bg-blue-100 rounded-xl px-3 py-1.5 flex items-center justify-between gap-2 border border-slate-200 hover:border-blue-400 transition-all text-left group"
              title="목적지 변경하기"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
                <span className="text-xs sm:text-sm font-black text-blue-700 underline underline-offset-2 truncate group-hover:text-blue-800">
                  {safeRoute.destination.name}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded shrink-0">
                <Edit2 className="w-3 h-3" />
                <span>변경</span>
              </div>
            </button>
          </div>

          {/* Swap Origin/Dest Icon button */}
          <button
            onClick={onSwapOriginDestination}
            id="swap-route-icon-btn"
            className="w-9 h-9 rounded-xl border border-slate-250 hover:bg-slate-100 active:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shrink-0"
            title="출발지와 목적지 맞바꾸기"
          >
            <ArrowUpDown className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* 3. Bottom Floating Safe Route Card (Reference: 경로 확인 화면) */}
      <div className="absolute bottom-4 left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto z-20">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-250 p-4 sm:p-5 text-slate-900 space-y-4">
          {/* Title & Duration Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <h3 className="text-lg sm:text-xl font-black text-blue-600 tracking-tight">
                  안심 경로
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-bold leading-tight">
                출발 전 위험 브리핑으로 경로의 주요 위험 요소를 시뮬레이션합니다
              </p>
            </div>

            <div className="text-right shrink-0 pl-2">
              <div className="text-2xl sm:text-3xl font-black text-blue-600 tracking-tight">
                {safeRoute.estimatedMinutes}분
              </div>
              <span className="text-xs font-extrabold text-slate-500">
                {safeRoute.totalDistanceKm}km
              </span>
            </div>
          </div>

          {/* Key Hazard Summary Badge */}
          <div className="bg-blue-50/80 rounded-2xl p-2.5 sm:p-3 border border-blue-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-blue-900">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <span>주요 주의 구간 {safeRoute.riskPoints.length || 6}곳 사전 분석 완료</span>
            </div>
            <button
              onClick={onStartBriefing}
              id="preview-briefing-quick-btn"
              className="text-xs font-black text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
            >
              <span>미리보기</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Two Action Buttons matching Wireframe ([취소], [위험 브리핑 시작]) */}
          <div className="flex items-center gap-3 pt-1">
            {/* Cancel Button */}
            <button
              onClick={onBack}
              id="route-confirm-cancel-btn"
              className="bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-700 font-extrabold text-sm sm:text-base py-3.5 px-5 rounded-2xl transition-colors min-w-[90px] flex items-center justify-center cursor-pointer"
            >
              취소
            </button>

            {/* Start Briefing / Navigation Main Action */}
            <button
              onClick={onStartBriefing}
              id="route-confirm-start-briefing-btn"
              className="flex-1 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-black text-base sm:text-lg py-3.5 px-5 rounded-2xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all border border-blue-400 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white stroke-white" />
              <span>위험 브리핑 시작</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
