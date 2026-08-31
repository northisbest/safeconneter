export type ScreenType =
  | 'start'
  | 'home'
  | 'home-map'
  | 'search'
  | 'risk-briefing'
  | 'route-confirm'
  | 'navigation'
  | 'arrival';

export type RiskType =
  | 'accident_prone'      // 사고 다발지역
  | 'school_zone'         // 어린이 보호구역
  | 'steep_slope'         // 급경사 구역
  | 'sharp_curve'         // 급커브 구역
  | 'construction'        // 공사구간
  | 'complex_intersection'// 복잡한 교차로
  | 'pedestrian_risk'     // 보행자 사고 위험지역
  | 'fog_night_risk'      // 안개/야간 위험구간
  | 'speed_camera'        // 과속 단속 카메라
  | 'camera';             // 단속 카메라

export interface RiskPoint {
  id: string;
  type: RiskType;
  title: string;
  subTitle: string;
  distanceFromStartKm: number;
  triggerDistanceM: number;
  description: string;
  speedLimit?: number;
  recommendedSpeed?: number;
  severity: 'high' | 'medium' | 'caution';
  iconName: string;
  voicePrompt: string;
  suggestedAction: string;
  lat: number;
  lng: number;
  laneInfo?: {
    totalLanes: number;
    recommendedLane: number;
    guideText: string;
  };
}

export interface LocationPoint {
  id: string;
  name: string;
  category: 'hospital' | 'home' | 'senior_center' | 'mart' | 'public' | 'general' | 'current_location' | 'origin';
  categoryLabel: string;
  address: string;
  roadAddress: string;
  distanceKm?: number;
  estimatedMinutes?: number;
  hasParking?: boolean;
  parkingInfo?: string;
  entranceInfo?: string;
  lat: number;
  lng: number;
  isFrequent?: boolean;
  isRecent?: boolean;
  isCurrentLocation?: boolean;
}

export type Destination = LocationPoint;
export type Origin = LocationPoint;

export interface TBTStep {
  id: string;
  turnType: 'straight' | 'left' | 'right' | 'u_turn' | 'slight_left' | 'slight_right' | 'destination';
  instruction: string;
  detailInstruction: string;
  distanceM: number;
  roadName: string;
  laneCount?: number;
  recommendedLane?: number;
}

export interface SafeRoute {
  id: string;
  name: string;
  origin: LocationPoint;
  originName: string;
  destination: Destination;
  totalDistanceKm: number;
  estimatedMinutes: number;
  safetyScore: number; // 0-100
  riskPoints: RiskPoint[];
  tbtSteps: TBTStep[];
  waypoints: { lat: number; lng: number; label?: string }[];
  routeCharacteristics: {
    steepSlopeAvoided: boolean;
    complexIntersectionMinimized: boolean;
    speedStrictlyGuided: boolean;
    wideLanePrioritized: boolean;
  };
  summaryReason: string;
}

export interface WeatherCondition {
  temp: number;
  condition: string;
  icon: string;
  roadCondition: '양호' | '젖음' | '미끄러움' | '안개';
  visibility: string;
  drivingAdvice: string;
}

export type NavigationState = {
  currentStepIndex: number;
  currentDistanceRemainingM: number;
  currentMinutesRemaining: number;
  currentSpeedKmH: number;
  progressPercent: number;
  activeRisk: RiskPoint | null;
  isRouteDeviated: boolean;
  isNearDestination: boolean;
  isArrived: boolean;
  isPaused: boolean;
  speedMultiplier: number;
};

export type ExceptionType =
  | 'none'
  | 'gps_failed'
  | 'permission_denied'
  | 'network_offline'
  | 'no_search_result'
  | 'voice_failed'
  | 'no_route_found'
  | 'no_risk_data'
  | 'api_error'
  | 'route_deviated';
