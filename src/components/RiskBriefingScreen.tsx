import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Navigation,
  AlertTriangle,
  Camera,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SafeRoute, RiskPoint } from '../types/navigation';
import { KakaoMapView } from './KakaoMapView';
import { ttsService } from '../services/ttsVoiceService';

interface RiskBriefingScreenProps {
  safeRoute: SafeRoute;
  onProceedToRouteConfirm: () => void;
  onStartNavigation: () => void;
  onBack: () => void;
}

interface ChartHazard {
  id: string;
  name: string;
  accidentCount: number; // Y-axis count (5, 10, 8, 2, 4, 4)
  progressRatio: number; // 0.0 ~ 1.0 on route
  voiceText: string;
  speedLimit: number;
  recommendedSpeed: number;
  type: 'accident' | 'camera' | 'school' | 'intersection';
  instruction: string;
}

export const RiskBriefingScreen: React.FC<RiskBriefingScreenProps> = ({
  safeRoute,
  onProceedToRouteConfirm,
  onStartNavigation,
  onBack,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0); // 0 to 1
  const [activeHazard, setActiveHazard] = useState<ChartHazard | null>(null);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const spokenHazardsRef = useRef<Set<string>>(new Set());

  // 1. Generate Realistic Mock Hazard Data matching Reference Image Chart (5, 10, 8, 2, 4, 4)
  const chartHazards: ChartHazard[] = [
    {
      id: 'hazard-1',
      name: '화곡역 사거리 사고다발',
      accidentCount: 5,
      progressRatio: 0.18,
      voiceText: '전방 300m 앞 사고 다발 교차로입니다. 좌회전 차량에 유의하여 서행하세요.',
      speedLimit: 50,
      recommendedSpeed: 35,
      type: 'accident',
      instruction: '시속 35km 이하 서행 및 2차로 유지',
    },
    {
      id: 'hazard-2',
      name: '강서로 급커브 단속구간',
      accidentCount: 10,
      progressRatio: 0.38,
      voiceText: '주의하세요! 10건의 사고가 발생한 최고 위험 구간입니다. 과속 단속 카메라에 주의하세요.',
      speedLimit: 50,
      recommendedSpeed: 30,
      type: 'camera',
      instruction: '과속 단속 카메라 (50km/h) 및 급커브 감속',
    },
    {
      id: 'hazard-3',
      name: '등촌초등학교 스쿨존',
      accidentCount: 8,
      progressRatio: 0.58,
      voiceText: '어린이 보호구역입니다. 제한속도 30km를 엄수하고 횡단보도를 확인하세요.',
      speedLimit: 30,
      recommendedSpeed: 25,
      type: 'school',
      instruction: '스쿨존 시속 30km 이하 엄수 및 보행자 주의',
    },
    {
      id: 'hazard-4',
      name: '우장산터널 합류지점',
      accidentCount: 2,
      progressRatio: 0.72,
      voiceText: '터널 진출입로 합류 구간입니다. 안전거리를 확보하세요.',
      speedLimit: 50,
      recommendedSpeed: 40,
      type: 'intersection',
      instruction: '합류 차량 주의 및 안전거리 확보',
    },
    {
      id: 'hazard-5',
      name: '가양대로 교차로',
      accidentCount: 4,
      progressRatio: 0.85,
      voiceText: '복잡한 비보호 좌회전 교차로입니다. 안전 유도선을 따라 진입하세요.',
      speedLimit: 50,
      recommendedSpeed: 30,
      type: 'accident',
      instruction: '유도선 준수 및 맞은편 직진 차량 확인',
    },
    {
      id: 'hazard-6',
      name: '목적지 진입로 서행구간',
      accidentCount: 4,
      progressRatio: 0.94,
      voiceText: '목적지 진입로입니다. 우측 방향지시등을 켜고 보행자에 주의하며 서행하세요.',
      speedLimit: 30,
      recommendedSpeed: 20,
      type: 'intersection',
      instruction: '우회전 진입 및 주차장 입구 보행자 서행',
    },
  ];

  // Calculate current vehicle coordinate on the actual Kakao route
  const waypoints = safeRoute.waypoints || [];
  const currentIndex = Math.min(
    waypoints.length - 1,
    Math.max(0, Math.floor(progress * (waypoints.length - 1)))
  );
  const currentCoord = waypoints[currentIndex] || {
    lat: safeRoute.destination.lat,
    lng: safeRoute.destination.lng,
  };

  // Initial briefing start announcement
  useEffect(() => {
    ttsService.speak(
      `출발 전 위험 브리핑을 시작합니다. ${safeRoute.destination.name}까지 지도 위 자동차가 이동하며 주요 주의 구간을 미리 안내합니다.`
    );
  }, [safeRoute]);

  // Simulation Animation Loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      lastTimeRef.current = null;
      return;
    }

    const DURATION_SECONDS = 22; // Total simulation duration for the preview

    const animate = (time: number) => {
      if (lastTimeRef.current !== null) {
        const delta = (time - lastTimeRef.current) / 1000;
        setProgress((prev) => {
          const next = prev + delta / DURATION_SECONDS;
          if (next >= 1) {
            setIsPlaying(false);
            setIsCompleted(true);
            ttsService.speak(
              '위험 브리핑이 완료되었습니다. 이제 안전하게 안내를 시작할 수 있습니다.'
            );
            return 1;
          }
          return next;
        });
      }
      lastTimeRef.current = time;
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  // Detect when vehicle approaches a hazard
  useEffect(() => {
    const matched = chartHazards.find(
      (h) => Math.abs(h.progressRatio - progress) <= 0.04
    );

    if (matched) {
      setActiveHazard(matched);
      if (!spokenHazardsRef.current.has(matched.id) && !isVoiceMuted) {
        spokenHazardsRef.current.add(matched.id);
        ttsService.speak(matched.voiceText);
      }
    } else {
      setActiveHazard(null);
    }
  }, [progress, isVoiceMuted]);

  // Controls
  const handleTogglePlay = () => {
    if (isCompleted) {
      handleRestart();
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleRestart = () => {
    setProgress(0);
    setIsCompleted(false);
    setIsPlaying(true);
    spokenHazardsRef.current.clear();
    lastTimeRef.current = null;
    ttsService.speak('위험 브리핑을 처음부터 다시 시작합니다.');
  };

  const handleToggleMute = () => {
    setIsVoiceMuted(!isVoiceMuted);
    if (!isVoiceMuted) {
      ttsService.stop();
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-68px)] bg-slate-950 overflow-hidden font-sans select-none">
      {/* 1. Background Real Kakao Map */}
      <div className="absolute inset-0 z-0">
        <KakaoMapView
          center={currentCoord}
          level={4}
          currentLocation={currentCoord}
          safeRoute={safeRoute}
          destinationPoint={safeRoute.destination}
          originPoint={{
            lat: safeRoute.waypoints[0]?.lat || currentCoord.lat,
            lng: safeRoute.waypoints[0]?.lng || currentCoord.lng,
            name: safeRoute.originName,
          }}
        />
      </div>

      {/* 2. Top Floating Hazard Briefing Panel (Accident Risk 주의 구간 차트) */}
      <div className="absolute top-3 left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto z-20 transition-all duration-300">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-250 text-slate-900 overflow-hidden">
          {/* Header with Title & Collapse toggle */}
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-slate-150 bg-slate-50/80">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                사고 위험 주의 구간
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleToggleMute}
                id="toggle-voice-briefing-btn"
                className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${
                  isVoiceMuted
                    ? 'text-slate-400 hover:bg-slate-200'
                    : 'text-emerald-600 hover:bg-emerald-50'
                }`}
                title={isVoiceMuted ? '음성 켜기' : '음성 끄기'}
              >
                {isVoiceMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
                id="collapse-briefing-panel-btn"
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
                title={isPanelCollapsed ? '패널 펼치기' : '패널 접기'}
              >
                {isPanelCollapsed ? (
                  <ChevronDown className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <ChevronUp className="w-5 h-5 stroke-[2.5]" />
                )}
              </button>
            </div>
          </div>

          {/* Bar Chart Body matching 2nd Draft Wireframe Reference */}
          {!isPanelCollapsed && (
            <div className="p-3 sm:p-4 space-y-2">
              {/* Y-Axis Label */}
              <div className="flex justify-between items-center text-[10px] sm:text-xs text-slate-500 font-bold px-1">
                <span>사고 발생수</span>
                {activeHazard ? (
                  <span className="text-red-600 font-extrabold flex items-center gap-1 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{activeHazard.name} 접근 중</span>
                  </span>
                ) : (
                  <span className="text-slate-400">
                    전체 경로 위험 시뮬레이션
                  </span>
                )}
              </div>

              {/* Chart Graphics with Car Icon on X-Axis */}
              <div className="relative pt-1 pb-4">
                {/* Y-Axis Line & Bars Container */}
                <div className="relative h-24 sm:h-28 flex items-end justify-between gap-2 sm:gap-3 pl-6 pr-2 border-b-2 border-slate-700">
                  {/* Y-Axis Vertical Line & Markers */}
                  <div className="absolute left-4 top-1 bottom-0 w-0.5 bg-slate-700"></div>
                  <div className="absolute left-0 top-0 text-[9px] text-slate-500 font-bold">
                    10
                  </div>
                  <div className="absolute left-1 top-1/2 text-[9px] text-slate-500 font-bold">
                    5
                  </div>
                  <div className="absolute left-1.5 bottom-0 text-[9px] text-slate-500 font-bold">
                    0
                  </div>

                  {/* Hazard Bars (5, 10, 8, 2, 4, 4) */}
                  {chartHazards.map((hazard) => {
                    const isCurrent = activeHazard?.id === hazard.id;
                    const barHeightPercent = (hazard.accidentCount / 10) * 100;

                    return (
                      <div
                        key={hazard.id}
                        className="flex-1 flex flex-col items-center justify-end h-full z-10 group"
                      >
                        {/* Number on top of bar */}
                        <span
                          className={`text-[10px] sm:text-xs font-black transition-all mb-0.5 ${
                            isCurrent
                              ? 'text-red-600 scale-125 font-black'
                              : 'text-slate-700'
                          }`}
                        >
                          {hazard.accidentCount}
                        </span>

                        {/* Bar */}
                        <div
                          style={{ height: `${barHeightPercent}%` }}
                          className={`w-full max-w-[28px] sm:max-w-[34px] rounded-t-sm transition-all duration-300 ${
                            isCurrent
                              ? 'bg-red-500 shadow-lg ring-2 ring-red-400'
                              : 'bg-blue-500 hover:bg-blue-600'
                          }`}
                        ></div>
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Running Car Track (노란색 자동차 마커가 X축 위를 실시간 주행) */}
                <div className="relative h-6 mt-1">
                  <div
                    className="absolute top-0 transform -translate-x-1/2 transition-all duration-100 flex flex-col items-center"
                    style={{ left: `${Math.max(4, Math.min(96, progress * 100))}%` }}
                  >
                    {/* Yellow Car Icon on X-Axis matching wireframe */}
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-400 border-2 border-slate-900 shadow-md flex items-center justify-center text-slate-950 font-black text-sm">
                      🚗
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Live Active Hazard Overlay Popup on Map */}
      {activeHazard && (
        <div className="absolute top-[220px] left-4 right-4 max-w-sm mx-auto z-20 animate-bounce">
          <div className="bg-red-600 text-white p-3.5 rounded-2xl shadow-2xl border-2 border-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-red-600 flex items-center justify-center shrink-0 font-black shadow">
              {activeHazard.type === 'camera' ? (
                <Camera className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-black bg-white/20 px-2 py-0.5 rounded-md">
                  주의 구간
                </span>
                <span className="text-xs font-bold text-red-100 truncate">
                  {activeHazard.name}
                </span>
              </div>
              <p className="text-sm font-black text-white mt-0.5 truncate">
                {activeHazard.instruction}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. Bottom Floating Info Capsule Bar (Reference Wireframe 동일) */}
      <div className="absolute bottom-4 left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto z-20 space-y-2.5">
        {/* Info Capsule */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-slate-200 text-slate-800 flex items-center justify-between gap-1 text-xs sm:text-sm font-bold">
          {/* Origin */}
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-slate-400 block -mb-0.5">
                출발
              </span>
              <span className="text-slate-900 font-extrabold truncate">
                {safeRoute.originName || '현재 위치'}
              </span>
            </div>
          </div>

          <div className="w-px h-7 bg-slate-200 mx-1"></div>

          {/* Destination */}
          <div className="flex items-center gap-1.5 min-w-0">
            <Navigation className="w-4 h-4 text-red-500 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-slate-400 block -mb-0.5">
                도착
              </span>
              <span className="text-slate-900 font-extrabold truncate">
                {safeRoute.destination.name}
              </span>
            </div>
          </div>

          <div className="w-px h-7 bg-slate-200 mx-1"></div>

          {/* Duration & Distance */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 text-blue-600 font-extrabold">
              <Clock className="w-4 h-4" />
              <span>{safeRoute.estimatedMinutes}분</span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="text-slate-700 font-extrabold">
              <span>{safeRoute.totalDistanceKm}km</span>
            </div>
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            onClick={handleTogglePlay}
            id="simulation-toggle-play-btn"
            className="bg-slate-900/90 hover:bg-slate-800 text-white font-extrabold py-3.5 px-4 rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 shadow-lg min-w-[100px] transition-all"
          >
            {isCompleted ? (
              <>
                <RotateCcw className="w-4 h-4 text-amber-400" />
                <span className="text-xs">다시보기</span>
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-4 h-4 text-emerald-400" />
                <span className="text-xs">일시정지</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-emerald-400" />
                <span className="text-xs">재생</span>
              </>
            )}
          </button>

          {/* Start Navigation Direct Button */}
          <button
            onClick={onStartNavigation}
            id="simulation-start-nav-btn"
            className="flex-1 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-black text-base py-3.5 px-5 rounded-xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <Navigation className="w-5 h-5 stroke-[2.5]" />
            <span>안내 시작하기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
