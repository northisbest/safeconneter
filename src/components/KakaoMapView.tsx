import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  Crosshair,
  Compass,
  MapPin,
  AlertCircle,
  Key,
  ShieldCheck,
  Navigation,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { SafeRoute, RiskPoint, Destination } from '../types/navigation';
import { kakaoMapService } from '../services/kakaoMapService';
import { KakaoMap, KakaoCustomOverlay, KakaoPolyline, KakaoMarker } from '../types/kakao';

interface KakaoMapViewProps {
  center: { lat: number; lng: number };
  level?: number;
  safeRoute?: SafeRoute;
  originPoint?: { lat: number; lng: number; name?: string } | null;
  destinationPoint?: Destination | null;
  currentLocation?: { lat: number; lng: number; heading?: number; isRealGps?: boolean };
  activeRisk?: RiskPoint | null;
  showControls?: boolean;
  onRecenter?: () => void;
  className?: string;
  locationError?: string;
}

export const KakaoMapView: React.FC<KakaoMapViewProps> = ({
  center,
  level = 3,
  safeRoute,
  originPoint,
  destinationPoint,
  currentLocation,
  activeRisk,
  showControls = true,
  onRecenter,
  className = '',
  locationError,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  const [isKakaoReady, setIsKakaoReady] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(kakaoMapService.hasApiKey());
  const [inputKey, setInputKey] = useState<string>(kakaoMapService.getApiKey());
  const [currentZoomLevel, setCurrentZoomLevel] = useState<number>(level);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);

  // Kakao map instance references
  const kakaoMapInstance = useRef<KakaoMap | null>(null);
  const polylineInstance = useRef<KakaoPolyline | null>(null);
  const vehicleOverlayInstance = useRef<KakaoCustomOverlay | null>(null);
  const riskOverlaysRef = useRef<KakaoCustomOverlay[]>([]);
  const destOverlayRef = useRef<KakaoCustomOverlay | null>(null);
  const originOverlayRef = useRef<KakaoCustomOverlay | null>(null);
  const singleOriginMarkerRef = useRef<KakaoCustomOverlay | null>(null);
  const singleDestMarkerRef = useRef<KakaoCustomOverlay | null>(null);

  // Exact domain to be registered in Kakao Console
  const currentOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-dev-wyt2fx5ys3uqugkqvgdu2i-306997063077.asia-northeast1.run.app';

  const copyOriginToClipboard = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(currentOrigin).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      });
    }
  };

  const loadAndInitializeMap = async () => {
    setIsTesting(true);
    setLoadError(null);

    try {
      const keyExists = kakaoMapService.hasApiKey();
      setHasApiKey(keyExists);

      if (!keyExists) {
        setIsKakaoReady(false);
        setIsTesting(false);
        return;
      }

      const ready = await kakaoMapService.loadSdk();

      if (ready && window.kakao && window.kakao.maps && mapContainerRef.current) {
        setIsKakaoReady(true);
        setLoadError(null);

        if (!kakaoMapInstance.current) {
          const mapOptions = {
            center: new window.kakao.maps.LatLng(center.lat, center.lng),
            level: level,
          };
          const map = new window.kakao.maps.Map(mapContainerRef.current, mapOptions);
          kakaoMapInstance.current = map;

          // Trigger relayout after render
          setTimeout(() => {
            if (kakaoMapInstance.current) {
              kakaoMapInstance.current.relayout();
            }
          }, 100);
        } else {
          kakaoMapInstance.current.relayout();
        }
      } else {
        setIsKakaoReady(false);
        setLoadError(
          '카카오 지도 SDK를 로드할 수 없습니다. 키 종류(JavaScript 키인지 확인) 및 카카오 콘솔의 Web 사이트 도메인 등록을 확인해주세요.'
        );
      }
    } catch (err: any) {
      console.warn('[KakaoMapView] Initialization error:', err);
      setIsKakaoReady(false);
      setLoadError(err?.message || '지도 로드 중 오류가 발생했습니다.');
    } finally {
      setIsTesting(false);
    }
  };

  // Initialize Real Kakao Maps SDK on mount or key change
  useEffect(() => {
    loadAndInitializeMap();

    const handleResize = () => {
      if (kakaoMapInstance.current) {
        kakaoMapInstance.current.relayout();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleApplyKey = () => {
    if (!inputKey.trim()) return;
    kakaoMapService.setApiKey(inputKey.trim());
    setHasApiKey(true);
    loadAndInitializeMap();
  };

  // Update Kakao Map Center
  useEffect(() => {
    if (isKakaoReady && kakaoMapInstance.current && window.kakao?.maps && !safeRoute) {
      const latlng = new window.kakao.maps.LatLng(center.lat, center.lng);
      kakaoMapInstance.current.panTo(latlng);
    }
  }, [center.lat, center.lng, isKakaoReady, safeRoute]);

  // Render Real Route Polyline, Overlays, and Auto-Adjust Bounds when safeRoute is present
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstance.current || !window.kakao?.maps) return;

    const map = kakaoMapInstance.current;

    // Clear previous polyline
    if (polylineInstance.current) {
      polylineInstance.current.setMap(null);
      polylineInstance.current = null;
    }

    // Clear previous risk overlays
    riskOverlaysRef.current.forEach((overlay) => overlay.setMap(null));
    riskOverlaysRef.current = [];

    // Clear dest/origin overlays
    if (destOverlayRef.current) {
      destOverlayRef.current.setMap(null);
      destOverlayRef.current = null;
    }
    if (originOverlayRef.current) {
      originOverlayRef.current.setMap(null);
      originOverlayRef.current = null;
    }

    if (safeRoute && safeRoute.waypoints && safeRoute.waypoints.length > 0) {
      // 1. Draw Real Safe Route Polyline on Kakao Map
      const polyline = kakaoMapService.createRoutePolyline(map, safeRoute.waypoints);
      if (polyline) {
        polylineInstance.current = polyline;
      }

      // 2. Add Origin Overlay
      const firstWp = safeRoute.waypoints[0];
      const originOverlay = kakaoMapService.createOriginOverlay(
        map,
        firstWp.lat,
        firstWp.lng,
        safeRoute.originName || '출발지'
      );
      if (originOverlay) {
        originOverlayRef.current = originOverlay;
      }

      // 3. Add Destination Overlay
      const lastWp = safeRoute.waypoints[safeRoute.waypoints.length - 1];
      const destOverlay = kakaoMapService.createDestinationOverlay(
        map,
        lastWp.lat,
        lastWp.lng,
        safeRoute.destination.name
      );
      if (destOverlay) {
        destOverlayRef.current = destOverlay;
      }

      // 4. Add Senior Risk Markers (사고다발구간, 스쿨존 등)
      if (safeRoute.riskPoints && safeRoute.riskPoints.length > 0) {
        safeRoute.riskPoints.forEach((risk) => {
          const overlay = kakaoMapService.createRiskOverlay(map, risk);
          if (overlay) {
            riskOverlaysRef.current.push(overlay);
          }
        });
      }

      // 5. Adjust Bounds to fit entire route smoothly
      const bounds = new window.kakao.maps.LatLngBounds();
      safeRoute.waypoints.forEach((wp) => {
        bounds.extend(new window.kakao.maps.LatLng(wp.lat, wp.lng));
      });

      map.relayout();
      map.setBounds(bounds, 60, 40, 80, 40);
    }
  }, [isKakaoReady, safeRoute]);

  // Render standalone Origin & Destination Markers when route is not yet computed (State 1 & 2)
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstance.current || !window.kakao?.maps || safeRoute) {
      if (singleOriginMarkerRef.current) {
        singleOriginMarkerRef.current.setMap(null);
        singleOriginMarkerRef.current = null;
      }
      if (singleDestMarkerRef.current) {
        singleDestMarkerRef.current.setMap(null);
        singleDestMarkerRef.current = null;
      }
      return;
    }

    const map = kakaoMapInstance.current;

    // Origin Marker
    if (originPoint) {
      if (!singleOriginMarkerRef.current) {
        singleOriginMarkerRef.current = kakaoMapService.createOriginOverlay(
          map,
          originPoint.lat,
          originPoint.lng,
          originPoint.name || '출발지'
        );
      } else {
        singleOriginMarkerRef.current.setPosition(
          new window.kakao.maps.LatLng(originPoint.lat, originPoint.lng)
        );
      }
    } else if (singleOriginMarkerRef.current) {
      singleOriginMarkerRef.current.setMap(null);
      singleOriginMarkerRef.current = null;
    }

    // Destination Marker
    if (destinationPoint) {
      if (!singleDestMarkerRef.current) {
        singleDestMarkerRef.current = kakaoMapService.createDestinationOverlay(
          map,
          destinationPoint.lat,
          destinationPoint.lng,
          destinationPoint.name
        );
      } else {
        singleDestMarkerRef.current.setPosition(
          new window.kakao.maps.LatLng(destinationPoint.lat, destinationPoint.lng)
        );
      }
    } else if (singleDestMarkerRef.current) {
      singleDestMarkerRef.current.setMap(null);
      singleDestMarkerRef.current = null;
    }

    // Fit bounds if both origin & destination exist
    if (originPoint && destinationPoint) {
      const bounds = new window.kakao.maps.LatLngBounds();
      bounds.extend(new window.kakao.maps.LatLng(originPoint.lat, originPoint.lng));
      bounds.extend(new window.kakao.maps.LatLng(destinationPoint.lat, destinationPoint.lng));
      map.relayout();
      map.setBounds(bounds, 70, 50, 70, 50);
    }
  }, [isKakaoReady, originPoint, destinationPoint, safeRoute]);

  // Update Current Vehicle / Location Overlay on Real Kakao Map
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstance.current || !window.kakao?.maps) return;

    const map = kakaoMapInstance.current;
    const loc = currentLocation || center;

    if (!vehicleOverlayInstance.current) {
      const carNode = document.createElement('div');
      carNode.id = 'kakao-current-vehicle-overlay';
      carNode.className = 'relative flex items-center justify-center transition-transform duration-200';
      carNode.innerHTML = `
        <div class="w-14 h-14 rounded-full bg-amber-400/30 animate-ping absolute"></div>
        <div class="w-10 h-10 rounded-full bg-amber-400/40 flex items-center justify-center absolute"></div>
        <div class="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-slate-900 shadow-2xl flex items-center justify-center text-slate-950 font-black text-lg select-none">
          🚗
        </div>
      `;

      vehicleOverlayInstance.current = new window.kakao.maps.CustomOverlay({
        map: map,
        position: new window.kakao.maps.LatLng(loc.lat, loc.lng),
        content: carNode,
        xAnchor: 0.5,
        yAnchor: 0.5,
        zIndex: 35,
      });
    } else {
      vehicleOverlayInstance.current.setPosition(
        new window.kakao.maps.LatLng(loc.lat, loc.lng)
      );
    }
  }, [isKakaoReady, currentLocation, center]);

  // Handle Zoom In
  const handleZoomIn = () => {
    if (isKakaoReady && kakaoMapInstance.current) {
      const currentLevel = kakaoMapInstance.current.getLevel();
      const nextLevel = Math.max(1, currentLevel - 1);
      kakaoMapInstance.current.setLevel(nextLevel, { animate: true });
      setCurrentZoomLevel(nextLevel);
    }
  };

  // Handle Zoom Out
  const handleZoomOut = () => {
    if (isKakaoReady && kakaoMapInstance.current) {
      const currentLevel = kakaoMapInstance.current.getLevel();
      const nextLevel = Math.min(14, currentLevel + 1);
      kakaoMapInstance.current.setLevel(nextLevel, { animate: true });
      setCurrentZoomLevel(nextLevel);
    }
  };

  // Handle Recenter
  const handleCenterClick = () => {
    if (onRecenter) {
      onRecenter();
    } else if (isKakaoReady && kakaoMapInstance.current && window.kakao?.maps) {
      const loc = currentLocation || center;
      kakaoMapInstance.current.panTo(new window.kakao.maps.LatLng(loc.lat, loc.lng));
    }
  };

  return (
    <div
      className={`relative w-full h-full min-h-[320px] bg-slate-950 overflow-hidden select-none flex flex-col flex-1 ${className}`}
    >
      {/* Real Kakao Maps Container DOM */}
      <div
        ref={mapContainerRef}
        id="kakao-real-map-container"
        className={`w-full h-full absolute inset-0 ${
          isKakaoReady ? 'block z-10' : 'hidden'
        }`}
      />

      {/* API Key Missing or SDK Inactive Notice (Pure Informational State) */}
      {!isKakaoReady && (
        <div
          id="kakao-map-pending-notice"
          className="w-full h-full absolute inset-0 z-10 flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-950 text-center overflow-y-auto"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 mb-3 shadow-xl shrink-0">
            <Key className="w-7 h-7 stroke-[2.5]" />
          </div>

          <div className="max-w-md space-y-2.5">
            <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
              Kakao Maps API Key를 설정하면 실제 지도가 표시됩니다.
            </h3>

            {/* Direct JavaScript Key Input for instant activation */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-2.5 text-left mt-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>카카오 JavaScript 키 직접 입력/확인</span>
                <a
                  href="https://developers.kakao.com/console/app"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 hover:underline inline-flex items-center gap-1 text-[11px]"
                >
                  <span>카카오 콘솔</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  id="kakao-api-key-input"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="예: a1b2c3d4e5f6..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleApplyKey}
                  disabled={isTesting || !inputKey.trim()}
                  id="kakao-apply-key-btn"
                  className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-50 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
                >
                  {isTesting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>연결 시도</span>
                </button>
              </div>

              {/* Exact Domain Copy Section (Critical for Kakao Console Registration) */}
              <div className="pt-2 border-t border-slate-800/80 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 block">
                  카카오 콘솔 [플랫폼 ➔ Web 사이트 도메인]에 등록할 주소:
                </span>
                <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg p-2 gap-2">
                  <span className="text-[11px] font-mono text-emerald-400 truncate select-all">
                    {currentOrigin}
                  </span>
                  <button
                    onClick={copyOriginToClipboard}
                    id="copy-current-domain-btn"
                    className="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold px-2 py-1 rounded flex items-center gap-1 border border-slate-700 transition-all cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{isCopied ? '복사됨' : '복사'}</span>
                  </button>
                </div>
              </div>

              {loadError && (
                <div className="bg-rose-950/80 border border-rose-800/80 rounded-xl p-2.5 text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{loadError}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Geolocation Permission Denied / Error Warning Notice */}
      {locationError && (
        <div className="absolute top-14 inset-x-3 z-30 bg-rose-950/95 border-2 border-rose-600/90 text-white rounded-2xl p-3.5 shadow-2xl flex items-center gap-3 animate-fadeIn">
          <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black text-rose-200">위치 권한 안내</p>
            <p className="text-xs text-slate-200 truncate">{locationError}</p>
          </div>
        </div>
      )}

      {/* Map SDK Status Badge */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/80 shadow-lg">
        <span
          className={`w-2 h-2 rounded-full ${
            isKakaoReady ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
          }`}
        />
        <span className="text-[11px] font-extrabold text-slate-200">
          {isKakaoReady ? '카카오 지도 실제 연동됨' : 'Kakao Maps API 연동 대기'}
        </span>
      </div>

      {/* Compass Badge (Top Right) */}
      <div className="absolute top-3 right-3 z-30 w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700 shadow-xl flex flex-col items-center justify-center">
        <Compass className="w-5 h-5 text-emerald-400 stroke-[2.5]" />
        <span className="text-[8px] font-black text-rose-400 leading-none mt-0.5">
          N
        </span>
      </div>

      {/* Senior-Friendly, High-Contrast Map Control Buttons */}
      {showControls && (
        <div className="absolute bottom-4 right-3 z-30 flex flex-col gap-2.5">
          {/* Recenter on Vehicle / GPS Location */}
          <button
            onClick={handleCenterClick}
            id="map-recenter-btn"
            disabled={!isKakaoReady}
            className={`w-13 h-13 rounded-2xl bg-slate-900/95 text-emerald-400 border-2 border-emerald-500/70 shadow-2xl flex items-center justify-center transition-all min-w-[50px] min-h-[50px] ${
              isKakaoReady
                ? 'hover:bg-slate-800 active:bg-slate-700 active:scale-95 cursor-pointer'
                : 'opacity-50 cursor-not-allowed'
            }`}
            title="내 위치로 이동"
          >
            <Crosshair className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Zoom In (+) */}
          <button
            onClick={handleZoomIn}
            id="map-zoom-in-btn"
            disabled={!isKakaoReady}
            className={`w-13 h-13 rounded-2xl bg-slate-900/95 text-white border-2 border-slate-700 shadow-2xl flex items-center justify-center font-black transition-all min-w-[50px] min-h-[50px] ${
              isKakaoReady
                ? 'hover:bg-slate-800 active:bg-slate-700 active:scale-95 cursor-pointer'
                : 'opacity-50 cursor-not-allowed'
            }`}
            title="지도 확대"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>

          {/* Zoom Out (-) */}
          <button
            onClick={handleZoomOut}
            id="map-zoom-out-btn"
            disabled={!isKakaoReady}
            className={`w-13 h-13 rounded-2xl bg-slate-900/95 text-white border-2 border-slate-700 shadow-2xl flex items-center justify-center font-black transition-all min-w-[50px] min-h-[50px] ${
              isKakaoReady
                ? 'hover:bg-slate-800 active:bg-slate-700 active:scale-95 cursor-pointer'
                : 'opacity-50 cursor-not-allowed'
            }`}
            title="지도 축소"
          >
            <Minus className="w-6 h-6 stroke-[3]" />
          </button>
        </div>
      )}
    </div>
  );
};
