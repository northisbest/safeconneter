import React, { useState, useEffect } from 'react';
import {
  Search,
  Mic,
  MapPin,
  Navigation,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Clock,
  Car,
  Compass,
  RotateCcw,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { Destination, SafeRoute } from '../types/navigation';
import { KakaoMapView } from './KakaoMapView';
import { kakaoMapService } from '../services/kakaoMapService';
import { routeService } from '../services/routeService';
import { locationService, UserLocation } from '../services/locationService';
import { ttsService } from '../services/ttsVoiceService';

export type RoutePlanState =
  | 'state1_idle' // 목적지 입력 전
  | 'state2_ready' // 출발지 / 목적지 입력 완료
  | 'state3_calculating' // 경로 탐색 중
  | 'state4_calculated' // 경로 탐색 완료
  | 'state5_failed'; // 경로 탐색 실패

interface MainMapScreenProps {
  userLocation: UserLocation;
  onOpenVoiceSearch: () => void;
  onOpenSearch: () => void;
  onStartNavigation: (route: SafeRoute) => void;
  onProceedToBriefing?: (route: SafeRoute) => void;
  selectedDestination: Destination | null;
  onSelectDestination: (dest: Destination) => void;
  initialSafeRoute?: SafeRoute | null;
}

export const MainMapScreen: React.FC<MainMapScreenProps> = ({
  userLocation,
  onOpenVoiceSearch,
  onOpenSearch,
  onStartNavigation,
  onProceedToBriefing,
  selectedDestination,
  onSelectDestination,
  initialSafeRoute,
}) => {
  const [routeState, setRouteState] = useState<RoutePlanState>(
    initialSafeRoute ? 'state4_calculated' : selectedDestination ? 'state2_ready' : 'state1_idle'
  );
  const [computedRoute, setComputedRoute] = useState<SafeRoute | null>(initialSafeRoute || null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Origin point
  const originPoint = {
    lat: userLocation.lat,
    lng: userLocation.lng,
    name: userLocation.addressName || '현재 위치',
  };

  // If destination changed from outside
  useEffect(() => {
    if (selectedDestination) {
      setRouteState('state2_ready');
      setErrorMessage(null);
      // Auto-trigger safe route calculation
      handleCalculateRoute(selectedDestination);
    } else {
      setRouteState('state1_idle');
      setComputedRoute(null);
      setErrorMessage(null);
    }
  }, [selectedDestination]);

  // Execute Kakao Mobility Car Directions Route Calculation
  const handleCalculateRoute = async (targetDest?: Destination) => {
    const dest = targetDest || selectedDestination;
    if (!dest) {
      setRouteState('state1_idle');
      return;
    }

    setRouteState('state3_calculating');
    setErrorMessage(null);

    try {
      const result = await routeService.getSafeRoute(originPoint, dest);

      if (result.success && result.safeRoute) {
        setComputedRoute(result.safeRoute);
        setRouteState('state4_calculated');
        ttsService.speak(
          `목적지 ${dest.name}까지 안심 경로를 찾았습니다. 약 ${result.safeRoute.estimatedMinutes}분 소요됩니다.`
        );
      } else {
        setRouteState('state5_failed');
        setErrorMessage(
          result.errorMessage || '경로를 찾을 수 없습니다. 출발지와 목적지를 확인해주세요.'
        );
      }
    } catch (err: any) {
      console.warn('[MainMapScreen] Route calculation failed:', err);
      setRouteState('state5_failed');
      setErrorMessage(err?.message || '실제 경로를 탐색하는 중 오류가 발생했습니다.');
    }
  };

  const handleResetRoute = () => {
    setRouteState('state1_idle');
    setComputedRoute(null);
    setErrorMessage(null);
  };

  return (
    <div className="relative flex flex-col h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-950 text-white overflow-hidden select-none">
      {/* ========================================================================= */}
      {/* 9. 화면 비율 1 - 상단: 출발지 / 목적지 입력 바 (고대비, 어르신 큰 글씨) */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 border-b-2 border-slate-800 p-3 sm:p-4 z-20 shadow-xl space-y-2.5">
        {/* Origin Row */}
        <div className="flex items-center gap-2.5 bg-slate-950 border border-slate-750 rounded-2xl p-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-500/60 flex items-center justify-center shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-bold text-slate-400 block">출발지</span>
            <p className="text-sm sm:text-base font-extrabold text-slate-100 truncate">
              {userLocation.isRealGps ? originPoint.name : `${originPoint.name} (현재 위치)`}
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 shrink-0">
            {userLocation.isRealGps ? 'GPS 수신됨' : '기준 위치'}
          </span>
        </div>

        {/* Destination Row (Click to open search / voice search) */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSearch}
            id="main-map-destination-btn"
            className="flex-1 bg-slate-950 hover:bg-slate-800 border-2 border-emerald-500 rounded-2xl p-2.5 sm:p-3 flex items-center gap-2.5 text-left transition-all group"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-950 border border-blue-500/60 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-400 block">목적지</span>
              <p className="text-base sm:text-lg font-black text-white truncate">
                {selectedDestination ? selectedDestination.name : '어디로 가시나요? 터치하여 검색'}
              </p>
            </div>
            <Search className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
          </button>

          <button
            onClick={onOpenVoiceSearch}
            id="main-map-voice-search-btn"
            className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 p-3 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20 border-2 border-emerald-300 min-h-[54px] min-w-[58px]"
            title="음성으로 목적지 말씀하기"
          >
            <Mic className="w-5 h-5 stroke-[2.5]" />
            <span className="text-[10px] font-black">음성</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 9. 화면 비율 2 - 중앙: 실제 Kakao 지도 (충분한 높이 확보, flex-1) */}
      {/* ========================================================================= */}
      <div className="relative flex-1 w-full bg-slate-950 flex flex-col overflow-hidden min-h-[260px]">
        <KakaoMapView
          center={originPoint}
          currentLocation={{
            lat: userLocation.lat,
            lng: userLocation.lng,
            isRealGps: userLocation.isRealGps,
          }}
          originPoint={originPoint}
          destinationPoint={selectedDestination}
          safeRoute={computedRoute || undefined}
          level={computedRoute ? 5 : 3}
          showControls={true}
          locationError={userLocation.errorMessage}
        />
      </div>

      {/* ========================================================================= */}
      {/* 9. 화면 비율 3 - 하단: 경로 정보 및 안내 상태 UI (상태 1 ~ 5) */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 border-t-2 border-slate-800 p-4 z-20 shadow-2xl space-y-3">
        {/* ------------------------------------------------------------- */}
        {/* 상태 1: 목적지 입력 전 (목적지 선택 유도 및 원터치 퀵 버튼) */}
        {/* ------------------------------------------------------------- */}
        {routeState === 'state1_idle' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>목적지를 선택하시면 실제 도로 경로를 탐색합니다</span>
              </span>
            </div>

            <button
              onClick={onOpenSearch}
              id="idle-start-search-btn"
              className="w-full bg-slate-800 hover:bg-slate-750 active:bg-slate-700 border border-slate-700 hover:border-emerald-500 rounded-2xl py-4 px-4 flex items-center justify-between text-left transition-all min-h-[58px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-400 flex items-center justify-center border border-emerald-800">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-white">장소 및 목적지 검색</h4>
                  <p className="text-xs text-slate-400">병원, 마트, 복지관, 자택 등</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 상태 2: 출발지 / 목적지 입력 완료 ('경로 탐색' 버튼 활성화) */}
        {/* ------------------------------------------------------------- */}
        {routeState === 'state2_ready' && selectedDestination && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse"></span>
                <span className="font-bold text-sm text-white truncate max-w-[220px]">
                  {selectedDestination.name}
                </span>
              </div>
              <span className="text-xs font-black text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                탐색 준비 완료
              </span>
            </div>

            <button
              onClick={() => handleCalculateRoute()}
              id="calculate-route-trigger-btn"
              className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-black text-xl py-4 sm:py-4.5 px-6 rounded-2xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2.5 transition-all border-2 border-emerald-300 min-h-[60px] cursor-pointer"
            >
              <Navigation className="w-6 h-6 stroke-[2.5]" />
              <span>안심 경로 탐색</span>
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 상태 3: 경로 탐색 중 ('안전한 경로를 찾고 있습니다.') */}
        {/* ------------------------------------------------------------- */}
        {routeState === 'state3_calculating' && (
          <div className="bg-slate-950 border-2 border-emerald-500/60 rounded-2xl p-5 text-center space-y-3 animate-pulse">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-white">
                안전한 실제 도로 경로를 찾고 있습니다...
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                카카오모빌리티 도로망과 고령자 안심 주행 기준을 적용 중입니다.
              </p>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 상태 4: 경로 탐색 완료 (총 거리, 소요시간, 안심 안내 시작 버튼) */}
        {/* ------------------------------------------------------------- */}
        {routeState === 'state4_calculated' && computedRoute && (
          <div className="space-y-3 animate-fadeIn">
            {/* Senior-Friendly Big Summary Card */}
            <div className="bg-slate-950 border-2 border-emerald-500/80 rounded-2xl p-3.5 sm:p-4 space-y-2.5 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 block">
                    카카오 실제 도로 기반 안심 경로
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-3xl sm:text-4xl font-black text-white">
                      약 {computedRoute.estimatedMinutes}
                    </span>
                    <span className="text-lg font-bold text-emerald-400">분</span>
                    <span className="text-slate-400 text-sm font-bold ml-2">
                      (약 {computedRoute.totalDistanceKm}km)
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center gap-1 bg-emerald-950 text-emerald-300 border border-emerald-700/80 px-2.5 py-1 rounded-xl text-xs font-black">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>안전 점수 {computedRoute.safetyScore}점</span>
                  </div>
                </div>
              </div>

              {/* Safety notice */}
              <p className="text-xs text-slate-300 bg-slate-900 p-2 rounded-xl border border-slate-800 flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span>{computedRoute.summaryReason}</span>
              </p>
            </div>

            {/* Big Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetRoute}
                id="reselect-destination-btn"
                className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-4 px-3.5 rounded-2xl border border-slate-700 flex items-center justify-center gap-1.5 min-h-[58px] transition-all"
                title="목적지 다시 선택"
              >
                <RotateCcw className="w-5 h-5" />
                <span className="text-xs sm:text-sm font-black">다시 선택</span>
              </button>

              {onProceedToBriefing && (
                <button
                  onClick={() => onProceedToBriefing(computedRoute)}
                  id="briefing-from-main-btn"
                  className="bg-amber-950/80 hover:bg-amber-900 text-amber-300 font-extrabold py-4 px-3.5 rounded-2xl border border-amber-600/70 flex items-center justify-center gap-1.5 min-h-[58px] transition-all"
                  title="출발 전 주의 구간 브리핑 확인"
                >
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="text-xs sm:text-sm font-black">위험 브리핑</span>
                </button>
              )}

              <button
                onClick={() => onStartNavigation(computedRoute)}
                id="start-nav-from-main-btn"
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-black text-lg sm:text-xl py-4 px-4 rounded-2xl shadow-xl shadow-emerald-500/40 flex items-center justify-center gap-2 transition-all border-2 border-emerald-300 min-h-[58px] cursor-pointer"
              >
                <Navigation className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
                <span>안내 시작</span>
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 상태 5: 경로 탐색 실패 (실제 Kakao API 에러 상세 안내 및 재시도) */}
        {/* ------------------------------------------------------------- */}
        {routeState === 'state5_failed' && (
          <div className="bg-rose-950/95 border-2 border-rose-600 rounded-2xl p-4 space-y-3 animate-fadeIn">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h4 className="font-black text-base text-rose-100">
                  Kakao 경로 API 오류
                </h4>
                <div className="text-xs text-rose-200 mt-1 font-mono whitespace-pre-wrap leading-relaxed bg-black/40 p-2.5 rounded-xl border border-rose-800/80">
                  {errorMessage || 'API 호출에 실패하였습니다.'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleResetRoute}
                id="failed-state-back-btn"
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-200 text-sm font-bold py-3 px-4 rounded-xl border border-slate-700 transition-all"
              >
                목적지 다시 선택
              </button>

              <button
                onClick={() => handleCalculateRoute()}
                id="failed-state-retry-btn"
                className="flex-1 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white text-sm font-black py-3 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>다시 시도</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
