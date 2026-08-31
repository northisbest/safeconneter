import React, { useState, useEffect } from 'react';
import { Search, Mic, X, MapPin, Hospital, Landmark, ShoppingBag, Home, Car, AlertCircle, ArrowRight, Loader2, Navigation, Compass } from 'lucide-react';
import { Destination, LocationPoint } from '../types/navigation';
import { kakaoMapService } from '../services/kakaoMapService';
import { ALL_SEARCHABLE_DESTINATIONS } from '../data/mockData';

interface SearchScreenProps {
  onSelectDestination: (dest: Destination) => void;
  onOpenVoiceSearch: () => void;
  initialQuery?: string;
  mode?: 'destination' | 'origin';
  currentGpsLocation?: LocationPoint;
  onResetToCurrentGps?: () => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  onSelectDestination,
  onOpenVoiceSearch,
  initialQuery = '',
  mode = 'destination',
  currentGpsLocation,
  onResetToCurrentGps,
}) => {
  const [query, setQuery] = useState<string>(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchResults, setSearchResults] = useState<Destination[]>(ALL_SEARCHABLE_DESTINATIONS);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const isOriginMode = mode === 'origin';

  const categories = [
    { id: 'all', label: '전체' },
    { id: 'hospital', label: '병원/약국' },
    { id: 'senior_center', label: '복지관/경로당' },
    { id: 'mart', label: '대형마트/시장' },
    { id: 'public', label: '관공서' },
  ];

  // Perform search using Kakao Map Service (with automatic fallback to local dataset)
  useEffect(() => {
    let isCancelled = false;

    async function executeSearch() {
      setIsLoading(true);
      try {
        const res = await kakaoMapService.searchKeyword(query);
        if (!isCancelled) {
          const list = res.places.length > 0 || query.trim() ? res.places : ALL_SEARCHABLE_DESTINATIONS;
          // Apply category filter
          const filtered = list.filter((item) => {
            if (selectedCategory === 'all') return true;
            return item.category === selectedCategory;
          });
          setSearchResults(filtered);
        }
      } catch (err) {
        if (!isCancelled) {
          // Fallback to local
          const filtered = ALL_SEARCHABLE_DESTINATIONS.filter((item) => {
            const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
            const matchQ =
              !query.trim() ||
              item.name.toLowerCase().includes(query.trim().toLowerCase()) ||
              item.address.toLowerCase().includes(query.trim().toLowerCase());
            return matchCat && matchQ;
          });
          setSearchResults(filtered);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    const timer = setTimeout(() => {
      executeSearch();
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query, selectedCategory]);

  const getCategoryIcon = (category: Destination['category']) => {
    switch (category) {
      case 'home':
        return <Home className="w-6 h-6 text-emerald-400" />;
      case 'hospital':
        return <Hospital className="w-6 h-6 text-rose-400" />;
      case 'senior_center':
        return <Landmark className="w-6 h-6 text-amber-400" />;
      case 'mart':
        return <ShoppingBag className="w-6 h-6 text-cyan-400" />;
      default:
        return <MapPin className="w-6 h-6 text-emerald-400" />;
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-68px)] max-w-lg mx-auto bg-slate-900 text-white p-4 sm:p-5 space-y-4 animate-fadeIn pb-24 font-sans">
      {/* Mode Header Banner */}
      <div className="flex items-center justify-between bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isOriginMode ? 'bg-emerald-400 animate-ping' : 'bg-blue-500'}`} />
          <span className="text-sm font-black text-slate-200">
            {isOriginMode ? '출발지 설정 모드' : '목적지 검색 모드'}
          </span>
        </div>
        <span className="text-xs font-bold text-slate-400">
          {isOriginMode ? '출발하실 장소를 선택하세요' : '가실 장소를 선택하세요'}
        </span>
      </div>

      {/* Option: Quick Button to Set to My Current GPS Location (For Origin Mode) */}
      {isOriginMode && onResetToCurrentGps && (
        <button
          onClick={onResetToCurrentGps}
          id="set-current-gps-origin-btn"
          className="w-full bg-emerald-950/80 hover:bg-emerald-900 active:bg-emerald-800 border-2 border-emerald-500 rounded-2xl p-4 flex items-center justify-between shadow-xl text-left transition-all active:scale-[0.99] group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shadow-md group-hover:scale-105 transition-transform">
              <Navigation className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black text-emerald-300 bg-emerald-900 px-2 py-0.5 rounded border border-emerald-700">
                  실시간 GPS
                </span>
                <span className="text-xs text-slate-300 font-bold">권장</span>
              </div>
              <h4 className="text-base sm:text-lg font-black text-white mt-0.5">
                현재 내 위치로 출발지 설정
              </h4>
              <p className="text-xs text-slate-300 truncate max-w-[220px] sm:max-w-[260px]">
                {currentGpsLocation?.address || currentGpsLocation?.name || 'GPS 기반 현재 위치'}
              </p>
            </div>
          </div>
          <div className="bg-emerald-500 text-slate-950 font-black text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow shrink-0">
            선택
          </div>
        </button>
      )}

      {/* Search Input Bar (High Contrast, Oversized) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            {isLoading ? (
              <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
            ) : (
              <Search className="w-6 h-6 text-emerald-400" />
            )}
          </div>
          <input
            type="text"
            id="destination-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isOriginMode ? "출발할 장소/주소를 입력하세요" : "어디로 가실까요? (목적지 검색)"}
            autoFocus
            className="w-full bg-slate-800 border-2 border-emerald-500 rounded-2xl py-4 pl-12 pr-12 text-lg sm:text-xl font-bold text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 shadow-xl"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              id="clear-search-query-btn"
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-white"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                <X className="w-5 h-5" />
              </div>
            </button>
          )}
        </div>

        <button
          onClick={onOpenVoiceSearch}
          id="search-screen-voice-btn"
          className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 p-4 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20 border-2 border-emerald-300 min-h-[60px] min-w-[64px]"
          title="음성으로 말씀하기"
        >
          <Mic className="w-6 h-6 stroke-[2.5]" />
          <span className="text-xs font-black">음성</span>
        </button>
      </div>

      {/* Category Pills (Easy to tap, large touch area) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            id={`category-filter-${cat.id}`}
            onClick={() => setSelectedCategory(cat.id)}
            className={`whitespace-nowrap px-4 py-2.5 rounded-xl font-bold text-sm transition-all shrink-0 border min-h-[44px] ${
              selectedCategory === cat.id
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20 font-black'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-sm font-bold text-slate-300">
          검색 결과 <strong className="text-emerald-400 font-extrabold">{searchResults.length}</strong>곳
        </span>
        <span className="text-xs text-slate-400">
          {isOriginMode ? '카드를 누르면 출발지로 변경됩니다' : '카드를 누르면 위험 브리핑으로 이동합니다'}
        </span>
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {searchResults.length > 0 ? (
          searchResults.map((dest) => (
            <button
              key={dest.id}
              id={`search-result-item-${dest.id}`}
              onClick={() => onSelectDestination(dest)}
              className="w-full bg-slate-800 hover:bg-slate-750 active:bg-slate-700 border border-slate-700 hover:border-emerald-500/70 rounded-2xl p-4 sm:p-5 flex flex-col gap-3 text-left transition-all shadow-md active:scale-[0.99] group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-slate-700 mt-0.5">
                    {getCategoryIcon(dest.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 bg-slate-700/80 px-2 py-0.5 rounded">
                        {dest.categoryLabel}
                      </span>
                      {dest.hasParking && (
                        <span className="text-xs font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/80 flex items-center gap-1">
                          <Car className="w-3.5 h-3.5" />
                          <span>주차 편리</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-xl text-white mt-1 group-hover:text-emerald-300 transition-colors">
                      {dest.name}
                    </h3>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xl font-black text-emerald-400 block">{dest.distanceKm}km</span>
                  <span className="text-xs font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                    약 {dest.estimatedMinutes}분
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-750 text-xs sm:text-sm text-slate-300 space-y-1">
                <p className="flex items-center gap-1.5 text-slate-300">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">{dest.roadAddress}</span>
                </p>
                {dest.parkingInfo && (
                  <p className="text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>{dest.parkingInfo}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end text-emerald-400 font-bold text-sm pt-1 gap-1">
                <span>{isOriginMode ? '이곳을 출발지로 설정하기' : '안전 브리핑 확인하기'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          ))
        ) : (
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 text-center space-y-4 my-6">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">검색 결과가 없습니다</h3>
              <p className="text-sm text-slate-400 mt-1">
                단어의 철자를 확인하시거나, 마이크 버튼을 눌러 음성으로 편안하게 말씀해보세요.
              </p>
            </div>
            <button
              onClick={onOpenVoiceSearch}
              id="empty-state-voice-btn"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-3.5 rounded-xl text-base shadow-lg shadow-emerald-500/20"
            >
              <Mic className="w-5 h-5 stroke-[2.5]" />
              <span>음성으로 다시 검색</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

