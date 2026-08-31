/// <reference types="vite/client" />
/**
 * Kakao Maps API Interface & Service Layer (카카오 지도 연동 계층)
 * Provides methods for SDK dynamic loading, keyword search, address resolution, place details, and map instance helpers.
 */

import { Destination, RiskPoint } from '../types/navigation';
import { ALL_SEARCHABLE_DESTINATIONS } from '../data/mockData';
import { KakaoPlaceItem, KakaoMap, KakaoCustomOverlay, KakaoPolyline } from '../types/kakao';

export interface KakaoPlaceSearchResult {
  places: Destination[];
  totalCount: number;
  page: number;
  isEnd: boolean;
  source: 'kakao_api' | 'fallback_db';
}

export class KakaoMapService {
  private isSdkLoaded: boolean = false;
  private sdkLoadingPromise: Promise<boolean> | null = null;
  private customApiKey: string = '';

  constructor() {
    let storedKey = '';
    if (typeof window !== 'undefined') {
      try {
        storedKey = localStorage.getItem('kakao_map_api_key') || '';
      } catch (e) {
        // ignore
      }
    }
    this.customApiKey =
      storedKey ||
      (import.meta.env.VITE_KAKAO_MAP_KEY as string) ||
      (import.meta.env.VITE_KAKAO_MAP_API_KEY as string) ||
      '8311e0f859e7525d8a8c3bb17c3fa8ab';
  }

  /**
   * Set API Key programmatically (e.g. from runtime configuration or localStorage)
   */
  public setApiKey(key: string): void {
    this.customApiKey = key.trim();
    if (typeof window !== 'undefined') {
      try {
        if (key.trim()) {
          localStorage.setItem('kakao_map_api_key', key.trim());
        } else {
          localStorage.removeItem('kakao_map_api_key');
        }
      } catch (e) {
        // ignore
      }
    }
    this.isSdkLoaded = false;
    this.sdkLoadingPromise = null;
    
    // Remove existing script if any so it can be re-injected with new key
    const oldScript = document.getElementById('kakao-map-sdk-script');
    if (oldScript && oldScript.parentNode) {
      oldScript.parentNode.removeChild(oldScript);
    }
  }

