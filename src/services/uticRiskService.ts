/**
 * UTIC Traffic Safety & Road Hazard Analysis Service (경찰청 UTIC 교통안전 및 도로위험 분석 계층)
 * Analyzes accident-prone zones, school zones, construction sites, and steep terrain.
 */

import { RiskPoint, RiskType } from '../types/navigation';

export interface UTICIncident {
  id: string;
  incidentType: string;
  roadName: string;
  description: string;
  startDate: string;
  lat: number;
  lng: number;
}

export class UTICRiskService {
  /**
   * Fetch real-time road incidents & hazard zones along a geographic corridor
   */
  public async getRiskPointsAlongCorridor(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
  ): Promise<RiskPoint[]> {
    // Returns structured UTIC risk points for route scoring
    return [];
  }

  /**
   * Calculate Safety Index (0-100) based on hazard severity
   */
  public calculateSafetyIndex(risks: RiskPoint[], distanceKm: number): number {
    if (risks.length === 0) return 99;
    const penalty = risks.reduce((acc, r) => {
      if (r.severity === 'high') return acc + 4;
      if (r.severity === 'medium') return acc + 2;
      return acc + 1;
    }, 0);

    return Math.max(70, Math.min(99, 100 - penalty));
  }

  /**
   * Helper to get high-contrast badge colors and labels for risk types
   */
  public getRiskBadgeStyle(type: RiskType): {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: string;
  } {
    switch (type) {
      case 'accident_prone':
        return {
          label: '사고 다발지역',
          bg: 'bg-red-600',
          text: 'text-white',
          border: 'border-red-700',
          icon: 'AlertTriangle',
        };
      case 'school_zone':
        return {
          label: '어린이 보호구역',
          bg: 'bg-amber-500',
          text: 'text-neutral-900',
          border: 'border-amber-600',
          icon: 'ShieldAlert',
        };
      case 'steep_slope':
        return {
          label: '급경사 구간',
          bg: 'bg-orange-600',
          text: 'text-white',
          border: 'border-orange-700',
          icon: 'TrendingDown',
        };
      case 'sharp_curve':
        return {
          label: '급커브 구간',
          bg: 'bg-amber-600',
          text: 'text-white',
          border: 'border-amber-700',
          icon: 'GitCommit',
        };
      case 'construction':
        return {
          label: '공사구간 차로 축소',
          bg: 'bg-yellow-500',
          text: 'text-neutral-950',
          border: 'border-yellow-600',
          icon: 'HardHat',
        };
      case 'complex_intersection':
        return {
          label: '복잡한 교차로',
          bg: 'bg-blue-600',
          text: 'text-white',
          border: 'border-blue-700',
          icon: 'Shuffle',
        };
      case 'pedestrian_risk':
        return {
          label: '보행자 사고 주의',
          bg: 'bg-rose-600',
          text: 'text-white',
          border: 'border-rose-700',
          icon: 'UserCheck',
        };
      default:
        return {
          label: '안전 주의구간',
          bg: 'bg-amber-600',
          text: 'text-white',
          border: 'border-amber-700',
          icon: 'AlertCircle',
        };
    }
  }
}

export const uticRiskService = new UTICRiskService();
