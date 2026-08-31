/**
 * Geolocation & Location Tracking Service (위치 추적 서비스)
 * Manages browser Geolocation API, permissions, accuracy, and real-time position updates.
 */

import { kakaoMapService } from './kakaoMapService';

export interface UserLocation {
  lat: number;
  lng: number;
  accuracyM?: number;
  heading?: number;
  speed?: number;
  addressName: string;
  isRealGps: boolean;
  status: 'granted' | 'denied' | 'prompt' | 'unavailable';
  errorMessage?: string;
}

export class LocationService {
  // Default fallback standard anchor (when GPS is not yet acquired or permission is pending)
  private defaultAnchor = {
    lat: 37.5824,
    lng: 127.0016,
    addressName: '서울특별시 종로구 대학로 156 (혜화동)',
  };

  /**
   * Retrieves the current GPS position via browser Geolocation API
   */
  public async getCurrentPosition(): Promise<UserLocation> {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      return {
        lat: this.defaultAnchor.lat,
        lng: this.defaultAnchor.lng,
        addressName: '위치 정보 사용 불가',
        isRealGps: false,
        status: 'unavailable',
        errorMessage: '현재 위치를 확인할 수 없습니다. 위치 권한을 허용해주세요.',
      };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          let addressName = '현재 내 위치';

          try {
            addressName = await kakaoMapService.getAddressFromCoords(lat, lng);
          } catch (e) {
            addressName = '현재 위치 (GPS 수신됨)';
          }

          resolve({
            lat,
            lng,
            accuracyM: pos.coords.accuracy,
            heading: pos.coords.heading ?? undefined,
            speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : undefined,
            addressName,
            isRealGps: true,
            status: 'granted',
          });
        },
        (err) => {
          console.info('[LocationService] Geolocation error or permission denied:', err.message);
          const isDenied = err.code === err.PERMISSION_DENIED;
          resolve({
            lat: this.defaultAnchor.lat,
            lng: this.defaultAnchor.lng,
            addressName: isDenied
              ? '위치 권한 필요'
              : '위치 확인 대기중',
            isRealGps: false,
            status: isDenied ? 'denied' : 'unavailable',
            errorMessage: '현재 위치를 확인할 수 없습니다. 위치 권한을 허용해주세요.',
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 6000,
          maximumAge: 10000,
        }
      );
    });
  }

  /**
   * Subscribes to real-time location watch
   */
  public watchPosition(
    onLocationUpdate: (loc: UserLocation) => void,
    onError?: (error: GeolocationPositionError) => void
  ): number | null {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      return null;
    }

    return navigator.geolocation.watchPosition(
      (pos) => {
        onLocationUpdate({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          heading: pos.coords.heading ?? undefined,
          speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : undefined,
          addressName: '현재 내 위치',
          isRealGps: true,
          status: 'granted',
        });
      },
      (err) => {
        if (onError) onError(err);
        const isDenied = err.code === err.PERMISSION_DENIED;
        onLocationUpdate({
          lat: this.defaultAnchor.lat,
          lng: this.defaultAnchor.lng,
          addressName: isDenied ? '위치 권한 필요' : '위치 확인 불가',
          isRealGps: false,
          status: isDenied ? 'denied' : 'unavailable',
          errorMessage: '현재 위치를 확인할 수 없습니다. 위치 권한을 허용해주세요.',
        });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 8000,
      }
    );
  }

  /**
   * Clears a location watch subscription
   */
  public clearWatch(watchId: number): void {
    if (typeof window !== 'undefined' && navigator.geolocation && watchId) {
      navigator.geolocation.clearWatch(watchId);
    }
  }
}

export const locationService = new LocationService();