  /**
   * Get Kakao Map JavaScript API Key from environment, localStorage or runtime
   */
  public getApiKey(): string {
    if (this.customApiKey) return this.customApiKey;
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('kakao_map_api_key');
        if (stored) return stored;
      } catch (e) {
        // ignore
      }
    }
    return (
      (import.meta.env.VITE_KAKAO_MAP_KEY as string) ||
      (import.meta.env.VITE_KAKAO_MAP_API_KEY as string) ||
      ''
    );
  }

  /**
   * Checks whether an API key has been provided
   */
  public hasApiKey(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.trim().length > 0);
  }

  /**
   * Dynamically loads the Kakao Map JavaScript SDK if not already loaded
   */
  public async loadSdk(): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    // Already loaded in window
    if (window.kakao && window.kakao.maps) {
      this.isSdkLoaded = true;
      return true;
    }

    if (this.sdkLoadingPromise) {
      return this.sdkLoadingPromise;
    }

    const key = this.getApiKey();
    if (!key) {
      // No API key configured yet
      return false;
    }

    this.sdkLoadingPromise = new Promise<boolean>((resolve) => {
      // Check if script element already exists
      const existingScript = document.getElementById('kakao-map-sdk-script');
      if (existingScript) {
        if (window.kakao && window.kakao.maps) {
          window.kakao.maps.load(() => {
            this.isSdkLoaded = true;
            resolve(true);
          });
        } else {
          existingScript.addEventListener('load', () => {
            if (window.kakao && window.kakao.maps) {
              window.kakao.maps.load(() => {
                this.isSdkLoaded = true;
                resolve(true);
              });
            } else {
              resolve(false);
            }
          });
          existingScript.addEventListener('error', () => resolve(false));
        }
        return;
      }

      const script = document.createElement('script');
      script.id = 'kakao-map-sdk-script';
      script.type = 'text/javascript';
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(
        key
      )}&libraries=services,clusterer&autoload=false`;

      script.onload = () => {
        if (window.kakao && window.kakao.maps) {
          window.kakao.maps.load(() => {
            this.isSdkLoaded = true;
            resolve(true);
          });
        } else {
          resolve(false);
        }
      };

      script.onerror = () => {
        console.warn('[KakaoMapService] Kakao Map SDK script failed to load. Please verify your VITE_KAKAO_MAP_KEY.');
        resolve(false);
      };

      document.head.appendChild(script);
    });

    return this.sdkLoadingPromise;
  }

  /**
   * Search places by keyword (카카오 키워드 장소 검색)
   * If Kakao Places API is available, calls it; otherwise gracefully falls back to pre-indexed dataset.
   */
  public async searchKeyword(
    keyword: string,
    currentCoords?: { lat: number; lng: number }
  ): Promise<KakaoPlaceSearchResult> {
    const trimmed = keyword.trim();
    if (!trimmed) {
      return { places: [], totalCount: 0, page: 1, isEnd: true, source: 'fallback_db' };
    }

    const isReady = await this.loadSdk();

    if (isReady && window.kakao && window.kakao.maps?.services?.Places) {
      try {
        const places = await this.searchViaKakaoPlaces(trimmed, currentCoords);
        if (places.length > 0) {
          return {
            places,
            totalCount: places.length,
            page: 1,
            isEnd: true,
            source: 'kakao_api',
          };
        }
      } catch (err) {
        console.warn('[KakaoMapService] Kakao Places search failed, falling back to dataset.', err);
      }
    }

    // Fallback searching in pre-indexed searchable destinations
    const lower = trimmed.toLowerCase();
    const filtered = ALL_SEARCHABLE_DESTINATIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(lower) ||
        item.address.toLowerCase().includes(lower) ||
        item.roadAddress.toLowerCase().includes(lower) ||
        item.categoryLabel.toLowerCase().includes(lower)
    );

    return {
      places: filtered,
      totalCount: filtered.length,
      page: 1,
      isEnd: true,
      source: 'fallback_db',
    };
  }

  /**
   * Helper to perform Places search using Kakao JavaScript SDK
   */
  private searchViaKakaoPlaces(
    keyword: string,
    currentCoords?: { lat: number; lng: number }
  ): Promise<Destination[]> {
    return new Promise((resolve) => {
      const ps = new window.kakao!.maps.services!.Places();
      const options: any = { size: 15 };

      if (currentCoords && window.kakao!.maps.LatLng) {
        options.location = new window.kakao!.maps.LatLng(currentCoords.lat, currentCoords.lng);
        options.radius = 20000; // 20km radius search
      }

      ps.keywordSearch(
        keyword,
        (data: KakaoPlaceItem[], status: string) => {
          if (status === window.kakao!.maps.services!.Status.OK && data && data.length > 0) {
            const mapped: Destination[] = data.map((item) => this.convertKakaoPlaceToDestination(item));
            resolve(mapped);
          } else {
            resolve([]);
          }
        },
        options
      );
    });
  }

  /**
   * Converts a Kakao place item to the Safe Navigation Destination format
   */
  private convertKakaoPlaceToDestination(item: KakaoPlaceItem): Destination {
    const lat = parseFloat(item.y);
    const lng = parseFloat(item.x);
    const category = this.detectCategory(item.category_group_code, item.category_name, item.place_name);

    const distanceKm = item.distance
      ? parseFloat((parseInt(item.distance, 10) / 1000).toFixed(1))
      : 3.5;
    const estimatedMinutes = Math.max(5, Math.round(distanceKm * 2.8));

    return {
      id: `kakao-${item.id}`,
      name: item.place_name,
      category: category.type,
      categoryLabel: category.label,
      address: item.address_name || item.road_address_name,
      roadAddress: item.road_address_name || item.address_name,
      lat,
      lng,
      distanceKm,
      estimatedMinutes,
      hasParking:
        item.category_group_code === 'HP8' ||
        item.category_group_code === 'MT1' ||
        item.place_name.includes('병원') ||
        item.place_name.includes('마트'),
      parkingInfo: '지상/지하 주차장 완비 (어르신 안심 주차 구역)',
      entranceInfo: '정문 및 완만한 경사로 입구',
    };
  }

  /**
   * Helper to map Kakao category group codes to senior-friendly categories
   */
  private detectCategory(
    code: string,
    categoryName: string,
    placeName: string
  ): { type: Destination['category']; label: string } {
    if (
      code === 'HP8' ||
      categoryName?.includes('병원') ||
      categoryName?.includes('의원') ||
      categoryName?.includes('약국') ||
      placeName.includes('병원')
    ) {
      return { type: 'hospital', label: '병원/약국' };
    }
    if (
      code === 'MT1' ||
      code === 'CS2' ||
      categoryName?.includes('마트') ||
      categoryName?.includes('시장') ||
      placeName.includes('마트')
    ) {
      return { type: 'mart', label: '대형마트/시장' };
    }
    if (
      code === 'PO3' ||
      categoryName?.includes('주민센터') ||
      categoryName?.includes('구청') ||
      categoryName?.includes('관공서')
    ) {
      return { type: 'public', label: '관공서' };
    }
    if (
      categoryName?.includes('복지') ||
      categoryName?.includes('경로') ||
      categoryName?.includes('문화') ||
      placeName.includes('복지관')
    ) {
      return { type: 'senior_center', label: '복지관/경로당' };
    }
    if (placeName.includes('아파트') || placeName.includes('빌라') || placeName.includes('자택')) {
      return { type: 'home', label: '우리집' };
    }
    return { type: 'general', label: '일반 장소' };
  }

  /**
   * Get reverse geocoding address for lat/lng (좌표 -> 주소 변환)
   */
  public async getAddressFromCoords(lat: number, lng: number): Promise<string> {
    const isReady = await this.loadSdk();
    if (isReady && window.kakao?.maps?.services?.Geocoder) {
      return new Promise((resolve) => {
        const geocoder = new window.kakao!.maps.services!.Geocoder();
        geocoder.coord2Address(lng, lat, (result: any[], status: string) => {
          if (status === window.kakao!.maps.services!.Status.OK && result[0]) {
            const addr = result[0].road_address
              ? result[0].road_address.address_name
              : result[0].address.address_name;
            resolve(addr);
          } else {
            resolve('서울특별시 종로구 대학로 156 (혜화동)');
          }
        });
      });
    }
    return '서울특별시 종로구 대학로 156 (혜화동)';
  }

  /**
   * Helper to build origin overlay for Kakao Map
   */
  /**
   * Helper to build origin overlay for Kakao Map (Matching reference wireframe green circle)
   */
  public createOriginOverlay(map: KakaoMap, lat: number, lng: number, label: string): KakaoCustomOverlay | null {
    if (!window.kakao?.maps) return null;
    const originNode = document.createElement('div');
    originNode.className =
      'flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 select-none';
    originNode.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white shadow-xl flex items-center justify-center text-slate-950 font-black text-xs">
        출발
      </div>
    `;

    return new window.kakao.maps.CustomOverlay({
      map: map,
      position: new window.kakao.maps.LatLng(lat, lng),
      content: originNode,
      xAnchor: 0.5,
      yAnchor: 0.5,
      zIndex: 20,
    });
  }

  /**
   * Helper to build destination overlay for Kakao Map (Matching reference wireframe red circle)
   */
  public createDestinationOverlay(map: KakaoMap, lat: number, lng: number, label: string): KakaoCustomOverlay | null {
    if (!window.kakao?.maps) return null;
    const destNode = document.createElement('div');
    destNode.className =
      'flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 select-none';
    destNode.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-red-500 border-2 border-white shadow-xl flex items-center justify-center text-white font-black text-xs animate-pulse">
        도착
      </div>
    `;

    return new window.kakao.maps.CustomOverlay({
      map: map,
      position: new window.kakao.maps.LatLng(lat, lng),
      content: destNode,
      xAnchor: 0.5,
      yAnchor: 0.5,
      zIndex: 20,
    });
  }

  /**
   * Helper to build structured risk markers matching wireframe (Circular exclamation marks and camera badges)
   */
  public createRiskOverlay(map: KakaoMap, risk: RiskPoint): KakaoCustomOverlay | null {
    if (!window.kakao?.maps) return null;
    const riskNode = document.createElement('div');

    if (risk.type === 'camera' || risk.title.includes('단속') || risk.title.includes('카메라')) {
      riskNode.className =
        'w-7 h-7 rounded-full bg-slate-900 border-2 border-white text-white shadow-xl flex items-center justify-center text-xs font-black transform -translate-x-1/2 -translate-y-1/2 select-none';
      riskNode.innerHTML = `<span>📷</span>`;
    } else {
      riskNode.className =
        'w-7 h-7 rounded-full bg-red-600 border-2 border-white text-white shadow-xl flex items-center justify-center text-xs font-black transform -translate-x-1/2 -translate-y-1/2 select-none animate-pulse';
      riskNode.innerHTML = `<span>❗</span>`;
    }

    return new window.kakao.maps.CustomOverlay({
      map: map,
      position: new window.kakao.maps.LatLng(risk.lat, risk.lng),
      content: riskNode,
      xAnchor: 0.5,
      yAnchor: 0.5,
      zIndex: 18,
    });
  }

  /**
   * Helper to build route polyline for Kakao Map (Matching reference orange/amber route styling)
   */
  public createRoutePolyline(
    map: KakaoMap,
    waypoints: Array<{ lat: number; lng: number }>
  ): KakaoPolyline | null {
    if (!window.kakao?.maps || waypoints.length === 0) return null;

    const path = waypoints.map((wp) => new window.kakao!.maps.LatLng(wp.lat, wp.lng));
    return new window.kakao.maps.Polyline({
      map: map,
      path: path,
      strokeWeight: 9,
      strokeColor: '#f97316', // orange-500 matching reference image
      strokeOpacity: 0.95,
      strokeStyle: 'solid',
      zIndex: 5,
    });
  }
}

export const kakaoMapService = new KakaoMapService();
