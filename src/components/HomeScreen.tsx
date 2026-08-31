import React from 'react';
import { Search, Mic, MapPin, Navigation, Home, Hospital, Landmark, ShoppingBag, Clock, Sun, Cloud, AlertCircle, Sparkles } from 'lucide-react';
import { Destination, WeatherCondition } from '../types/navigation';
import { FREQUENT_DESTINATIONS, RECENT_DESTINATIONS, CURRENT_LOCATION, MOCK_WEATHER } from '../data/mockData';

interface HomeScreenProps {
  onSearchClick: () => void;
  onVoiceSearchClick: () => void;
  onSelectDestination: (dest: Destination) => void;
  onOpenMapScreen?: () => void;
  onOriginClick?: () => void;
  onResetOriginToCurrentGps?: () => void;
  isCustomOrigin?: boolean;
  currentLocationName?: string;
  isGpsActive?: boolean;
  locationError?: string;
  weather?: WeatherCondition;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSearchClick,
  onVoiceSearchClick,
  onSelectDestination,
  onOpenMapScreen,
  onOriginClick,
  onResetOriginToCurrentGps,
  isCustomOrigin = false,
  currentLocationName = CURRENT_LOCATION.name,
  isGpsActive = false,
  locationError,
  weather = MOCK_WEATHER,
}) => {
  const getCategoryIcon = (category: Destination['category']) => {
    switch (category) {
      case 'home':
        return <Home className="w-7 h-7 text-emerald-400" />;
      case 'hospital':
        return <Hospital className="w-7 h-7 text-rose-400" />;
      case 'senior_center':
        return <Landmark className="w-7 h-7 text-amber-400" />;
      case 'mart':
        return <ShoppingBag className="w-7 h-7 text-cyan-400" />;
      default:
        return <MapPin className="w-7 h-7 text-emerald-400" />;
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-900 text-white p-4 sm:p-5 space-y-5 animate-fadeIn pb-24 font-sans">
      {/* Current Location / Selected Origin Card */}
      <div className={`bg-slate-800/90 border rounded-2xl p-4 shadow-lg flex items-center justify-between ${
        isCustomOrigin ? 'border-amber-500/80 bg-slate-800' : locationError ? 'border-amber-700/80 bg-slate-800/95' : 'border-slate-700/80'
      }`}>
        <div 
          onClick={onOriginClick} 
          className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer group"
          title="출발지 변경하기"
        >
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
            isCustomOrigin
              ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
              : locationError 
              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 group-hover:bg-emerald-500/30'
          }`}>
            <MapPin className={`w-6 h-6 ${isGpsActive && !isCustomOrigin ? 'animate-bounce' : ''}`} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <span>{isCustomOrigin ? '지정된 출발지' : isGpsActive ? '현재 출발지 (실시간 GPS)' : '출발지'}</span>
              <span className={`w-2 h-2 rounded-full ${isCustomOrigin ? 'bg-amber-400' : isGpsActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-400'}`}></span>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                변경 가능
              </span>
            </div>
            {locationError && !isCustomOrigin ? (
              <p className="font-bold text-sm sm:text-base text-amber-300">
                {locationError}
              </p>
            ) : (
              <p className="font-bold text-base sm:text-lg text-white truncate group-hover:text-emerald-300 transition-colors">
                {currentLocationName}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-2">
          {isCustomOrigin && onResetOriginToCurrentGps && (
            <button
              onClick={onResetOriginToCurrentGps}
              id="home-reset-gps-btn"
              className="flex items-center gap-1 bg-emerald-900/80 hover:bg-emerald-800 text-emerald-300 border border-emerald-600 px-2.5 py-2 rounded-xl text-xs font-black transition-colors shrink-0"
              title="GPS 현재 위치로 재설정"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>내 위치로</span>
            </button>
          )}

          {onOpenMapScreen && (
            <button
              onClick={onOpenMapScreen}
              id="home-open-live-map-btn"
              className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-emerald-300 border border-slate-600 px-3 py-2 rounded-xl text-xs font-bold transition-colors shrink-0"
              title="카카오 실시간 지도 보기"
            >
              <Navigation className="w-4 h-4 text-emerald-400" />
              <span>지도</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety Weather & Road Condition Greeting */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-850 border border-slate-700 rounded-2xl p-4 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
            <Sun className="w-7 h-7 text-amber-300" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200">
              오늘 날씨 <strong className="text-emerald-300 font-extrabold">{weather.condition} {weather.temp}℃</strong>
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              노면 상태: <span className="text-emerald-400 font-bold">{weather.roadCondition}</span> · {weather.visibility}
            </p>
          </div>
        </div>
      </div>

      {/* Main Destination Search Box (Huge, Senior-Friendly) */}
      <div className="space-y-3">
        <label className="block text-xl sm:text-2xl font-extrabold text-white">
          어르신, 어디로 가시나요?
        </label>

        <div className="flex items-center gap-2">
          <button
            onClick={onSearchClick}
            id="home-search-input-btn"
            className="flex-1 bg-slate-800 hover:bg-slate-750 active:bg-slate-700 border-2 border-emerald-500/60 rounded-2xl p-4 sm:p-5 flex items-center gap-3.5 shadow-xl text-left transition-all group min-h-[64px]"
          >
            <Search className="w-7 h-7 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
            <span className="text-lg sm:text-xl font-bold text-slate-300 group-hover:text-white">
              목적지나 장소를 검색하세요
            </span>
          </button>

          <button
            onClick={onVoiceSearchClick}
            id="home-voice-search-btn"
            className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 p-4 sm:p-5 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-xl shadow-emerald-500/20 border-2 border-emerald-300 transition-transform active:scale-95 min-h-[64px] min-w-[70px]"
            title="말씀으로 검색하기"
          >
            <Mic className="w-7 h-7 stroke-[2.5]" />
            <span className="text-xs font-black mt-0.5">음성</span>
          </button>
        </div>
      </div>

      {/* Frequently Visited Places (자주 가는 장소) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>자주 가는 장소</span>
          </h2>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800">
            원터치 바로 안내
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FREQUENT_DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              id={`freq-dest-${dest.id}`}
              onClick={() => onSelectDestination(dest)}
              className="bg-slate-800 hover:bg-slate-750 active:bg-slate-700 border border-slate-700 hover:border-emerald-500/60 rounded-2xl p-4 flex items-center justify-between text-left transition-all shadow-md active:scale-[0.99] min-h-[72px]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-slate-700">
                  {getCategoryIcon(dest.category)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-400 bg-slate-700/60 px-2 py-0.5 rounded">
                      {dest.categoryLabel}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-400">{dest.distanceKm}km</span>
                  </div>
                  <h3 className="font-extrabold text-lg text-white mt-0.5">{dest.name}</h3>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-amber-400 block">{dest.estimatedMinutes}분</span>
                <span className="text-xs text-slate-400">안심 경로</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Destinations (최근 목적지) */}
      <div className="space-y-3 pt-2">
        <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          <span>최근 목적지</span>
        </h2>

        <div className="space-y-2.5">
          {RECENT_DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              id={`recent-dest-${dest.id}`}
              onClick={() => onSelectDestination(dest)}
              className="w-full bg-slate-800/80 hover:bg-slate-750 active:bg-slate-700 border border-slate-700/70 rounded-2xl p-3.5 sm:p-4 flex items-center justify-between text-left transition-all shadow-sm active:scale-[0.99] min-h-[64px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-900/80 flex items-center justify-center shrink-0 text-slate-400">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-white">{dest.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 truncate max-w-[220px]">{dest.roadAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-bold text-emerald-400">{dest.distanceKm}km</span>
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-300">
                  <Navigation className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
