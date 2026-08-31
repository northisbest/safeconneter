/**
 * Safe Route Generation Engine for Senior Drivers (고령자 안심 경로 생성 엔진)
 * Produces real road routes using Kakao Mobility Directions API.
 */

import { Destination, SafeRoute } from '../types/navigation';
import { kakaoDirectionsService, DirectionsResult } from './kakaoDirectionsService';
import { getSafeRouteForDestination } from '../data/mockData';

export class RouteService {
  /**
   * Generates real road safe route using Kakao Mobility
   */
  public async getSafeRoute(
    origin: { lat: number; lng: number; name?: string },
    destination: Destination
  ): Promise<DirectionsResult> {
    // 1. Try Kakao Mobility Directions
    const res = await kakaoDirectionsService.getCarDirections(origin, destination);
    if (res.success && res.safeRoute) {
      return res;
    }

    // 2. If API Key is missing or error occurs, return the exact failure message
    return res;
  }
}

export const routeService = new RouteService();
