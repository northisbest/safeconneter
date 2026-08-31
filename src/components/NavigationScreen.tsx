import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CornerUpLeft,
  CornerUpRight,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { SafeRoute, RiskPoint, TBTStep, ExceptionType } from '../types/navigation';
import { KakaoMapView } from './KakaoMapView';
import { RiskAlertOverlay } from './RiskAlertOverlay';
import { LaneGuideOverlay } from './LaneGuideOverlay';
import { RouteDeviationModal } from './RouteDeviationModal';
import { NearDestinationCard } from './NearDestinationCard';
import { ttsService } from '../services/ttsVoiceService';

interface NavigationScreenProps {
  safeRoute: SafeRoute;
  onFinishNavigation: () => void;
  onCancelNavigation: () => void;
  onTriggerException: (type: ExceptionType) => void;
  locationError?: string;
}

export const NavigationScreen: React.FC<NavigationScreenProps> = ({
  safeRoute,
  onFinishNavigation,
  onCancelNavigation,
  onTriggerException,
  locationError,
}) => {
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentSpeedKmH, setCurrentSpeedKmH] = useState<number>(38);
  const [activeRisk, setActiveRisk] = useState<RiskPoint | null>(null);
  const [showLaneGuide, setShowLaneGuide] = useState<boolean>(false);
  const [isRouteDeviated, setIsRouteDeviated] = useState<boolean>(false);
  const [isNearDestination, setIsNearDestination] = useState<boolean>(false);

  const announcedRisksRef = useRef<Set<string>>(new Set());
  const announcedNearRef = useRef<boolean>(false);

  // Calculate current vehicle coordinates along waypoints based on progress
  const currentCoords = useMemo(() => {
    const wps = safeRoute.waypoints;
    if (!wps || wps.length === 0) {
      return { lat: 37.5824, lng: 127.0016 };
    }
    if (wps.length === 1) return { lat: wps[0].lat, lng: wps[0].lng };

    const totalSegments = wps.length - 1;
    const progress = Math.min(100, Math.max(0, progressPercent)) / 100;
    const segmentIndex = Math.min(
      totalSegments - 1,
      Math.floor(progress * totalSegments)
    );
    const segmentProgress = progress * totalSegments - segmentIndex;

    const p1 = wps[segmentIndex];
    const p2 = wps[segmentIndex + 1] || p1;

    const lat = p1.lat + (p2.lat - p1.lat) * segmentProgress;
    const lng = p1.lng + (p2.lng - p1.lng) * segmentProgress;

    return { lat, lng };
  }, [safeRoute.waypoints, progressPercent]);

  // Dynamic TBT calculation based on progress
  const currentStepIndex = Math.min(
    safeRoute.tbtSteps.length - 1,
    Math.floor((progressPercent / 100) * safeRoute.tbtSteps.length)
  );
  const currentTbt = safeRoute.tbtSteps[currentStepIndex] || safeRoute.tbtSteps[0];

  const remainingDistanceKm = Math.max(
    0,
    parseFloat((safeRoute.totalDistanceKm * (1 - progressPercent / 100)).toFixed(1))
  );
  const remainingMinutes = Math.max(
    1,
    Math.ceil(safeRoute.estimatedMinutes * (1 - progressPercent / 100))
  );

  // Calculate arrival time (Current Time + Remaining Minutes)
  const now = new Date();
  const arrivalTime = new Date(now.getTime() + remainingMinutes * 60000);
  const formattedArrivalTime = `${arrivalTime.getHours() >= 12 ? '오후' : '오전'} ${
    arrivalTime.getHours() % 12 || 12
  }:${arrivalTime.getMinutes().toString().padStart(2, '0')}`;

  // Driving Simulation & Waypoint Transition Loop
  useEffect(() => {
    if (isPaused || isRouteDeviated) return;

    const interval = setInterval(() => {
      setProgressPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onFinishNavigation();
          return 100;
        }
        const delta = 0.5; // Natural smooth advance
        const next = Math.min(100, prev + delta);

        // Check if approaching risk points
        safeRoute.riskPoints.forEach((risk) => {
          const riskPercent = (risk.distanceFromStartKm / safeRoute.totalDistanceKm) * 100;
          // Trigger when within 15% distance ahead of risk
          if (next >= riskPercent - 12 && next <= riskPercent + 6) {
            setActiveRisk(risk);
            if (risk.laneInfo) {
              setShowLaneGuide(true);
            }
            if (!announcedRisksRef.current.has(risk.id)) {
              announcedRisksRef.current.add(risk.id);
              ttsService.speak(risk.voicePrompt, { priority: 'high' });
            }
          } else if (next > riskPercent + 8 && activeRisk?.id === risk.id) {
            setActiveRisk(null);
            setShowLaneGuide(false);
          }
        });

        // Near Destination trigger (~88% progress)
        if (next >= 88 && next < 99) {
          setIsNearDestination(true);
          if (!announcedNearRef.current) {
            announcedNearRef.current = true;
            ttsService.speak('목적지에 가까워졌습니다. 건물 입구와 주차장을 안내해드릴게요.');
          }
        } else if (next >= 99) {
          setIsNearDestination(false);
        }

        return next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [isPaused, isRouteDeviated, safeRoute, activeRisk, onFinishNavigation]);

  // TBT directional icon helper
  const getTbtIcon = (turnType: TBTStep['turnType']) => {
    switch (turnType) {
      case 'left':
        return <CornerUpLeft className="w-12 h-12 stroke-[3] text-emerald-400" />;
      case 'right':
        return <CornerUpRight className="w-12 h-12 stroke-[3] text-emerald-400" />;
      case 'slight_left':
        return <ArrowUpLeft className="w-12 h-12 stroke-[3] text-emerald-400" />;
      case 'slight_right':
        return <ArrowUpRight className="w-12 h-12 stroke-[3] text-emerald-400" />;
      default:
        return <ArrowUp className="w-12 h-12 stroke-[3] text-emerald-400" />;
    }
  };

  const handleRecalculateReroute = () => {
    setIsRouteDeviated(false);
    ttsService.speak('새로운 안심 경로로 안내를 다시 시작합니다.');
  };

  return (
    <div className="relative flex flex-col h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-950 text-white overflow-hidden select-none">
      {/* Top TBT Direction Guidance Card (Oversized, Senior-Friendly) */}
      <div className="bg-slate-900/95 border-b-2 border-emerald-500 p-4 shadow-2xl z-20">
        <div className="flex items-center justify-between gap-3">
          {/* Turn Arrow */}
          <div className="w-16 h-16 rounded-2xl bg-slate-800 border-2 border-emerald-500/80 flex items-center justify-center shrink-0 shadow-lg">
            {getTbtIcon(currentTbt.turnType)}
          </div>

          {/* Next Turn Instruction */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
                {Math.round(currentTbt.distanceM * (1 - (progressPercent % 20) / 20))}m 앞
              </span>
              {currentTbt.laneCount && (
                <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                  {currentTbt.recommendedLane}차로 추천
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white truncate mt-0.5">
              {currentTbt.instruction}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {currentTbt.detailInstruction}
            </p>
          </div>

          {/* Speed Limit & Current Speed Ring */}
          <div className="flex flex-col items-center shrink-0">
            <div className="w-12 h-12 rounded-full border-4 border-red-600 bg-white text-slate-950 flex flex-col items-center justify-center font-black shadow-md">
              <span className="text-[8px] leading-none">제한</span>
              <span className="text-sm leading-none font-black">50</span>
            </div>
            <span className="text-xs font-black text-emerald-400 mt-1">
              {currentSpeedKmH} km/h
            </span>
          </div>
        </div>
      </div>

      {/* Center Map Area (Kakao Map SDK Component) */}
      <div className="relative flex-1 w-full bg-slate-950 flex flex-col overflow-hidden">
        <KakaoMapView
          center={currentCoords}
          currentLocation={currentCoords}
          safeRoute={safeRoute}
          activeRisk={activeRisk}
          level={3}
          showControls={true}
          locationError={locationError}
        />

        {/* Hazard Alert Banner */}
        {activeRisk && (
          <RiskAlertOverlay
            risk={activeRisk}
            onDismiss={() => setActiveRisk(null)}
          />
        )}

        {/* Lane Guidance Overlay */}
        {showLaneGuide && activeRisk?.laneInfo && (
          <div className="absolute top-16 inset-x-3 z-30">
            <LaneGuideOverlay
              totalLanes={activeRisk.laneInfo.totalLanes}
              recommendedLane={activeRisk.laneInfo.recommendedLane}
              guideText={activeRisk.laneInfo.guideText}
            />
          </div>
        )}

        {/* Route Deviation Overlay */}
        {isRouteDeviated && (
          <RouteDeviationModal onRecalculate={handleRecalculateReroute} />
        )}

        {/* Near Destination Guidance Card */}
        {isNearDestination && (
          <NearDestinationCard
            destination={safeRoute.destination}
            onDismiss={() => setIsNearDestination(false)}
          />
        )}
      </div>

      {/* Bottom Dashboard: ETA, Remaining Dist/Time, Controls */}
      <div className="bg-slate-900 border-t-2 border-slate-800 p-4 shadow-2xl z-20 space-y-3">
        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-300 shadow-sm shadow-emerald-500/50"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* Triple Info Row */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-bold block">도착 예정</span>
            <span className="text-xl sm:text-2xl font-black text-white">
              {formattedArrivalTime}
            </span>
          </div>

          <div className="text-center">
            <span className="text-xs text-slate-400 font-bold block">남은 시간</span>
            <div className="flex items-baseline justify-center gap-0.5">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400">
                {remainingMinutes}
              </span>
              <span className="text-sm font-bold text-slate-300">분</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-bold block">남은 거리</span>
            <div className="flex items-baseline justify-end gap-0.5">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {remainingDistanceKm}
              </span>
              <span className="text-sm font-bold text-slate-300">km</span>
            </div>
          </div>
        </div>

        {/* Bottom Control Action Bar */}
        <div className="flex items-center gap-2 pt-1 pb-1">
          <button
            onClick={() => setIsPaused(!isPaused)}
            id="nav-pause-resume-btn"
            className="flex-1 bg-slate-800 hover:bg-slate-750 active:bg-slate-700 text-white font-bold py-3.5 px-4 rounded-xl border border-slate-700 flex items-center justify-center gap-2 min-h-[50px] transition-all"
          >
            {isPaused ? <Play className="w-5 h-5 text-emerald-400" /> : <Pause className="w-5 h-5 text-amber-400" />}
            <span className="text-base">{isPaused ? '주행 재개' : '일시정지'}</span>
          </button>

          <button
            onClick={onCancelNavigation}
            id="nav-exit-btn"
            className="bg-red-950/80 hover:bg-red-900 text-rose-300 font-bold py-3.5 px-5 rounded-xl border border-red-800 flex items-center justify-center gap-1.5 min-h-[50px] transition-all"
          >
            <X className="w-5 h-5" />
            <span className="text-base font-black">안내 종료</span>
          </button>
        </div>
      </div>
    </div>
  );
};
